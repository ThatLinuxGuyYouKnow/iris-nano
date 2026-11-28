---
doc: scope
status: approved
---

# Iris

One line: An AI browser extension that fixes inaccessible pages in one click — hydrating the DOM for screen readers and rewording / enlarging / highlighting for readers with dyslexia and ADHD.

## The Unique Kernel
Intent + context hydration: not just reader-mode, Iris rewrites the page's tags and wording based on who you are and what the page is trying to do. Delete that and it's another highlighter.

## Who It's For
A reader with dyslexia trying to get through Karpathy's latest dense blog post. Today they bounce off word-salad paragraphs or fight reader-mode that strips meaning.

Must also work for a screen-reader user hitting the same page where elements are poorly named or missing tags entirely.

## The Core Loop
Set disability / preference once, open a dense article, click the Iris extension, page transforms in place — larger readable text, key phrases highlighted, hard chunks reworded, DOM tags fixed so assistive tech can actually narrate it.

Why they come back: every inaccessible article becomes readable without pasting into another tool.

## Inspiration & Identity
Feels like a calm reading fix, not a dashboard. Test content: a Karpathy blog post. References to pull later: WCAG violations examples the learner has seen.
`3-prd` will nail look-and-feel in 1–2 questions.

## Why This Matters to the Learner
Largely for other people, plus personal: "i get distracted when i read word salads" — wants to learn screen readers and accessibility tooling by building it.

## What "Working" Looks Like
With preference already set, open the Karpathy post, click Iris: text enlarges, key phrases highlight, related chunks visibly connect, hard sentences are reworded shorter, and a screen reader can walk the hydrated DOM cleanly.

The "oh, that's cool" beat: before / after on the same dense paragraph in under 60 seconds.

## The POC Boundary
In: web extension only, single test article, DOM ingestion only, preset preference, enlarge + highlight key phrases + reword / summarize, DOM-tag hydration for screen readers.

## Later
Mobile button trigger, screenshot ingestion for apps, custom TTS playback UI (PoC relies on existing screen reader speaking the hydrated DOM), arrows connecting related chunks if the loose idea proves readable, multi-site generality.

## Explicitly Cut
- Mobile trigger — agreed web-only for PoC; doubles build and can't film in 2–4 hours.
- Screenshot / app ingestion — web PoC proves hydration + rewording via DOM; apps need a separate pipeline.
- Full cross-site auto-fix — PoC proves it on one dense article, not the whole internet.
