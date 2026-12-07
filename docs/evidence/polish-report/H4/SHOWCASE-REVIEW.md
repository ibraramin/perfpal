# report.html showcase review — 2026-12-08

> **Status 2026-12-08 (D-pf-283):** this review is the input to the revised roadmap
> (`docs/roadmap.md` → "Revised roadmap — post-v0.5.1"). H4 is **redefined** (not deferred), D1 is
> **closed** (narrative-only + contract amendment), and Explorer is **reframed** (`report.md` §5
> "Visual evidence (static charts)"; `#explorer` removed from the library-only composition).

**Source:** local interactive gallery (working artifact, not committed):
`/var/tmp/opencode/perfpal-report-showcase/index.html`
— the H3 **full composition** (schema 1.8, library-only) and the current **sim-only** page
(v0.5.1+, schema 1.9), every block isolated with the real CSS/scripts, plus a JS-off view.
Browser-verified (headless + desktop): no console errors; solo mode and the hideable panel work.

**Reviewer:** founder, item by item.

## Per-item verdicts

| Item | Verdict | Note |
|---|---|---|
| Header | **Good** | — |
| Artifact nav | **Okay** | — |
| Answer line | **Okay** | — |
| Atlas canvas + detail rail | **Good** | — |
| Key metrics / legend | **Too cluttered** | Needs simplification |
| Four charts | **Good** | — |
| Weight block | **Good, font too small** | Type scale |
| Blast-radius block | **Good, font too small** | Same |
| Ranked actions | **Font too small** | Type scale |
| File cards | **Good** | — |
| Noise / confidence | **Unformatted text** | Needs the shared block/table design |
| Drills / links | **Font too small** | Type scale |
| Atlas story player | **Good** | — |
| Explorer (legacy) | **Outlier** | Outdated graphs; does not match the design; likely redundant with the Atlas map/charts. If the data is not covered elsewhere, redesign it into a digestible, aligned view. |
| Component index | **Good** | — |
| File drill-down | **Good** | — |
| Findings | **Good** | — |
| Appendix A | **Good** | — |
| Footer | **Good** | — |

## Synthesis

- **Only visual outlier:** Explorer. Everything else is passable.
- **Design-system gaps:** font sizes are not standardized (weight, blast, ranked actions, drills read
  too small); key metrics are cluttered; noise/confidence is raw prose instead of a designed block.
- **Biggest issue — coherence, not individual blocks:** the report is still a heap of data. Even
  well-formatted, it will drown developers. The report needs curation: one narrative, fewer blocks,
  progressive disclosure, and a clear answer → map → action → drill path.
- **Decision A stands:** the shipped CLI page stays **sim-only**; the full composition remains
  **library/audit-only**. Do not restore the whole full page as-is.
- **D2 approved:** add the one-line answer strip and rename the page to **Perfpal Atlas**.
- **D1 open:** JS-off static Atlas canvas vs narrative-only. The showcase compared the full
  composition’s static canvas with the sim page’s narrative-only fallback.

## Consequence

**H4 implementation is deferred.** The H4 scope (“port/curate the final report”) must be redefined by
the revised project roadmap, not executed against the old plan text. The next session is the roadmap
session; H4/H5 follow it.

## Roadmap inputs (candidate workstreams)

1. **Report information architecture / coherence:** choose the final shipped page’s blocks; remove
   or fold redundant ones; progressive disclosure; one answer-first narrative; define what belongs in
   `report.html` vs `report.md` vs `findings-detail.html` vs the drills.
2. **Design system / typography:** one type scale with readable minimums; fix key-metrics clutter;
   format noise/confidence as a designed block; align weight/blast/actions/drills to the same
   spacing/type/table conventions.
3. **Explorer disposition:** drop it from the shipped report (keep chart files for audit) or redesign
   as a digestible, aligned view — confirm redundancy with the Atlas map/charts first.
4. **JS-off fallback (D1):** static canvas + narrative, or narrative-only with a contract amendment.
5. **H4/H5 sequencing:** re-baseline after the IA/design decisions; H5 finalization last.
6. **Map/ranking quality and release follow-ups:** existing backlog (A-pf-098/099/100/108,
   R-pf-105/106/108), founder brag video/README, and the “Latest” release marker.

## Reproduction

- Gallery build script: `/var/tmp/opencode/perfpal-report-showcase/build_showcase.py`
- Sources: `git archive fbda69b tests/golden/report` (full composition) + current
  `tests/golden/report/report.html` (sim-only).
- The gallery is a working artifact under `/var/tmp`; this review file is the durable record.
