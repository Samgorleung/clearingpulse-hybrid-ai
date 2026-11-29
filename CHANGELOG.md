# Changelog

All notable changes to **ClearingPulse** (Hybrid AI Post-Trade Exception & Settlement Triage Workstation) are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.3.4] - 2026-11-29

### Fixed / Upgraded
- **Verified PDF Statement Parsing Model (`server.ts` & `src/components/DetailWorkspacePane.tsx`)**: Switched `/api/triage/pdf` to `'gemini-4-hydrogen'` for reliable structured PDF extraction and updated the upload confirmation message to display `Gemini 4 Hydrogen`.
- **Verified Gemini 3.8 TTS Audio Desk Briefing & WAV Header Guard (`server.ts`, `src/services/aiRouter.ts`, & `src/components/DetailWorkspacePane.tsx`)**: Upgraded `/api/triage/audio` from `'gemini-3.1-flash-tts-preview'` to `'gemini-3.8-flash-lite-tts'`, returned `{ audioBase64, mimeType }`, and added RIFF header inspection that prepends a standard 44-byte WAV header (24 kHz, mono, 16-bit PCM) whenever raw PCM bytes are received while preserving the `window.speechSynthesis` fallback.
- **Unified Client Cloud Model ID (`src/services/aiRouter.ts`)**: Aligned `inCloudParams.model` and telemetry fallback labels to `'gemini-4-hydrogen'`.

## [1.3.3] - 2026-11-28

### Fixed
- **On-Device Gemini Nano 2.5s Inference Timeout Guard (`src/services/aiRouter.ts`)**: Wrapped `model.generateContent()` inside `invokeFirebaseHybridAI()` with a `2500ms` `Promise.race` timeout and timer cleanup so CPU-bound Chrome Nano runs gracefully abort and complete immediately via the local deterministic engine or Cloud Airlock instead of hanging the triage pipeline.

## [1.3.2] - 2026-11-28

### Fixed / Polished
- **Updated Client Fallback Model ID (`src/services/aiRouter.ts`)**: Replaced remaining `'gemini-3.1-flash-lite'` strings with `'gemini-3.5-flash-lite'` across `inCloudParams` and telemetry badges while preserving `'gemini-4-hydrogen'` (`/api/triage/cloud`), `'gemini-3.8-flash'` (`/api/triage/pdf`), and `'gemini-3.1-flash-tts-preview'` (`/api/triage/audio`) in `server.ts`.
- **Zero-Console-Error Audio Briefing & Web Speech Fallback (`server.ts` & `src/components/DetailWorkspacePane.tsx`)**: Updated `/api/triage/audio` to return HTTP `200 OK` with `{ audioBase64: null, fallbackToWebSpeech: true }` when `GEMINI_API_KEY` is absent or TTS generation fails, and hardened local `window.speechSynthesis` fallback and stop/cleanup controls for both `<audio>` and speech synthesis.
- **Asset Cleanup**: Removed unused temporary screenshot assets (`image_39c10b52.png`, `image_50fbbe3a.png`, `image_8418ec67.png`) from `public/assets/aistudio/`.

## [1.3.1] - 2026-11-28

### Added / Improved
- **Stop Audio Desk Briefing Control (`src/components/DetailWorkspacePane.tsx`)**: Added interactive stop playback functionality allowing users to halt active audio desk briefings or speech synthesis at any time via a toggleable **"Stop Audio Desk Briefing"** button with dynamic stop icon.
- **Left-Aligned Multi-Row Action Layout (`src/components/DetailWorkspacePane.tsx`)**: Relocated "Play Audio Desk Briefing", "Upload Statement PDF", and "Export sese.023 XML" buttons to left-aligned wrapping rows (`items-start` and `justify-start`) for optimal UI ergonomics across workstation containers.

## [1.3.0] - 2026-11-28

### Added
- **Audio Desk Briefing via Gemini TTS (`server.ts`, `src/services/aiRouter.ts`, & `src/components/DetailWorkspacePane.tsx`)**: Added a "Play Audio Desk Briefing" button powered by `gemini-3.1-flash-tts-preview` and server endpoint `/api/triage/audio`, generating professional audio speech summaries of settlement exceptions.
- **PDF Settlement Statement Reading (`server.ts`, `src/services/aiRouter.ts`, & `src/components/DetailWorkspacePane.tsx`)**: Added an "Upload Statement PDF" feature powered by `gemini-3.5-flash-lite` and server endpoint `/api/triage/pdf`, extracting structured exception fields from uploaded settlement statement PDFs.
- **Interactive CSDR Penalty Breakdown Charts (`src/components/CsdrPenaltyBreakdownModal.tsx`)**: Added an interactive analytics modal breaking down daily cash penalty exposures across asset classes, ISO fail codes, and CSD venues.
- **Audit Trail History Drawer (`src/components/AuditTrailDrawer.tsx`)**: Added a compliance audit trail drawer reading `triageAuditLogs` from session storage and Firestore, with CSV and JSON export capabilities.
- **ISO 20022 XML sese.023 Cure File Export (`src/components/DetailWorkspacePane.tsx`)**: Added a one-click export button for standards-compliant ISO 20022 `sese.023` settlement instruction and cure XML files.

## [1.2.4] - 2026-11-14

### Added
- **Manifest V3 Chrome Extension Side-Panel Packaging (`public/manifest.json` & `public/background.js`)**: Configured MV3 `sidePanel`, `storage`, and `activeTab` permissions with `side_panel.default_path: "index.html?surface=sidepanel"` and an `onInstalled` background service worker (`chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })`) so `npm run build` produces a ready-to-load unpacked extension in `dist/`.
- **Automatic Side-Panel Surface Detection (`src/App.tsx` & `src/components/ExtensionSidePanelPreview.tsx`)**: Automatically switches `surfaceView` to `'EXTENSION_SIDE_PANEL'` on load when `?surface=sidepanel` is present or `window.innerWidth <= 420`, adapting the layout with an inline trade switcher inside the 380px panel.
- **Hackathon Judge Testing Guide (`README.md`)**: Documented 3-step instructions for testing both the Web Workstation (`npm run dev`) and the unpacked Chrome Extension (`npm run build` -> `chrome://extensions` -> Load unpacked `dist/`).

## [1.2.3] - 2026-11-14

### Fixed
- **Chrome Gemini Nano 4 Schema Sanitizer & React ErrorBoundary (`src/services/aiRouter.ts`, `src/components/DetailWorkspacePane.tsx`, `src/components/ErrorBoundary.tsx`)**: Added `ensureStringArray()` to coerce non-array string/singleton outputs from live Chrome `LanguageModel` / Cloud Gemini responses into safe `string[]` values for `detectCard.healedFieldsLog`, `cureCard.operationalSteps`, and `escalateCard.multiLegResolutionPlan` (fixing `multiLegResolutionPlan.map is not a function`), guarded `.map()` sites with `Array.isArray()`, and wrapped the application in an `ErrorBoundary`.
- **Silenced App Check `exchangeDebugToken` 403 & Remote Config 400 Network Spam (`src/services/firebaseConfig.ts`)**: Explicitly deleted `FIREBASE_APPCHECK_DEBUG_TOKEN` on boot whenever no `recaptchaSiteKey` is present (standby mode) and gated `fetchAndActivate(rc)` behind `VITE_ENABLE_REMOTE_CONFIG_FETCH === 'true'`.
- **Async Chrome Nano Pre-Flight Check (`src/services/aiRouter.ts`)**: Replaced synchronous `'LanguageModel' in self` detection with cached async `checkChromeNanoReady()` (`await LanguageModel.availability() === 'available'`).
- **Hardened `firestore.rules` & Merge Writes (`firestore.rules` & `src/services/firebaseConfig.ts`)**: Fixed the `isValidId()` regex (`^[a-zA-Z0-9_-]+$`), added `allow get: if true;` on `/test/{docId}`, updated client sync calls to use `setDoc(..., { merge: true })`, and redeployed Firestore security rules.
- **Iframe-Safe Clipboard Copy Helper (`src/components/DetailWorkspacePane.tsx`)**: Wrapped `navigator.clipboard.writeText()` in a `try / catch` with hidden `<textarea>` `document.execCommand('copy')` fallback for restricted iframes.

## [1.2.2] - 2026-11-14

### Fixed
- **Firestore `allow get` Pre-Check Rule & Redeployment (`firestore.rules`)**: Updated `allow get` on `/settlementExceptions/{exceptionId}`, `/triageAuditLogs/{logId}`, and `/remoteConfigPolicies/{policyId}` to permit existence checks when `resource == null` (`resource == null || existing().ownerId == request.auth.uid`) and redeployed `firestore.rules` so `getDoc()` before `setDoc()` succeeds without permission errors.
- **Auth Popup Guards & Single-Pass Firestore Error Formatting (`src/services/firebaseConfig.ts`)**: Wrapped `signInWithGoogle()` and `signOutFirebase()` in `try / catch` blocks that gracefully ignore `auth/popup-closed-by-user`, `auth/cancelled-popup-request`, and `auth/popup-blocked`, and prevented `handleFirestoreError()` from double-wrapping errors in `recordTriageAuditLog()`.
- **Zero-Console-Error Cloud Escalation Routing (`src/services/aiRouter.ts` & `server.ts`)**: Restricted client-side `firebase/ai` calls to on-device inference when Chrome's local `LanguageModel` API is ready (or when `VITE_ENABLE_FIREBASE_CLOUD_AI=true`), and updated `/api/triage/cloud` in `server.ts` to return HTTP `200 OK` (`{ status: 'FALLBACK_TO_LOCAL_AIRLOCK', fallbackAvailable: true, result: null }`) instead of `503`/`500` when `GEMINI_API_KEY` is unconfigured.

## [1.2.1] - 2026-11-14

### Fixed
- **Guarded Firebase App Check Initialization**: Removed the hardcoded v2 test key fallback and guarded `initializeAppCheck()` so it only runs when `firebaseAppletConfig.recaptchaSiteKey` (or `VITE_RECAPTCHA_SITE_KEY`) is non-empty or `VITE_ENABLE_APPCHECK_DEBUG === 'true'`, setting `appCheckStatus: 'STANDBY_NO_KEY'` and eliminating `400 Bad Request (appCheck/fetch-status-error)` console errors.
- **Resolved Unhandled Firestore Promise Rejections**: Wrapped `await syncSettlementExceptionStatus(exception)` inside the `try / catch` block in `recordTriageAuditLog()` and attached `.catch()` handlers to `persistRemoteConfigPolicy` and `syncSettlementExceptionStatus` in `src/App.tsx`.
- **Clean Hybrid AI Pre-Flight Check**: Added `isChromeBuiltInAIAvailable()` (`'LanguageModel' in self || 'ai' in self`) pre-flight verification before invoking client-side `firebase/ai` and updated `inCloudParams.model` to `'gemini-3.1-flash-lite'` while keeping `'gemini-4-hydrogen'` in `server.ts` (`/api/triage/cloud`).

## [1.2.0] - 2026-11-14

### Added
- **Firebase AI Logic SDK (`firebase/ai`) Integration**: Wired `getAI`, `getGenerativeModel`, `GoogleAIBackend`, and `InferenceMode` (`ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`, `PREFER_IN_CLOUD`) with `inCloudParams: { model: 'gemini-3.5-flash-lite' }` in `src/services/aiRouter.ts`, reading `result.response.inferenceSource` into `TriageTelemetry`.
- **Firebase App Check & Remote Config**: Initialized `initializeAppCheck` (`ReCaptchaV3Provider` + dev debug token) and `getRemoteConfig` / `fetchAndActivate` defaults (`complexityThreshold: 6`, `marketCloseVolatilityMode: false`, `forceLocalPrivacyLock: false`) in `src/services/firebaseConfig.ts`.
- **Executive `README.md` & Package Metadata**: Restored full repository documentation covering CSDR Art. 7 problem framing, Hybrid AI architecture, Zero-Trust PII Airlock, and `chrome://flags/#optimization-guide-on-device-model` instructions; updated `package.json` to `clearingpulse-hybrid-ai` (`1.2.0`).

## [1.1.1] - 2026-11-14

### Added
- **Automatic AI Studio Firebase Integration**: Provisioned Cloud Firestore (`ai-studio-clearingpulse-2eff7af8-af7e-4f61-87a0-d2fe29298737`) and Firebase Authentication into `firebase-applet-config.json`.
- **Google Sign-In & Live Firestore Sync**: Added Google Sign-In/Sign-Out (`signInWithPopup`) inside the Router & Policy drawer and deployed `firestore.rules` for `settlementExceptions`, `triageAuditLogs`, and `remoteConfigPolicies`.
- **Firestore Diagnostics & Connection Verification**: Added `getDocFromServer` startup verification and structured `handleFirestoreError` telemetry in `src/services/firebaseConfig.ts`.

### Removed
- **Deleted `.env.example`**: Removed manual `VITE_FIREBASE_*` environment variable prompts in favor of zero-config `firebase-applet-config.json` provisioning.

## [1.1.0] - 2026-11-14

### Added
- **12-Column Master-Detail Split Workspace**: Eliminated vertical page scrolling on desktop by locking the Live 2x2 CSDR Cut-Off Matrix in the Left 6-column Master pane and the active trade's 3-Step Triage Pipeline in the Right 6-column Detail pane.
- **Collapsible Router & Remote Config Policy Popover Drawer**: Consolidated Hybrid Routing Mode (`ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`, `PREFER_IN_CLOUD`), Complexity Threshold slider (`1–10`), Market Close Surge toggle, and Zero-Trust Privacy Lock into an on-demand header drawer.
- **Dismissible 3-Step Quick Onboarding Guide**: Added an inline workflow banner guiding operators from Matrix selection (`Step 1`) to On-Device Nano 4 triage (`Step 2`) and Cloud Airlock escalation (`Step 3`).
- **Built-In Changelog & "What's New (v1.1.0)" Modal**: Added `CHANGELOG.md`, `src/data/changelog.ts`, and an interactive release notes modal accessible from the top header bar.
- **Firebase GitHub Handoff Scaffolding**: Added `firebase-blueprint.json`, hardened `firestore.rules` (securing `settlementExceptions`, `triageAuditLogs`, and `remoteConfigPolicies`), and `src/services/firebaseConfig.ts` with modular initialization and graceful local fallback.

### Changed
- **Single Sleek Header Bar & 1-Line KPI Ribbon**: Condensed the previous 4 stacked top control bars into a unified single-row workstation header paired with a compact tabular-numerals KPI ribbon.
- **Collapsible Raw SWIFT / Airlock Comparison Drawer**: Moved the Raw SWIFT MT548 / ISO 20022 (`sese.024`) payload editor and Zero-Trust Airlock comparison into a sleek collapsible drawer inside the Detail pane with one-click `"Apply Cure"` and `"Copy Counterparty Notice"` actions.

## [1.0.0] - 2026-11-14

### Added
- **Initial ClearingPulse Architecture**: Built the core Hybrid AI Post-Trade Exception & Settlement Triage platform for SWIFT MT548 and ISO 20022 (`sese.024`) settlement fails under EU CSDR penalty regimes.
- **Live 2x2 CSDR Cut-Off Matrix**: Plotted 6 realistic post-trade fail scenarios (`LACK`, `MONY`, `PART`, `PREA`, `NORE`, and 3-leg cross-currency netting chains) across T2S cut-off urgency vs. daily CSDR cash penalty exposure.
- **Self-Healing Schema Reconciler**: Deterministically repaired truncated `:97A::SAFE//` fields, missing ISINs/notionals, and unmapped `NORE` codes prior to React state updates.
- **Zero-Trust Privacy Airlock**: Locally tokenized counterparty BICs (`[BIC-MASKED-...]`), safekeeping accounts (`[ACCT-MASKED-...]`), and trader emails (`[TRADER-PII-...]`) before Cloud Gemini 4 Hydrogen escalation.
- **Dual-Surface Chrome Extension Side-Panel Preview**: Added a 380px fixed-width Chrome `sidePanel` simulation alongside a mock T2S / Euroclear web portal.
