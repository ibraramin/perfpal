---
plan name: v7-ranking
plan description: Re-triage the shipped ranking keys and resolve the I5 map-quality findings
plan status: done
---

> **Status 2026-12-08:** **implemented as V7-A (D-pf-287)** — classifier fix, KV1 retained, Q3/entry/
> density/known-trip accepted, caption restored, A1b scoped; full gate + story gate + vision; review
> panel verdicts in `state/handoff/latest.md`. Predecessors: `map-intelligibility` V0–V8 (V5 falsifier
> shipped), `polish-report` H1–H5 (closed, D-pf-285). This plan is the roadmap's **V7 — Map/ranking
> quality** (`docs/roadmap.md:136-155`, A-pf-108). H4/H5 are **not** redone; their evidence is cited
> below. No push/tag.

## North-star alignment

Perfpal scans C/Rust codebases and produces quantified performance insight; the maintainer birdseye
map is the core feature, and its first answer must be "where to look first" (Q1) plus "where time
plausibly goes" (Q3), never runtime truth (`docs/NORTH-STAR.md:13-25`). V7 serves the ranked
hot-spot/Q3 accuracy part of that goal, not a new surface: the audit composition is frozen, no new
language/backend/feature ships, precision/benchmark baselines are untouched, and every change is
static and disclosed. No drift: the deferred items (A-pf-136 metrics-doc backfill, A-pf-103
semantic golden coverage, A-pf-125/A-pf-133 story/treemap follow-ups) stay deferred.

## Evidence read (state, not memory)

- `state/session-state.json` — D-pf-285 (H5 closed), R-pf-105/106/108, A-pf-108.
- `state/handoff/latest.md` — H5 finalize: full gate + story gate + goldens green; no push/tag.
- `docs/evidence/polish-report/H4/VISION.md` — PASS-WITH-NITS, no blocking visual defect (sim page).
- `docs/evidence/polish-report/H4/GATE.md` — full-composition 3k 508,540 B ≤ 524,288 B.
- `docs/evidence/map-vision/v4/recall_ranks_v4.json` — shipped-key Q1 ranks
  tmux **209/7,543**, hyperfine **172/346**, cJSON **37/835**; Q3 ranks **820/3,189**, **58/353**,
  **60/1,055**.
- `docs/evidence/map-vision/v5/no_loop_falsifier_v5.json` — removing only the no-loop demotion does
  **not** restore any Q3 target to the inline top 8 (820→325, 58→46, 60→45); the static-cost key
  cannot represent per-byte/per-call leaves.
- `docs/evidence/map-data-coverage.md` §4/§8 — H2 dominates Q1; `path_class` + trip provenance are
  the V4 data fixes; entry strata over-mark C lib-roots; density ranks explode on tiny scopes.
- `docs/evidence/i5-map-proof.md` §7.2/§8 — R-pf-098 (curl 612/923, postgres 1,592/2,566 lib-root
  files), R-pf-099 (top-3 calibration 1 GENUINE / 27; 4097-trip test loop), R-pf-100
  (`src/include/pch` 1000.0 from 3 findings; `rich .` 333.33 from 1).
- `docs/adr/ADR-0009-atlas-core.md` — structural edges permitted with the mandated label
  `structural (LOW name-based + MEDIUM semantic), may over/under-approximate`; reversal trigger live.
- `docs/evidence/map-vision/v8/a2.md` — delegated A2 PASS 4/4 lanes; reads treated the edges as
  candidates, not runtime; first-page-fit residual accepted separately.

## Problem statements (measured at the V4 scans; re-measured at HEAD in step 1)

### 1. `src/benchmark/` is misclassified as `bench` (R-pf-099, production-path policy)

`src/aggregator/path_class.rs:43-52` treats every `bench`/`benchmarks` segment as non-production.
Hyperfine's five production files `src/benchmark/{mod,executor,measurement,scheduler,benchmark_result}.rs`
are therefore `bench` (13 bench files total; 37 production). The Q1 target
`PERF-RS-ALLOC-001:src/benchmark/mod.rs:333:9` is pushed behind every production row:
**172/346 shipped**. Reclassifying only those five files as `production` moves the same target to
**3/346 (inline)** without any rule, key or schema change. This is the one confirmed ranking defect.

### 2. KV1 rank key (R-pf-105) — re-triage, not blind change

The shipped key is production → severity → confidence → containing-function `function_cost_v2` desc →
`finding_id` (`src/reporter/views.rs:469-480`; mirrored in `src/reporter/agent_report.rs:50-56` and
`docs/specs/agent-report.md:225`). Candidate reweights measured on the V4 scans:

| Candidate KV1 key (after the classifier fix) | tmux Q1 | hyperfine Q1 | cJSON Q1 | Verdict |
|---|---:|---:|---:|---|
| shipped (severity → confidence → cost) | 209 | **3** | 37 | baseline |
| cost-first (prod → cost → severity) | **2,008** | 21 | 36 | **reject** — a warn finding falls behind thousands of higher-cost rows |
| prod → severity → conf → cost × (1 + `call_fanin`) | 138 | 3 | 39 | ordinal-only; cJSON regresses +2 |
| prod → severity → conf → cost × (1 + `call_depth`) | 101 | 3 | 35 | ordinal-only; no inline recall; needs agent-report contract v2 |

The tmux/cJSON Q1 misses are semantic (a `warn` CALL-002 complexity finding vs higher-severity rows),
not a bug: forcing them inline would demote genuine hot findings. **Recommendation: retain the KV1
key; fix the classifier; scope A1b explicitly** (below). The call-depth tiebreak is recorded as
Option B if the founder prioritises ordinal proximity over agent-report contract stability.

### 3. Call-weighted / per-iteration Q3 ranking (R-pf-106)

The three Q3 targets are no-loop leaves with low static cost. Removing the no-loop demotion alone
gives 325/46/45, still outside the top 8. Existing-field call-weighted candidates do not help
(cost × (1+fanin): 850/69/50; cost × (1+depth): 1,414/56/54; fan-in desc: 361/62/4). The reason is
data, not weights: the per-byte/per-measurement call frequency lives in data-dependent loops
(unknown trip), and the schema has no call-site frequency field. **Recommendation: explicitly accept
the static limitation** — the complete profile queue keeps every target traceable; a call-frequency
view or runtime profile is a separate feature (Option B). Trigger to revisit: an additive call-site
frequency field or runtime-profile ingestion.

### 4. Entry strata (A-pf-098 / R-pf-098)

`entry_kind` over-marks C lib-roots (curl 612/923, postgres 1,592/2,566 files). The shipped key views
do **not** use entry strata (KV3 demotes only `main`/`script`); the Atlas elects one entry and does
not render layer-entry columns. Layer-entry is an Explorer-only legacy stem. **Recommendation:
explicitly accept** with the data above; a reachable-only Q3 would also hide cJSON `cJSON_New_Item`
(`reachable_from_entry=false`). No code change.

### 5. Density denominator (A-pf-100 / R-pf-100)

`components[].metrics.finding_density` is a raw ratio; tiny scopes spike (postgres `src/include/pch`
1000.0 from 3 findings; `rich .` 333.33 from 1). The Atlas uses production cost share, not density;
density views are Explorer-only and no key view is density-ranked (V2 lock, `map-data-coverage` §8).
**Recommendation: explicitly accept** the raw ratio as a metric and record the chart-side
minimum-guard as a future Explorer fix trigger; no ranking change.

### 6. Known-trip inflation (A-pf-099 / R-pf-099)

The V4 known-trip badge (`known trip ×N — verify it actually runs`) plus the no-loop demotion are the
shipped disclosure for literal-trip inflation (django 10,000× retry, tmux `format.c`). A ranking
guard would have to guess whether a literal loop is real; **recommendation: fix the production-path
classifier (above) and explicitly accept the known-trip ranking behaviour** with the badge evidence.

### 7. Structural LOW/MEDIUM edges on the hero canvas (R-pf-108)

ADR-0009 ratified option A with the mandated label and the `N MEDIUM / M LOW` mix. The current
`STRUCTURAL_CAPTION` (`src/reporter/atlas_render.rs:37`) was shortened to
`structural (LOW name-based + MEDIUM semantic)` by `468d772`, dropping the ADR-required
`may over/under-approximate` clause; the answer-line caveat
(`src/reporter/atlas_brief.rs:1117`) was shortened the same way. The full composition is
library/audit-only (the CLI ships the sim-only page), so this is a contract-restoration fix, not a
new surface. A2 read the edges as candidates, not runtime. **Recommendation: restore the mandated
label/caveat; accept the residual structural-edge risk in writing** with the A2 evidence and the
ADR reversal trigger.

### 8. A1b

A1b is the recall guarantee for the pre-registered actions. After the classifier fix, hyperfine Q1 is
inline (#3); tmux/cJSON remain outside the inline slice under the severity-first key. **Recommendation:
scope A1b explicitly** — the complete deterministic ranked list (KV1 actions + KV3/profile queue) is
the traceability guarantee; the 3–5 inline slice is answer-first, not a completeness claim. Record
the final inline ranks; no silent recall loss (every target remains in the complete list and no
target changes its inline class; the hyperfine Q2/Q3 ordinal shifts caused by the production-path
fix are recorded).

## Implementation (one session, V7-A)

1. **Classifier fix (R-pf-099).** In `src/aggregator/path_class.rs`, treat `bench`/`benches`/
   `benchmark`/`benchmarks` as `bench` only when the bench-like segment is **not under a source root**
   (`src`, `lib`, `app`, `pkg`, `internal`): `src/benchmark/mod.rs` → production;
   `scripts`/`tools` under a compiled `src/bin` tree are also production (postgres
   `src/bin/scripts/*.c`); `benchmark/b.rs`, `benches/b.rs`, `rich/benchmarks/...`,
   `postgres/contrib/intarray/bench/...` → bench; `scripts/`, `tools/`, `ci/`, `.github/` stay bench.
   `test`/`example`/`fixture`/`generated`/`vendor` precedence
   is unchanged. Add the regression matrix (`src/benchmark` production, `packages/core/src/benchmark`
   production, root `benchmark/` + `benchmarks/` bench, `contrib/.../bench` bench, `src/benches`
   documented edge) and re-audit all `bench` classifications on tmux/hyperfine/cJSON (evidence).
2. **Caption restoration (R-pf-108).** Restore `STRUCTURAL_CAPTION` to
   `structural (LOW name-based + MEDIUM semantic), may over/under-approximate` and the answer-line
   caveat to `the drawn edges are structural and may over/under-approximate; see the Atlas legend for
   units and edge confidence.` Update the unit/contract tests. Capture the full composition (ignored
   test hook or existing renderer) and check the 3k budget/fold; if the longer strip caption breaks
   the 1440×900 first-page fit, keep the full disclosure in the answer-line caveat and record the
   layout note — do not silently drop the clause.
3. **Recall + classifier evidence harness.** Add `docs/evidence/map-quality/V7/recall_ranks_v7.py`
   (same shape as `map-vision/v4/recall_ranks_v4.py`) that reads pre/post `out-v7-*` scans and
   asserts: the 9 pre-registered target ranks; hyperfine Q1 inline after the fix; no target leaves
   the complete list or changes its inline class; the Q2/Q3 ordinal shifts are recorded; Q3 ranks
   accepted; classifier audit; candidate keys table (rejected variants);
   `docs/evidence/map-quality/V7/recall_ranks_v7.json` + `RECALL.md`.
4. **Docs/decisions.** Append the V7 result to `docs/specs/map-intelligibility.md` and
   `docs/specs/maintainer-map.md` (KV1 retained + A1b scope; Q3/entry/density/known-trip accepted);
   add §F "Map/ranking limitations" to `docs/evidence/accepted-limitations.md`; update
   `docs/roadmap.md` V7 status; `CHANGELOG.md` [Unreleased]; record D-pf-287 in state.
5. **Gate + vision + panel.** Run the DoD below; capture the shipped hyperfine Atlas page (classifier
   change) and the full-composition caption at 1440/3072; `@vision` read; then dispatch the parallel
   panel (≥2 `@reviewer` + ≥2 `@requirements-reviewer`, disjoint lanes) and reconcile. Commit per
   task; no push/tag.

## Files

- `src/aggregator/path_class.rs` — bench-segment context rule + matrix tests.
- `src/reporter/atlas_render.rs` — caption constant + tests.
- `src/reporter/atlas_brief.rs` — answer caveat + tests.
- `tests/key_views.rs` — (if the classifier test needs the view-level order; key unchanged).
- `tests/full_composition_budget.rs` — optional write hook for the caption capture (test-only).
- `docs/evidence/map-quality/V7/**` — new evidence (`README.md`, `RECALL.md`, `recall_ranks_v7.py`,
  `recall_ranks_v7.json`, `classifier_audit.json`, `GATE.md`, logs, `VISION.md`, PNGs,
  `no-push-tag.txt`).
- `docs/evidence/accepted-limitations.md` — new §F.
- `docs/specs/map-intelligibility.md`, `docs/specs/maintainer-map.md`, `docs/roadmap.md`,
  `docs/plans/v7-ranking.md`, `docs/plans/map-intelligibility.md`.
- `state/session-state.json`, `state/handoff/latest.md`, `docs/activeContext.md`, `CHANGELOG.md`.

## Definition of Done (runnable; every command exits 0 / PASS)

```bash
cargo fmt --all -- --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
cargo deny check licenses
cargo clippy --locked --all-targets --features semantic-clang -- -D warnings
PERFPAL_SEMANTIC_TESTS=1 cargo test --locked --features semantic-clang
PERFPAL_REGEN_GOLDEN=1 cargo test --test p6_hardening regenerate_goldens
cargo test --locked --test p6_hardening
cargo test --locked --test artifact_matrix
cargo test --locked --offline --test full_composition_budget -- --ignored --nocapture
bash sim/gate.sh
python3 docs/evidence/map-quality/V7/recall_ranks_v7.py   # exits non-zero on rank drift
```

- Goldens: regen + comparator; expected no diff (the sim page is outside both changes); any diff is
  inspected and committed only if intended.
- Determinism: `cargo test --locked --test determinism_guard --test p4_determinism` plus the recall
  harness double-run; byte-identical ranks.
- Recall: every pre-registered target present in the complete list; no target leaves its
  inline/completeness class. The production-path fix necessarily reorders KV2/KV3 for hyperfine
  (Q2 4→6, Q3 58→67, both still non-inline-or-inline as before); record the deltas explicitly.
  Hyperfine Q1 is inline after the fix (#3); Q3 accepted ranks recorded.
- Benchmark/precision: `cargo test --locked --test benchmark` passes; `tests/fixtures/benchmark/
  baseline.json` and all rule/threshold code untouched.
- Vision: shipped hyperfine Atlas page + full-composition caption at 1440/3072; `@vision` no blocking
  defect (the caption/answer-line clause is visible and legible; if the full composition cannot be
  captured, record the unit-contract evidence and the reason in `VISION.md`).
- No push/tag; `git log origin/main..main` and `git tag --list` unchanged; `git status` clean.
- Parallel panel: ≥2 `@reviewer` + ≥2 `@requirements-reviewer`, zero unresolved blocking findings;
  record the verdicts in the handoff.

## Risks

1. **Caption restoration breaks the full-composition first-page fit / 3k budget (R-pf-110).**
   Mitigation: measure the budget and the 1440×900 fold; wrap/shorten the strip only with the full
   clause still in the answer-line caveat; record the layout note.
2. **Classifier rule over/under-classifies other repos** (e.g. a genuine `src/benches`). Mitigation:
   unit matrix + 9-repo audit; labels only (never exclusion); document the edge.
3. **Q3/entry/density acceptance is judged under-delivery.** Mitigation: the V5 falsifier + measured
   candidate table in the evidence; Option B below is the explicit alternative.
4. **KV1 retention leaves tmux/cJSON Q1 out of the inline slice.** Mitigation: A1b is scoped to the
   complete list; the final ranks are recorded, not hidden; Option B (contract v2) remains available.
5. **Golden/story gate churn.** Mitigation: regen comparator + double-render determinism; inspect any
   diff before commit.
6. **Panel disagreement.** Mitigation: parallel disjoint lanes; surface both verdicts, no silent pick.

## Weakest assumption + one alternative

**Weakest assumption:** the founder accepts the static-analysis boundary for R-pf-106 (and the
entry/density/known-trip residuals) and the severity-first KV1 key, with the classifier fix + explicit
A1b scoping as the V7 outcome. The V5 falsifier and the classifier measurement support this, but it
means no Q3 target is inline and tmux/cJSON Q1 stay outside the inline slice.

**Alternative (Option B):** if the founder requires inline Q3 recall, add an additive aggregator
`call_sites_in_loops`/per-iteration field (schema v1.10) and a call-weighted KV3/profile-queue key,
plus a call-weighted KV1 tiebreak with agent-report `contract_version` 2. This is 2 sessions, touches
schema/goldens/contracts, and may still not surface data-dependent (unknown-trip) leaves honestly —
measure first, and only claim the improvement the data supports. A lighter Option B is a separate
call-frequency view (new feature) using existing `call_fanin`; it surfaces cJSON `cJSON_New_Item`
(fan-in 17) but not tmux/hyperfine, so it is a partial answer, not a fix.

**What would change my mind:** the founder's acceptance criteria require any Q3 target inline (→
Option B); a 9-repo classifier audit shows >5% misclassification under the new rule (→ revert to
label-only acceptance); or the full-composition caption cannot meet the fold/budget (→ keep the short
strip caption and put the full clause in the answer-line caveat, with the deviation recorded).

## Out of scope (deferred)

- A-pf-136 (metrics-json v1.4–v1.6 delta history + `src/schema/mod.rs` docstring).
- A-pf-103 (semantic-tier golden coverage), A-pf-125/A-pf-133 (F treemap, memchr fold, story
  companion follow-ups).
- New languages/backends, cross-language linking, T1 signing, website, new features, audit-composition
  changes, schema changes (unless Option B is approved), push/tag.
