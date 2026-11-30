// Iris — Firebase AI Logic (hybrid inference) setup.
// All AI inference in Iris goes through this module. Nothing calls the
// Prompt API or a cloud model directly — the Firebase AI Logic SDK decides
// whether a request runs on-device (Gemini Nano) or in-cloud, based on mode.
//
// Usage from popup (bundled via esbuild):
//   import { getIrisModel, describeBackend } from "./firebase-init.js";

import { initializeApp, getApps, getApp } from "firebase/app";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  CustomProvider,
} from "firebase/app-check";
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
} from "firebase/ai";
import { FIREBASE_CONFIG } from "./firebase-config.js";

let cached = null;

function hasRealConfig(cfg) {
  return (
    cfg &&
    typeof cfg.apiKey === "string" &&
    cfg.apiKey.length > 10 &&
    !cfg.apiKey.includes("PASTE") &&
    typeof cfg.projectId === "string" &&
    !cfg.projectId.includes("PASTE")
  );
}

export function isFirebaseConfigured() {
  try {
    return hasRealConfig(FIREBASE_CONFIG);
  } catch {
    return false;
  }
}

/**
 * Initialize Firebase + App Check + hybrid model.
 * Mode is PREFER_ON_DEVICE: run on Gemini Nano when present (private, free,
 * offline-capable), otherwise fall back to the cloud model automatically.
 * Throws a catchable error when Firebase isn't configured so the caller can
 * use the built-in local fallback and still demo the full UX.
 */
export async function getIrisModel(onProgress) {
  if (!isFirebaseConfigured()) {
    const err = new Error("FIREBASE_NOT_CONFIGURED");
    err.code = "FIREBASE_NOT_CONFIGURED";
    throw err;
  }
  if (cached) return cached;

  const app =
    getApps().length > 0 ? getApp() : initializeApp(FIREBASE_CONFIG);

  // App Check is required for AI Logic. For local/dev builds we use the
  // debug provider (debug token flow). Never commit real debug tokens.
  try {
    if (
      typeof self !== "undefined" &&
      (location.hostname === "localhost" ||
        location.protocol === "chrome-extension:")
    ) {
      self.FIREBASE_APPCHECK_DEBUG_TOKEN =
        FIREBASE_CONFIG.appCheckDebugToken || true;
    }
    // ReCaptchaEnterpriseProvider needs a site key. For local/dev builds
    // with a debug token registered in the console (Security > App Check >
    // Manage debug tokens), activate App Check with a placeholder provider:
    // initializeAppCheck MUST run for the debug exchange to attach tokens.
    // (Without this, cloud calls fail 401 even with a valid debug token.)
    if (FIREBASE_CONFIG.appCheckSiteKey) {
      initializeAppCheck(app, {
        provider: new ReCaptchaEnterpriseProvider(
          FIREBASE_CONFIG.appCheckSiteKey
        ),
        isTokenAutoRefreshEnabled: true,
      });
    } else if (FIREBASE_CONFIG.appCheckDebugToken) {
      initializeAppCheck(app, {
        provider: new CustomProvider({
          getToken: () =>
            Promise.reject(new Error("App Check debug mode: provider unused")),
        }),
        isTokenAutoRefreshEnabled: false,
      });
    }
  } catch (e) {
    // App Check init must never block the reading fix; log and continue.
    console.warn("[iris] App Check init skipped:", e?.message || e);
  }

  const ai = getAI(app, { backend: new GoogleAIBackend() });

  // Default cloud fallback is the gemini flash-lite class; override to a
  // current low-latency model. Remote Config could drive this later.
  // NOTE: gemini-2.5-flash-lite was retired for new projects (404) —
  // verified working 2026-11-30 with gemini-3.5-flash-lite.
  // NOTE: in hybrid mode top-level generationConfig is IGNORED by the SDK —
  // cloud config must live inside inCloudParams (else structured output
  // silently stops working).
  const model = getGenerativeModel(ai, {
    mode: InferenceMode.PREFER_ON_DEVICE,
    inCloudParams: {
      model: "gemini-3.5-flash-lite",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: IRIS_RESULT_SCHEMA,
        temperature: 0.4,
        maxOutputTokens: 2048,
      },
    },
  });

  // Must be called on/after user activation (the "Fix this page" click is
  // exactly that) and before generateContent. Starts the Nano download if
  // needed; PREFER_ON_DEVICE falls back to cloud instead of hanging.
  try {
    if (typeof model.initializeDeviceModel === "function") {
      model.initializeDeviceModel((p) => {
        if (typeof onProgress === "function") {
          try {
            onProgress(p);
          } catch {}
        }
      });
    }
  } catch (e) {
    console.warn("[iris] initializeDeviceModel:", e?.message || e);
  }

  cached = { app, ai, model };
  return cached;
}

export function describeBackend() {
  return {
    sdk: "firebase/ai",
    inferenceMode: "PREFER_ON_DEVICE",
    onDevice: "Gemini Nano via Chrome Prompt API (Chrome Desktop 139+)",
    cloudFallback: "gemini-3.5-flash-lite via Gemini Developer API",
    tts: "gemini-2.5-flash-preview-tts, cloud-only (Nano cannot synthesize audio)",
    appCheck: "enforced (debug provider for local builds)",
  };
}

/** JSON schema for structured output — keeps responses parseable for DOM work. */
export const IRIS_RESULT_SCHEMA = {
  type: "object",
  properties: {
    summary: {
      type: "string",
      description: "Two-sentence plain-language summary, grade 6 reading level.",
    },
    keyPhrases: {
      type: "array",
      items: { type: "string" },
      description: "Up to 8 short exact-substring phrases worth highlighting.",
    },
    rewrites: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "integer" },
          simple: { type: "string" },
        },
        required: ["id", "simple"],
      },
    },
    headings: {
      type: "array",
      items: { type: "string" },
      description: "Short accessible headings, one per chunk, in order.",
    },
  },
  required: ["summary", "keyPhrases", "rewrites"],
};
