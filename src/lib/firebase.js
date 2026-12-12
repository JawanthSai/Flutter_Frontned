import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ||
    'flutter-9a127.firebaseapp.com',
  projectId:
    import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || 'flutter-9a127',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ||
    'flutter-9a127.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || ''
};

const PLACEHOLDER_VALUES = new Set([
  '',
  'your_api_key_here',
  'your_app_id_here',
  'your_messaging_sender_id_here'
]);

export const isFirebaseConfigured =
  !PLACEHOLDER_VALUES.has(firebaseConfig.apiKey) &&
  !PLACEHOLDER_VALUES.has(firebaseConfig.appId) &&
  !PLACEHOLDER_VALUES.has(firebaseConfig.projectId);

export const firebaseProjectId = firebaseConfig.projectId;

let app = null;
let auth = null;
let db = null;
let secondaryAuth = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app, 'default');
}

/**
 * Secondary Auth instance used by Super Admin to provision new Admin / Citizen
 * accounts in Firebase Auth without signing out the active Super Admin session.
 */
export function getSecondaryAuth() {
  if (!isFirebaseConfigured) return null;
  if (secondaryAuth) return secondaryAuth;
  const existing = getApps().find((a) => a.name === 'admin-provisioning');
  const secApp = existing || initializeApp(firebaseConfig, 'admin-provisioning');
  secondaryAuth = getAuth(secApp);
  return secondaryAuth;
}

export { app, auth, db };
