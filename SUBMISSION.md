# Devpost submission text — Iris

## Tagline
One click makes any dense page readable — for dyslexia, ADHD, and screen readers.

## Description
Dense pages lock people out: 12px gray text, divs instead of headings, no labels, sentences that never end. Reader modes strip meaning; pasting into another tool breaks flow.

**Iris** is a Chrome extension that fixes the page in place. Set a reading profile once, open a hard article, click **Fix this page**: text enlarges into calm dyslexia-friendly spacing, key phrases highlight, hard paragraphs get a plain-language version with an original/plain toggle, a TL;DR appears on top, and the DOM is hydrated — `<main>` landmark, real `<h2>`s, skip link, image alts — so assistive tech can narrate it cleanly. Restore returns the original page.

## How Firebase AI Logic is used (hybrid inference)
All AI inference goes through the Firebase AI Logic SDK — nothing calls a model directly. Iris creates one model with `InferenceMode.PREFER_ON_DEVICE`: the request runs on **Gemini Nano (on-device)** when the device has it — sensitive reading content never leaves the machine, it works offline, and it costs nothing — and **falls back to a cloud Gemini model** (`gemini-2.5-flash-lite` via the Gemini Developer API) otherwise, so the feature reaches 100% of users. `initializeDeviceModel()` runs on the Fix click (Chrome's user-activation requirement); structured JSON output (`summary, keyPhrases, rewrites, headings`) feeds straight into the DOM engine; and the UI badge shows `response.inferenceSource` (ON_DEVICE vs IN_CLOUD) so the hybrid routing is visible, not a black box. App Check is enforced for AI Logic (debug provider for local builds).

## Features
- 3 reading profiles: Dyslexia (spacing/typography), ADHD (summary-first, calm highlights), Screen reader (tag + label hydration)
- Enlarge + respace, key-phrase highlight, plain-language rewrites with toggle, TL;DR banner
- DOM hydration: landmarks, headings, skip link, alt text, language, focus styles
- One-click apply + restore; works with zero Firebase setup via local fallback

## Value proposition
Every inaccessible article becomes readable where it already lives — no new app, no pasting, no data harvesting. Privacy-sensitive reading stays on-device; everyone else still gets the fix via cloud fallback. Built for the 1-in-5 people with reading differences and every screen-reader user hitting an untagged page.

## Platform
Web (Chrome) — Chrome extension with Gemini Nano 4 via Firebase AI Logic.

## Open source
Apache 2.0. Load `test-article.html`, click Fix, before → after in under 60 seconds.
