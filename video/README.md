# Iris video — how to finish tonight (read this first)

You have a full draft that already runs 2:58 with VO. Three jobs left: real voices, your footage, render.

## 1. Real voiceover (the Deepgram key failed)

The key in chat returns `401 INVALID_AUTH`. Mint a fresh one: https://console.deepgram.com → API Keys → run:

```bash
cd video && ./gen_vo.sh YOUR_NEW_KEY
```

That writes 8 real wavs into `hyperframes/assets/vo/` (same names, same lengths-ish).
No key / no budget? Free fallback, no account: `pip install kokoro-onnx soundfile`, then
`npx hyperframes tts` per script in VO_SCRIPTS.md — or record yourself; scripts are written to be read aloud.

## 2. Your footage (the middle 6 sections)

Each feature scene = 2s title card + labelled slate that tells you exactly what to record.
Record at 1280×720+ from `test-article.html` per SLIDES.md edit map, then either:

- (a) Easy: keep the Hyperframes draft as-is (slates are honest placeholders) and cut your clips in over the slates in any editor, VO wavs on the timeline; or
- (b) Fancy: replace each slate `<div>` with a `<video data-has-audio>` of your recording, same `data-start`/`data-duration`, and render everything from Hyperframes.

Shot list (all in DEMO.md too): popup + tick 3 profiles + Fix click · before/after type close-up (hold after ≥5s) · highlight scroll · original/plain toggle + TL;DR · DevTools main/h2/alt + screen-reader pass · Read-aloud + badge close-up.

## 3. Check + render

```bash
cd video/hyperframes
npx hyperframes check --json            # fix every error, weigh warnings
npx hyperframes snapshot --review       # look at frames (see REVIEW below)
npx hyperframes timeline --json         # verify 178s, VO spans, no gaps
# render sections (so you can splice) or the whole draft:
npx hyperframes render --range 0,28 -o intro.mp4
npx hyperframes render --range 28,150 -o features.mp4
npx hyperframes render --range 150,178 -o outro.mp4
```

Then captions (mandatory for this topic): transcript is VO_SCRIPTS.md verbatim.
Upload to YouTube, paste link + RESEARCH.md sources into the Devpost description.

## Files

| File | What |
|---|---|
| `RESEARCH.md` | every stat + source (WebAIM 2025/26, CDC, Rello 2016, CHI 2026, W3C COGA) |
| `VO_SCRIPTS.md` | 8 read-ready VO takes, timings, splice marks |
| `SLIDES.md` | on-screen copy + edit map |
| `STORYLINES.md` / `SPEC.md` | story choice + build spec |
| `gen_vo.sh` | one-command Deepgram VO generation |
| `hyperframes/` | the video project (index + 8 scenes + logo + 8 VO slots) |
