# V7 — Map/ranking quality evidence

**Plan:** `docs/plans/v7-ranking.md` · **Track:** roadmap V7 / A-pf-108 · **Date:** 2026-12-08 ·
**Status:** implemented in V7-A; no push/tag.

## What this bundle proves

- The hyperfine `src/benchmark/` classifier defect is fixed: five production files move from `bench`
  to `production`; Q1 target rank **172 → 3** (inline); the remaining `bench` files are repo tooling.
- The KV1 severity-first key is **re-triaged and retained**: cost-first degrades tmux (209 → 2,008);
  call-weighted variants improve ordinals (tmux 209 → 101, cJSON 37 → 35) but do not make the Q1
  targets inline and would require an agent-report contract bump.
- The Q3 targets remain non-inline under every existing-field key; **R-pf-106 is accepted** as a
  static-analysis limitation (V5 falsifier + the table in `RECALL.md`).
- Entry strata (R-pf-098), the known-trip ranking behaviour (R-pf-099) and the raw density ratio
  (R-pf-100) are explicitly accepted with their evidence; no key view is density/entry ranked.
- ADR-0009's mandated structural caption is restored to
  `structural (LOW name-based + MEDIUM semantic), may over/under-approximate`; the residual
  structural-edge risk is accepted with the A2 evidence.
- A1b is scoped: the complete deterministic list is the recall guarantee; inline recall is measured.

## Artifacts

| File | Contents |
|---|---|
| `recall_ranks_v7.py` | Reproducer; exits non-zero on baseline drift, a target leaving the complete list or changing its inline class, Q1 not becoming inline, or a classifier regression. The hyperfine Q2/Q3 ordinal shifts from the production-path fix are recorded, not treated as recall loss. |
| `recall_ranks_v7.json` | Baseline/post ranks, classifier audit, candidate KV1/Q3 tables, failure list. |
| `RECALL.md` | The human-readable tables and decisions. |
| `classifier_audit.json` | The extracted before/after bench classification audit (3 design repos). |
| `classifier_audit_9repo.py` / `.json` | Old-vs-new classifier audit over all nine I5 snapshots (17 changed paths: 5 hyperfine `src/benchmark`, 12 postgres `src/bin/scripts`). |
| `GATE.md` + `logs/` | Full gate, semantic suite, goldens, story gate, determinism, budget. |
| `VISION.md` + `shots/` | Shipped hyperfine Atlas page (classifier change) and full-composition caption, `@vision` reads. |
| `no-push-tag.txt` | `git log origin/main..main`, `git tag --list`, working-tree state. |

## Reproduce

```bash
cargo build --release --locked
# baseline is the pre-V7 tree (the committed plan commit 8092e7e has no product change)
for r in tmux hyperfine cJSON; do
  ./target/release/perfpal "/home/shafin/Opencode/perfpal-test/$r" \
    -o "/home/shafin/Opencode/perfpal-test/out-v7-baseline-$r" --force
done
# ... apply V7-A ...
cargo build --release --locked
for r in tmux hyperfine cJSON; do
  ./target/release/perfpal "/home/shafin/Opencode/perfpal-test/$r" \
    -o "/home/shafin/Opencode/perfpal-test/out-v7-$r" --force
done
python3 docs/evidence/map-quality/V7/recall_ranks_v7.py
```

The baseline scans were produced before the classifier/caption edits; the post scans use the V7-A
binary. Scans are under `/home/shafin/Opencode/perfpal-test/` (outside the repo), so the committed
JSON is the durable record. No network, no push/tag.
