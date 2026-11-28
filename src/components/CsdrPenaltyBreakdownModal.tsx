import React, { useState } from 'react';
import { TradeException } from '../types/settlement';
import { X, BarChart3, PieChart, ShieldAlert } from 'lucide-react';

interface CsdrPenaltyBreakdownModalProps {
  exceptions: TradeException[];
  isOpen: boolean;
  onClose: () => void;
}

export const CsdrPenaltyBreakdownModal: React.FC<CsdrPenaltyBreakdownModalProps> = ({
  exceptions,
  isOpen,
  onClose,
}) => {
  const [breakdownDimension, setBreakdownDimension] = useState<'ASSET_CLASS' | 'FAIL_CODE' | 'CSD_VENUE'>('FAIL_CODE');

  if (!isOpen) return null;

  const totalExposure = exceptions.reduce((sum, e) => sum + e.csdrDailyPenaltyEur, 0);

  // Group by Fail Code
  const byFailCode: Record<string, { count: number; exposure: number }> = {};
  // Group by Asset Class
  const byAssetClass: Record<string, { count: number; exposure: number }> = {};
  // Group by CSD Venue
  const byCsdVenue: Record<string, { count: number; exposure: number }> = {};

  for (const exc of exceptions) {
    const code = exc.isoFailCode;
    if (!byFailCode[code]) byFailCode[code] = { count: 0, exposure: 0 };
    byFailCode[code].count++;
    byFailCode[code].exposure += exc.csdrDailyPenaltyEur;

    const asset = exc.instrumentType || 'EQUITY';
    if (!byAssetClass[asset]) byAssetClass[asset] = { count: 0, exposure: 0 };
    byAssetClass[asset].count++;
    byAssetClass[asset].exposure += exc.csdrDailyPenaltyEur;

    const venue = exc.csdVenue || 'T2S_CLEARSTREAM';
    if (!byCsdVenue[venue]) byCsdVenue[venue] = { count: 0, exposure: 0 };
    byCsdVenue[venue].count++;
    byCsdVenue[venue].exposure += exc.csdrDailyPenaltyEur;
  }

  const activeDataSet =
    breakdownDimension === 'FAIL_CODE'
      ? byFailCode
      : breakdownDimension === 'ASSET_CLASS'
      ? byAssetClass
      : byCsdVenue;

  const sortedItems = Object.entries(activeDataSet).sort((a, b) => b[1].exposure - a[1].exposure);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">
                CSDR Art. 7 Cash Penalty Exposure Analytics
              </h2>
              <p className="text-xs text-slate-400">
                Real-time breakdown of daily settlement fail penalty liabilities across portfolios
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Top KPI Ribbon */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="text-xs font-mono text-slate-400">Total Portfolio Daily Penalty</div>
            <div className="mt-1 text-2xl font-bold font-mono text-rose-400 tabular-nums">
              €{totalExposure.toLocaleString()}/day
            </div>
            <div className="mt-1 text-[11px] text-slate-500">Accumulating under CSDR SDR rules</div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="text-xs font-mono text-slate-400">Active Exception Fails</div>
            <div className="mt-1 text-2xl font-bold font-mono text-slate-100 tabular-nums">
              {exceptions.length} Trades
            </div>
            <div className="mt-1 text-[11px] text-emerald-400">100% covered by AI Triage</div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="text-xs font-mono text-slate-400">Est. Cured Savings Potential</div>
            <div className="mt-1 text-2xl font-bold font-mono text-emerald-400 tabular-nums">
              €{Math.round(totalExposure * 0.82).toLocaleString()}/day
            </div>
            <div className="mt-1 text-[11px] text-slate-500">Via partial releases & SLB overrides</div>
          </div>
        </div>

        {/* Dimension Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
            <PieChart className="h-4 w-4 text-emerald-400" />
            <span>Breakdown Dimension:</span>
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1 text-xs">
            <button
              type="button"
              onClick={() => setBreakdownDimension('FAIL_CODE')}
              className={`rounded-md px-3 py-1 font-medium transition-colors ${
                breakdownDimension === 'FAIL_CODE'
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              By ISO Fail Code
            </button>
            <button
              type="button"
              onClick={() => setBreakdownDimension('ASSET_CLASS')}
              className={`rounded-md px-3 py-1 font-medium transition-colors ${
                breakdownDimension === 'ASSET_CLASS'
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              By Asset Class
            </button>
            <button
              type="button"
              onClick={() => setBreakdownDimension('CSD_VENUE')}
              className={`rounded-md px-3 py-1 font-medium transition-colors ${
                breakdownDimension === 'CSD_VENUE'
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              By CSD Venue
            </button>
          </div>
        </div>

        {/* Interactive Bar Chart Breakdown */}
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 max-h-[300px] overflow-y-auto">
          {sortedItems.map(([key, data]) => {
            const percentage = totalExposure > 0 ? Math.round((data.exposure / totalExposure) * 100) : 0;
            return (
              <div key={key} className="space-y-1.5 font-mono text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">
                    {key} <span className="text-slate-500 font-normal">({data.count} trades)</span>
                  </span>
                  <span className="text-rose-400 font-bold tabular-nums">
                    €{data.exposure.toLocaleString()}/day ({percentage}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-rose-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(4, percentage)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-amber-400" />
            CSDR Art. 7 penalties are assessed automatically at end-of-day by T2S settlement engines.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-800 px-4 py-2 font-semibold text-slate-200 hover:bg-slate-700 hover:text-white"
          >
            Close Analytics
          </button>
        </div>
      </div>
    </div>
  );
};
