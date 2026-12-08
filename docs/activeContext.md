# Active Context

## Current Task
**H5 finalized (2026-12-08, D-pf-285) — the polish program is closed.** Docs-only close: the two
`[Unreleased]` CHANGELOG blocks are merged and `[0.5.0]` (structural freeze, schema 1.9) is recorded;
`metrics-json-v1.md` is refreshed to v1.9 with the additive delta; `docs/adr/README.md` indexes
ADR-0001…0015; the stale "Fix before the next publish" drift list is folded; the README future-finalize
clause is gone. No product code changed. Full gate, semantic suite, story gate (304/304, 44/44) and the
golden comparator pass; H4's vision verdict stands (no visual delta). Evidence:
`docs/evidence/polish-report/H5/GATE.md`. No push/tag.

## Recent Decisions
- **D-pf-285 (live, 2026-12-08):** H5 finalized — changelog merge + `[0.5.0]`, schema doc 1.9, ADR
  index, drift fold; gates green; no visual delta; no push/tag.
- **D-pf-284 (live, 2026-12-08):** H4 implemented — Atlas surface coherence + type scale; full gate,
  story gate, goldens, determinism and vision PASS-WITH-NITS; full-composition 3k 508,540 B.
- **D-pf-283 (live, 2026-12-08):** revised roadmap (H4 → H5 → V7 → launch); D1 closed; Explorer
  reframed; v0.5.1 stays Pre-release.
- **Decision A (locked):** shipped `report.html` stays sim-only; full composition library/audit-only.
- Earlier: D-pf-282 (showcase review), D-pf-281 (v0.5.1 public release), D-pf-280 (H3), D-pf-279 (H2).
- Archived decisions live in `state/archive/ledger.jsonl`.

## In Progress
- Nothing in flight. H5 is committed and the review panel is closed (R1/Q1/Q2 re-review + fresh R3,
  all APPROVED); the final evidence/state bookkeeping is committed.

## Next
1. **V7 — Map/ranking quality** (A-pf-108) as a separate track; then launch/release follow-ups.
2. Deferred H5 follow-up: backfill `metrics-json-v1.md` v1.4–v1.6 delta history (A-pf-136).

## Blockers
- None. R-pf-109 (H3 visual nits), R-pf-110 (3k size headroom) and R-pf-105/106/108 remain open for V7.
