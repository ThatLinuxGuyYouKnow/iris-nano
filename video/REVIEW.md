# REVIEW — Iris video draft (2026-11-30)

- `check --json`: **ok=true, 0 errors.** Layout 0 issues, contrast 19/19 pass, runtime clean, duration 178s.
- Remaining warnings, all accepted: `nested_media_start_basis_ambiguous` ×8 (VO data-start is composition-local, as intended);
  `audio_clip_silent` ×8 (placeholder silence until `./gen_vo.sh` runs with a working key); `dead_stretch` on slates
  (static by design — your footage covers them); `timeline_track_too_dense` (info).
- Snapshots reviewed: full beat sheet (16 settled frames), intro cuts (9 frames), outro cuts (6 frames).
  Fixes applied: frame 0 now carries the title (was bg-only); logo split into dark/paper variants so no tile on paper.
- Not yet done (your side): real VO wavs, your 6 screen recordings, captions burn, YouTube upload. Render ranges in README.
- Before delivery render, replace `repoUrl` default (`github.com/you/iris`) with the real repo in index.html or Studio Variables.
