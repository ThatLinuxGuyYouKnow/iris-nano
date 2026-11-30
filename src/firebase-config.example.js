// Copy this file to firebase-config.js and paste your values from the
// Firebase console (Project settings > Your apps > Web app).
// NEVER commit firebase-config.js with real keys to a public repo.
// Without real values Iris still works via its built-in local fallback
// (rule-based simplify + highlight), but AI calls will use that fallback
// and report inferenceSource "LOCAL_FALLBACK" instead of ON_DEVICE/IN_CLOUD.

export const FIREBASE_CONFIG = {
  apiKey: "PASTE_YOUR_API_KEY",
  authDomain: "PASTE_YOUR_PROJECT.firebaseapp.com",
  projectId: "PASTE_YOUR_PROJECT_ID",
  storageBucket: "PASTE_YOUR_PROJECT.appspot.com",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID",
  // Optional: reCAPTCHA Enterprise site key for App Check in production.
  // Leave empty for local development (debug provider flow).
  appCheckSiteKey: "",
  // Optional: App Check debug token registered in the Firebase console
  // (Security > App Check > Apps > Manage debug tokens). Local only.
  appCheckDebugToken: "",
};
