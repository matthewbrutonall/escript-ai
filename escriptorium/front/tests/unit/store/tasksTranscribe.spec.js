import axios from "axios";
import tasks from "../../../vue/store/modules/tasks";
import { transcribeDocumentAI as realTranscribeDocumentAI } from "../../../src/api/document";
import {
    createTranscriptionLayer,
    transcribeDocument,
    transcribeDocumentAI,
} from "../../../src/api";

jest.mock("axios", () => ({ post: jest.fn(), get: jest.fn(), defaults: {} }));
jest.mock("../../../src/api", () => ({
    alignDocument: jest.fn(),
    cancelTask: jest.fn(),
    createTranscriptionLayer: jest.fn(),
    exportDocument: jest.fn(),
    queueImport: jest.fn(),
    segmentDocument: jest.fn(),
    trainRecognizerModel: jest.fn(),
    trainSegmenterModel: jest.fn(),
    transcribeDocument: jest.fn(),
    transcribeDocumentAI: jest.fn(),
}));

const rootState = (model) => ({
    forms: { transcribe: { model, layerName: "AI — Gemini" } },
});

describe("transcribeDocument action", () => {
    beforeEach(() => jest.clearAllMocks());

    it("lets the server create the layer for an AI job", async () => {
        transcribeDocumentAI.mockResolvedValue({ data: { status: "ok" } });
        await tasks.actions.transcribeDocument(
            { rootState: rootState("ai:7") }, { documentId: 3, parts: [11, 12] },
        );
        expect(createTranscriptionLayer).not.toHaveBeenCalled();
        expect(transcribeDocumentAI).toHaveBeenCalledWith({
            documentId: 3, backend: "7", layerName: "AI — Gemini", parts: [11, 12],
        });
    });

    it("creates no layer when the server refuses an AI job", async () => {
        const refusal = Object.assign(new Error("Request failed with status code 400"), {
            response: { status: 400, data: { status: "error", error: { non_field_errors: ["Over budget"] } } },
        });
        transcribeDocumentAI.mockRejectedValue(refusal);
        await expect(tasks.actions.transcribeDocument(
            { rootState: rootState("ai:7") }, { documentId: 3, parts: [] },
        )).rejects.toBe(refusal);
        expect(createTranscriptionLayer).not.toHaveBeenCalled();
    });

    it("still creates the layer first for a Kraken model", async () => {
        createTranscriptionLayer.mockResolvedValue({ data: { pk: 55 } });
        await tasks.actions.transcribeDocument(
            { rootState: rootState("42") }, { documentId: 3, parts: [1] },
        );
        expect(createTranscriptionLayer).toHaveBeenCalledWith({ documentId: 3, layerName: "AI — Gemini" });
        expect(transcribeDocument).toHaveBeenCalledWith({
            documentId: 3, model: "42", transcription: 55, parts: [1],
        });
        expect(transcribeDocumentAI).not.toHaveBeenCalled();
    });
});

describe("transcribeDocumentAI request body", () => {
    beforeEach(() => axios.post.mockReset());

    it("sends layer_name when no layer exists yet", async () => {
        await realTranscribeDocumentAI({ documentId: 3, backend: "7", layerName: "AI — Gemini", parts: [1] });
        expect(axios.post).toHaveBeenCalledWith("/documents/3/ai_transcribe/", {
            backend: "7", layer_name: "AI — Gemini", parts: [1],
        });
    });

    it("sends transcription when a layer pk is given", async () => {
        await realTranscribeDocumentAI({ documentId: 3, backend: "7", transcription: 55, parts: [] });
        expect(axios.post).toHaveBeenCalledWith("/documents/3/ai_transcribe/", {
            backend: "7", transcription: 55, parts: [],
        });
    });
});
