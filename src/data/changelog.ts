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
    version: 'v1.1.1',
    date: '2026-11-14',
    title: 'Automatic AI Studio Firebase Integration & Rule Deployment',
    summary:
      'Replaced manual environment variable configuration with AI Studio automatic Firebase provisioning (firebase-applet-config.json), deployed hardened Firestore security rules, and added Google Sign-In for live Firestore sync.',
    isLatest: true,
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
