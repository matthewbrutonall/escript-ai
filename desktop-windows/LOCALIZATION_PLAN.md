# Desktop localization plan

**Status:** core catalog coverage complete (2026-11-09); D7 usability copy cataloged on 2026-11-28. The app offers all twelve languages, persists the setting, localizes bundled desktop/shared labels, formats dates and numbers by locale, sets RTL for Arabic/Urdu, and keeps archival text independent. New D7 copy is machine-drafted and requires native-reader review before release.

## D7 usability strings (2026-11-28)

The D7 sweep added a keyed translation catalog and a coverage checker. The catalog has 110 new or touched English source strings; the checker validates translated placeholder names and also audits static shell labels.

### Machine-drafted translations

- `ar`: all 110 D7 strings translated (machine-drafted; native review required).
- `es`: all 110 D7 strings translated (machine-drafted; native review required).
- `it`: all 110 D7 strings translated (machine-drafted; native review required).
- `pt`: all 110 D7 strings translated (machine-drafted; native review required).

### English fallbacks

- `hi`: D7 strings not already covered by the shared desktop catalog are intentionally left in English until reviewed translations are available.
- `pl`: D7 strings not already covered by the shared desktop catalog are intentionally left in English until reviewed translations are available.
- `fr`: D7 strings not already covered by the shared desktop catalog are intentionally left in English until reviewed translations are available.
- `de`: D7 strings not already covered by the shared desktop catalog are intentionally left in English until reviewed translations are available.
- `ur`: D7 strings not already covered by the shared desktop catalog are intentionally left in English until reviewed translations are available.
- `tr`: D7 strings not already covered by the shared desktop catalog are intentionally left in English until reviewed translations are available.
- `te`: D7 strings not already covered by the shared desktop catalog are intentionally left in English until reviewed translations are available.

### Strings covered

- "Dismiss"
- "Saving…"
- "Saved on this device"
- "Your last line edit could not be saved: {reason}"
- "Could not open project folder: {reason}"
- "Delete layout"
- "Delete line {n} and its text?"
- "This region contains {lines} lines, {withText} of them with text. Delete the region and all its lines?"
- "Undo"
- "Deleted {what}."
- "Undo is no longer available because the page changed."
- "Select all"
- "Clear"
- "Delete"
- "{n} selected"
- "Select page {n}"
- "Delete pages"
- "Delete {n} pages? Their images, text, layout, attempts and chat are removed from this project. This cannot be undone here. A saved project file can restore them."
- "Wait for the current AI request to finish."
- "{n} pages deleted"
- "{n} image files could not be removed from the project folder."
- "Delete project"
- "The project folder at {path} is left on disk. Delete it yourself if you no longer need it."
- "Type the project name"
- "What is sent"
- "Where it goes"
- "Estimated cost"
- "Good to know"
- "About {money} (roughly {input} input and {output} output tokens). Estimate only; Google’s bill is the authority."
- "Roughly {n} input tokens. Price is not known for this model."
- "less than $0.001"
- "Reading failed: {reason}"
- "Layout suggestion failed: {reason}"
- "Try again"
- "Show attempts"
- "The app closed before this request finished. Gemini may have received it and it may have been billed."
- "The recognition engine returned no text for this line."
- "The recognition engine did not process this line."
- "The recognition engine reported a warning for this line."
- "Gemini reached its output limit, so the end of the page is probably missing."
- "Gemini stopped early because of its safety filter."
- "Gemini stopped early because the text matched published material."
- "Gemini stopped before finishing ({reason})."
- "Gemini stopped before finishing the layout ({reason}). No layout was saved."
- "Use the partial text"
- "Reading stopped early. Saved under Attempts."
- "Incomplete: stopped early ({reason})"
- "AI suggestion"
- "Accept all"
- "Discard all"
- "Gemini suggested {regions} regions and {lines} lines. They are drawn with dashed outlines. Check them against the page."
- "Suggested layout accepted"
- "{n} suggested lines contain text you edited. Discard them anyway?"
- "Delete suggested layout"
- "Images and drafts stay on this device."
- "Billed to the account that owns the API key."
- "No automatic retry."
- "Text of {n} lines on this page"
- "The last {n} chat messages"
- "Cancel region"
- "Cancel line"
- "Drag over the page to mark a region."
- "Drag within the selected region to add a line."
- "Line selected."
- "Region selected. Add lines inside it."
- "Select or draw a page region."
- "Suggested layout · {regions} regions · {lines} lines (review before use)"
- "The app closed before the result was saved. Gemini may have received the request."
- "Failed: {reason}"
- "Gemini could not complete this request."
- "This recognition attempt is still running."
- "Failed"
- "Interrupted"
- "In progress"
- "(Text cleared)"
- "Read this page with {model} (paid)"
- "Add a Gemini API key in AI settings"
- "key from GEMINI_API_KEY"
- "key in Windows Credential Manager"
- "Google Gemini ({model}, {where}). Paid: each reading sends the page image to Google and is billed. You confirm every request."
- "No AI system is connected. Open AI settings to add a Gemini API key. Your text and images stay on this device until you send a page."
- "Using GEMINI_API_KEY from the environment."
- "A key is saved in Windows Credential Manager."
- "No key saved yet."
- "Browser preview: start the dev server with GEMINI_API_KEY set to enable reading."
- "about {money}"
- "Known subtotal"
- "price not known for this model"
- "price not known for these models"
- "Comparison failed for all {n} models?"
- "Comparison failed for all {n} models."
- "Project folder"
- "Stored on this device; no project folder connected."
- "Recognition attempts will be kept here."
- "Saved edits and adopted drafts will appear here."
- "not connected"
- "Saved under Attempts."
- "Discard suggested layout"
- "Local storage could not be opened. Check browser storage settings."
- "Create a project"
- "Delete this item?"
- "Keep"
- "Delete project?"
- "Main navigation"
- "About Escript AI"
- "Project and page navigation"
- "Zoom out"
- "Fit image"
- "Zoom in"
- "Editable page regions and lines"

## Source language set

The main app's default interface catalog is defined in `escriptorium/app/escriptorium/settings.py` (`ESC_LANGUAGE_CATALOG` / `ESC_LANGUAGES`) and its Vue message bundle is `escriptorium/front/vue/i18n/messages.js`. The desktop must offer all twelve catalog languages, regardless of a server operator's optional `ESC_LANGUAGES` subset:

| Code | Language | Direction |
|---|---|---|
| en | English | LTR |
| ar | Arabic | RTL |
| hi | Hindi | LTR |
| pl | Polish | LTR |
| it | Italian | LTR |
| es | Spanish | LTR |
| pt | Portuguese | LTR |
| fr | French | LTR |
| de | German | LTR |
| ur | Urdu | RTL |
| tr | Turkish | LTR |
| te | Telugu | LTR |

## Product behavior

- Add a language selector in Settings, with each language named in its own script and a stable code for configuration/support.
- Persist the selected UI language per user on the device and apply it on launch. Switching language updates the interface without changing project data.
- Localize all user-facing UI: navigation, dialogs, buttons, instructions, validation and recovery errors, AI billing/data-transfer confirmations, settings, export/import flows, and help/release content shipped in the app.
- Keep project archival content, transcriptions, page images, model outputs, and exported text untouched by a UI language switch. Do not auto-translate source text.
- Use `Intl` locale-aware date, time, number, and file-size formatting. Keep Unicode normalization and stored project text unchanged.
- Set UI language and direction correctly. Arabic and Urdu use RTL UI layout; use CSS logical properties and verify mirrored navigation/dialog behavior. Keep text-entry direction independent and appropriate to the source script, including mixed-script lines.
- Bundle all locale resources in the installer. Runtime localization must work offline and must not fetch translation services or fonts.
- Port/adapt the main app's existing translations as a starting point, keeping the desktop independent of the parent Vue/Django code. Have a fluent reviewer review terminology and completeness for each language; do not treat a machine-translated catalog as accepted copy.

## Implementation approach

1. ~~Establish locale catalogs and parity checks for bundled desktop/shared labels.~~ Implemented in `app/src/i18n.js`; the audit reports no missing catalog entries.
2. ~~Add saved language preference, locale formatting, RTL behavior, and source-text direction isolation.~~ Implemented.
3. Fluent review of terminology, completeness, and RTL behavior remains.
4. Exercise representative workflows in every locale with AI mocked; no paid calls for localization QA.
5. Keep language choice separate from recognition language/script guidance. Changing UI language must not alter page images, transcription, or stored text.

## Acceptance gate

- All twelve languages appear in the selector and persist across restart.
- Every user-facing screen has complete, reviewed strings; no untranslated-key fallback remains in a release build.
- Arabic and Urdu screens work with correct direction, navigation, dialogs, editable text, selection, and exports.
- Switching languages does not change any project data, source text, line order, AI attempt, or export content.
- Dates, counts, and file sizes format appropriately. The app remains fully usable offline apart from explicitly requested Gemini operations.
- Run a representative workflow in every locale: create/open project, import page, segmentation and line editing, Gemini confirmation disclosure, chat/comparison UI, and export/reopen. Use mocks for AI verification and make no paid calls for localization QA.
