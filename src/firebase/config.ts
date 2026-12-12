import { initializeApp } from 'firebase/app';
import { Analytics, getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

interface FirebaseClientConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
  firestoreDatabaseId?: string;
}

const cfg = firebaseConfig as FirebaseClientConfig;

export function isFirebaseConfigured(): boolean {
  const projectId = (cfg.projectId || '').trim();
  const apiKey = (cfg.apiKey || '').trim();
  const authDomain = (cfg.authDomain || '').trim();
  const appId = (cfg.appId || '').trim();
  return Boolean(
    projectId &&
      apiKey &&
      authDomain &&
      appId &&
      projectId !== 'remixed-project-id' &&
      !projectId.includes('YOUR_'),
  );
}

const app = initializeApp(cfg);

export const db =
  cfg.firestoreDatabaseId && cfg.firestoreDatabaseId !== '(default)'
    ? getFirestore(app, cfg.firestoreDatabaseId)
    : getFirestore(app);

export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export let analytics: Analytics | null = null;
if (typeof window !== 'undefined' && cfg.measurementId) {
  void isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      // Ignore analytics initialization errors in unsupported/ad-blocked environments
    });
}

export const FIREBASE_PROJECT_ID = cfg.projectId;
export const FIREBASE_DATABASE_ID = cfg.firestoreDatabaseId || '(default)';

async function testConnection() {
  if (!isFirebaseConfigured()) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: client is offline.');
    }
  }
}

void testConnection();
