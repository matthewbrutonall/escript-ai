<template>
    <EscrModal
        class="escr-transcribe-modal"
    >
        <template #modal-header>
            <h2>{{ $t("transcribe.title", { scope }) }}</h2>
            <EscrButton
                color="text"
                :on-click="onCancel"
                size="small"
            >
                <template #button-icon>
                    <XIcon />
                </template>
            </EscrButton>
        </template>
        <template #modal-content>
            <EscrAlert
                color="secondary"
                :message="modelHint"
            />
            <p v-if="isAiModel && estimateState === 'loading'">{{ $t('transcribe.estimating') }}</p>
            <EscrAlert v-if="isAiModel && estimateState === 'ready' && estimate && estimate.allowed" color="secondary" :message="estimateMessage" />
            <EscrAlert v-else-if="isAiModel && estimateState === 'ready' && estimate && !estimate.allowed" color="danger" :message="estimate.reason" />
            <p
                v-else-if="isAiModel && estimateState === 'failed'"
                class="escr-help-text"
                data-estimate-failed
            >
                {{ $t('transcribe.estimateFailed') }}
                <button
                    type="button"
                    class="escr-estimate-retry"
                    data-estimate-retry
                    @click="refreshEstimate"
                >
                    {{ $t('transcribe.retryEstimate') }}
                </button>
            </p>
            <AutocompleteField
                :label="$t('transcribe.model')"
                :disabled="disabled || (!models && !aiBackends.length)"
                :option-groups="modelOptionGroups"
                :on-change="handleModelChange"
                required
            />
            <AutocompleteField
                :label="$t('transcribe.layerName')"
                :disabled="disabled"
                :help-text="$t('transcribe.layerHelp')"
                :option-groups="transcriptionOptionGroups"
                :on-change="handleLayerNameInput"
                :allow-custom-value="true"
                :placeholder="$t('transcribe.layerPlaceholder')"
                required
            />
            <p
                v-if="overwritingExisting"
                class="escr-help-text escr-overwrite-warn"
            >
                {{ $t("transcribe.overwriteLayer") }}
            </p>
        </template>
        <template #modal-actions>
            <EscrButton
                color="outline-primary"
                :label="$t('transcribe.cancel')"
                :on-click="onCancel"
                :disabled="disabled"
            />
            <EscrButton
                color="primary"
                :label="$t('transcribe.submit')"
                :on-click="onSubmit"
                :disabled="disabled || invalid"
            />
        </template>
    </EscrModal>
</template>
<script>
import { mapActions, mapState } from "vuex";
import { estimateAiTranscription } from "../../../src/api/document";
import AutocompleteField from "../AutocompleteDropdown/AutocompleteField.vue";
import DropdownField from "../Dropdown/DropdownField.vue";
import EscrAlert from "../Alert/Alert.vue";
import EscrButton from "../Button/Button.vue";
import EscrModal from "../Modal/Modal.vue";
import XIcon from "../Icons/XIcon/XIcon.vue";
import "../Common/Form.css";

export default {
    name: "EscrTranscribeModal",
    components: {
        AutocompleteField,
        DropdownField,
        EscrAlert,
        EscrButton,
        EscrModal,
        XIcon,
    },
    props: {
        /**
         * Boolean indicating whether or not the form fields should be disabled.
         */
        disabled: {
            type: Boolean,
            required: true,
        },
        /**
         * The list of all OCR models on the document. Should be an array of objects
         * with at least a name and pk for each model.
         */
        models: {
            type: Array,
            required: true,
        },
        /**
         * AI backends (Gemini / local VLM). Optional; omitted group if empty.
         */
        aiBackends: {
            type: Array,
            default: () => [],
        },
        /**
         * The list of existing transcription layers on the document.
         */
        transcriptions: {
            type: Array,
            required: true,
        },
        /**
         * Scope of the transcription task, which will appear in the header to indicate
         * whether you are transcribing the entire document or specific images.
         */
        scope: {
            type: String,
            required: true,
        },
        /**
         * Callback function for submitting the transcription task.
         */
        onSubmit: {
            type: Function,
            required: true,
        },
        /**
         * Callback function for clicking "cancel".
         */
        onCancel: {
            type: Function,
            required: true,
        },
    },
    data: () => ({ estimate: null, estimateState: "idle", estimateSeq: 0 }),
    computed: {
        ...mapState({
            model: (state) => state.forms.transcribe.model,
            layerName: (state) => state.forms.transcribe.layerName,
            documentId: (state) => state.document.id,
            selectedParts: (state) => state.images.selectedParts || [],
        }),
        /**
         * this form is invalid and cannot be submitted if it is missing model
         * or layer name
         */
        invalid() {
            // Only a refusal from the estimate blocks submission. A failed or
            // pending estimate does not: the server re-checks policy and budget
            // on submit and when the job runs.
            return !this.layerName || !this.model || (this.isAiModel && this.estimateState === "ready" && Boolean(this.estimate) && !this.estimate.allowed);
        },
        estimateMessage() {
            if (!this.estimate) return "";
            if (this.estimate.is_local) return this.$t('transcribe.localEstimate');
            const amount = this.estimate.estimate_usd < 0.01 ? this.$t('transcribe.lessThanCent') : `$${Number(this.estimate.estimate_usd).toFixed(2)}`;
            const cap = this.estimate.month_cap_usd == null ? "" : ` ${this.$t('transcribe.budgetEstimate', { spent: Number(this.estimate.month_spent_usd).toFixed(2), cap: Number(this.estimate.month_cap_usd).toFixed(2) })}`;
            const noLines = this.estimate.pages_without_lines ? ` ${this.$t('transcribe.noLines', { n: this.estimate.pages_without_lines })}` : "";
            const backend = (this.aiBackends || []).find((item) => `ai:${item.pk}` === String(this.model));
            return this.$t('transcribe.hostedEstimate', { amount, pages: this.estimate.pages, lines: this.estimate.lines, provider: backend?.provider || backend?.name || "AI provider" }) + cap + noLines;
        },
        isAiModel() {
            return String(this.model || "").startsWith("ai:");
        },
        modelHint() {
            return this.isAiModel
                ? this.$t("transcribe.hintAi")
                : this.$t("transcribe.hintKraken");
        },
        /**
         * Group models into "Your Models", "Shared Models", and "Public Models"
         */
        modelOptionGroups() {
            const yourModels = [];
            const sharedModels = [];
            const publicModels = [];

            this.models.forEach((model) => {
                const option = {
                    label: model.name,
                    value: model.pk.toString(),
                    selected: this.model.toString() === model.pk.toString(),
                };

                if (model.rights === "owner") {
                    yourModels.push(option);
                } else if (model.rights === "public") {
                    publicModels.push(option);
                } else {
                    // model.rights === "user" (shared)
                    sharedModels.push(option);
                }
            });

            const groups = [];
            if (yourModels.length > 0) {
                groups.push({ label: this.$t("transcribe.yourModels"), options: yourModels });
            }
            if (sharedModels.length > 0) {
                groups.push({ label: this.$t("transcribe.sharedModels"), options: sharedModels });
            }
            if (publicModels.length > 0) {
                groups.push({ label: this.$t("transcribe.publicModels"), options: publicModels });
            }
            if (this.aiBackends && this.aiBackends.length > 0) {
                const aiOptions = this.aiBackends.map((b) => {
                    const value = `ai:${b.pk}`;
                    const where = b.is_local ? this.$t("transcribe.local") : b.provider;
                    return {
                        label: `${b.name} (${where})`,
                        value,
                        selected: String(this.model) === value,
                    };
                });
                groups.push({ label: this.$t("transcribe.aiBackends"), options: aiOptions });
            }

            return groups;
        },
        /**
         * Format existing transcription layers as options
         */
        overwritingExisting() {
            const name = (this.layerName || "").trim();
            if (!name) return false;
            return (this.transcriptions || []).some((t) => t.name === name);
        },
        transcriptionOptionGroups() {
            const options = this.transcriptions.map((transcription) => ({
                label: transcription.name,
                value: transcription.name,
                selected: this.layerName === transcription.name,
            }));
            const groups = [];
            const name = (this.layerName || "").trim();
            if (name && !options.some((o) => o.value === name)) {
                groups.push({
                    label: this.$t("transcribe.newLayer"),
                    options: [{ label: name, value: name, selected: true }],
                });
            }
            if (options.length > 0) {
                groups.push({ label: this.$t("transcribe.existingLayers"), options });
            }
            return groups;
        },
    },
    methods: {
        ...mapActions("forms", [
            "handleGenericInput",
        ]),
        handleLayerNameInput(e) {
            this.handleGenericInput({
                form: "transcribe", field: "layerName", value: e.target.value,
            });
        },
        uniqueLayerName(suggested) {
            const existing = new Set(
                (this.transcriptions || []).map((t) => t.name),
            );
            if (!existing.has(suggested)) return suggested;
            let n = 2;
            while (existing.has(`${suggested} (${n})`)) n += 1;
            return `${suggested} (${n})`;
        },
        handleModelChange(e) {
            const value = e.target.value;
            this.handleGenericInput({ form: "transcribe", field: "model", value });
            if (!String(value).startsWith("ai:")) { this.estimate = null; this.estimateState = "idle"; return; }
            const backend = (this.aiBackends || []).find(
                (b) => `ai:${b.pk}` === String(value),
            );
            if (!backend) return;
            this.handleGenericInput({
                form: "transcribe",
                field: "layerName",
                value: this.uniqueLayerName(`AI — ${backend.name}`),
            });
            this.refreshEstimate();
        },
        async refreshEstimate() {
            if (!this.isAiModel) { this.estimateState = "idle"; this.estimate = null; return; }
            const seq = ++this.estimateSeq; this.estimateState = "loading";
            try { const { data } = await estimateAiTranscription({ documentId: this.documentId, backend: String(this.model).slice(3), parts: this.selectedParts }); if (seq === this.estimateSeq) { this.estimate = data; this.estimateState = "ready"; } }
            catch (_) { if (seq === this.estimateSeq) this.estimateState = "failed"; }
        },
    },
    watch: {
        selectedParts() { this.refreshEstimate(); },
        documentId() { this.refreshEstimate(); },
    },
    mounted() { this.refreshEstimate(); },
};
</script>
<style scoped>
.escr-estimate-retry {
    background: none;
    border: 0;
    color: inherit;
    cursor: pointer;
    padding: 0;
    text-decoration: underline;
}
.escr-overwrite-warn {
    color: var(--warning, #e0b25a);
    margin: 0.35rem 0 0;
}
</style>
