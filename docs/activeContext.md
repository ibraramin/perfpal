# Active Context

## Current Task
**H4 shipped and committed (2026-12-08, D-pf-284; commits 3785815, c0d4749).** The polished Atlas surface with one type contract is in the
worktree: the CLI `report.html` is **Perfpal Atlas** with a one-line answer strip and a current-page
nav marker; the legacy `#explorer` section is removed from the full composition while the eight
chart files stay on disk and `report.md` §5 is **"Visual evidence (static charts)"**; the shipped
drill/detail pages and shared shell use body 16 px / UI-table 13 px with tabular numerics; §2 carries
the coverage disclosure. ADR-0014 Decision 5 is amended for the narrative-only JS-off shipped page.
Evidence: `docs/evidence/polish-report/H4/`. No push/tag.

## Recent Decisions
- **D-pf-284 (live, 2026-12-08):** H4 implemented — Atlas surface coherence + type scale; full gate,
  story gate, goldens, determinism and vision PASS-WITH-NITS (no blocking defect); full-composition 3k 508,540 B.
- **D-pf-283 (live, 2026-12-08):** revised roadmap (H4 → H5 → V7 → launch); D1 closed; Explorer
  reframed; v0.5.1 stays Pre-release.
- **Decision A (locked):** shipped `report.html` stays sim-only; full composition library/audit-only.
- Earlier: D-pf-282 (showcase review), D-pf-281 (v0.5.1 public release), D-pf-280 (H3), D-pf-279 (H2).
- Archived decisions live in `state/archive/ledger.jsonl`.

## In Progress
- Nothing in flight. H4 is committed; the full `sim/gate.sh` transcript is the last evidence update.

## Next
1. **H5 — Finalize** the polish program (gate, docs, goldens, ADR index, EOL) — one session.
2. **V7 — Map/ranking quality** (A-pf-108) as a separate track; then launch/release follow-ups.

## Blockers
- None. R-pf-109 (H3 visual nits) and R-pf-110 (3k size headroom) remain open for H5.
