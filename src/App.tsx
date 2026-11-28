/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  TradeException,
  TriageResult,
  RoutingMode,
  SurfaceViewMode,
  RemoteConfigParams,
  SessionTelemetryStats,
} from './types/settlement';
import { INITIAL_TRADE_EXCEPTIONS } from './data/scenarios';
import {
  routeExceptionTriage,
  parseRawPayloadToException,
  updateRemoteConfig,
} from './services/aiRouter';
import {
  initializeFirebaseServices,
  loadLocalRemoteConfigPolicy,
  readFirebaseRemoteConfigDefaults,
  persistRemoteConfigPolicy,
  recordTriageAuditLog,
  syncSettlementExceptionStatus,
  subscribeToAuthState,
  FirebaseRuntimeStatus,
} from './services/firebaseConfig';
import { WorkstationHeader } from './components/WorkstationHeader';
import { CsdrCutoffMatrix } from './components/CsdrCutoffMatrix';
import { DetailWorkspacePane } from './components/DetailWorkspacePane';
import { ExtensionSidePanelPreview } from './components/ExtensionSidePanelPreview';
import { WhatsNewModal } from './components/WhatsNewModal';
import { CsdrPenaltyBreakdownModal } from './components/CsdrPenaltyBreakdownModal';
import { AuditTrailDrawer } from './components/AuditTrailDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { X, Compass } from 'lucide-react';

const ONBOARDING_DISMISSED_KEY = 'clearingpulse_onboarding_dismissed_v1_1_0';

export default function App() {
  const [exceptions, setExceptions] = useState<TradeException[]>(INITIAL_TRADE_EXCEPTIONS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_TRADE_EXCEPTIONS[0].id);
  const [routingMode, setRoutingMode] = useState<RoutingMode>('PREFER_ON_DEVICE');
  const [surfaceView, setSurfaceView] = useState<SurfaceViewMode>(() => {
    if (typeof window !== 'undefined') {
      if (
        window.location.search.includes('surface=sidepanel') ||
        window.innerWidth <= 420
      ) {
        return 'EXTENSION_SIDE_PANEL';
      }
    }
    return 'EXECUTIVE_WEB';
  });
  const [remoteConfig, setRemoteConfig] = useState<RemoteConfigParams>(() => {
    const defaults = readFirebaseRemoteConfigDefaults();
    const saved = loadLocalRemoteConfigPolicy();
    return updateRemoteConfig(saved ? { ...defaults, ...saved } : defaults);
  });
  const [firebaseStatus, setFirebaseStatus] = useState<FirebaseRuntimeStatus>(() =>
    initializeFirebaseServices()
  );
  const [triageMap, setTriageMap] = useState<Record<string, TriageResult>>({});
  const [isTriaging, setIsTriaging] = useState<boolean>(false);
  const [whatsNewOpen, setWhatsNewOpen] = useState<boolean>(false);
  const [csdrModalOpen, setCsdrModalOpen] = useState<boolean>(false);
  const [auditDrawerOpen, setAuditDrawerOpen] = useState<boolean>(false);
  const [showOnboardingBanner, setShowOnboardingBanner] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ONBOARDING_DISMISSED_KEY) !== 'true';
    } catch {
      return true;
    }
  });

  const [sessionStats, setSessionStats] = useState<SessionTelemetryStats>({
    onDeviceInferences: 0,
    cloudInferences: 0,
    totalLatencyMs: 0,
    inferenceCount: 0,
    tokensSavedLocally: 0,
    schemasHealedCount: 0,
    piiTokensScrubbedCount: 6,
    penaltiesSavedEur: 0,
  });

  const selectedException =
    exceptions.find((e) => e.id === selectedId) || exceptions[0];

  const runTriageForException = useCallback(
    async (
      targetException: TradeException,
      mode: RoutingMode,
      forceCloud = false
    ) => {
      setIsTriaging(true);
      try {
        const { healedException, triageResult } = await routeExceptionTriage(
          targetException,
          mode,
          forceCloud
        );

        const nextStatus =
          targetException.status === 'CURE_STAGED' ||
          targetException.status === 'RESOLVED'
            ? targetException.status
            : triageResult.telemetry.inferenceSource === 'IN_CLOUD'
            ? 'ESCALATED_CLOUD'
            : 'DETECTED_LOCAL';

        const updatedException: TradeException = {
          ...healedException,
          status: nextStatus,
        };

        setExceptions((prev) =>
          prev.map((item) =>
            item.id === targetException.id ? updatedException : item
          )
        );

        setTriageMap((prev) => ({
          ...prev,
          [targetException.id]: triageResult,
        }));

        setSessionStats((prev) => ({
          ...prev,
          onDeviceInferences:
            prev.onDeviceInferences +
            (triageResult.telemetry.inferenceSource === 'ON_DEVICE' ? 1 : 0),
          cloudInferences:
            prev.cloudInferences +
            (triageResult.telemetry.inferenceSource === 'IN_CLOUD' ? 1 : 0),
          totalLatencyMs: prev.totalLatencyMs + triageResult.telemetry.latencyMs,
          inferenceCount: prev.inferenceCount + 1,
          tokensSavedLocally:
            prev.tokensSavedLocally + triageResult.telemetry.tokensSavedLocally,
          schemasHealedCount:
            prev.schemasHealedCount + (triageResult.telemetry.schemaHealed ? 1 : 0),
        }));

        recordTriageAuditLog(updatedException, triageResult).catch((err) =>
          console.warn('[ClearingPulse] Audit sync warning:', err)
        );
      } finally {
        setIsTriaging(false);
      }
    },
    []
  );

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((_user, status) => {
      setFirebaseStatus(status);
    });
    runTriageForException(INITIAL_TRADE_EXCEPTIONS[0], 'PREFER_ON_DEVICE', false);
    return unsubscribe;
  }, [runTriageForException]);

  const handleSelectException = (exc: TradeException) => {
    setSelectedId(exc.id);
    runTriageForException(exc, routingMode, false);
  };

  const handleRoutingModeChange = (newMode: RoutingMode) => {
    setRoutingMode(newMode);
    runTriageForException(selectedException, newMode, false);
  };

  const handleRemoteConfigChange = (partial: Partial<RemoteConfigParams>) => {
    const updated = updateRemoteConfig(partial);
    setRemoteConfig(updated);
    persistRemoteConfigPolicy(updated)
      .then(setFirebaseStatus)
      .catch((err) =>
        console.warn('[ClearingPulse] Policy sync warning:', err)
      );
    runTriageForException(selectedException, routingMode, false);
  };

  const handleIngestCustomPayload = (rawText: string) => {
    const parsedException = parseRawPayloadToException(rawText);
    setExceptions((prev) => [parsedException, ...prev]);
    setSelectedId(parsedException.id);
    runTriageForException(parsedException, routingMode, false);
  };

  const handleExecuteCure = (exceptionId: string, savingsEur: number) => {
    setExceptions((prev) =>
      prev.map((item) => {
        if (item.id !== exceptionId) return item;
        const cured = { ...item, status: 'CURE_STAGED' as const };
        syncSettlementExceptionStatus(cured).catch((err) =>
          console.warn('[ClearingPulse] Exception cure sync warning:', err)
        );
        return cured;
      })
    );
    setSessionStats((prev) => ({
      ...prev,
      penaltiesSavedEur: prev.penaltiesSavedEur + savingsEur,
    }));
  };

  const handleEscalateToCloud = (exc: TradeException) => {
    runTriageForException(exc, routingMode, true);
  };

  const handleBatchTriageAll = async () => {
    for (const exc of exceptions) {
      await runTriageForException(exc, routingMode, false);
    }
  };

  const handleDismissOnboarding = () => {
    setShowOnboardingBanner(false);
    try {
      localStorage.setItem(ONBOARDING_DISMISSED_KEY, 'true');
    } catch {
      // Ignore storage failures
    }
  };

  const totalDailyPenaltyExposureEur = exceptions.reduce(
    (sum, item) =>
      item.status === 'CURE_STAGED' || item.status === 'RESOLVED'
        ? sum
        : sum + item.csdrDailyPenaltyEur,
    0
  );

  const currentTriageResult = triageMap[selectedException.id] || null;

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Condensed Single Header Bar + Policy Popover Drawer + 1-Line KPI Ribbon */}
      <WorkstationHeader
        routingMode={routingMode}
        onRoutingModeChange={handleRoutingModeChange}
        surfaceView={surfaceView}
        onSurfaceViewChange={setSurfaceView}
        remoteConfig={remoteConfig}
        onRemoteConfigChange={handleRemoteConfigChange}
        stats={sessionStats}
        totalDailyPenaltyExposureEur={totalDailyPenaltyExposureEur}
        exceptionCount={exceptions.length}
        firebaseStatus={firebaseStatus}
        onOpenWhatsNew={() => setWhatsNewOpen(true)}
        onRunBatchTriage={handleBatchTriageAll}
        onOpenCsdrModal={() => setCsdrModalOpen(true)}
        onOpenAuditDrawer={() => setAuditDrawerOpen(true)}
      />

      {/* Main Content Surface */}
      {surfaceView === 'EXTENSION_SIDE_PANEL' ? (
        <main className="flex-1">
          <ExtensionSidePanelPreview
            exceptions={exceptions}
            selectedException={selectedException}
            triageResult={currentTriageResult}
            onSelectException={handleSelectException}
            onExecuteCure={handleExecuteCure}
            onEscalateToCloud={handleEscalateToCloud}
          />
        </main>
      ) : (
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-3.5 space-y-3">
          {/* Dismissible 3-Step Quick Onboarding Guide Banner */}
          {showOnboardingBanner && (
            <div className="flex items-center justify-between gap-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-slate-200">
                <Compass className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span className="font-semibold text-emerald-300">Quick Onboarding Guide:</span>
                <span>
                  <strong className="text-slate-100">Step 1:</strong> Select a failing trade in the 2x2 Matrix
                </span>
                <span className="text-emerald-400 font-mono" aria-hidden="true">→</span>
                <span>
                  <strong className="text-slate-100">Step 2:</strong> Inspect On-Device Nano 4 Triage
                </span>
                <span className="text-emerald-400 font-mono" aria-hidden="true">→</span>
                <span>
                  <strong className="text-slate-100">Step 3:</strong> Escalate Multi-Leg Fails via Cloud Airlock
                </span>
              </div>
              <button
                type="button"
                onClick={handleDismissOnboarding}
                aria-label="Dismiss Quick Onboarding Guide"
                className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors shrink-0"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* 12-Column Master-Detail Split Workspace */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
            {/* Left 6 Columns (Master): Live 2x2 CSDR Cut-Off Matrix */}
            <section id="cutoff-matrix" className="lg:col-span-6">
              <CsdrCutoffMatrix
                exceptions={exceptions}
                selectedExceptionId={selectedException.id}
                onSelectException={handleSelectException}
                remoteConfig={remoteConfig}
              />
            </section>

            {/* Right 6 Columns (Detail): 3-Step Pipeline + Collapsible SWIFT/Airlock Drawer */}
            <section id="detail-workspace" className="lg:col-span-6">
              <DetailWorkspacePane
                exception={selectedException}
                triageResult={currentTriageResult}
                isTriaging={isTriaging}
                onExecuteCure={handleExecuteCure}
                onEscalateToCloud={handleEscalateToCloud}
                onIngestCustomPayload={handleIngestCustomPayload}
              />
            </section>
          </div>
        </main>
      )}

      {/* Built-In Changelog / What's New Modal */}
      <WhatsNewModal
        isOpen={whatsNewOpen}
        onClose={() => setWhatsNewOpen(false)}
      />

      {/* CSDR Penalty Breakdown Analytics Modal */}
      <CsdrPenaltyBreakdownModal
        exceptions={exceptions}
        isOpen={csdrModalOpen}
        onClose={() => setCsdrModalOpen(false)}
      />

      {/* Triage Audit Trail History Drawer */}
      <AuditTrailDrawer
        isOpen={auditDrawerOpen}
        onClose={() => setAuditDrawerOpen(false)}
      />
      </div>
    </ErrorBoundary>
  );
}
