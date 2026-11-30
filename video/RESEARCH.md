# Iris video research — why this matters (cite on screen / in description)

All stats below are from primary sources. Use the short on-screen line; put the full citation in the YouTube description.

## 1. Web accessibility guidelines (WCAG)

- **What:** W3C Web Content Accessibility Guidelines (WCAG) 2.2 — the shared international standard. 13 guidelines under 4 principles: **Perceivable, Operable, Understandable, Robust** (POUR). Each has testable success criteria at levels **A → AA → AAA**. Most policies require **AA**.
- **Covers:** text alternatives, captions, adaptable layout, contrast, keyboard access, enough time, seizures, navigation, readable/understandable text, error help, compatibility.
- **Beyond WCAG:** W3C COGA (Cognitive Accessibility) supplemental guidance — use clear words, short sentences, summaries of long docs, white spacing, help users focus, don't rely on memory, support personalization. Iris implements exactly these: TL;DR summary, plain-language rewrites, 1.8 line-height, chunked blocks, Focus mode.
- Sources: W3C WAI WCAG 2 Overview; WCAG 2.2 Rec (Dec 2024); W3C COGA "Making Content Usable"; DfE COGA guidelines.

## 2. How much of the web violates it

- **94.8% of the top 1,000,000 home pages had detectable WCAG 2 A/AA failures** (WebAIM Million 2025, Feb 2025 crawl, WAVE engine). Average **51 errors per page** — about 1 barrier every 24 elements. Six basic failures account for 96% of errors.
- **Top failures (2025):** low-contrast text **79.1%** · missing image alt text **55.5%** · missing form labels **48.2%** · empty links **45.4%** · empty buttons **29.6%** · missing page language **15.8%**.
- Trend: barely moved in 7 years (97.8% → 94.8%, 2019–2025). **2026 regressed to 95.9% / 56.1 errors per page.** Only ~42.6% of pages even have a `<main>` landmark (2025).
- On-screen line: *"95% of top sites fail basic accessibility — about 50 errors per home page."*
- Source: WebAIM Million 2025 (+ 2026 update).

## 3. Who it locks out — ADHD, dyslexia, screen-reader users

- **ADHD:** ~**6.0% of US adults = 15.5M people** have a current diagnosis (CDC MMWR Oct–Nov 2023, Staley et al. 2024); over half diagnosed as adults. Global: ~6.8% symptomatic adults, ~2.6% persistent (Song et al. 2021); pooled adult prevalence ~3.1% (21M-person umbrella review). ~15–20% of people are neurodivergent overall (Doyle 2020).
- **Dyslexia / reading differences:** the widely cited figure is **1 in 5 (15–20%)** with language-based reading difficulty (IDA / Shaywitz). Comorbidity with ADHD is very high — ADHD multiplies dyslexia risk ~4× (PMC 2021).
- **Screen readers:** missing alt text (55%), missing labels (48%), empty links/buttons (~30–45%), missing landmarks hit AT users on nearly every page.

## 4. Readability studies — what actually helps ADHD/dyslexic readers

1. **Bigger type helps, up to ~18pt.** Eye-tracking (n=104, Wikipedia articles, Arial 10–26pt): fixation durations fall and comprehension rises up to 18pt; beyond 22pt no further gain (Rello, Pielot & Marcos 2016). → Iris: 1.18rem body, 1.32rem spotlight blocks.
2. **1.5× line spacing + paragraph gaps.** British Dyslexia Association style guide: 1.5 spacing; WCAG 1.4.12 requires pages to survive 1.5× line / 2× paragraph / 0.12× letter spacing. Crowding research: +tracking measurably cuts decoding errors. → Iris: line-height 1.8, 1.6em block gaps, letter-spacing 0.06em, word-spacing 0.12em.
3. **Short lines, left-aligned, chunked.** 50–75 chars/line; justified text creates "rivers"; short paragraphs + descriptive subheadings give re-entry points after attention drifts. → Iris: 68ch column, real `<h2>`s, one idea per block.
4. **Summary first + plain language.** W3C COGA pattern: "provide a summary of long documents"; plain words, short sentences, literal language. → Iris: TL;DR banner + original/plain toggle per paragraph.
5. **Reduce surrounding distraction.** For ADHD, autoplay, pop-ups, sidebars compete directly for attention (St Andrews digital comms guide 2025; COGA "help users focus"). → Iris Focus mode strips nav/ads/overlays, spotlights key blocks.
6. **Dual-channel audio.** Reading aloud while following text engages two channels and sustains attention (Neurolaunch review 2025). → Iris "Read summary aloud" (cloud TTS).
7. **Font:** sans-serif (Arial/Verdana/Atkinson Hyperlegible), never italics/condensed/all-caps body; cream/paper background beats pure white for glare (BDA; AccessibilityChecker 2026; CHI 2026 pupillometry study). → Iris: warm paper #FAF7EF, Atkinson/Verdana stack.
8. **Structure is navigation:** headings + landmarks let AT users and ADHD readers jump, not scroll blindly (COGA; WebAIM headings data: 9.8% of pages have zero headings). → Iris hydrates `<main>`, `<h2>`s, skip link, alt text, lang.

## 5. How Iris maps to the evidence (for judges)

| Problem (stat) | Iris fix | Evidence |
|---|---|---|
| 79% low contrast / tiny gray text | warm paper, 1.18rem, 1.8 spacing | Rello 2016; BDA; WCAG 1.4.3/1.4.12 |
| No headings / no landmarks (57% lack `<main>`) | hydrate `<main>`, `<h2>`, skip link, alts | WCAG 1.3.1/2.4.1/2.4.6; COGA find-what-you-need |
| Wall of jargon | TL;DR + plain rewrites + toggle | W3C COGA summaries; plain-language pattern |
| Can't scan / lose place (ADHD) | key-phrase highlights, short blocks | attention/crowding literature; BDA chunking |
| Surrounding clutter | Focus mode strips + spotlights | ADHD distraction research; COGA focus |
| Want audio now | Read-aloud summary (cloud TTS) | dual-coding / TTS + text studies |
| Private reading content | Gemini Nano on-device first, cloud fallback (Firebase AI Logic hybrid) | hackathon theme: private + free + offline, 100% reach |

## Sources (paste into description)

- WebAIM Million 2025 — https://webaim.org/projects/million/2025 (2026 update: https://webaim.org/projects/million/)
- W3C WCAG 2 Overview — https://www.w3.org/WAI/standards-guidelines/wcag/
- W3C WCAG 2.2 — https://www.w3.org/TR/WCAG22/
- W3C COGA content-usable — https://www.w3.org/TR/coga-usable/
- CDC MMWR adult ADHD 2023 (Staley et al. 2024) — https://www.cdc.gov/mmwr/volumes/73/wr/mm7340a1.htm
- Rello, Pielot & Marcos 2016 (font size/spacing) — https://pielot.org/pubs/Rello2016-Fontsize.pdf
- CHI EA 2026 pupillometry/typography & ADHD — https://dl.acm.org/doi/10.1145/3772363.3799383
- ADHD/NDD presentation preferences (Tandfonline 2025) — https://www.tandfonline.com/doi/full/10.1080/09523987.2025.2544118
- BDA style guide via Bushe 2025 summaries — https://bushe.co/blog/how-page-layout-affects-comprehension-for-neurodivergent-readers/
