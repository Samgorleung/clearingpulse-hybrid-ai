import React, { useState } from 'react';
import {
  TradeException,
  IsoFailCode,
  MatrixQuadrant,
  RemoteConfigParams,
} from '../types/settlement';
import { classifyMatrixQuadrant } from '../services/aiRouter';
import { Search } from 'lucide-react';

interface CsdrCutoffMatrixProps {
  exceptions: TradeException[];
  selectedExceptionId: string;
  onSelectException: (exception: TradeException) => void;
  remoteConfig: RemoteConfigParams;
}

const FAIL_FILTER_OPTIONS: Array<{ label: string; value: 'ALL' | IsoFailCode }> = [
  { label: 'All', value: 'ALL' },
  { label: 'LACK', value: 'LACK' },
  { label: 'MONY', value: 'MONY' },
  { label: 'PART', value: 'PART' },
  { label: 'PREA', value: 'PREA' },
  { label: 'NORE', value: 'NORE' },
];

export const CsdrCutoffMatrix: React.FC<CsdrCutoffMatrixProps> = ({
  exceptions,
  selectedExceptionId,
  onSelectException,
  remoteConfig,
}) => {
  const [failFilter, setFailFilter] = useState<'ALL' | IsoFailCode>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredExceptions = exceptions.filter((exc) => {
    const matchesCode = failFilter === 'ALL' || exc.isoFailCode === failFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      exc.tradeRef.toLowerCase().includes(q) ||
      exc.ticker.toLowerCase().includes(q) ||
      exc.isin.toLowerCase().includes(q) ||
      exc.counterpartyBic.toLowerCase().includes(q);
    return matchesCode && matchesSearch;
  });

  const byQuadrant: Record<MatrixQuadrant, TradeException[]> = {
    CRITICAL_CUTOFF: [],
    HIGH_PENALTY_WATCH: [],
    QUICK_PARTIAL_CURE: [],
    ROUTINE_QUEUE: [],
  };

  for (const exc of filteredExceptions) {
    const q = classifyMatrixQuadrant(exc, remoteConfig);
    byQuadrant[q].push(exc);
  }

  const cutoffWindowLabel = remoteConfig.marketCloseVolatilityMode ? '2.5h' : '2.0h';

  const quadrantDefinitions: Array<{
    key: MatrixQuadrant;
    title: string;
    subtitle: string;
    accentText: string;
    borderStyle: string;
  }> = [
    {
      key: 'CRITICAL_CUTOFF',
      title: '01. Critical Cut-Off',
      subtitle: `< ${cutoffWindowLabel} · ≥ €1,400/d`,
      accentText: 'text-rose-400',
      borderStyle: 'border-rose-500/30 bg-slate-900/90',
    },
    {
      key: 'HIGH_PENALTY_WATCH',
      title: '02. High Penalty Watch',
      subtitle: `≥ ${cutoffWindowLabel} · ≥ €1,400/d`,
      accentText: 'text-amber-400',
      borderStyle: 'border-amber-500/25 bg-slate-900/75',
    },
    {
      key: 'QUICK_PARTIAL_CURE',
      title: '03. Quick Local Cure',
      subtitle: `< ${cutoffWindowLabel} · < €1,400/d`,
      accentText: 'text-emerald-400',
      borderStyle: 'border-emerald-500/25 bg-slate-900/75',
    },
    {
      key: 'ROUTINE_QUEUE',
      title: '04. Routine Queue',
      subtitle: `≥ ${cutoffWindowLabel} · < €1,400/d`,
      accentText: 'text-slate-300',
      borderStyle: 'border-slate-800 bg-slate-900/50',
    },
  ];

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-800 bg-slate-900/40 p-4">
      {/* Master Header & Compact Filters */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Live 2x2 CSDR Cut-Off Matrix
          </h2>
          <p className="text-[11px] text-slate-400">
            Click any exception to inspect & triage on the right
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ISIN, Ticker, Ref..."
              className="w-36 rounded-md border border-slate-800 bg-slate-950 py-1 pl-7 pr-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-0.5 rounded-md border border-slate-800 bg-slate-950 p-0.5">
            {FAIL_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFailFilter(opt.value)}
                className={`rounded px-2 py-1 text-[11px] font-mono font-medium whitespace-nowrap shrink-0 transition-colors ${
                  failFilter === opt.value
                    ? 'bg-slate-800 text-slate-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2x2 Matrix Grid */}
      <div className="mt-3 grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
        {quadrantDefinitions.map((quad) => {
          const items = byQuadrant[quad.key];
          const quadrantPenaltySum = items.reduce(
            (acc, item) => acc + item.csdrDailyPenaltyEur,
            0
          );

          return (
            <div
              key={quad.key}
              className={`flex flex-col rounded-lg border p-3 ${quad.borderStyle}`}
            >
              <div className="flex items-baseline justify-between gap-2 border-b border-slate-800/80 pb-2">
                <div>
                  <h3 className={`text-xs font-semibold ${quad.accentText}`}>
                    {quad.title}
                  </h3>
                  <p className="text-[10px] font-mono text-slate-400">{quad.subtitle}</p>
                </div>
                <div className="text-right font-mono text-[11px] text-slate-300 tabular-nums shrink-0">
                  €{quadrantPenaltySum.toLocaleString()}/d
                </div>
              </div>

              <div className="mt-2.5 flex-1 space-y-2 overflow-y-auto max-h-[265px] pr-0.5">
                {items.length === 0 ? (
                  <div className="py-5 text-center text-[11px] text-slate-500">
                    No breaks in quadrant
                  </div>
                ) : (
                  items.map((exc) => {
                    const isSelected = exc.id === selectedExceptionId;
                    return (
                      <button
                        key={exc.id}
                        type="button"
                        onClick={() => onSelectException(exc)}
                        className={`w-full rounded-lg border px-3 py-2 text-left transition-all ${
                          isSelected
                            ? 'border-emerald-500 ring-1 ring-emerald-500/40 bg-slate-800/95 shadow-sm'
                            : 'border-slate-800 bg-slate-950/85 hover:border-slate-700 hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono text-xs font-semibold text-slate-100 whitespace-nowrap">
                              {exc.ticker}
                            </span>
                            <span className="text-slate-600" aria-hidden="true">
                              ·
                            </span>
                            <span
                              className={`font-mono text-[11px] font-semibold ${
                                exc.isoFailCode === 'MONY' || exc.isoFailCode === 'LACK'
                                  ? 'text-rose-400'
                                  : exc.isoFailCode === 'NORE'
                                  ? 'text-amber-400'
                                  : 'text-emerald-400'
                              }`}
                            >
                              {exc.isoFailCode}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums shrink-0">
                            <span
                              className={
                                exc.hoursToCutOff < 1.2
                                  ? 'text-rose-400 font-semibold'
                                  : 'text-amber-300'
                              }
                            >
                              T-{exc.hoursToCutOff.toFixed(2)}h
                            </span>
                            <span className="text-slate-600" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-slate-200 font-semibold">
                              €{exc.csdrDailyPenaltyEur.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        <div className="mt-1 flex items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                          <span className="truncate">
                            {exc.tradeRef} · {exc.notionalCurrency}{' '}
                            {(exc.notionalAmount / 1000000).toFixed(1)}M
                          </span>
                          <span className="shrink-0">
                            {exc.status === 'CURE_STAGED' ? (
                              <span className="text-emerald-400 font-semibold">Cured</span>
                            ) : exc.isMultiLegNetting ? (
                              <span className="text-sky-400">3-Leg</span>
                            ) : exc.schemaHealed ? (
                              <span className="text-amber-400">Healed</span>
                            ) : (
                              <span>{exc.counterpartyBic.slice(0, 8)}</span>
                            )}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
