import React, { useState, useRef, useEffect } from 'react';
import {
  RoutingMode,
  SurfaceViewMode,
  RemoteConfigParams,
  SessionTelemetryStats,
} from '../types/settlement';
import {
  FirebaseRuntimeStatus,
  signInWithGoogle,
  signOutFirebase,
} from '../services/firebaseConfig';
import { CHANGELOG_RELEASES } from '../data/changelog';
import {
  SlidersHorizontal,
  Sparkles,
  Play,
  Cpu,
  Cloud,
  ShieldCheck,
  Columns,
  Maximize2,
  ChevronDown,
  Database,
  BarChart3,
  History,
} from 'lucide-react';

interface WorkstationHeaderProps {
  routingMode: RoutingMode;
  onRoutingModeChange: (mode: RoutingMode) => void;
  surfaceView: SurfaceViewMode;
  onSurfaceViewChange: (view: SurfaceViewMode) => void;
  remoteConfig: RemoteConfigParams;
  onRemoteConfigChange: (partial: Partial<RemoteConfigParams>) => void;
  stats: SessionTelemetryStats;
  totalDailyPenaltyExposureEur: number;
  exceptionCount: number;
  firebaseStatus: FirebaseRuntimeStatus;
  onOpenWhatsNew: () => void;
  onRunBatchTriage: () => void;
  onOpenCsdrModal: () => void;
  onOpenAuditDrawer: () => void;
}

export const WorkstationHeader: React.FC<WorkstationHeaderProps> = ({
  routingMode,
  onRoutingModeChange,
  surfaceView,
  onSurfaceViewChange,
  remoteConfig,
  onRemoteConfigChange,
  stats,
  totalDailyPenaltyExposureEur,
  exceptionCount,
  firebaseStatus,
  onOpenWhatsNew,
  onRunBatchTriage,
  onOpenCsdrModal,
  onOpenAuditDrawer,
}) => {
  const [policyDrawerOpen, setPolicyDrawerOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!policyDrawerOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setPolicyDrawerOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPolicyDrawerOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [policyDrawerOpen]);

  const avgLatencyMs =
    stats.inferenceCount > 0
      ? Math.round(stats.totalLatencyMs / stats.inferenceCount)
      : 14;

  const activePolicySummary = remoteConfig.forceLocalPrivacyLock
    ? 'Local Lock'
    : routingMode === 'ONLY_ON_DEVICE'
    ? 'Nano 4 Only'
    : routingMode === 'PREFER_IN_CLOUD'
    ? 'Cloud Airlock'
    : `Hybrid · T${remoteConfig.complexityThreshold}`;

  return (
    <div className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur border-b border-slate-800">
      {/* 1. Single Sleek Header Bar */}
      <header className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-2.5">
        {/* Left: App Title + Inline Version */}
        <div className="flex items-baseline gap-2.5 shrink-0">
          <span className="text-base font-bold tracking-tight text-slate-100 whitespace-nowrap">
            ClearingPulse
          </span>
          <span className="font-mono text-xs text-slate-400 whitespace-nowrap">
            {CHANGELOG_RELEASES[0]?.version ?? 'v1.1.1'}
          </span>
        </div>

        {/* Right: Surface Switcher, Policy Popover Drawer, What's New, Run Batch Triage */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Surface Switcher Toggle */}
          <div className="flex items-center gap-0.5 rounded-lg border border-slate-800 bg-slate-900 p-0.5">
            <button
              type="button"
              onClick={() => onSurfaceViewChange('EXECUTIVE_WEB')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                surfaceView === 'EXECUTIVE_WEB'
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Workstation
            </button>
            <button
              type="button"
              onClick={() => onSurfaceViewChange('EXTENSION_SIDE_PANEL')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                surfaceView === 'EXTENSION_SIDE_PANEL'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Columns className="h-3.5 w-3.5" />
              380px Side-Panel
            </button>
          </div>

          {/* Collapsible Router & Remote Config Policy Popover Drawer */}
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setPolicyDrawerOpen((o) => !o)}
              aria-expanded={policyDrawerOpen}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                policyDrawerOpen || remoteConfig.forceLocalPrivacyLock || remoteConfig.marketCloseVolatilityMode
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  : 'border-slate-800 bg-slate-900 text-slate-200 hover:border-slate-700'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
              <span>Router & Policy:</span>
              <span className="font-mono text-emerald-400">{activePolicySummary}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
                  policyDrawerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {policyDrawerOpen && (
              <div className="absolute right-0 mt-2 w-[360px] rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-2xl z-40 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-100">
                      Hybrid AI Router & Remote Config Policy
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Controls Gemini Nano 4 vs. Cloud Gemini 4 Hydrogen escalation
                    </p>
                  </div>
                </div>

                {/* Routing Mode Selector */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-slate-300">
                    Inference Routing Mode
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onRoutingModeChange('ONLY_ON_DEVICE')}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        routingMode === 'ONLY_ON_DEVICE'
                          ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200 font-semibold'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Cpu className="h-3.5 w-3.5 text-emerald-400" />
                        ONLY_ON_DEVICE
                      </span>
                      <span className="font-mono text-[10px]">Gemini Nano 4</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRoutingModeChange('PREFER_ON_DEVICE')}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        routingMode === 'PREFER_ON_DEVICE'
                          ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200 font-semibold'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Cpu className="h-3.5 w-3.5 text-emerald-400" />
                        PREFER_ON_DEVICE
                      </span>
                      <span className="font-mono text-[10px]">Hybrid Auto</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRoutingModeChange('PREFER_IN_CLOUD')}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        routingMode === 'PREFER_IN_CLOUD'
                          ? 'border-sky-500/60 bg-sky-500/15 text-sky-200 font-semibold'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Cloud className="h-3.5 w-3.5 text-sky-400" />
                        PREFER_IN_CLOUD
                      </span>
                      <span className="font-mono text-[10px]">Hydrogen Airlock</span>
                    </button>
                  </div>
                </div>

                {/* Complexity Threshold Slider */}
                <div className="space-y-1.5 border-t border-slate-800 pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">
                      Cloud Escalation Complexity Threshold
                    </span>
                    <span className="font-mono font-semibold text-amber-400 tabular-nums">
                      {remoteConfig.complexityThreshold}/10
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={remoteConfig.complexityThreshold}
                    onChange={(e) =>
                      onRemoteConfigChange({
                        complexityThreshold: Number(e.target.value),
                      })
                    }
                    className="w-full h-1.5 cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-500">
                    <span>1 (Escalate Most)</span>
                    <span>10 (Local Priority)</span>
                  </div>
                </div>

                {/* Governance Toggles */}
                <div className="space-y-2 border-t border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() =>
                      onRemoteConfigChange({
                        marketCloseVolatilityMode: !remoteConfig.marketCloseVolatilityMode,
                      })
                    }
                    className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition-colors ${
                      remoteConfig.marketCloseVolatilityMode
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-200'
                        : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span>Market Close Surge (2.5h Cut-Off)</span>
                    <span className="font-mono font-semibold">
                      {remoteConfig.marketCloseVolatilityMode ? 'ACTIVE' : 'OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onRemoteConfigChange({
                        forceLocalPrivacyLock: !remoteConfig.forceLocalPrivacyLock,
                      })
                    }
                    className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 text-xs transition-colors ${
                      remoteConfig.forceLocalPrivacyLock
                        ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                        : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                      Zero-Trust Local Privacy Lock
                    </span>
                    <span className="font-mono font-semibold">
                      {remoteConfig.forceLocalPrivacyLock ? 'LOCKED' : 'HYBRID'}
                    </span>
                  </button>
                </div>

                {/* Firebase Sync Status & Google Auth Footer */}
                <div className="space-y-2 border-t border-slate-800 pt-2.5 text-[11px] font-mono text-slate-400">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Database className="h-3 w-3 text-slate-400" />
                      Firebase Store:
                    </span>
                    <span
                      className={
                        firebaseStatus.mode === 'FIRESTORE_CONNECTED'
                          ? 'text-emerald-400'
                          : 'text-slate-300'
                      }
                    >
                      {firebaseStatus.mode === 'FIRESTORE_CONNECTED'
                        ? `Firestore (${firebaseStatus.projectId})`
                        : `Local (${firebaseStatus.projectId || 'Ready'})`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>
                      App Check:{' '}
                      <strong
                        className={
                          firebaseStatus.appCheckStatus === 'ACTIVE'
                            ? 'text-emerald-400'
                            : 'text-slate-300'
                        }
                      >
                        {firebaseStatus.appCheckStatus === 'ACTIVE'
                          ? 'ACTIVE'
                          : firebaseStatus.appCheckStatus === 'STANDBY_NO_KEY'
                          ? 'STANDBY_NO_KEY'
                          : 'ERROR'}
                      </strong>
                    </span>
                    <span>
                      Remote Config:{' '}
                      <strong className={firebaseStatus.remoteConfigReady ? 'text-emerald-400' : 'text-slate-300'}>
                        {firebaseStatus.remoteConfigReady ? 'Active' : 'Local'}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-slate-400">
                      {firebaseStatus.userEmail
                        ? firebaseStatus.userEmail
                        : 'Sign in to sync Firestore'}
                    </span>
                    {firebaseStatus.userEmail ? (
                      <button
                        type="button"
                        onClick={() => void signOutFirebase()}
                        className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-200 hover:border-slate-600 shrink-0"
                      >
                        Sign Out
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void signInWithGoogle()}
                        className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25 shrink-0"
                      >
                        Google Sign-In
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* CSDR Penalty Analytics Modal Button */}
          <button
            type="button"
            onClick={onOpenCsdrModal}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700 hover:text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <BarChart3 className="h-3.5 w-3.5 text-emerald-400" />
            CSDR Analytics
          </button>

          {/* Triage Audit Trail History Drawer Button */}
          <button
            type="button"
            onClick={onOpenAuditDrawer}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700 hover:text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <History className="h-3.5 w-3.5 text-sky-400" />
            Audit Trail
          </button>

          {/* What's New Button */}
          <button
            type="button"
            onClick={onOpenWhatsNew}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-700 hover:text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            What's New {CHANGELOG_RELEASES[0]?.version ?? 'v1.1.1'}
          </button>

          {/* Primary Action: Run Batch Triage */}
          <button
            type="button"
            onClick={onRunBatchTriage}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap shrink-0 transition-colors"
          >
            <Play className="h-3.5 w-3.5" />
            Run Batch Triage ({exceptionCount})
          </button>
        </div>
      </header>

      {/* 2. Compact 1-Line KPI Ribbon */}
      <div className="border-t border-slate-800/80 bg-slate-900/50 px-5 py-1.5">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-5 gap-y-1 text-xs font-mono tabular-nums">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              <span className="text-slate-400">On-Device Nano 4: </span>
              <strong className="text-emerald-400">{stats.onDeviceInferences}</strong>
            </span>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <span>
              <span className="text-slate-400">Cloud Airlock: </span>
              <strong className="text-sky-400">{stats.cloudInferences}</strong>
            </span>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <span>
              <span className="text-slate-400">Avg Latency: </span>
              <strong className="text-slate-100">{avgLatencyMs}ms</strong>
            </span>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <span>
              <span className="text-slate-400">Tokens Saved: </span>
              <strong className="text-slate-100">{stats.tokensSavedLocally.toLocaleString()}</strong>
            </span>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <span>
              <span className="text-slate-400">Self-Healed: </span>
              <strong className="text-amber-400">{stats.schemasHealedCount}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span>
              <span className="text-slate-400">CSDR Exposure: </span>
              <strong className="text-rose-400">
                €{totalDailyPenaltyExposureEur.toLocaleString()}/d
              </strong>
              {stats.penaltiesSavedEur > 0 && (
                <span className="ml-1.5 text-emerald-400">
                  (-€{stats.penaltiesSavedEur.toLocaleString()} cured)
                </span>
              )}
            </span>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <span className="text-slate-400">
              {firebaseStatus.mode === 'FIRESTORE_CONNECTED'
                ? 'Firestore Sync'
                : 'Local Store'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
