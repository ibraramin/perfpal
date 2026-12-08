# Handoff — V7 ranking re-triage implemented (2026-12-08)

**Updated:** 2026-12-08
**Repo:** `/home/shafin/Opencode/Perfpal`
**Session:** V7-A — ranking re-triage (plan `v7-ranking`)
**Verdicts:** `@reviewer` R1 **APPROVED** (round 2) · R2 **APPROVED** (round 2) · R3 fresh
**APPROVED** (round 2 confirmation) · `@requirements-reviewer` Q1 **APPROVED** (round 3, EOL
confirmation) · Q2 **APPROVED** (round 2)

## Objective
Re-triage the shipped ranking keys: fix or explicitly accept the I5 map-quality findings (entry strata,
production-path/known-trip, density denominator), resolve the structural-edge honesty risk, scope A1b,
re-golden and record evidence without changing precision/benchmark baselines or pushing/tagging.

## Phase / plan
- Plan: `v7-ranking` · status: implemented, panel closed
- Previous milestone: `e784f57` (H5 finalize; D-pf-285); V7 plan `8092e7e`.

## Verification (claim → evidence)
| Claim | Command | Observed result | Exit |
|---|---|---|---|
| Hyperfine `src/benchmark/` production-path fix | `python3 docs/evidence/map-quality/V7/recall_ranks_v7.py`; `RECALL.md` §1–2 | Q1 **172/346 → 3/346 (inline)**; 13→8 bench files; 5 files production; no bench under a source root | 0 |
| KV1 severity-first key retained | same script; `RECALL.md` §3 | cost-first tmux 209→2,008; call-fanin 138; call-depth 101; no tmux/cJSON inline; contract unchanged | 0 |
| Q3 accepted limitation | same script; `RECALL.md` §4 | no-loop removal 325/54/45; cost×fanin 850/79/50; cost×depth 1,414/65/54; no inline | 0 |
| No target leaves the complete list | same script | all 9 targets found; hyperfine Q2 4→6 and Q3 58→67 recorded as production-path ordinal shifts; inline status otherwise unchanged | 0 |
| Format/lint/tests/licenses | `cargo fmt --all -- --check`; `cargo clippy --locked --all-targets -- -D warnings`; `cargo test --locked`; `cargo deny check licenses` | exit 0; 0 failures; licenses ok | 0 |
| Semantic feature | `cargo clippy … --features semantic-clang`; `PERFPAL_SEMANTIC_TESTS=1 cargo test …` | exit 0; 75 suites ok | 0 |
| Goldens + comparator | regen `p6_hardening regenerate_goldens`; `cargo test --locked --test p6_hardening` | no golden diff; 4 passed | 0 |
| Artifacts unique | `cargo test --locked --test artifact_matrix` | 6 passed | 0 |
| Determinism | `cargo test --locked --test determinism_guard --test p4_determinism`; recall double-run | 3 passed; JSON byte-identical | 0 |
| Benchmark baseline unchanged | `cargo test --locked --test benchmark`; `tests/fixtures/benchmark` status | 1 passed; no fixture diff | 0 |
| Full-composition budget | `cargo test --locked --offline --test full_composition_budget -- --ignored --nocapture` | **508,568 B ≤ 524,288 B** (headroom 15,720) | 0 |
| Story gate | `bash sim/gate.sh` | **PASS** — story 304/304, scale 44/44, dirty non-evidence 0 (`docs/evidence/atlas-sim/GATE.txt`, final clean-tree run at `e259199`) | 0 |
| Vision | `@vision` 4 reads + crop; `VISION.md`, `shots/` | shipped 1440/3072 PASS; full caption PASS at 1440 + crop; one 3072 read contradicted by DOM/crop (no overlap) | n/a |
| No push/tag | `git log origin/main..main`; `git tag --list` | no push; tags unchanged | 0 |

## Deliverables (changed / added)
- `src/aggregator/path_class.rs` — bench-like dirs inside `src/lib/app/pkg/internal` are production;
  `scripts`/`tools` under a compiled `src/bin` tree are production (postgres clients); matrix tests;
  hyperfine regression case.
- `src/reporter/atlas_render.rs`, `src/reporter/atlas_brief.rs` — ADR-0009 caption/caveat restored.
- `src`/`tests` gate logs — `docs/evidence/map-quality/V7/logs/`.
- `docs/evidence/map-quality/V7/{README,RECALL,GATE,VISION}.md`, `recall_ranks_v7.py/json`,
  `classifier_audit.json`, `capture.py/json`, `shots/`.
- `docs/evidence/accepted-limitations.md` §F; `docs/specs/{maintainer-map,map-intelligibility,
  atlas-layout,atlas-metrics}.md` (the latter two only for the ADR-0009 caption wording);
  `docs/roadmap.md`; `CHANGELOG.md`; `docs/plans/v7-ranking.md`.
- `sim/data-hyperfine.json` + refreshed `docs/evidence/atlas-sim/` story assets.
- `state/session-state.json`, `state/archive/ledger.jsonl`, `docs/activeContext.md`.

## Decisions (live)
- `D-pf-287` — V7 implemented: classifier fix, KV1 retained, Q3/entry/density/known-trip accepted,
  caption restored, A1b scoped (full text: cold ledger).

## Risks (open)
- `R-pf-109` (low) — H3 visual nits (findings-detail trailing column, weight drill title echo,
  report-top mid-animation capture); no functional impact.
- `R-pf-110` (low) — 3k full-composition report.html 508,568 B; 15,720 B headroom.

## Blockers
- n/a

## Next actions
1. `A-pf-137` — launch/release follow-ups (founder-driven): README demo/GIF after V7, release-asset
   verification, cross-platform runbook; no push/tag without founder go.
2. Deferred: `A-pf-136`, `A-pf-103`, `A-pf-125`, `A-pf-133`.

## Uncommitted files
```
None after this EOL commit; `git status --short` is clean. `no-push-tag.txt` records the origin/main
divergence point-in-time (the commit adding it is the EOL commit, so it is one commit behind by
construction).
```

## Panel trail
- **Round 1:** R1 APPROVED; R2 CHANGES_REQUESTED (postgres `src/bin/scripts` compiled clients still
  bench); Q1 CHANGES_REQUESTED (EOL durability/no-push/handoff); Q2 CHANGES_REQUESTED (DOM probe not
  archived, recall wording, plan status). All fixed in `64914b7`/`e259199` and the evidence docs.
- **Round 2:** R1/R2/Q2 APPROVED; Q1 CHANGES_REQUESTED only on EOL timing (handoff/commit must be
  final); R3 fresh CHANGES_REQUESTED only on the plan-vs-handoff verdict-record contradiction. This
  EOL commit records the final verdicts and the 9-repo audit; Q1/R3 confirmation is the last check.

## Commits (this session)
- `8092e7e` — docs(plan): V7 ranking re-triage plan for approval
- `5d22201` — feat(report): V7 production-path classifier + structural caption
- `cb3ed9a` — docs(evidence): V7 ranking re-triage decisions and recall bundle
- `23157a3` — chore(sim): refresh hyperfine story data for V7 classifier fix
- `b0c49ff` — test(evidence): optional full-composition HTML write hook
- `fc84dbe` — docs(evidence): V7 story gate PASS — refreshed hyperfine story assets
- `4f2637e` — docs(evidence): V7 gate, vision and capture bundle
- `3343f79` — docs(evidence): record V7 vision read discrepancy honestly
- `9fd8aec` — docs(evidence): V7 no-push/no-tag record
- `f43de9e` — docs(state): finalize V7 handoff placeholders
- `500c069` — docs(evidence): 9-repo audit and plan status
- `24175b4` — docs(evidence): reproducible DOM probe and recall wording
- `64914b7` — fix(aggregator): keep src/bin scripts/tools as production source
- `e259199` — docs(evidence): postgres src/bin audit and final gates
- `4fb3a92` — docs(evidence): final V7 story gate PASS at e259199
- `067d7b8` — docs(evidence): record final story gate run
- `415581c` — docs(evidence): refresh V7 no-push snapshot at final HEAD
- `d520cc4` — docs(spec): V7 classifier covers src/bin compiled scripts
- `ffe9f89` — docs(evidence): note V7 panel round-1 postgres classifier fix
- EOL commit — docs(state/evidence): final V7 handoff, caption literal lock, no-push snapshot

**Resume in a fresh session:** plan `v7-ranking` (implemented), next task launch follow-ups (`A-pf-137`),
last commit on `main`; no push/tag.
