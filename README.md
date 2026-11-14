# ClearingPulse — Hybrid AI Post-Trade Exception & Settlement Triage

**ClearingPulse** is a Hybrid AI post-trade settlement exception triage workstation built for institutional clearing operations teams managing **SWIFT MT548** and **ISO 20022 (`sese.024`)** settlement fails under **EU CSDR Article 7** cash penalty regimes.

---

## 1. Problem Statement: T2S Cut-Offs & CSDR Article 7 Penalties

Under the European Central Securities Depositories Regulation (**CSDR**), unsettled securities transactions in **TARGET2-Securities (T2S)**, **Euroclear**, **Clearstream**, and **SIX SIS** accrue daily cash penalties (typically `0.5–1.0 bps/day`) and face mandatory buy-in escalation if unresolved past intraday DVP cut-offs (`16:00 CET`).

Clearing operations teams face three bottlenecks:
1. **Strict Data Sovereignty**: Raw MT548/`sese.024` messages contain sensitive counterparty BICs, safekeeping accounts, and trader identities that cannot leave the browser unredacted.
2. **Schema Drift & Unmapped Fail Codes**: Counterparty custodians routinely transmit legacy `NORE` codes or truncated `:97A::SAFE//` tags that break rigid rule engines.
3. **High-Latency Cloud Round-Trips**: Routine single-leg partial releases (`LACK` / `PART` / `PREA`) need sub-25ms local triage, while complex 3-leg cross-currency netting breaks benefit from deeper Cloud Gemini reasoning.

---

## 2. Hybrid AI Architecture (`firebase/ai` + Chrome Built-in Gemini Nano)

ClearingPulse isolates all AI routing inside `src/services/aiRouter.ts` and maps its three operator routing modes directly to the **Firebase AI Logic SDK (`InferenceMode`)**:

| ClearingPulse `RoutingMode` | Firebase AI `InferenceMode` | Execution Behavior |
| :--- | :--- | :--- |
| `ONLY_ON_DEVICE` | `InferenceMode.ONLY_ON_DEVICE` | Zero cloud egress. Runs strictly on Chrome Built-in Gemini Nano (with deterministic local engine fallback). |
| `PREFER_ON_DEVICE` | `InferenceMode.PREFER_ON_DEVICE` | Default Hybrid Auto mode. Resolves routine exceptions locally and escalates high-complexity or multi-leg netting chains (`complexity >= complexityThreshold`) via the Zero-Trust Airlock. |
| `PREFER_IN_CLOUD` | `InferenceMode.PREFER_IN_CLOUD` | Forces Cloud Gemini (`gemini-3.5-flash-lite` via `GoogleAIBackend` / server proxy) using PII-redacted payloads, falling back locally if offline. |

Every triage response inspects `result.response.inferenceSource` (`'on_device'` | `'in_cloud'`) and surfaces `ON_DEVICE` vs. `IN_CLOUD`, measured latency (`ms`), local tokens saved, and schema-healing status in the live KPI ribbon.

---

## 3. Core Safeguards

### Zero-Trust Privacy Airlock
Before any payload is eligible for Cloud Gemini escalation:
- Counterparty BICs (e.g., `DEUTDEFFXXX`) are tokenized into `[BIC-MASKED-...]`.
- Safekeeping accounts (e.g., `SAFE-CBF-77419082`) are tokenized into `[ACCT-MASKED-...]`.
- Trader desk emails are tokenized into `[TRADER-PII-...]`.

### Self-Healing Schema Reconciler
Incoming MT548 and ISO 20022 (`sese.024`) payloads with missing tags (`:97A::SAFE//`), `MALFORMED_NULL` accounts, or unmapped `NORE` fail codes are deterministically normalized via `:70E::SPRO` / `<AddtlRsnInf>` narrative parsing before React state updates.

### Firebase Security Stack
- **Firebase App Check** (`firebase/app-check` with `ReCaptchaV3Provider` and `FIREBASE_APPCHECK_DEBUG_TOKEN = true` in development).
- **Firebase Remote Config** (`firebase/remote-config` governing `complexityThreshold`, `marketCloseVolatilityMode`, and `forceLocalPrivacyLock`).
- **Cloud Firestore & Auth** (`firebase-applet-config.json` + hardened `firestore.rules` securing `settlementExceptions`, `triageAuditLogs`, and `remoteConfigPolicies`).

---

## 4. Chrome Built-in AI (Gemini Nano) Setup

To test native on-device Chrome Built-in AI weights alongside ClearingPulse:

1. Open Google Chrome (Dev / Canary / supported desktop release).
2. Navigate to `chrome://flags/#optimization-guide-on-device-model` and set it to **Enabled BypassPerfRequirement**.
3. Navigate to `chrome://flags/#prompt-api-for-gemini-nano` and set it to **Enabled**.
4. Relaunch Chrome and check `chrome://components` for **Optimization Guide On Device Model** download status.

> **Resilience Guarantee**: If local Gemini Nano weights are not yet downloaded in your browser, ClearingPulse automatically engages its deterministic local post-trade engine so `ONLY_ON_DEVICE` and `PREFER_ON_DEVICE` workflows never fail.

---

## 5. Local Setup & Judge Testing Instructions (Web + Chrome Extension)

### Option A — Full-Stack Web Workstation (`http://localhost:3000`)
```bash
# 1. Install dependencies
npm install

# 2. Optional: Set GEMINI_API_KEY in environment for server-side /api/triage/cloud fallback
export GEMINI_API_KEY="your_gemini_api_key"

# 3. Start full-stack Express + Vite workstation on port 3000
npm run dev
```
Open `http://localhost:3000` to inspect the **Executive Web Workstation** (12-column Master-Detail 2x2 CSDR Cut-Off Matrix) or switch to the **380px Side-Panel** dual-surface preview.

### Option B — Unpacked Chrome Extension Side-Panel (`chrome://extensions`)
ClearingPulse ships with Manifest V3 packaging (`public/manifest.json` & `public/background.js`) and auto-detects Chrome Side-Panel mode (`?surface=sidepanel` or viewport `<= 420px`):

1. **Build the unpacked extension bundle**:
   ```bash
   npm run build
   ```
   This compiles the React app and copies `manifest.json` + `background.js` into `dist/`.
2. **Load unpacked into Chrome**:
   Open `chrome://extensions`, toggle **Developer mode** ON, click **Load unpacked**, and select the generated `dist/` folder.
3. **Launch the 380px Side-Panel**:
   Click the **ClearingPulse — Hybrid AI Settlement Triage** icon in the Chrome toolbar to open the side-panel directly alongside any live browser tab.

