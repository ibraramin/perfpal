# Active Context

## Current Task
**report.html showcase review complete (2026-12-08).** The founder reviewed every block of the full
H3 composition and the shipped sim-only page item by item in a local browser gallery. Result: most
blocks are passable (header, nav, answer, canvas/rail, four charts, file cards, story player,
component index, file drill-down, findings, Appendix A, footer); **Explorer is the outlier**
(outdated, design-mismatched, likely redundant); **key metrics are cluttered**; **weight, blast,
ranked actions and drills type is too small**; **noise/confidence is unformatted text**. The bigger
problem is **coherence/data density** — the report is a heap of data and needs curation, not more
blocks. **H4 implementation is deferred** to the revised project roadmap.
Evidence: `docs/evidence/polish-report/H4/SHOWCASE-REVIEW.md`; gallery (local, not committed):
`/var/tmp/opencode/perfpal-report-showcase/index.html`.

## Recent Decisions
- **D-pf-282 (live, 2026-12-08):** showcase review recorded; H4 deferred to the revised roadmap.
- **Decision A (locked):** shipped `report.html` stays **sim-only**; the full composition
  (`render_html_with_story_at_width`) remains **library/audit-only**.
- **D2 (approved):** add the one-line answer strip and rename the page to **Perfpal Atlas**.
- **D1 (open):** JS-off static Atlas canvas + narrative vs narrative-only.
- Earlier: D-pf-280 (H3 closed), D-pf-281 (v0.5.1 public release), D-pf-279 (H2), D-pf-278 (H1).
- Archived decisions live in `state/archive/ledger.jsonl` (D-pf-251/276 compacted out of hot state).

## In Progress
- Nothing in flight. The showcase was a working artifact under `/var/tmp`; the review file is the
  durable record. **No push, no tag.**

## Next
1. **Revised project roadmap session:** use the showcase review to decide report IA/coherence, the
   design system/typography, Explorer disposition (drop vs redesign), D1, and H4/H5 sequencing.
2. **Then H4** (as redefined by the roadmap), then **H5** finalize.
3. **Map/ranking backlog:** A-pf-098/099/100/108; R-pf-105/106/108; F treemap, memchr fold.
4. **Release follow-ups:** founder brag/launch video in README; consider marking `v0.5.1` as
   “Latest” instead of `v0.1.0`.

## Blockers
- None for the roadmap. D1 remains an open decision; the report’s coherence/IA is the main work.
