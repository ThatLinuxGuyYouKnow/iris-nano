# Iris VO scripts — read exactly as written (plain words = TTS-safe)

Voice: calm female narrator (Deepgram `aura-2-thalia-en`, speed 1.0). Timing assumes ~150 wpm (words ÷ 2.5 = seconds).
Ellipses `...` = Deepgram natural pause. Each file is < 2000 chars (Deepgram limit).
Total VO ≈ 2:05. With your app footage between sections the cut lands at ~2:30–2:55 (under the 3:00 Devpost cap).

Status: scripts final. Audio NOT yet generated — the provided Deepgram key returned `401 INVALID_AUTH`
on 2026-11-30. Run `./gen_vo.sh YOUR_WORKING_KEY` once fixed (or see fallback in that script).

---

## VO-00 INTRO (slides 1–4, ~27s, 68 words)

> Most of the web is unreadable for millions of people. ... Ninety-five percent of top sites fail basic accessibility. Tiny gray text. No headings. No labels. ...
> If you have dyslexia or ADHD, a dense page is a wall. ... Iris knocks that wall down, right where you read.

SPLICE → your footage: `test-article.html` before-state (tiny text, DevTools = div soup), ~5s.

## VO-01 PROFILES (feature 1, ~16s, 40 words)

> Pick what you need. Dyslexia. ADHD. Screen reader. Focus. ... Tick any combo — dyslexia plus ADHD is common. ... Iris builds one fix from your profiles.

SPLICE → your footage: popup, tick Dyslexia + ADHD + Focus, click Fix, ~10–15s.

## VO-02 TYPE (feature 2, ~18s, 45 words)

> First, type you can actually read. Bigger characters. Generous spacing. Warm paper instead of glare white. ... Studies show readability keeps climbing up to eighteen-point type with roomy line spacing.

SPLICE → your footage: before/after typography close-up, ~8s.

## VO-03 HIGHLIGHTS (feature 3, ~14s, 35 words)

> Key phrases light up in calm yellow. ... Your eye lands where the meaning is, and when attention drifts, you find your way back.

SPLICE → your footage: highlighted key phrases scroll, ~6s.

## VO-04 PLAIN LANGUAGE (feature 4, ~20s, 50 words)

> Hard paragraphs get a plain-language version beside the original. ... Nothing is destroyed — flip the toggle any time. ... And a short summary sits on top, so you get the point before you commit.

SPLICE → your footage: toggle original/plain, TL;DR box, ~10s.

## VO-05 SCREEN READER (feature 5, ~20s, 48 words)

> Underneath, Iris repairs the page for assistive tech. Real landmarks. Real headings. A skip link. Descriptions for images. ... What was soup becomes something a screen reader can narrate cleanly.

SPLICE → your footage: DevTools Elements (main, h2s, alts) + screen reader pass, ~10s.

## VO-06 HYBRID + READ-ALOUD (feature 6, ~22s, 55 words)

> Press read, and Iris voices the summary out loud. ... And here is the badge that matters. On-device Gemini Nano when your machine has it — private, free, offline. Cloud Gemini when it does not. ... One Firebase AI Logic call routes it automatically.

SPLICE → your footage: Read-aloud click + badge close-up (ON-DEVICE vs CLOUD), ~10s.

## VO-07 OUTRO (slides, ~26s, 64 words)

> Every inaccessible article becomes readable where it already lives. No new app. No pasting. No harvesting your reading. ... Sensitive pages stay on your device. Everyone else still gets the fix from the cloud. ...
> Iris. One click. Readable for everyone. ... On-device first, cloud when needed.

HOLD → end card (repo URL + install command), 3s, music out.

---

## Recording / generation notes

- Read numbers as words ("ninety-five percent", "eighteen-point") — done above.
- No emoji, no symbols, no URLs in VO. URLs live on the end card only.
- Pauses: `...` renders as a natural breath in Aura-2. Don't add SSML.
- Files: `vo-00-intro.wav`, `vo-01-profiles.wav`, … `vo-07-outro.wav` in `hyperframes/assets/vo/`.
- If a take runs long, trim the middle sentence of VO-02 or VO-04 first (marked expendable in SLIDES.md).
