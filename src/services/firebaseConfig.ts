import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  Auth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  Firestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  addDoc,
  collection,
  serverTimestamp,
} from 'firebase/firestore';
import {
  initializeAppCheck,
  ReCaptchaV3Provider,
  AppCheck,
} from 'firebase/app-check';
import {
  getRemoteConfig as getFirebaseRemoteConfig,
  fetchAndActivate,
  getNumber,
  getBoolean,
  RemoteConfig,
} from 'firebase/remote-config';
import firebaseAppletConfig from '../../firebase-applet-config.json';
import {
  RemoteConfigParams,
  TradeException,
  TriageResult,
} from '../types/settlement';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export type AppCheckStatus = 'ACTIVE' | 'STANDBY_NO_KEY' | 'ERROR';

export interface FirebaseRuntimeStatus {
  mode: 'FIRESTORE_CONNECTED' | 'LOCAL_FALLBACK';
  projectId: string | null;
  databaseId: string | null;
  userEmail: string | null;
  userUid: string | null;
  appCheckReady: boolean;
  appCheckStatus: AppCheckStatus;
  remoteConfigReady: boolean;
  lastSyncedIso: string | null;
}

const LOCAL_POLICY_STORAGE_KEY = 'clearingpulse_remote_config_policy_v1';
const LOCAL_AUDIT_STORAGE_KEY = 'clearingpulse_triage_audit_logs_v1';

let firebaseAppInstance: FirebaseApp | null = null;
let firestoreDb: Firestore | null = null;
let firebaseAuth: Auth | null = null;
let appCheckInstance: AppCheck | null = null;
let remoteConfigInstance: RemoteConfig | null = null;
let appCheckReadyFlag = false;
let appCheckStatusValue: AppCheckStatus = 'STANDBY_NO_KEY';
let remoteConfigReadyFlag = false;

function isFormattedFirestoreError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  try {
    const parsed = JSON.parse(error.message) as Partial<FirestoreErrorInfo>;
    return Boolean(parsed && parsed.operationType && parsed.authInfo);
  } catch {
    return false;
  }
}

function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  if (isFormattedFirestoreError(error)) {
    throw error;
  }
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: firebaseAuth?.currentUser?.uid ?? null,
      email: firebaseAuth?.currentUser?.email ?? null,
      emailVerified: firebaseAuth?.currentUser?.emailVerified ?? null,
      isAnonymous: firebaseAuth?.currentUser?.isAnonymous ?? null,
      tenantId: firebaseAuth?.currentUser?.tenantId ?? null,
      providerInfo:
        firebaseAuth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(database: Firestore): Promise<void> {
  try {
    await getDocFromServer(doc(database, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

function clearAppCheckDebugTokenFlag(): void {
  try {
    const globalSelf = self as unknown as {
      FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string;
    };
    if ('FIREBASE_APPCHECK_DEBUG_TOKEN' in globalSelf) {
      delete globalSelf.FIREBASE_APPCHECK_DEBUG_TOKEN;
    }
    if (typeof window !== 'undefined') {
      const globalWin = window as unknown as {
        FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string;
      };
      if ('FIREBASE_APPCHECK_DEBUG_TOKEN' in globalWin) {
        delete globalWin.FIREBASE_APPCHECK_DEBUG_TOKEN;
      }
    }
  } catch {
    // Ignore read-only global contexts
  }
}

function initAppCheck(app: FirebaseApp): void {
  if (appCheckInstance || typeof window === 'undefined') return;

  const env =
    (import.meta as unknown as { env?: Record<string, string | undefined> })
      .env ?? {};
  const siteKey = (
    firebaseAppletConfig.recaptchaSiteKey ||
    env.VITE_RECAPTCHA_SITE_KEY ||
    ''
  ).trim();
  const enableDebug = env.VITE_ENABLE_APPCHECK_DEBUG === 'true';

  if (!siteKey) {
    clearAppCheckDebugTokenFlag();
    appCheckReadyFlag = false;
    appCheckStatusValue = 'STANDBY_NO_KEY';
    return;
  }

  try {
    if (enableDebug) {
      (
        self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string }
      ).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    } else {
      clearAppCheckDebugTokenFlag();
    }

    appCheckInstance = initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });
    appCheckReadyFlag = true;
    appCheckStatusValue = 'ACTIVE';
  } catch (err) {
    console.warn('[ClearingPulse] App Check initialization deferred:', err);
    clearAppCheckDebugTokenFlag();
    appCheckReadyFlag = false;
    appCheckStatusValue = 'ERROR';
  }
}

function initRemoteConfig(app: FirebaseApp): void {
  if (remoteConfigInstance || typeof window === 'undefined') return;

  try {
    const env =
      (import.meta as unknown as { env?: Record<string, string | undefined> })
        .env ?? {};
    const rc = getFirebaseRemoteConfig(app);
    rc.settings.minimumFetchIntervalMillis = 300_000;
    rc.defaultConfig = {
      complexityThreshold: 6,
      marketCloseVolatilityMode: false,
      forceLocalPrivacyLock: false,
    };
    remoteConfigInstance = rc;
    remoteConfigReadyFlag = true;

    if (env.VITE_ENABLE_REMOTE_CONFIG_FETCH === 'true') {
      void fetchAndActivate(rc).catch(() => {
        // Safe fallback to defaultConfig when offline or Remote Config template is not yet published
      });
    }
  } catch (err) {
    console.warn('[ClearingPulse] Remote Config initialization skipped:', err);
    remoteConfigReadyFlag = false;
  }
}

function getOrInitFirebaseApp(): FirebaseApp {
  if (!firebaseAppInstance) {
    firebaseAppInstance =
      getApps().length > 0
        ? getApps()[0]
        : initializeApp(firebaseAppletConfig);
    firestoreDb = getFirestore(
      firebaseAppInstance,
      firebaseAppletConfig.firestoreDatabaseId
    );
    firebaseAuth = getAuth(firebaseAppInstance);

    initAppCheck(firebaseAppInstance);
    initRemoteConfig(firebaseAppInstance);
    void testConnection(firestoreDb);
  }
  return firebaseAppInstance;
}

export function initializeFirebaseServices(): FirebaseRuntimeStatus {
  getOrInitFirebaseApp();
  return getFirebaseRuntimeStatus();
}

export const firebaseApp: FirebaseApp = getOrInitFirebaseApp();

export const db: Firestore | null = (() => {
  getOrInitFirebaseApp();
  return firestoreDb;
})();

export const auth: Auth | null = (() => {
  getOrInitFirebaseApp();
  return firebaseAuth;
})();

export function getFirebaseRuntimeStatus(): FirebaseRuntimeStatus {
  const currentUser = firebaseAuth?.currentUser ?? null;
  const isConnected = Boolean(firestoreDb && currentUser);
  return {
    mode: isConnected ? 'FIRESTORE_CONNECTED' : 'LOCAL_FALLBACK',
    projectId: firebaseAppletConfig.projectId ?? null,
    databaseId: firebaseAppletConfig.firestoreDatabaseId ?? null,
    userEmail: currentUser?.email ?? null,
    userUid: currentUser?.uid ?? null,
    appCheckReady: appCheckReadyFlag,
    appCheckStatus: appCheckStatusValue,
    remoteConfigReady: remoteConfigReadyFlag,
    lastSyncedIso: isConnected ? new Date().toISOString() : null,
  };
}

export function readFirebaseRemoteConfigDefaults(): RemoteConfigParams {
  initializeFirebaseServices();
  if (!remoteConfigInstance) {
    return {
      complexityThreshold: 6,
      marketCloseVolatilityMode: false,
      forceLocalPrivacyLock: false,
    };
  }
  return {
    complexityThreshold: Math.min(
      10,
      Math.max(1, getNumber(remoteConfigInstance, 'complexityThreshold') || 6)
    ),
    marketCloseVolatilityMode: getBoolean(
      remoteConfigInstance,
      'marketCloseVolatilityMode'
    ),
    forceLocalPrivacyLock: getBoolean(
      remoteConfigInstance,
      'forceLocalPrivacyLock'
    ),
  };
}

export function subscribeToAuthState(
  callback: (user: User | null, status: FirebaseRuntimeStatus) => void
): () => void {
  initializeFirebaseServices();
  if (!firebaseAuth) {
    callback(null, getFirebaseRuntimeStatus());
    return () => {};
  }
  return onAuthStateChanged(firebaseAuth, (user) => {
    callback(user, getFirebaseRuntimeStatus());
  });
}

export async function signInWithGoogle(): Promise<User | null> {
  initializeFirebaseServices();
  if (!firebaseAuth) return null;
  try {
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(firebaseAuth, provider);
    return cred.user;
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code ?? '';
    if (
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      code === 'auth/popup-blocked'
    ) {
      return null;
    }
    console.warn('[ClearingPulse] Google Sign-In interrupted:', code || error);
    return null;
  }
}

export async function signOutFirebase(): Promise<void> {
  if (!firebaseAuth) return;
  try {
    await signOut(firebaseAuth);
  } catch (error) {
    console.warn('[ClearingPulse] Sign-Out warning:', error);
  }
}

/**
 * Persists Remote Config routing thresholds to Firestore `remoteConfigPolicies/{uid}`
 * when signed in, or safely to localStorage in fallback mode.
 */
export async function persistRemoteConfigPolicy(
  policy: RemoteConfigParams
): Promise<FirebaseRuntimeStatus> {
  try {
    localStorage.setItem(LOCAL_POLICY_STORAGE_KEY, JSON.stringify(policy));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }

  if (firestoreDb && firebaseAuth?.currentUser) {
    const uid = firebaseAuth.currentUser.uid;
    const path = `remoteConfigPolicies/${uid}`;
    const ref = doc(firestoreDb, 'remoteConfigPolicies', uid);
    try {
      await setDoc(
        ref,
        {
          ownerId: uid,
          complexityThreshold: policy.complexityThreshold,
          marketCloseVolatilityMode: policy.marketCloseVolatilityMode,
          forceLocalPrivacyLock: policy.forceLocalPrivacyLock,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  return getFirebaseRuntimeStatus();
}

export function loadLocalRemoteConfigPolicy(): Partial<RemoteConfigParams> | null {
  try {
    const raw = localStorage.getItem(LOCAL_POLICY_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<RemoteConfigParams>) : null;
  } catch {
    return null;
  }
}

/**
 * Syncs normalized settlement exception status to Firestore `settlementExceptions/{id}`
 * using merge writes to avoid create/update race conditions.
 */
export async function syncSettlementExceptionStatus(
  exception: TradeException
): Promise<void> {
  if (!firestoreDb || !firebaseAuth?.currentUser) return;
  const uid = firebaseAuth.currentUser.uid;
  const docId = `${uid}_${exception.id}`.replace(/[^a-zA-Z0-9_-]/g, '_');
  const path = `settlementExceptions/${docId}`;
  const ref = doc(firestoreDb, 'settlementExceptions', docId);

  try {
    await setDoc(
      ref,
      {
        ownerId: uid,
        tradeRef: exception.tradeRef.slice(0, 64),
        isin: exception.isin,
        ticker: exception.ticker.slice(0, 32),
        notionalCurrency: exception.notionalCurrency,
        notionalAmount: Math.max(1, exception.notionalAmount),
        isoFailCode: exception.isoFailCode,
        hoursToCutOff: Math.max(0, exception.hoursToCutOff),
        csdrDailyPenaltyEur: Math.max(0, exception.csdrDailyPenaltyEur),
        isMultiLegNetting: Boolean(exception.isMultiLegNetting),
        status: exception.status,
        schemaHealed: Boolean(exception.schemaHealed),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Records an immutable triage audit log entry in `triageAuditLogs` (or local fallback).
 * Ensures the referenced settlementException document exists first.
 */
export async function recordTriageAuditLog(
  exception: TradeException,
  triageResult: TriageResult
): Promise<void> {
  const localEntry = {
    exceptionId: exception.id,
    tradeRef: exception.tradeRef,
    inferenceSource: triageResult.telemetry.inferenceSource,
    routingMode: triageResult.telemetry.routingMode,
    latencyMs: triageResult.telemetry.latencyMs,
    piiScrubbed: triageResult.telemetry.piiScrubbed,
    schemaHealed: triageResult.telemetry.schemaHealed,
    modelUsed: triageResult.telemetry.modelUsed,
    timestampIso: triageResult.telemetry.timestampIso,
  };

  try {
    const existingRaw = localStorage.getItem(LOCAL_AUDIT_STORAGE_KEY);
    const parsed = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
    const next = [localEntry, ...parsed].slice(0, 50);
    localStorage.setItem(LOCAL_AUDIT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore localStorage failures
  }

  if (!firestoreDb || !firebaseAuth?.currentUser) return;
  const uid = firebaseAuth.currentUser.uid;
  const exceptionDocId = `${uid}_${exception.id}`.replace(/[^a-zA-Z0-9_-]/g, '_');

  const path = 'triageAuditLogs';
  try {
    await syncSettlementExceptionStatus(exception);
    await addDoc(collection(firestoreDb, 'triageAuditLogs'), {
      ownerId: uid,
      exceptionId: exceptionDocId,
      tradeRef: exception.tradeRef.slice(0, 64),
      inferenceSource: triageResult.telemetry.inferenceSource,
      routingMode: triageResult.telemetry.routingMode,
      latencyMs: Math.max(0, triageResult.telemetry.latencyMs),
      piiScrubbed: Boolean(triageResult.telemetry.piiScrubbed),
      schemaHealed: Boolean(triageResult.telemetry.schemaHealed),
      modelUsed: triageResult.telemetry.modelUsed.slice(0, 128),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
