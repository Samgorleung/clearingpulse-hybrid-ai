import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // Server-side Cloud Gemini Escalation & Triage Endpoint
  app.post('/api/triage/cloud', async (req, res) => {
    const startTime = Date.now();
    try {
      const {
        redactedException,
        redactedPayload,
        complexityScore,
        marketCloseVolatilityMode,
      } = req.body;

      if (!redactedException || !redactedPayload) {
        res.status(400).json({ error: 'Missing redactedException or redactedPayload' });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(200).json({
          status: 'FALLBACK_TO_LOCAL_AIRLOCK',
          fallbackAvailable: true,
          result: null,
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = `You are a Principal Post-Trade Clearing & CSDR Settlement Operations Architect analyzing a PII-scrubbed SWIFT MT548 / ISO 20022 (sese.024) settlement exception.
All sensitive counterparty BICs and safekeeping accounts have already been tokenized by the local Zero-Trust Privacy Airlock. Preserve the exact tokenized placeholders (such as [BIC-MASKED-...] and [ACCT-MASKED-...]) in your output so the local browser airlock can re-hydrate them if needed.

Exception Metadata:
- Trade Reference: ${redactedException.tradeRef}
- ISIN / Ticker: ${redactedException.isin} (${redactedException.ticker})
- Notional: ${redactedException.notionalCurrency} ${redactedException.notionalAmount.toLocaleString()}
- ISO Fail Code: ${redactedException.isoFailCode}
- Hours to T2S Cut-Off: ${redactedException.hoursToCutOff}h
- CSDR Daily Cash Penalty: EUR ${redactedException.csdrDailyPenaltyEur.toLocaleString()}/day
- Multi-Leg Netting Chain: ${redactedException.isMultiLegNetting ? 'YES (Complex Cross-Currency / Linked Settlement)' : 'NO (Single Bilateral Instruction)'}
- Market Close Volatility Mode: ${marketCloseVolatilityMode ? 'ACTIVE' : 'STANDARD'}
- Computed Complexity Score: ${complexityScore}/10

Tokenized Raw Payload:
${redactedPayload}

Provide a structured 3-Step Post-Trade Triage & Resolution plan in JSON matching the requested schema. Keep explanations concise, institutional, and operationally actionable for T2S / Euroclear / Clearstream operations.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectCard: {
                type: Type.OBJECT,
                properties: {
                  isoFailCode: { type: Type.STRING },
                  failCategoryTitle: { type: Type.STRING },
                  plainEnglishCause: { type: Type.STRING },
                  csdrRegimeImpact: { type: Type.STRING },
                  confidenceScore: { type: Type.NUMBER },
                },
                required: [
                  'isoFailCode',
                  'failCategoryTitle',
                  'plainEnglishCause',
                  'csdrRegimeImpact',
                  'confidenceScore',
                ],
              },
              cureCard: {
                type: Type.OBJECT,
                properties: {
                  recommendedActionTitle: { type: Type.STRING },
                  operationalSteps: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  swiftCommandSnippet: { type: Type.STRING },
                  estimatedPenaltySavingsEur: { type: Type.NUMBER },
                  settlementProbabilityGainPct: { type: Type.NUMBER },
                },
                required: [
                  'recommendedActionTitle',
                  'operationalSteps',
                  'swiftCommandSnippet',
                  'estimatedPenaltySavingsEur',
                  'settlementProbabilityGainPct',
                ],
              },
              escalateCard: {
                type: Type.OBJECT,
                properties: {
                  escalationLevel: { type: Type.STRING },
                  counterpartyNoticeSubject: { type: Type.STRING },
                  bilateralSettlementNotice: { type: Type.STRING },
                  multiLegResolutionPlan: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  regulatoryCitation: { type: Type.STRING },
                },
                required: [
                  'escalationLevel',
                  'counterpartyNoticeSubject',
                  'bilateralSettlementNotice',
                  'multiLegResolutionPlan',
                  'regulatoryCitation',
                ],
              },
            },
            required: ['detectCard', 'cureCard', 'escalateCard'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const latencyMs = Date.now() - startTime;

      res.json({
        result: parsed,
        serverLatencyMs: latencyMs,
        modelUsed: 'gemini-4-hydrogen',
      });
    } catch (error: any) {
      console.warn('Cloud Gemini triage fallback triggered:', error?.message || error);
      res.status(200).json({
        status: 'FALLBACK_TO_LOCAL_AIRLOCK',
        fallbackAvailable: true,
        result: null,
      });
    }
  });

  // Audio Desk Briefing Endpoint via gemini-3.8-flash-lite-tts
  app.post('/api/triage/audio', async (req, res) => {
    try {
      const { exceptionText, actionText } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(200).json({
          audioBase64: null,
          mimeType: null,
          fallbackToWebSpeech: true,
        });
        return;
      }
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const promptText = `Provide a professional 25-second executive post-trade desk briefing for senior traders: ${exceptionText}. Recommended action: ${actionText}. Speak clearly, authoritatively, and concisely.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: promptText,
                speechMetadata: { style: 'Professional senior post-trade clearing desk anchor' },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const inlineAudio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      const base64Audio = inlineAudio?.data;
      const mimeType = inlineAudio?.mimeType || 'audio/wav';
      if (!base64Audio) {
        res.status(200).json({
          audioBase64: null,
          mimeType: null,
          fallbackToWebSpeech: true,
        });
        return;
      }
      res.status(200).json({
        audioBase64: base64Audio,
        mimeType,
        fallbackToWebSpeech: false,
      });
    } catch (err: any) {
      console.warn('Audio TTS fallback triggered:', err?.message || err);
      res.status(200).json({
        audioBase64: null,
        mimeType: null,
        fallbackToWebSpeech: true,
      });
    }
  });

  // PDF Settlement Statement Parsing Endpoint via gemini-4-hydrogen
  app.post('/api/triage/pdf', async (req, res) => {
    try {
      const { base64Pdf } = req.body;
      if (!base64Pdf) {
        res.status(400).json({ error: 'Missing base64Pdf' });
        return;
      }
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(400).json({ error: 'Gemini API key not configured' });
        return;
      }
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: base64Pdf,
            },
          },
          {
            text: 'Extract the primary post-trade settlement exception or fail notice details from this PDF statement. Return strictly valid JSON matching the schema.',
          },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tradeRef: { type: Type.STRING },
              isin: { type: Type.STRING },
              ticker: { type: Type.STRING },
              notionalAmount: { type: Type.NUMBER },
              notionalCurrency: { type: Type.STRING },
              isoFailCode: { type: Type.STRING },
              hoursToCutOff: { type: Type.NUMBER },
              csdrDailyPenaltyEur: { type: Type.NUMBER },
              safekeepingAccount: { type: Type.STRING },
              counterpartyBic: { type: Type.STRING },
              rawSwiftPayload: { type: Type.STRING },
            },
            required: [
              'tradeRef',
              'isin',
              'ticker',
              'notionalAmount',
              'notionalCurrency',
              'isoFailCode',
              'hoursToCutOff',
              'csdrDailyPenaltyEur',
              'safekeepingAccount',
              'counterpartyBic',
              'rawSwiftPayload',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ exception: parsed });
    } catch (err: any) {
      console.warn('PDF parsing error:', err?.message || err);
      res.status(500).json({ error: err?.message || 'PDF parsing failed' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ClearingPulse server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
