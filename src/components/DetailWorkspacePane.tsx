import React, { useState, useEffect, useRef } from 'react';
import { TradeException, TriageResult } from '../types/settlement';
import { CORRUPTED_SAMPLE_PAYLOAD } from '../data/scenarios';
import {
  scrubPayloadForCloudAirlock,
  generateAudioDeskBriefing,
  parsePdfStatement,
} from '../services/aiRouter';
import {
  Cpu,
  Cloud,
  CheckCircle2,
  Copy,
  ShieldAlert,
  Wrench,
  ChevronDown,
  ChevronRight,
  FileCode,
  Shield,
  Play,
  ArrowRight,
  Volume2,
  Upload,
  Loader2,
  Square,
} from 'lucide-react';

interface DetailWorkspacePaneProps {
  exception: TradeException;
  triageResult: TriageResult | null;
  isTriaging: boolean;
  onExecuteCure: (exceptionId: string, savingsEur: number) => void;
  onEscalateToCloud: (exception: TradeException) => void;
  onIngestCustomPayload: (rawText: string) => void;
}

export const DetailWorkspacePane: React.FC<DetailWorkspacePaneProps> = ({
  exception,
  triageResult,
  isTriaging,
  onExecuteCure,
  onEscalateToCloud,
  onIngestCustomPayload,
}) => {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 'ALL'>('ALL');
  const [payloadDrawerOpen, setPayloadDrawerOpen] = useState(false);
  const [rawInput, setRawInput] = useState(exception.rawSwiftPayload);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [copiedSwift, setCopiedSwift] = useState(false);
  const [ingestFeedback, setIngestFeedback] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const stopActiveAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setAudioLoading(false);
  };

  useEffect(() => {
    return () => {
      stopActiveAudio();
    };
  }, [exception.id]);

  const ensureWavAudioBytes = (
    rawBytes: Uint8Array,
    mimeType?: string
  ): Uint8Array<ArrayBuffer> => {
    const hasRiffHeader =
      rawBytes.length >= 4 &&
      rawBytes[0] === 0x52 && // R
      rawBytes[1] === 0x49 && // I
      rawBytes[2] === 0x46 && // F
      rawBytes[3] === 0x46;   // F

    const lowerMime = (mimeType || '').toLowerCase();
    const isRawPcmMime =
      lowerMime.includes('audio/l16') || lowerMime.includes('audio/pcm');

    if (hasRiffHeader && !isRawPcmMime) {
      const copy = new Uint8Array(new ArrayBuffer(rawBytes.byteLength));
      copy.set(rawBytes);
      return copy;
    }

    // Prepend standard 44-byte WAV RIFF header (24000 Hz, 1 channel, 16-bit PCM)
    const sampleRate = 24000;
    const numChannels = 1;
    const bitsPerSample = 16;
    const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
    const blockAlign = numChannels * (bitsPerSample / 8);
    const dataSize = rawBytes.byteLength;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    const writeAscii = (offset: number, value: string) => {
      for (let i = 0; i < value.length; i++) {
        view.setUint8(offset + i, value.charCodeAt(i));
      }
    };

    writeAscii(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeAscii(8, 'WAVE');
    writeAscii(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitsPerSample, true);
    writeAscii(36, 'data');
    view.setUint32(40, dataSize, true);

    const wavBytes = new Uint8Array(buffer);
    wavBytes.set(rawBytes, 44);
    return wavBytes;
  };

  const handlePlayAudioBriefing = async () => {
    if (isPlayingAudio) {
      stopActiveAudio();
      return;
    }

    if (audioLoading || !triageResult) return;
    setAudioLoading(true);
    try {
      const audioPayload = await generateAudioDeskBriefing(
        triageResult.detectCard.plainEnglishCause,
        triageResult.cureCard.recommendedActionTitle
      );
      setAudioLoading(false);
      if (audioPayload?.audioBase64) {
        const binaryString = atob(audioPayload.audioBase64);
        const len = binaryString.length;
        const rawBytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          rawBytes[i] = binaryString.charCodeAt(i);
        }
        const wavBytes = ensureWavAudioBytes(rawBytes, audioPayload.mimeType);
        const blob = new Blob([wavBytes], { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(blob);
        audioUrlRef.current = audioUrl;
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        audio.onended = () => {
          stopActiveAudio();
        };
        audio.onerror = () => {
          stopActiveAudio();
        };
        setIsPlayingAudio(true);
        await audio.play();
        return;
      }
    } catch {
      stopActiveAudio();
    }

    setAudioLoading(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const briefingText = `ClearingPulse Desk Briefing. Trade reference ${exception.tradeRef} on ${exception.ticker}. ${triageResult.detectCard.plainEnglishCause}. Recommended action: ${triageResult.cureCard.recommendedActionTitle}. Daily CSDR penalty exposure is ${exception.csdrDailyPenaltyEur.toLocaleString()} Euros per day.`;
      const utterance = new SpeechSynthesisUtterance(briefingText);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      utterance.onend = () => {
        setIsPlayingAudio(false);
      };
      utterance.onerror = () => {
        setIsPlayingAudio(false);
      };
      setIsPlayingAudio(true);
      window.speechSynthesis.speak(utterance);
    } else {
      setIsPlayingAudio(false);
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64String = (reader.result as string)?.split(',')[1];
        if (base64String) {
          const parsedException = await parsePdfStatement(base64String);
          if (parsedException) {
            onIngestCustomPayload(parsedException.rawSwiftPayload);
            setIngestFeedback(`Parsed PDF settlement statement successfully via Gemini 4 Hydrogen.`);
          }
        }
        setPdfLoading(false);
      };
      reader.readAsDataURL(file);
    } catch {
      setPdfLoading(false);
    }
  };

  const handleExportSese023Xml = () => {
    const timestamp = new Date().toISOString();
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:sese.023.001.11" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <SctiesSttlmTxInstr>
    <TxId>
      <AcctOwnrTxId>${exception.tradeRef}-CURE-INTR</AcctOwnrTxId>
      <PrcgId>CP-AI-TRIAGE-${exception.id}</PrcgId>
    </TxId>
    <SttlmParams>
      <SttlmDt>
        <Dt>${timestamp.split('T')[0]}</Dt>
      </SttlmDt>
      <SttlmSvc>CSDR</SttlmSvc>
    </SttlmParams>
    <TradDtls>
      <FinInstrmId>
        <ISIN>${exception.isin}</ISIN>
        <Desc>${exception.ticker}</Desc>
      </FinInstrmId>
      <SttlmAmt Ccy="${exception.notionalCurrency}">
        <TtlAmt>${exception.notionalAmount.toFixed(2)}</TtlAmt>
      </SttlmAmt>
      <SfkpgAcct>
        <Id>${exception.safekeepingAccount}</Id>
      </SfkpgAcct>
    </TradDtls>
    <CureInstr>
      <ActionCd>${cureCard.actionCode}</ActionCd>
      <Desc>${cureCard.recommendedActionTitle}</Desc>
      <SwiftSnippet>${cureCard.swiftCommandSnippet}</SwiftSnippet>
    </CureInstr>
  </SctiesSttlmTxInstr>
</Document>`;

    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `sese_023_cure_${exception.tradeRef}.xml`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  useEffect(() => {
    setRawInput(exception.rawSwiftPayload);
  }, [exception.id, exception.rawSwiftPayload]);

  const airlockPreview = scrubPayloadForCloudAirlock({
    ...exception,
    rawSwiftPayload: rawInput,
  });

  if (isTriaging || !triageResult) {
    return (
      <div className="flex h-full flex-col rounded-xl border border-slate-800 bg-slate-900/40 p-5">
        <div className="space-y-4 animate-pulse">
          <div className="h-6 w-2/3 rounded bg-slate-800" />
          <div className="h-28 rounded-lg bg-slate-900 border border-slate-800" />
          <div className="h-28 rounded-lg bg-slate-900 border border-slate-800" />
          <div className="h-28 rounded-lg bg-slate-900 border border-slate-800" />
        </div>
      </div>
    );
  }

  const { detectCard, cureCard, escalateCard, telemetry } = triageResult;
  const isCured = exception.status === 'CURE_STAGED' || exception.status === 'RESOLVED';

  const copyTextSafely = async (text: string): Promise<void> => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
      }
    } catch {
      // Fallback to execCommand inside restricted iframes
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    } catch {
      // Ignore if clipboard blocked by browser sandbox
    }
  };

  const handleCopyNotice = () => {
    void copyTextSafely(
      `Subject: ${escalateCard.counterpartyNoticeSubject}\n\n${escalateCard.bilateralSettlementNotice}`
    );
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2000);
  };

  const handleCopySwift = () => {
    void copyTextSafely(cureCard.swiftCommandSnippet);
    setCopiedSwift(true);
    setTimeout(() => setCopiedSwift(false), 2000);
  };

  const handleLoadCorruptedSample = () => {
    setRawInput(CORRUPTED_SAMPLE_PAYLOAD);
    setPayloadDrawerOpen(true);
    setIngestFeedback('Loaded malformed NORE / NULL_CORRUPT drift payload. Click "Ingest & Self-Heal" to run reconciler.');
  };

  const handleIngest = () => {
    if (!rawInput.trim()) return;
    onIngestCustomPayload(rawInput);
    setIngestFeedback('Payload parsed, self-healed locally, and loaded into Detail pane.');
    setTimeout(() => setIngestFeedback(null), 4000);
  };

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-800 bg-slate-900/40 p-4 space-y-3">
      {/* Active Trade Header + One-Click Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
            <span className="text-sm font-bold text-slate-100">{exception.ticker}</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-slate-300">{exception.tradeRef}</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-slate-400">{exception.isin}</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-rose-400 font-semibold">
              €{exception.csdrDailyPenaltyEur.toLocaleString()}/day
            </span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
            <span className={telemetry.inferenceSource === 'IN_CLOUD' ? 'text-sky-400' : 'text-emerald-400'}>
              {telemetry.modelUsed} ({telemetry.latencyMs}ms)
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate max-w-[340px]">{telemetry.routingReason}</span>
          </div>
        </div>

        {/* One-Click Primary Actions */}
        <div className="flex flex-col items-start gap-2 shrink-0 max-w-full">
          <div className="flex flex-wrap items-center gap-2 justify-start">
            <button
              type="button"
              onClick={() =>
                onExecuteCure(exception.id, cureCard.estimatedPenaltySavingsEur)
              }
              disabled={isCured}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                isCured
                  ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-default'
                  : 'bg-emerald-600 text-white hover:bg-emerald-500'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isCured
                ? `Cure Applied (-€${cureCard.estimatedPenaltySavingsEur.toLocaleString()}/d)`
                : `Apply Cure (-€${cureCard.estimatedPenaltySavingsEur.toLocaleString()}/d)`}
            </button>

            <button
              type="button"
              onClick={handleCopyNotice}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-600 hover:text-white whitespace-nowrap transition-colors"
            >
              <Copy className="h-3.5 w-3.5" />
              {copiedNotice ? 'Copied Notice' : 'Copy Counterparty Notice'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 justify-start">
            {/* Play/Stop Audio Desk Briefing (Gemini 3.1 Flash TTS Preview) */}
            <button
              type="button"
              onClick={handlePlayAudioBriefing}
              disabled={audioLoading}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                isPlayingAudio
                  ? 'border-rose-500/60 bg-rose-500/20 text-rose-300 animate-pulse hover:bg-rose-500/30'
                  : 'border-purple-500/40 bg-purple-500/15 text-purple-200 hover:bg-purple-500/25 hover:border-purple-500'
              }`}
            >
              {audioLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-purple-400" />
              ) : isPlayingAudio ? (
                <Square className="h-3.5 w-3.5 fill-current text-rose-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-purple-400" />
              )}
              {audioLoading
                ? 'Generating Audio...'
                : isPlayingAudio
                ? 'Stop Audio Desk Briefing'
                : 'Play Audio Desk Briefing'}
            </button>

            {/* Upload Settlement Statement PDF (Gemini 3.8 Flash) */}
            <label className="flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 hover:border-sky-500 cursor-pointer whitespace-nowrap transition-colors">
              {pdfLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
              ) : (
                <Upload className="h-3.5 w-3.5 text-sky-400" />
              )}
              <span>{pdfLoading ? 'Reading PDF...' : 'Upload Statement PDF'}</span>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handlePdfUpload}
                disabled={pdfLoading}
                className="hidden"
              />
            </label>

            {/* Export ISO 20022 sese.023 XML Cure File */}
            <button
              type="button"
              onClick={handleExportSese023Xml}
              className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 hover:border-emerald-500 whitespace-nowrap transition-colors"
            >
              <FileCode className="h-3.5 w-3.5 text-emerald-400" />
              <span>Export sese.023 XML</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stepper Filter Tabs: 1 -> 2 -> 3 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setActiveStep('ALL')}
            className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap transition-colors ${
              activeStep === 'ALL'
                ? 'bg-slate-800 text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Steps (1 → 2 → 3)
          </button>
          <button
            type="button"
            onClick={() => setActiveStep(1)}
            className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap transition-colors ${
              activeStep === 1
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            1. Detect
          </button>
          <button
            type="button"
            onClick={() => setActiveStep(2)}
            className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap transition-colors ${
              activeStep === 2
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            2. Cure
          </button>
          <button
            type="button"
            onClick={() => setActiveStep(3)}
            className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap transition-colors ${
              activeStep === 3
                ? 'bg-sky-500/20 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            3. Escalate
          </button>
        </div>

        <button
          type="button"
          onClick={handleLoadCorruptedSample}
          className="flex items-center gap-1 text-[11px] font-medium text-amber-300 hover:text-amber-200 whitespace-nowrap"
        >
          <Wrench className="h-3 w-3" />
          Test NORE Drift Sample
        </button>
      </div>

      {/* (A) 3-Step Detect, Cure, Escalate Pipeline */}
      <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[430px] pr-0.5">
        {/* STEP 1: DETECT */}
        {(activeStep === 'ALL' || activeStep === 1) && (
          <article className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 font-mono text-[11px] font-bold text-emerald-400">
                  1
                </span>
                <h3 className="text-xs font-semibold text-emerald-400">
                  Detect — On-Device Gemini Nano 4 ({detectCard.isoFailCode})
                </h3>
              </div>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {detectCard.confidenceScore}% conf · {detectCard.schemaHealed ? 'Self-Healed' : 'Clean Schema'}
              </span>
            </div>

            <div className="text-xs font-semibold text-slate-100">
              {detectCard.failCategoryTitle}
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              {detectCard.plainEnglishCause}
            </p>

            {detectCard.schemaHealed &&
              Array.isArray(detectCard.healedFieldsLog) &&
              detectCard.healedFieldsLog.length > 0 && (
              <div className="rounded border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] font-mono text-amber-200 space-y-0.5">
                {detectCard.healedFieldsLog.map((log, i) => (
                  <div key={i}>• {log}</div>
                ))}
              </div>
            )}
          </article>
        )}

        {/* STEP 2: CURE */}
        {(activeStep === 'ALL' || activeStep === 2) && (
          <article className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 font-mono text-[11px] font-bold text-emerald-400">
                  2
                </span>
                <h3 className="text-xs font-semibold text-emerald-400">
                  Cure — Local Deterministic Fix
                </h3>
              </div>
              <span className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                Save €{cureCard.estimatedPenaltySavingsEur.toLocaleString()}/day
              </span>
            </div>

            <div className="text-xs font-semibold text-slate-100">
              {cureCard.recommendedActionTitle}
            </div>

            <ol className="space-y-1 text-xs text-slate-300 list-decimal list-inside">
              {(Array.isArray(cureCard.operationalSteps)
                ? cureCard.operationalSteps
                : []
              ).map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>

            <div className="rounded border border-slate-800 bg-slate-900/90 p-2.5">
              <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Outbound MT548 Cure Snippet</span>
                <button
                  type="button"
                  onClick={handleCopySwift}
                  className="flex items-center gap-1 text-slate-300 hover:text-white"
                >
                  <Copy className="h-3 w-3" />
                  {copiedSwift ? 'Copied' : 'Copy FIN'}
                </button>
              </div>
              <pre className="overflow-x-auto font-mono text-[11px] text-emerald-300">
                {cureCard.swiftCommandSnippet}
              </pre>
            </div>
          </article>
        )}

        {/* STEP 3: ESCALATE */}
        {(activeStep === 'ALL' || activeStep === 3) && (
          <article className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/20 font-mono text-[11px] font-bold text-sky-400">
                  3
                </span>
                <h3 className="text-xs font-semibold text-sky-400">
                  Escalate — Cloud Gemini 4 Hydrogen via Zero-Trust Airlock
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onEscalateToCloud(exception)}
                className="flex items-center gap-1 rounded border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-300 hover:bg-sky-500/25 transition-colors"
              >
                <Cloud className="h-3 w-3" />
                {telemetry.inferenceSource === 'IN_CLOUD'
                  ? 'Re-Run Cloud'
                  : 'Escalate via Airlock'}
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            {escalateCard.cloudBlockedByPolicy && (
              <div className="rounded border border-amber-500/40 bg-amber-500/10 p-2 text-[11px] text-amber-200 flex items-start gap-2">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>{escalateCard.cloudBlockReason}</span>
              </div>
            )}

            <div className="text-xs font-semibold text-slate-100">
              {escalateCard.counterpartyNoticeSubject}
            </div>

            <pre className="max-h-28 overflow-y-auto whitespace-pre-wrap rounded border border-slate-800 bg-slate-900/90 p-2.5 font-mono text-[11px] leading-relaxed text-slate-200">
              {escalateCard.bilateralSettlementNotice}
            </pre>

            <ul className="space-y-1 text-[11px] text-slate-400">
              {(Array.isArray(escalateCard.multiLegResolutionPlan)
                ? escalateCard.multiLegResolutionPlan
                : []
              ).map((step, i) => (
                <li key={i}>• {step}</li>
              ))}
            </ul>
          </article>
        )}
      </div>

      {/* (B) Collapsible Raw SWIFT MT548 / Airlock Payload Comparison Drawer */}
      <div className="border-t border-slate-800 pt-2.5">
        <button
          type="button"
          onClick={() => setPayloadDrawerOpen((open) => !open)}
          aria-expanded={payloadDrawerOpen}
          className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-700 transition-colors"
        >
          <span className="flex items-center gap-2">
            {payloadDrawerOpen ? (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            )}
            <FileCode className="h-3.5 w-3.5 text-emerald-400" />
            <span>Raw SWIFT MT548 / Airlock Payload Comparison Drawer</span>
          </span>
          <span className="font-mono text-[11px] text-emerald-400">
            {airlockPreview.piiScrubbedCount} PII tokens masked
          </span>
        </button>

        {payloadDrawerOpen && (
          <div className="mt-2.5 space-y-2.5 rounded-lg border border-slate-800 bg-slate-950 p-3">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {/* Raw Unscrubbed Input */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>Raw Local Payload (Editable / Paste)</span>
                  <span>
                    {rawInput.trim().startsWith('<') ? 'sese.024 XML' : 'FIN MT548'}
                  </span>
                </div>
                <textarea
                  value={rawInput}
                  onChange={(e) => setRawInput(e.target.value)}
                  rows={6}
                  spellCheck={false}
                  className="w-full rounded border border-slate-800 bg-slate-900 p-2 font-mono text-[11px] leading-relaxed text-slate-200 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {/* Zero-Trust Airlock Tokenized Output */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-emerald-400">
                  <span className="flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    Zero-Trust Airlock Tokenized View
                  </span>
                  <span>{Object.keys(airlockPreview.tokenMap).length} tokens</span>
                </div>
                <pre className="h-[138px] overflow-y-auto whitespace-pre-wrap rounded border border-emerald-500/30 bg-slate-900 p-2 font-mono text-[11px] leading-relaxed text-emerald-200/90">
                  {airlockPreview.redactedPayload}
                </pre>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-slate-400">
                {ingestFeedback ? (
                  <span className="text-emerald-400 font-medium">{ingestFeedback}</span>
                ) : (
                  'Paste custom SWIFT MT548 or sese.024 text on the left and ingest to test local self-healing.'
                )}
              </span>

              <button
                type="button"
                onClick={handleIngest}
                className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
              >
                <Play className="h-3 w-3" />
                Ingest & Self-Heal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
