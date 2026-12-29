import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  disableNetwork,
  doc,
  enableNetwork,
  getDocFromServer,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = initializeFirestore(
  app,
  {
    experimentalAutoDetectLongPolling: true,
    experimentalLongPollingOptions: { timeoutSeconds: 8 },
    ignoreUndefinedProperties: true,
  },
  firebaseConfig.firestoreDatabaseId,
);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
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

const FIRESTORE_PROBE_URL = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/siteContent/profile`;

let connectionTested = false;
let connectionReachable = true;
let networkDisabled = false;
let inFlightProbe: Promise<boolean> | null = null;

async function pauseFirestoreNetwork(): Promise<void> {
  if (networkDisabled) return;
  networkDisabled = true;
  try {
    await disableNetwork(db);
  } catch {
    // Ignore shutdown/teardown errors while pausing retries
  }
}

export async function ensureFirestoreNetwork(): Promise<void> {
  if (!networkDisabled) return;
  networkDisabled = false;
  try {
    await enableNetwork(db);
  } catch {
    // Keep going; caller will surface any real error
  }
}

export function isFirestoreReachable(): boolean {
  return connectionReachable;
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    connectionTested = false;
    void ensureFirestoreNetwork();
  });
}

async function probeFirestoreRest(timeoutMs = 3500): Promise<boolean> {
  if (typeof fetch !== 'function') return true;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(FIRESTORE_PROBE_URL, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    // 200, 403, or 404 all confirm the Firestore backend responded cleanly
    return res.ok || res.status === 403 || res.status === 404;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function testConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    connectionTested = true;
    connectionReachable = false;
    await pauseFirestoreNetwork();
    return false;
  }
  if (connectionTested) return connectionReachable;
  if (inFlightProbe) return inFlightProbe;

  inFlightProbe = (async () => {
    try {
      // Stage 1: Fast AbortController REST probe so offline/blocked networks never trigger WebChannel timeouts
      const restReachable = await probeFirestoreRest(3500);
      if (!restReachable) {
        connectionReachable = false;
        await pauseFirestoreNetwork();
        console.warn('Firestore is currently unreachable; using bundled portfolio content.');
        return false;
      }

      // Stage 2: Verify SDK WebChannel transport with a 5s cutoff (< SDK's 10s error timer)
      await ensureFirestoreNetwork();
      let timeoutId: ReturnType<typeof setTimeout> | undefined;
      const timeoutPromise = new Promise<never>((_resolve, reject) => {
        timeoutId = setTimeout(() => reject(new Error('the client is offline')), 5000);
      });
      try {
        await Promise.race([
          getDocFromServer(doc(db, 'siteContent', 'profile')),
          timeoutPromise,
        ]);
        connectionReachable = true;
      } finally {
        if (timeoutId !== undefined) clearTimeout(timeoutId);
      }
      return connectionReachable;
    } catch (error) {
      const code = (error as { code?: string } | null)?.code;
      const msg = error instanceof Error ? error.message : String(error);
      if (
        code === 'unavailable' ||
        code === 'deadline-exceeded' ||
        msg.includes('the client is offline') ||
        msg.includes('Could not reach Cloud Firestore')
      ) {
        connectionReachable = false;
        // Explicitly cancel the SDK's internal 10s retry timer before it logs an error
        await pauseFirestoreNetwork();
        console.warn('Firestore is currently operating offline; using bundled portfolio content.');
      } else {
        // Non-network responses (e.g. permission-denied, not-found) prove the backend answered
        connectionReachable = true;
      }
      return connectionReachable;
    } finally {
      connectionTested = true;
      inFlightProbe = null;
    }
  })();

  return inFlightProbe;
}
