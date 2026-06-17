import { initializeApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  Auth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from 'firebase/auth';

const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Real phone OTP is active only when a Firebase api key is configured at build
// time; otherwise the app uses the built-in dev console OTP flow.
export const firebaseEnabled = !!cfg.apiKey;

let app: FirebaseApp | undefined;
let authInstance: Auth | undefined;

export const getFirebaseAuth = (): Auth => {
  if (!authInstance) {
    app = initializeApp(cfg);
    authInstance = getAuth(app);
    authInstance.useDeviceLanguage();
  }
  return authInstance;
};

// The confirmation handle is created on the phone screen and consumed on the
// verify screen (kept in-module across the two routes).
let pendingConfirmation: ConfirmationResult | null = null;

let recaptcha: RecaptchaVerifier | null = null;
const getRecaptcha = (containerId: string): RecaptchaVerifier => {
  const auth = getFirebaseAuth();
  if (!recaptcha) {
    recaptcha = new RecaptchaVerifier(auth, containerId, { size: 'invisible' });
  }
  return recaptcha;
};

export const sendFirebaseOtp = async (phone: string, recaptchaContainerId: string): Promise<void> => {
  const auth = getFirebaseAuth();
  const verifier = getRecaptcha(recaptchaContainerId);
  pendingConfirmation = await signInWithPhoneNumber(auth, phone, verifier);
};

// Confirm the SMS code and return a Firebase ID token for our backend to verify.
export const confirmFirebaseOtp = async (code: string): Promise<string> => {
  if (!pendingConfirmation) throw new Error('No verification in progress. Please request a new code.');
  const cred = await pendingConfirmation.confirm(code);
  pendingConfirmation = null;
  return cred.user.getIdToken();
};

export const hasPendingFirebaseConfirmation = () => !!pendingConfirmation;
