# Active Context

## Current Task
**V7 implemented (2026-12-08, D-pf-287) — ranking re-triage.** The confirmed defect was the
production-path classifier: hyperfine's five `src/benchmark/*.rs` production files were `bench`; they
are now `production`, moving the pre-registered Q1 target **172/346 → 3/346 (inline)**. KV1's
severity-first key is retained (cost-first 209→2,008; call-weighted tiebreaks do not make tmux/cJSON
inline and would bump the agent-report contract). Q3 (R-pf-106), entry strata (R-pf-098), known-trip
ranking (R-pf-099) and the raw density ratio (R-pf-100) are explicitly accepted with the V5+V7
evidence; R-pf-108's ADR-0009 caption is restored and the residual structural-edge risk accepted; A1b
is scoped (complete-list recall is the guarantee, inline recall is measured). Evidence:
`docs/evidence/map-quality/V7/`; plan `docs/plans/v7-ranking.md`. No schema/rule/contract change; no
push/tag.

## Recent Decisions
- **D-pf-287 (live, 2026-12-08):** V7 implemented — classifier fix, KV1 retained, Q3/entry/density/
  known-trip accepted, caption restored, A1b scoped.
- **D-pf-285 (live, 2026-12-08):** H5 finalized the polish program (docs-only; schema 1.9 doc, ADR index).
- **D-pf-284 (live, 2026-12-08):** H4 implemented — Atlas surface coherence + type scale.
- **D-pf-283 (live, 2026-12-08):** revised roadmap (H4 → H5 → V7 → launch); Explorer reframed.
- Earlier decisions are in `state/archive/ledger.jsonl`.

## In Progress
- V7-A implementation is committed and gated; the parallel review panel is closed (R1/R2/Q2
  APPROVED; Q1/R3 only required the final EOL commit/verdict record). Current evidence: full gate +
  semantic + goldens + determinism + story gate (304/304, 44/44) + recall PASS; vision PASS with one
  recorded 3072 read discrepancy (DOM/crop contradict its overlap claim); 9-repo classifier audit
  17/6,338 (5 hyperfine + 12 postgres `src/bin/scripts`; 13 `src/tools` disclosed).

## Next
1. **Launch/release follow-ups** (A-pf-137, founder-driven): README demo/GIF after V7, release-asset
   verification, periodic cross-platform runbook; no push/tag or release mutation without founder go.
2. Deferred: A-pf-136 (metrics-doc v1.4–v1.6 backfill), A-pf-103 (semantic-tier golden coverage),
   A-pf-125/A-pf-133 (F treemap, memchr fold, story companion).

## Blockers
- None. R-pf-109 (H3 visual nits) and R-pf-110 (3k size headroom, 15,720 B) remain open as low risks.
