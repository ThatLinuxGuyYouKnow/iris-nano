# Iris demo video script (≤ 3:00, target 1:30)

## 0:00–0:15 — The problem (show, don't tell)
- Open `test-article.html`. Zoom on the tiny gray text, no headings.
- Turn on a screen reader (or show DevTools Elements: all `<div>`, no landmarks).
- Say: *"This is a dense post with zero accessibility. Reader mode strips it, and my screen reader gets soup. I'm building for readers with dyslexia and ADHD — like me, I bounce off word salads."*

## 0:15–0:35 — The fix (the "oh, that's cool" beat)
- Click the Iris icon. Show the 4 profiles; tick **Dyslexia + ADHD + Focus** — comorbidity is the point, and Focus visibly strips the page chrome.
- Click **✨ Fix this page**. Count the transformation live:
  warm background, big spaced type, TL;DR box, yellow key-phrase highlights, plain-version toggles.
- Say: *"Same page, same meaning — now I can actually read it. Under a minute."*
- Click **🔊 Read summary aloud** — cloud TTS voices the TL;DR (Nano can't do audio, so this one is cloud-only by design).

## 0:35–1:00 — Hybrid AI, made visible
- Point at the badge: **ON-DEVICE · Gemini Nano** (or CLOUD if Nano isn't downloaded).
- Say: *"All AI goes through Firebase AI Logic. It prefers Gemini Nano on my device — private, free, works offline — and falls back to cloud Gemini when Nano isn't there. That badge is the real `inferenceSource` from the SDK, not a mock."*
- Toggle a rewrite back to **original** to show nothing is destroyed.

## 1:00–1:20 — Screen-reader side
- Show DevTools: `<main id="iris-main">`, `<h2>`s where divs were, skip link, alt text.
- Run the screen reader again — it now walks headings cleanly.
- Say: *"The same fix hydrates the DOM, so assistive tech narrates it — and the Read-aloud button voices the summary directly for anyone who wants audio now."*

## 1:20–1:30 — Close
- Click **Restore original** → page snaps back.
- Say: *"Iris: one click, readable for everyone. On-device first, cloud when needed."*
- End card: repo URL, `npm install && npm run build`, Firebase AI Logic + App Check.

## B-roll / captions
- Record at 1280×720, captions on. Keep the before/after split on screen ≥ 5s each.
