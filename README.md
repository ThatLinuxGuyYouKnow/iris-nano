# Iris — Reading Fix

**One click makes dense pages readable.** A Chrome extension that hydrates the DOM for screen readers and rewords / enlarges / highlights text for readers with dyslexia and ADHD.

Built for **#BuildHybridAI 2026** (Firebase Hybrid AI Hackathon). All AI inference goes through **Firebase AI Logic** with **hybrid inference**: on-device **Gemini Nano** when available (private, free, offline-capable), automatic fallback to a cloud Gemini model otherwise.

## The 60-second demo

1. `chrome://extensions` → enable **Developer mode** → **Load unpacked** → select this folder.
2. Open `test-article.html` (or copy its path into Chrome) — a deliberately dense, badly-accessible Karpathy-style post: tiny gray text, no headings, no landmarks, no alt text.
3. Click the **Iris** toolbar icon → pick a profile (Dyslexia / ADHD / Screen reader) → **✨ Fix this page**.
4. Watch the before → after: warm paper background, large spaced type, a **TL;DR** box, key phrases highlighted, hard paragraphs get a **plain version** with an original/plain toggle, and the DOM gains `<main>`, `<h2>`s, skip-link, and image alts (check VoiceOver / ChromeVox or DevTools).
5. The badge tells you where inference ran: **ON-DEVICE · Gemini Nano** 🔒 or **CLOUD · Gemini** ☁️. With no Firebase keys it still demos fully via **LOCAL FALLBACK**.

## Firebase setup (for real hybrid AI)

Without keys, Iris uses its built-in local fallback (rule-based simplify + highlight) so the UX is fully demoable. To enable Nano + cloud:

1. Create a project at the [Firebase console](https://console.firebase.google.com/), go to **AI Services › AI Logic › Get started**, choose the **Gemini Developer API** (free tier).
2. App Check is enforced for AI Logic automatically. For local dev, enable the debug provider: with `self.FIREBASE_APPCHECK_DEBUG_TOKEN = true` (already set in `src/firebase-init.js` for `localhost`/extension pages), load the extension once, copy the `AppCheck debug token` from the console, and register it under **Security › App Check › Apps › Manage debug tokens**. Never commit tokens.
3. Copy `src/firebase-config.example.js` values: paste your web-app config into `src/firebase-config.js` (this file is a placeholder — **never commit real keys to a public repo**).
4. `npm install && npm run build` (bundles `firebase/*` locally — Manifest V3 forbids remote scripts, so no CDN), then **reload** the extension.
5. Use Chrome Desktop 139+ with `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` **Enabled** for on-device Nano. First run may download the model (several minutes); `PREFER_ON_DEVICE` falls back to cloud instead of hanging.

## How hybrid inference is used

- Single SDK, single call: `getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE })` (`src/firebase-init.js`).
- `model.initializeDeviceModel()` is called on the **Fix this page** click (user activation, as Chrome requires).
- One `generateContent()` call per fix, with **structured output** (`responseMimeType: "application/json"` + schema) returning `{ summary, keyPhrases, rewrites, headings }` — directly consumed by the DOM engine.
- The popup badge surfaces `response.inferenceSource` (`ON_DEVICE` / `IN_CLOUD`), making the hybrid routing visible to judges.
- Firestore/Remote Config hooks are intentionally deferred: preferences persist in `chrome.storage.local` for the PoC (no login friction for AT users); `inCloudParams.model` is the seam where Remote Config would drive model selection.

## Project structure

| File | Role |
|---|---|
| `manifest.json` | MV3 manifest (action popup + content script on all URLs) |
| `popup.html` / `popup.css` | Profile picker + Fix/Restore UI + inference badge |
| `src/popup.js` → `popup.bundle.js` | Preference I/O, prompt building, AI call, messaging (built with esbuild) |
| `src/firebase-init.js` | All Firebase AI Logic setup (hybrid model, App Check, schema) |
| `src/firebase-config.js` | Placeholder keys — paste yours locally, never commit |
| `content.js` / `iris.css` | Extract → enlarge/highlight/simplify/hydrate → restore. Zero dependencies |
| `background.js` | Minimal service worker |
| `test-article.html` | Deliberately inaccessible dense article for the demo |
| `SUBMISSION.md` | Devpost submission text · `DEMO.md` — 3-min video script |

## PoC boundary (per approved scope)

**In:** extension only, single test article, DOM ingestion only, preset profile, enlarge + highlight + simplify, DOM-tag hydration.
**Cut:** mobile trigger, screenshot/app ingestion, custom TTS (relies on the user's existing screen reader speaking the hydrated DOM), multi-site generality.

## License

Apache 2.0 — see `LICENSE`.
