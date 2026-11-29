export interface ChangelogSection {
  category: 'New Features' | 'Ergonomics & UI' | 'Architecture & Security';
  items: string[];
}

export interface ChangelogRelease {
  version: string;
  date: string;
  title: string;
  summary: string;
  isLatest?: boolean;
  sections: ChangelogSection[];
}

export const CHANGELOG_RELEASES: ChangelogRelease[] = [
  {
    version: 'v1.3.4',
    date: '2026-11-29',
    title: 'Gemini 4 Hydrogen PDF Parsing & Gemini 3.8 Flash Lite TTS Audio Upgrade',
    summary:
      'Upgraded PDF statement extraction to gemini-4-hydrogen, upgraded Audio Desk Briefings to gemini-3.8-flash-lite-tts with automatic 44-byte WAV RIFF header protection for raw PCM streams, and unified client inCloudParams on gemini-4-hydrogen.',
    isLatest: true,
    sections: [
      {
        category: 'Architecture & Security',
        items: [
          'PDF Extraction Model Upgrade (server.ts & DetailWorkspacePane.tsx): Switched /api/triage/pdf to gemini-4-hydrogen and updated the ingestion feedback banner to Gemini 4 Hydrogen.',
          'Audio Desk Briefing TTS Upgrade (server.ts, aiRouter.ts, & DetailWorkspacePane.tsx): Upgraded /api/triage/audio to gemini-3.8-flash-lite-tts returning { audioBase64, mimeType } and added RIFF WAV header inspection/wrapping (24 kHz mono 16-bit PCM) alongside the local window.speechSynthesis fallback.',
          'Unified Cloud Model Alignment (src/services/aiRouter.ts): Aligned Firebase AI inCloudParams.model and telemetry labels to gemini-4-hydrogen and synced package.json and public/manifest.json to v1.3.4.',
        ],
      },
    ],
  },
  {
    version: 'v1.3.3',
    date: '2026-11-28',
    title: '2.5s On-Device Gemini Nano Timeout Guard',
    summary:
      'Added a 2500ms Promise.race timeout around Firebase AI Logic model.generateContent() so slow CPU-bound Chrome Gemini Nano runs immediately fall back to the deterministic local engine or Cloud Airlock without hanging.',
    isLatest: false,
    sections: [
      {
        category: 'Architecture & Security',
        items: [
          'Inference Timeout Guard (src/services/aiRouter.ts): Wrapped model.generateContent() in invokeFirebaseHybridAI() with a 2500ms Promise.race timeout, timer cleanup, and late-rejection suppression so triage never stalls on CPU-bound laptops.',
          'Synced package.json and public/manifest.json versions to v1.3.3.',
        ],
      },
    ],
  },
  {
    version: 'v1.3.2',
    date: '2026-11-28',
    title: 'Model ID Alignment, Zero-Error Web Speech Audio Fallback & Asset Cleanup',
    summary:
      'Aligned client fallback model IDs to gemini-3.5-flash-lite, eliminated 400/500 console errors on /api/triage/audio with automatic browser Web Speech fallback and clean stop/unmount handling, and removed temporary screenshot assets.',
    isLatest: false,
    sections: [
      {
        category: 'Architecture & Security',
        items: [
          'Model ID Alignment (src/services/aiRouter.ts): Updated remaining gemini-3.1-flash-lite references to gemini-3.5-flash-lite while retaining gemini-4-hydrogen (/api/triage/cloud), gemini-3.8-flash (/api/triage/pdf), and gemini-3.1-flash-tts-preview (/api/triage/audio).',
          'Zero-Error Audio Desk Briefing Fallback (server.ts & DetailWorkspacePane.tsx): Returned HTTP 200 OK { audioBase64: null, fallbackToWebSpeech: true } when TTS is unavailable and hardened stop playback across both HTMLAudioElement and window.speechSynthesis.',
          'Repository Hygiene: Deleted unused temporary images in public/assets/aistudio/ and synced package.json and manifest.json to v1.3.2.',
        ],
      },
    ],
  },
  {
    version: 'v1.3.1',
    date: '2026-11-28',
    title: 'Stop Audio Desk Briefing Control & Left-Aligned Multi-Row Ergonomic Action Layout',
    summary:
      'Added interactive stop playback control for audio briefings ("Stop Audio Desk Briefing") and repositioned all action buttons to clean left-aligned wrapping rows.',
    isLatest: false,
    sections: [
      {
        category: 'Ergonomics & UI',
        items: [
          'Stop Audio Desk Briefing Control: Added instant stop playback functionality allowing users to halt active audio desk briefings or speech synthesis at any time via a toggleable "Stop Audio Desk Briefing" button.',
          'Left-Aligned Multi-Row Action Layout: Relocated action buttons into clean left-aligned wrapping rows (items-start and justify-start) for optimal UI ergonomics.',
        ],
      },
    ],
  },
  {
    version: 'v1.3.0',
    date: '2026-11-28',
    title: 'Gemini 3.1 TTS Audio Briefings, Gemini 3.5 Flash Lite PDF Parsing & CSDR Penalty Analytics',
    summary:
      'Added "Play Audio Desk Briefing" via gemini-3.1-flash-tts-preview, PDF statement parsing via gemini-3.5-flash-lite, interactive CSDR penalty breakdown charts, a triage audit trail history drawer, and ISO 20022 sese.023 XML cure file export.',
    isLatest: false,
    sections: [
      {
        category: 'New Features',
        items: [
          'Audio Desk Briefing (gemini-3.1-flash-tts-preview): Added a "Play Audio Desk Briefing" button on the Detail pane generating executive speech summaries of settlement exceptions.',
          'PDF Settlement Statement Parsing (gemini-3.5-flash-lite): Added an "Upload Statement PDF" button to extract structured settlement exceptions and fail codes from PDF statements.',
          'Interactive CSDR Penalty Breakdown Charts: Added an analytics modal breaking down daily cash penalty exposures across asset classes, ISO fail codes, and CSD venues.',
          'Triage Audit Trail History Drawer: Added a compliance audit log viewer reading triageAuditLogs from session storage and Firestore with CSV/JSON export.',
          'ISO 20022 sese.023 XML Cure File Export: Added a one-click export button generating standards-compliant ISO 20022 sese.023 settlement instruction XML files.',
        ],
      },
    ],
  },
  {
    version: 'v1.2.4',
    date: '2026-11-14',
    title: 'Manifest V3 Chrome Extension Side-Panel Packaging',
    summary:
      'Added full Manifest V3 Chrome Extension Side-Panel packaging (public/manifest.json & public/background.js) plus automatic ?surface=sidepanel and <= 420px viewport detection so dist/ loads directly via chrome://extensions.',
    isLatest: false,
    sections: [
      {
        category: 'New Features',
        items: [
          'Manifest V3 Extension Bundle (public/manifest.json & public/background.js): Configured sidePanel, storage, and activeTab permissions with index.html?surface=sidepanel and openPanelOnActionClick: true on extension install.',
          'Auto-Detect Side-Panel Surface (src/App.tsx & ExtensionSidePanelPreview.tsx): Defaults surfaceView to EXTENSION_SIDE_PANEL when ?surface=sidepanel is detected or window.innerWidth <= 420, complete with an inline compact exception switcher.',
          'Judge Testing Documentation (README.md): Added 3-step Web Workstation and unpacked Chrome Extension loading steps (npm run build -> chrome://extensions -> Load unpacked dist/).',
        ],
      },
    ],
  },
  {
    version: 'v1.2.3',
    date: '2026-11-14',
    title: 'Gemini Nano Schema Sanitizer, App Check 403 Silence & Firestore Merge Hardening',
    summary:
      'Prevented React crashes when live Chrome Gemini Nano 4 returns non-array fields, silenced App Check exchangeDebugToken 403 and Remote Config 400 console spam, added async LanguageModel.availability() pre-flight checks, hardened firestore.rules, and added iframe-safe clipboard fallback.',
    sections: [
      {
        category: 'Architecture & Security',
        items: [
          'Model Output Sanitizer & ErrorBoundary (src/services/aiRouter.ts & DetailWorkspacePane.tsx): Added ensureStringArray() across firebase/ai and /api/triage/cloud responses plus Array.isArray() render guards and a React ErrorBoundary so multiLegResolutionPlan.map can never crash the UI.',
          'App Check & Remote Config Console Silence (src/services/firebaseConfig.ts): Explicitly deleted FIREBASE_APPCHECK_DEBUG_TOKEN in standby mode to stop 403 exchangeDebugToken spam, and gated fetchAndActivate(rc) behind VITE_ENABLE_REMOTE_CONFIG_FETCH=true.',
          'Async Chrome Nano Pre-Flight Check (src/services/aiRouter.ts): Added checkChromeNanoReady() verifying await LanguageModel.availability() === "available" cleanly.',
          'Firestore Rules & Merge Sync (firestore.rules & src/services/firebaseConfig.ts): Fixed isValidId regex (^[a-zA-Z0-9_-]+$), permitted /test/{docId} probe reads, switched client syncs to setDoc(..., { merge: true }), and redeployed rules.',
          'Iframe-Safe Clipboard Fallback (DetailWorkspacePane.tsx): Added try/catch + execCommand textarea fallback for Copy Counterparty Notice and Copy FIN.',
        ],
      },
    ],
  },
  {
    version: 'v1.2.2',
    date: '2026-11-14',
    title: 'Firestore Pre-Check Rule Fix, Auth Popup Guards & Zero-Error Cloud Escalation',
    summary:
      'Fixed Firestore allow get rules for non-existent document pre-checks (resource == null), guarded Google Sign-In popup closures, prevented double Firestore error wrapping, and eliminated 403/503 network console errors during Cloud Airlock escalations.',
    sections: [
      {
        category: 'Architecture & Security',
        items: [
          'Firestore Security Rules (firestore.rules): Updated allow get on settlementExceptions, triageAuditLogs, and remoteConfigPolicies to allow resource == null || existing().ownerId == request.auth.uid and redeployed rules so getDoc() pre-checks succeed prior to setDoc().',
          'Auth Popup & Error Hardening (src/services/firebaseConfig.ts): Wrapped signInWithGoogle() and signOutFirebase() in try/catch blocks ignoring popup-closed/blocked codes and prevented double handleFirestoreError() wrapping in recordTriageAuditLog().',
          'Zero-Error Cloud Escalation (src/services/aiRouter.ts & server.ts): Scoped client-side firebase/ai calls to ready local LanguageModel execution (or VITE_ENABLE_FIREBASE_CLOUD_AI=true) and updated /api/triage/cloud to return HTTP 200 OK with FALLBACK_TO_LOCAL_AIRLOCK when GEMINI_API_KEY is unconfigured.',
        ],
      },
    ],
  },
  {
    version: 'v1.2.1',
    date: '2026-11-14',
    title: 'Zero-Error App Check Guard, Firestore Promise Hardening & AI Pre-Flight Check',
    summary:
      'Eliminated console 400/404 errors by guarding Firebase App Check when no site key is configured (STANDBY_NO_KEY), wrapping Firestore sync calls in full promise catch handlers, and adding a Chrome Built-in AI pre-flight check.',
    sections: [
      {
        category: 'Architecture & Security',
        items: [
          'Guarded Firebase App Check (src/services/firebaseConfig.ts): Removed hardcoded reCAPTCHA v2 test key and restricted initializeAppCheck() to non-empty site keys or VITE_ENABLE_APPCHECK_DEBUG=true, reporting STANDBY_NO_KEY otherwise.',
          'Firestore Promise Hardening (src/services/firebaseConfig.ts & src/App.tsx): Moved syncSettlementExceptionStatus inside the try/catch block of recordTriageAuditLog and attached .catch() handlers to all UI sync triggers.',
          'Clean Hybrid AI Pre-Flight Check (src/services/aiRouter.ts): Added isChromeBuiltInAIAvailable() pre-flight detection and aligned inCloudParams.model to gemini-3.1-flash-lite with server-side gemini-4-hydrogen escalation.',
        ],
      },
    ],
  },
  {
    version: 'v1.2.0',
    date: '2026-11-14',
    title: 'Firebase AI Logic SDK, App Check, Remote Config & Executive README',
    summary:
      'Upgraded Hybrid AI routing to use the official Firebase AI Logic SDK (firebase/ai) with InferenceMode mapping, Firebase App Check protection, Remote Config defaults, and full repository documentation.',
    sections: [
      {
        category: 'Architecture & Security',
        items: [
          'Firebase AI Logic SDK (src/services/aiRouter.ts): Integrated getAI, getGenerativeModel, GoogleAIBackend, and InferenceMode (ONLY_ON_DEVICE, PREFER_ON_DEVICE, PREFER_IN_CLOUD) with gemini-3.5-flash-lite cloud fallback and result.response.inferenceSource telemetry.',
          'Firebase App Check (src/services/firebaseConfig.ts): Initialized ReCaptchaV3Provider with development debug token support and exposed appCheckReady status.',
          'Firebase Remote Config (src/services/firebaseConfig.ts): Configured getRemoteConfig and fetchAndActivate with defaults for complexityThreshold (6), marketCloseVolatilityMode (false), and forceLocalPrivacyLock (false).',
        ],
      },
      {
        category: 'New Features',
        items: [
          'Restored Executive README.md: Documented T2S/CSDR Art. 7 problem statement, Hybrid AI routing, Zero-Trust PII Airlock, and Chrome Built-in AI setup flags (chrome://flags/#optimization-guide-on-device-model).',
          'Updated package.json metadata to clearingpulse-hybrid-ai v1.2.0.',
        ],
      },
    ],
  },
  {
    version: 'v1.1.1',
    date: '2026-11-14',
    title: 'Automatic AI Studio Firebase Integration & Rule Deployment',
    summary:
      'Replaced manual environment variable configuration with AI Studio automatic Firebase provisioning (firebase-applet-config.json), deployed hardened Firestore security rules, and added Google Sign-In for live Firestore sync.',
    sections: [
      {
        category: 'Architecture & Security',
        items: [
          'Provisioned Cloud Firestore (ai-studio-clearingpulse-2eff7af8-af7e-4f61-87a0-d2fe29298737) and Firebase Auth into firebase-applet-config.json.',
          'Deployed hardened firestore.rules protecting settlementExceptions, triageAuditLogs, and remoteConfigPolicies.',
          'Deleted .env.example to eliminate manual environment variable setup prompts while preserving local fallback when signed out.',
        ],
      },
      {
        category: 'New Features',
        items: [
          'Added Google Sign-In / Sign-Out (signInWithPopup) inside the Router & Policy popover drawer to activate live Firestore sync.',
          'Added getDocFromServer boot verification and structured handleFirestoreError diagnostics in src/services/firebaseConfig.ts.',
        ],
      },
    ],
  },
  {
    version: 'v1.1.0',
    date: '2026-11-14',
    title: 'Split-Pane Ergonomics, Policy Drawer & Firebase Handoff',
    summary:
      'Redesigned the workstation around a zero-scroll 12-column Master-Detail split layout, consolidated header governance controls, and added production-ready Firebase Firestore & Remote Config scaffolding.',
    sections: [
      {
        category: 'Ergonomics & UI',
        items: [
          '12-Column Master-Detail Split Workspace: Left 6 columns hold the Live 2x2 CSDR Cut-Off Matrix; Right 6 columns render the active trade’s 3-Step Pipeline and payload drawer without vertical scrolling.',
          'Single Sleek Header Bar + 1-Line KPI Ribbon: Condensed the previous 4 stacked bars into a unified header with a compact tabular-numerals telemetry ribbon.',
          'Collapsible Router & Remote Config Policy Drawer: Moved Hybrid Inference Mode toggles, Complexity Threshold slider (1–10), Market Close Surge, and Privacy Lock into an on-demand popover drawer.',
          'Dismissible 3-Step Quick Onboarding Guide: Added a top workflow strip guiding operators from Matrix Selection → On-Device Nano 4 Triage → Cloud Airlock Escalation.',
        ],
      },
      {
        category: 'New Features',
        items: [
          'Interactive Changelog & "What’s New" Modal: Wired version history from src/data/changelog.ts alongside root CHANGELOG.md.',
          'One-Click Detail Actions: Streamlined "Apply Cure" and "Copy Counterparty Notice" controls directly inside the 3-step stepper.',
          'Collapsible Raw SWIFT MT548 / Airlock Comparison Drawer: Inspect raw vs. tokenized payloads side-by-side or paste custom sese.024 / MT548 drift messages inside the Detail pane.',
        ],
      },
      {
        category: 'Architecture & Security',
        items: [
          'Firebase GitHub Handoff Scaffolding: Generated firebase-blueprint.json and hardened firestore.rules securing settlementExceptions, triageAuditLogs, and remoteConfigPolicies.',
          'Modular Firebase Client (src/services/firebaseConfig.ts): Graceful local fallback keeps AI Studio preview and cloned local environments running zero-config when Firebase env keys are absent.',
        ],
      },
    ],
  },
  {
    version: 'v1.0.0',
    date: '2026-11-14',
    title: 'Initial Hybrid AI Post-Trade Triage Workstation',
    summary:
      'Launched ClearingPulse for SWIFT MT548 and ISO 20022 (sese.024) settlement exception triage under EU CSDR cash penalty regimes.',
    sections: [
      {
        category: 'New Features',
        items: [
          'Live 2x2 CSDR Cut-Off Matrix plotting T2S DVP cut-off urgency against daily EUR cash penalty exposure across 6 realistic settlement fail scenarios.',
          '3-Step "Detect, Cure, Escalate" pipeline pairing On-Device Gemini Nano 4 classification with Cloud Gemini 4 Hydrogen escalation.',
          'Dual-Surface Mode switching between Executive Web Workstation and a 380px Chrome Extension Side-Panel split preview.',
        ],
      },
      {
        category: 'Architecture & Security',
        items: [
          'Self-Healing Schema Reconciler repairing truncated :97A::SAFE// fields and unmapped NORE fail codes prior to UI state updates.',
          'Zero-Trust Privacy Airlock masking counterparty BICs, safekeeping accounts, and trader emails before any cloud model call.',
        ],
      },
    ],
  },
];
