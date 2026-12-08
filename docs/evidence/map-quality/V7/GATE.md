# V7 gate — ranking re-triage (2026-12-08)

**Tree:** `5d22201` (classifier + caption) · `cb3ed9a` (decision/recall docs) · `23157a3` (story data)
· `b0c49ff` (test-only full-composition write hook) · `fc84dbe` (story gate assets) · `64914b7`
(panel fix: `src/bin` compiled source) · `e259199` (evidence/logs) · `d520cc4` (spec) · `ffe9f89`
(panel note) · EOL commit (final handoff + caption literal lock). **No push/tag.**
All commands run from `/home/shafin/Opencode/Perfpal`; logs in `logs/`.

| Gate | Command | Result |
|---|---|---|
| Format | `cargo fmt --all -- --check` | exit 0 (`logs/fmt.log`) |
| Lint | `cargo clippy --locked --all-targets -- -D warnings` | exit 0 (`logs/clippy.log`) |
| Tests | `cargo test --locked` | exit 0, 0 failures (`logs/test.log`) |
| Licenses | `cargo deny check licenses` | exit 0 (`logs/deny.log`) |
| Semantic lint | `cargo clippy --locked --all-targets --features semantic-clang -- -D warnings` | exit 0 (`logs/semantic-clippy.log`) |
| Semantic tests | `PERFPAL_SEMANTIC_TESTS=1 cargo test --locked --features semantic-clang` | exit 0, 75 suites ok (`logs/semantic-test.log`) |
| Goldens | regen then `cargo test --locked --test p6_hardening` | regen exit 0, comparator 4 passed, **no golden diff** (`logs/golden-*.log`) |
| Artifact matrix | `cargo test --locked --test artifact_matrix` | 6 passed (`logs/artifact-matrix.log`) |
| Determinism | `cargo test --locked --test determinism_guard --test p4_determinism`; recall double-run sha | exit 0; JSON byte-identical (`logs/determinism.log`, `logs/recall-double-run.log`) |
| Benchmark baseline | `cargo test --locked --test benchmark`; fixture diff | 1 passed; `tests/fixtures/benchmark` unchanged (`logs/benchmark.log`) |
| Full-composition budget | `cargo test --locked --offline --test full_composition_budget -- --ignored --nocapture` | **508,568 B ≤ 524,288 B** (headroom 15,720; +28 B from the caption) (`logs/full-composition-budget.log`) |
| Recall | `python3 docs/evidence/map-quality/V7/recall_ranks_v7.py` | exit 0; hyperfine Q1 **172→3 (inline)**; all targets listed; inline status otherwise unchanged (`logs/recall.log`) |
| 9-repo classifier audit | `python3 docs/evidence/map-quality/V7/classifier_audit_9repo.py` | exit 0; replica matches all 3 Rust scans (0 mismatches); exactly **17 / 6,338** paths change — 5 hyperfine `src/benchmark` + 12 postgres `src/bin/scripts`; 13 postgres `src/tools` stay bench by design (`classifier_audit_9repo.json`) |
| Story gate | `bash sim/gate.sh` | **PASS** — story 304/304, scale 44/44, dirty non-evidence 0; final clean-tree run at `e259199` (`docs/evidence/atlas-sim/GATE.txt`) |
| Vision | four `@vision` reads + focused caption crop | shipped 1440/3072 PASS; full-composition caption exact at 1440, crop PASS-WITH-NOTE (tail confirmed, leading word DOM-verified); one 3072 read reported nonexistent text/overlap contradicted by DOM + crop — recorded in `VISION.md` |
| No push/tag | `git log origin/main..main`; `git tag --list` | no push; tags unchanged (`no-push-tag.txt`) |

## Notes

- Golden `report.html` is the sim-only shipped page; the caption change is in the full composition and
  the classifier change does not touch the fixture paths, so no golden bytes moved. The full
  composition remains covered by its budget test and the caption unit/contract tests.
- The hyperfine story data was refreshed (`23157a3`) because five `src/benchmark` files are now
  production; the story gate's `committed_data_unchanged` assertion passes against the refreshed
  snapshot, and its projection is deterministic.
- The 3k full-composition first screen is a **capped** state (2,711 aggregated); its sparse canvas is
  the documented cap, not a V7 regression. The structural caption is visible in the strip and the
  answer-line caveat keeps the aggregation caveat.
- Panel round 1 found that the tooling carve-out still classified postgres `src/bin/scripts/*.{c,h}`
  (compiled client utilities) as `bench`; fixed in `64914b7` (`src/bin` under a source root is
  production). The 13 postgres `src/tools/*` developer-tool paths remain bench by design and are
  accepted in `accepted-limitations.md` F4. Audit: 17 / 6,338 paths change.
- No schema, rule, threshold, dependency, or Atlas composition change; the only full-composition
  delta is the restored ADR-0009 caption/caveat text.
