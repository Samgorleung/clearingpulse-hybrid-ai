export type IsoFailCode = 'LACK' | 'MONY' | 'PREA' | 'NORE' | 'PART';

export type ExceptionStatus =
  | 'UNTRIAGED'
  | 'DETECTED_LOCAL'
  | 'CURE_STAGED'
  | 'ESCALATED_CLOUD'
  | 'RESOLVED';

export type MatrixQuadrant =
  | 'CRITICAL_CUTOFF'
  | 'HIGH_PENALTY_WATCH'
  | 'QUICK_PARTIAL_CURE'
  | 'ROUTINE_QUEUE';

export type InferenceSource = 'ON_DEVICE' | 'IN_CLOUD';

export type RoutingMode =
  | 'ONLY_ON_DEVICE'
  | 'PREFER_ON_DEVICE'
  | 'PREFER_IN_CLOUD';

export type SurfaceViewMode = 'EXECUTIVE_WEB' | 'EXTENSION_SIDE_PANEL';

export interface TradeException {
  id: string;
  tradeRef: string;
  isin: string;
  ticker: string;
  notionalCurrency: string;
  notionalAmount: number;
  counterpartyBic: string;
  safekeepingAccount: string;
  isoFailCode: IsoFailCode;
  hoursToCutOff: number;
  csdrDailyPenaltyEur: number;
  rawSwiftPayload: string;
  isMultiLegNetting: boolean;
  status: ExceptionStatus;
  /** Additional operational metadata */
  instrumentType?: 'EQUITY' | 'SOVEREIGN_BOND' | 'CORP_BOND' | 'ETF';
  csdVenue?: 'T2S_CLEARSTREAM' | 'EUROCLEAR_FR' | 'EUROCLEAR_BANK' | 'SIX_SIS';
  availablePartialPct?: number;
  complexityScore?: number;
  schemaHealed?: boolean;
  healedFieldsLog?: string[];
}

export interface DetectCardData {
  isoFailCode: IsoFailCode;
  failCategoryTitle: string;
  plainEnglishCause: string;
  csdrRegimeImpact: string;
  confidenceScore: number;
  schemaHealed: boolean;
  healedFieldsLog: string[];
  originalRawCode?: string;
}

export interface CureCardData {
  recommendedActionTitle: string;
  actionCode: 'RELEASE_PARTIAL' | 'TRIGGER_SLB_BORROW' | 'APPLY_TOLERANCE_MATCH' | 'INTRADAY_CREDIT_REALIGN';
  operationalSteps: string[];
  swiftCommandSnippet: string;
  estimatedPenaltySavingsEur: number;
  settlementProbabilityGainPct: number;
  cureExecuted?: boolean;
}

export interface EscalateCardData {
  requiresCloudEscalation: boolean;
  escalationLevel: 'BILATERAL_DESK_NOTICE' | 'MULTI_LEG_BUY_IN_WARNING' | 'CSDR_MANDATORY_ESC';
  counterpartyNoticeSubject: string;
  bilateralSettlementNotice: string;
  multiLegResolutionPlan: string[];
  regulatoryCitation: string;
  tokenMap: Record<string, string>;
  cloudBlockedByPolicy?: boolean;
  cloudBlockReason?: string;
}

export interface TriageTelemetry {
  inferenceSource: InferenceSource;
  routingMode: RoutingMode;
  latencyMs: number;
  piiScrubbed: boolean;
  schemaHealed: boolean;
  healedFields: string[];
  redactedPayload: string;
  tokensSavedLocally: number;
  modelUsed: string;
  routingReason: string;
  timestampIso: string;
}

export interface TriageResult {
  exceptionId: string;
  tradeRef: string;
  detectCard: DetectCardData;
  cureCard: CureCardData;
  escalateCard: EscalateCardData;
  quadrant: MatrixQuadrant;
  telemetry: TriageTelemetry;
}

export interface RemoteConfigParams {
  complexityThreshold: number; // 1-10 threshold above which PREFER_ON_DEVICE escalates to Cloud Gemini
  marketCloseVolatilityMode: boolean; // Forces sub-2.0h exceptions into urgent local cure + cloud escalation
  forceLocalPrivacyLock: boolean; // Zero-Trust override forcing 100% on-device execution
}

export interface SessionTelemetryStats {
  onDeviceInferences: number;
  cloudInferences: number;
  totalLatencyMs: number;
  inferenceCount: number;
  tokensSavedLocally: number;
  schemasHealedCount: number;
  piiTokensScrubbedCount: number;
  penaltiesSavedEur: number;
}
