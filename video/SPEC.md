# Iris video SPEC — storyline A, "The wall comes down"

- Length: intro 28s + feature sections (card + labelled footage slate, VO plays over slate) f1 18 · f2 20 · f3 16 · f4 22 · f5 22 · f6 24 + outro 28 = 178s total (2:58, under the 3:00 Devpost cap even as a full draft render).
- Aspect: 1920×1080, 30fps. Root durations: intro 30, each bumper 6, outro 30.
- Grounds: intro S1–S2 ink #14121F; S3–S4 + all bumpers + outro paper #FAF7EF. (BANNED by default: dark void with floating UI, glow/particles, cream-serif-mono-label look, everything fading up, three-cards-in-row, docked logo.)
- Type: Outfit 700 titles (≥96px), Inter 400 body (≥40px). ≤6 words/line, one line at a time. Key text inside 80% title-safe, all content inside 90% action-safe.
- Brand: 5-bar Iris mark (logo.svg in assets) in indigo→white gradient; accent yellow #FDE047 rationed to one highlighted word per card + payoff badge.
- Motion: one continuous push (scale 1→1.06 over scenes); card entries 0.4–0.6s power4.out with 8px→0 blur; bars draw left→right staggered 0.08s; end-card mark drawn by stroke, wordmark wipes beside it, CTA holds 3s.
- Sound: VO wavs in assets/vo (24kHz). Music bed optional, ducked −12dB under VO. Click chime on each bumper number land.
- Proof: NO invented UI. Feature beats are title cards only; the product appears solely in your screen recordings, spliced per SLIDES.md edit map. Bumper hosts are labelled placeholders, not mockups.
- Captions: burn from VO_SCRIPTS.md transcript; 24fps-safe line breaks.
- Claims trace: "95% fail / 50 errors" → WebAIM Million 2025; "15.5M" → CDC MMWR 2024; "18pt / 1.5×" → Rello et al. 2016 + BDA; "1 in 5" → IDA 15–20% (say "reads differently" to stay honest). See RESEARCH.md.
- Renders: `intro.mp4` (intro), `f1..f6.mp4` (bumpers), `outro.mp4` (outro). Verify with `npx hyperframes check --json` + snapshots before render.
