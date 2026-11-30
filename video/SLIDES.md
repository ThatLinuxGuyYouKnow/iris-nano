# Iris slide content — on-screen copy per section (Hyperframes scenes)

Rule: ≤6 words per line, one idea per card. VO carries the argument; slides carry the proof.
Brand: indigo #4F46E5 · ink #1E1B4B · paper #FAF7EF · highlight #FDE047 · white #FFFFFF.
Type: titles Outfit 700, body Inter 400. All key text inside 80% title-safe.

---

## INTRO — Scene `intro` (0–30s, VO-00)

| Time | Slide | On-screen |
|---|---|---|
| 0.0–6s | S1 hook stat | **95% of top sites fail** / *basic accessibility* (small: WebAIM Million 2025, 1M home pages) |
| 6–13s | S2 failures | **50 errors per page** / chips: *contrast 79% · no alt 55% · no labels 48%* |
| 13–21s | S3 who | **A wall for dyslexia + ADHD** / *15.5M US adults diagnosed · 1 in 5 reads differently* |
| 21–30s | S4 reveal | **Iris knocks it down** / *one click · where you read* + logo mark + SPLICE marker |

## FEATURE BUMPERS — title cards (6s each, VO-01…VO-06 under your footage)

Each bumper: number + name + one-line promise. Rendered in Hyperframes; your screen recording follows each card.

| Scene | Card | Promise line |
|---|---|---|
| `f1-profiles` | **01 · Your profiles** | *Dyslexia · ADHD · Screen reader · Focus* |
| `f2-type` | **02 · Type you can read** | *Bigger · roomier · warm paper* |
| `f3-highlight` | **03 · Meaning lights up** | *Key phrases in calm yellow* |
| `f4-plain` | **04 · Plain version + TL;DR** | *Original stays · toggle anytime* (expendable sentence lives here) |
| `f5-at` | **05 · Fixed for assistive tech** | *Landmarks · headings · skip link · alts* |
| `f6-hybrid` | **06 · Private by default** | *Nano on-device → cloud fallback* + badge art |

Splice order: bumper card (2s) → YOUR footage (6–15s, VO plays over it) → next bumper.
Total middle ≈ 6 × (2 + 10) ≈ 72s + VO overlaps = ~1:25.

## OUTRO — Scene `outro` (0–30s, VO-07)

| Time | Slide | On-screen |
|---|---|---|
| 0–8s | O1 claim | **Readable where it lives** / *No new app · no pasting · no harvesting* |
| 8–16s | O2 hybrid | **On-device first** / *Nano = private · free · offline* → **cloud when needed** |
| 16–30s | O3 end card | Logo mark draws in · **Iris — one click, readable for everyone** · repo URL · `npm install && npm run build` · *Firebase AI Logic · App Check* · hold 3s |

## Edit map (for you in Premiere/Resolve)

1. `intro.mp4` (render scenes intro) — 30s
2. For each feature: `fN.mp4` (2s card) + your screen recording with matching `vo-0N.wav` laid under it
3. `outro.mp4` — 30s
4. Captions: burn in (accessibility video must be captioned). Transcript = VO_SCRIPTS.md verbatim.
5. Target: 1920×1080, 30fps, ≤3:00, upload to YouTube, link in Devpost.
