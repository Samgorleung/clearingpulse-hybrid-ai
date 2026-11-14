import React from 'react';
import { TradeException, TriageResult } from '../types/settlement';
import { Cpu, Cloud, CheckCircle2, ShieldCheck, Wrench } from 'lucide-react';

interface ExtensionSidePanelPreviewProps {
  exceptions: TradeException[];
  selectedException: TradeException;
  triageResult: TriageResult | null;
  onSelectException: (exc: TradeException) => void;
  onExecuteCure: (exceptionId: string, savingsEur: number) => void;
  onEscalateToCloud: (exception: TradeException) => void;
}

export const ExtensionSidePanelPreview: React.FC<ExtensionSidePanelPreviewProps> = ({
  exceptions,
  selectedException,
  triageResult,
  onSelectException,
  onExecuteCure,
  onEscalateToCloud,
}) => {
  const isCured =
    selectedException.status === 'CURE_STAGED' ||
    selectedException.status === 'RESOLVED';

  const isStandaloneSidePanel =
    typeof window !== 'undefined' &&
    (window.location.search.includes('surface=sidepanel') ||
      window.innerWidth <= 420);

  return (
    <div
      className={
        isStandaloneSidePanel
          ? 'mx-auto w-full max-w-[420px] px-2.5 py-3'
          : 'mx-auto max-w-[1440px] px-6 py-6'
      }
    >
      {!isStandaloneSidePanel && (
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Dual-Surface Hackathon Preview: Host Custodian Terminal + 380px Chrome Extension Side-Panel
            </h2>
            <p className="text-xs text-slate-400">
              Click any settlement exception row in the simulated Euroclear / T2S Web Portal on the left to watch the 380px Chrome Extension Side-Panel run zero-egress On-Device Gemini Nano 4 triage in real time.
            </p>
          </div>
          <span className="font-mono text-xs text-emerald-400">
            Chrome sidePanel API · 380px Fixed Viewport
          </span>
        </div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* LEFT: Simulated Legacy Custodian Portal (Host Browser Tab - Desktop Preview Only) */}
        {!isStandaloneSidePanel && (
        <div className="flex-1 rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <span className="font-mono text-xs text-slate-400">
                https://t2s-portal.clearstream-euroclear.internal/settlement/fails-queue
              </span>
              <h3 className="mt-0.5 text-sm font-semibold text-slate-100">
                Host Browser Tab: T2S / CSD Intraday Settlement Exception Ledger
              </h3>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              Cut-Off Target: 16:00 CET
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-semibold text-slate-400">
                  <th className="py-2.5 pr-3">Trade Ref</th>
                  <th className="py-2.5 px-3">ISIN / Ticker</th>
                  <th className="py-2.5 px-3">ISO Fail</th>
                  <th className="py-2.5 px-3 text-right">Notional</th>
                  <th className="py-2.5 px-3 text-right">Cut-Off</th>
                  <th className="py-2.5 pl-3 text-right">CSDR Penalty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-xs font-mono tabular-nums">
                {exceptions.map((exc) => {
                  const selected = exc.id === selectedException.id;
                  return (
                    <tr
                      key={exc.id}
                      onClick={() => onSelectException(exc)}
                      className={`cursor-pointer transition-colors ${
                        selected
                          ? 'bg-emerald-500/15 text-slate-100'
                          : 'text-slate-300 hover:bg-slate-800/60'
                      }`}
                    >
                      <td className="py-3 pr-3 font-medium text-slate-100">
                        {exc.tradeRef}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-100">{exc.ticker}</span>
                        <span className="ml-1.5 text-slate-400">{exc.isin}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={
                            exc.isoFailCode === 'LACK' || exc.isoFailCode === 'MONY'
                              ? 'text-rose-400 font-semibold'
                              : exc.isoFailCode === 'NORE'
                              ? 'text-amber-400 font-semibold'
                              : 'text-emerald-400 font-semibold'
                          }
                        >
                          {exc.isoFailCode}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {exc.notionalCurrency} {(exc.notionalAmount / 1000000).toFixed(2)}M
                      </td>
                      <td className="py-3 px-3 text-right text-amber-300">
                        T-{exc.hoursToCutOff.toFixed(2)}h
                      </td>
                      <td className="py-3 pl-3 text-right text-rose-400 font-semibold">
                        €{exc.csdrDailyPenaltyEur.toLocaleString()}/d
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Active DOM Selection Raw SWIFT Preview */}
          <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950 p-3.5">
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
              <span>Selected DOM Payload Captured by Chrome Extension Content Script:</span>
              <span className="font-mono text-emerald-400">
                window.ai.languageModel Ready
              </span>
            </div>
            <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-slate-300">
              {selectedException.rawSwiftPayload}
            </pre>
          </div>
        </div>
        )}

        {/* RIGHT: 380px Fixed Chrome Extension Side-Panel */}
        <aside
          aria-label="ClearingPulse 380px Chrome Extension Side-Panel"
          className="w-full lg:w-[380px] shrink-0 rounded-xl border border-slate-700 bg-slate-950 shadow-2xl overflow-hidden"
        >
          {/* Extension Header */}
          <div className="border-b border-slate-800 bg-slate-900 px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold tracking-tight text-slate-100">
                ClearingPulse Side-Panel
              </div>
              <div className="text-[11px] text-emerald-400 font-mono">
                {triageResult?.telemetry.inferenceSource === 'IN_CLOUD'
                  ? `Cloud Airlock · ${triageResult.telemetry.latencyMs}ms`
                  : `On-Device Nano 4 · ${triageResult?.telemetry.latencyMs ?? 14}ms`}
              </div>
            </div>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              380px
            </span>
          </div>

          {isStandaloneSidePanel && (
            <div className="border-b border-slate-800 bg-slate-900/60 px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
              {exceptions.map((exc) => {
                const selected = exc.id === selectedException.id;
                return (
                  <button
                    key={exc.id}
                    type="button"
                    onClick={() => onSelectException(exc)}
                    className={`rounded px-2 py-1 text-[10px] font-mono whitespace-nowrap shrink-0 border transition-colors ${
                      selected
                        ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300 font-semibold'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {exc.ticker} · {exc.isoFailCode}
                  </button>
                );
              })}
            </div>
          )}

          {triageResult ? (
            <div className="p-4 space-y-3.5 text-xs">
              {/* Compact Trade Summary */}
              <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3">
                <div className="flex items-center justify-between font-mono">
                  <span className="font-semibold text-slate-100">
                    {selectedException.ticker} · {selectedException.isin}
                  </span>
                  <span className="text-rose-400 font-semibold tabular-nums">
                    €{selectedException.csdrDailyPenaltyEur.toLocaleString()}/d
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-slate-400 tabular-nums">
                  <span>{selectedException.tradeRef}</span>
                  <span>Cut-Off: T-{selectedException.hoursToCutOff.toFixed(2)}h</span>
                </div>
              </div>

              {/* Step 1: Detect */}
              <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-400 flex items-center gap-1">
                    <Cpu className="h-3.5 w-3.5" />
                    01. Detect (ISO {triageResult.detectCard.isoFailCode})
                  </span>
                  {triageResult.detectCard.schemaHealed && (
                    <span className="font-mono text-[11px] text-amber-400 flex items-center gap-1">
                      <Wrench className="h-3 w-3" /> Self-Healed
                    </span>
                  )}
                </div>
                <div className="font-medium text-slate-100">
                  {triageResult.detectCard.failCategoryTitle}
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  {triageResult.detectCard.plainEnglishCause}
                </p>
              </div>

              {/* Step 2: Cure */}
              <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-400">
                    02. Local Cure
                  </span>
                  <span className="font-mono text-[11px] text-emerald-400 font-semibold tabular-nums">
                    Save €{triageResult.cureCard.estimatedPenaltySavingsEur.toLocaleString()}/d
                  </span>
                </div>
                <div className="font-medium text-slate-100">
                  {triageResult.cureCard.recommendedActionTitle}
                </div>
                <pre className="rounded bg-slate-950 p-2 font-mono text-[10px] text-emerald-300 overflow-x-auto">
                  {triageResult.cureCard.swiftCommandSnippet}
                </pre>
                <button
                  type="button"
                  onClick={() =>
                    onExecuteCure(
                      selectedException.id,
                      triageResult.cureCard.estimatedPenaltySavingsEur
                    )
                  }
                  disabled={isCured}
                  className={`w-full flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-colors ${
                    isCured
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-emerald-600 text-white hover:bg-emerald-500'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isCured ? 'Partial Cure Staged' : 'Stage Immediate Cure'}
                </button>
              </div>

              {/* Step 3: Escalate */}
              <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sky-400 flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    03. Zero-Trust Cloud Escalate
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">
                    PII Redacted
                  </span>
                </div>
                <pre className="max-h-24 overflow-y-auto whitespace-pre-wrap rounded bg-slate-950 p-2 font-mono text-[10px] text-slate-300">
                  {triageResult.telemetry.redactedPayload}
                </pre>
                <button
                  type="button"
                  onClick={() => onEscalateToCloud(selectedException)}
                  className="w-full flex items-center justify-center gap-1.5 rounded-md border border-sky-500/40 bg-sky-500/15 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-500/25 transition-colors"
                >
                  <Cloud className="h-3.5 w-3.5" />
                  Escalate Redacted Payload to Cloud
                </button>
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
};
