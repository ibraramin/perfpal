# V7 recall + classifier evidence

**Date:** 2026-12-08 · **Tree:** `8092e7e` + V7-A · **Scans:** schema 1.9, shipped binary
(`perfpal 0.5.1`), repos at `/home/shafin/Opencode/perfpal-test/{tmux,hyperfine,cJSON}`.
**Reproduce:** `python3 docs/evidence/map-quality/V7/recall_ranks_v7.py` (exits non-zero on drift);
the raw table is `recall_ranks_v7.json`.

## 1. Nine pre-registered targets (baseline → post)

| Target | Baseline (pre-V7) | Post (V7-A) | Inline? | Note |
|---|---:|---:|---|---|
| tmux Q1 `PERF-C-CALL-002:input.c:969:1` | 209 / 7,543 | 209 / 7,543 | no | severity-first key retained |
| tmux Q2 `tmux.h` | 1 / 216 | 1 / 216 | yes | unchanged |
| tmux Q3 `screen_write_collect_add` | 820 / 3,189 | 820 / 3,189 | no | static-cost limitation accepted |
| hyperfine Q1 `PERF-RS-ALLOC-001:src/benchmark/mod.rs:333:9` | 172 / 346 | **3 / 346** | **yes** | classifier fix (5 `src/benchmark` files → production) |
| hyperfine Q2 `src/command.rs` | 4 / 53 | 6 / 53 | yes | same five files enter the production-first KV2 set |
| hyperfine Q3 `execute_and_measure` | 58 / 353 | 67 / 353 | no | same five files enter the KV3 ranked set; still non-inline |
| cJSON Q1 `PERF-C-CALL-002:cJSON.c:307:1` | 37 / 835 | 37 / 835 | no | severity-first key retained |
| cJSON Q2 `cJSON.h` | 1 / 101 | 1 / 101 | yes | unchanged (V6a production-first) |
| cJSON Q3 `cJSON_New_Item` | 60 / 1,055 | 60 / 1,055 | no | static-cost limitation accepted |

**No target left the complete list.** The V4 table's Q2 ranks (hyperfine 6, cJSON 4) predate the
V6a KV2 production-first amendment; the current baseline is 4 / 1. The hyperfine Q2/Q3 ordinal
deltas are the expected consequence of reclassifying five real production files, not a recall loss:
the inline status is unchanged (Q2 inline, Q3 non-inline).

## 2. Classifier audit (hyperfine)

| Metric | Baseline | Post |
|---|---:|---:|
| Files classified `bench` | 13 | 8 |
| `bench` files under a source root | 5 | 0 |
| `src/benchmark/mod.rs` class | `bench` | **`production`** |

The five corrected files are `src/benchmark/{mod,executor,measurement,scheduler,benchmark_result}.rs`.
The eight remaining `bench` files are `scripts/plot_*.py` / `scripts/welch_ttest.py` (repo tooling,
intentionally demoted). tmux/cJSON have no bench-classified files; `tests/` stays `test`; in these
three design-repo scans no file under `src`, `lib`, `app`, `pkg` or `internal` is classified `bench`.
The 9-repo audit's 13 postgres `src/tools/*` developer-tool paths are the disclosed tooling carve-out
(F4), not a design-repo residual.

**9-repo audit (old vs new rule, no rescan).** `classifier_audit_9repo.py` applies both classifiers to
every path in the nine I5 snapshots (alacritty/bat/cJSON/click/django/hyperfine/postgres/rich/tmux);
the Python replica is cross-checked against all files in the three post-V7 Rust scans (0 mismatches).
Exactly **17** of 6,338 paths change: the 5 hyperfine `src/benchmark/*` files plus **12 postgres
`src/bin/scripts/*.{c,h}` compiled client utilities** (the `src/bin` exception in the tooling rule).
The 13 postgres `src/tools/*` paths remain `bench` by the tooling carve-out (developer tools), and are
disclosed in `accepted-limitations.md` F4; the >5% misclassification revert trigger is not near.

## 3. KV1 candidate-key table (post; source of the retention decision)

| Key (after classifier fix) | tmux Q1 | hyperfine Q1 | cJSON Q1 | Verdict |
|---|---:|---:|---:|---|
| shipped (prod → severity → confidence → cost) | 209 | 3 | 37 | **retained** |
| cost-first (prod → cost → severity → confidence) | **2,008** | 21 | 36 | rejected — degrades tmux sharply |
| prod → sev → conf → cost × (1 + `call_fanin`) | 138 | 3 | 39 | ordinal-only; cJSON +2 |
| prod → sev → conf → cost × (1 + `call_depth`) | 101 | 3 | 35 | ordinal-only; no inline recall; agent-report contract v2 required |

The tmux/cJSON Q1 misses are semantic (a `warn` CALL-002 complexity finding vs higher-severity rows),
not a key bug. The classifier fix is the confirmed defect and the only change.

## 4. Q3 candidate table (post; source of the accepted limitation)

| Key | tmux Q3 | hyperfine Q3 | cJSON Q3 |
|---|---:|---:|---:|
| shipped (prod → loop → startup → cost) | 820 | 67 | 60 |
| remove no-loop demotion | 325 | 54 | 45 |
| cost × (1 + `call_fanin`) | 850 | 79 | 50 |
| cost × (1 + `call_depth`) | 1,414 | 65 | 54 |
| `call_fanin` desc | 361 | 72 | 4 |

No existing-field key restores a Q3 target to the inline top 8; removing the guard alone still leaves
them outside (V5 falsifier). The missing signal is data-dependent call frequency (unknown-trip loops),
not a weight. **R-pf-106 is explicitly accepted**; the complete profile queue keeps every target
traceable. Revisit when an additive call-site frequency field or runtime-profile ingestion exists.

## 5. Decisions recorded

- **R-pf-105:** classifier fix; KV1 severity-first key retained; A1b scoped (complete-list recall is
  the guarantee; inline recall is measured, not guaranteed). Hyperfine Q1 is now inline.
- **R-pf-106:** accepted static limitation (above).
- **R-pf-098:** entry strata accepted (Explorer-only; Atlas election unaffected; data in
  `map-data-coverage.md` §8).
- **R-pf-099:** production-path classifier fixed; known-trip badge accepted as the disclosure.
- **R-pf-100:** raw density ratio accepted; density views are Explorer-only; chart-side minimum guard
  recorded as the future trigger.
- **R-pf-108:** ADR-0009 caption restored; residual structural-edge risk accepted with A2 evidence.
- **A1b:** scoped as above.
