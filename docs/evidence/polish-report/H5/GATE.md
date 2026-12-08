# H5 finalize — evidence (2026-12-08)

**Scope:** docs/state-only close of the polish program. No product code changed; the shipped report
surface is byte-identical to the H4 close, so there is **no visual delta** (H4 `VISION.md` stands).
No push/tag.

**Worktree base:** `6d7375e` (docs: H5 finalize). The **gate transcript** (fmt / clippy / test / deny /
story gate / 3k scale gate) is `docs/evidence/atlas-sim/GATE.txt`, re-run at this commit
(`verdict=PASS`). The semantic-clippy, semantic-test, golden-regen, golden-comparator and
artifact-matrix runs are committed beside this document as `*.log` (durable copies of the runs below).

## Claim → command → result

| Claim | Command | Result |
|---|---|---|
| Format | `cargo fmt --all -- --check` | exit 0 (`fmt-clippy-test-deny.log`, `GATE.txt`) |
| Lint | `cargo clippy --locked --all-targets -- -D warnings` | exit 0 (`fmt-clippy-test-deny.log`, `GATE.txt`) |
| Tests | `cargo test --locked` (transcript); the same suite was also run with `--offline` | exit 0; every suite `ok`, 0 failed (syntactic 577 in the lib suite) |
| Licenses (no copyleft) | `cargo deny check licenses` | exit 0; `licenses ok` |
| Semantic feature lint | `cargo clippy --locked --all-targets --features semantic-clang -- -D warnings` | exit 0 (`semantic-clippy.log`) |
| Semantic feature tests | `PERFPAL_SEMANTIC_TESTS=1 cargo test --locked --features semantic-clang` | exit 0; 0 failures (`semantic-test.log`) |
| Story gate | `bash sim/gate.sh` | exit 0; **PASS** — story 304/304, 3k scale 44/44, dirty non-evidence paths 0 (`GATE.txt`) |
| Golden regen | `PERFPAL_REGEN_GOLDEN=1 cargo test --locked --offline --test p6_hardening regenerate_goldens` | exit 0; `regenerate_goldens` ok (`golden-regen.log`); byte-identity is proven by the comparator row |
| Golden comparator | `cargo test --locked --offline --test p6_hardening` | 4 passed incl. `report_matches_committed_goldens`; no golden diff (`golden-comparator.log`) |
| Artifact matrix uniqueness | `cargo test --locked --offline --test artifact_matrix` | 6 passed, 0 failed — incl. `one_owner_per_uniqueness_class_and_format` (no duplicate `(uniqueness, format)` pair) (`artifact-matrix.log`) |
| No duplicate full list | `grep -c "All .* of .* findings: \[findings-detail.html\]" tests/golden/report/report.md`; `grep -c "^## Appendix C"` | `1` complete-list link; `0` Appendix C sections |
| Vision | `git diff 81d9c68..HEAD -- src tests/golden` empty; H4 `VISION.md` | **PASS-WITH-NITS (no blocking defect)** stands; no visual delta. The DoD note (approved with the H5 plan) scopes the vision clause to the standing H4 verdict. |
| Full-composition 3k budget | unchanged product code; H4 `budget.txt` | 508,540 B ≤ 524,288 B (no new bytes in H5) |
| Docs close | CHANGELOG / schema doc / ADR index / README / plan / roadmap; output-contract and `report-format` scanned | merged `[Unreleased]`, added `[0.5.0]`, schema 1.9 delta, ADR-0001…0015 index, drift folded; no live stale 1.8/1.3 claims in the scanned docs (historical refs only) |
| No push/tag | `git log origin/main..main`; `git tag --list` | no push performed; no new tags (3 tags, unchanged) |

## Docs changes verified in this gate

- **CHANGELOG** — the second `[Unreleased]` block is merged into the single top block; `[0.5.0]`
  (2026-11-04 structural freeze) is recorded from `docs/evidence/structural-0.5.0/FREEZE.md`; the
  stale "Fix before the next publish" list is folded. The runbook needed **two** edits: the command
  line (schema 1.3 → 1.9) plus the pass criterion, which review caught and `ccdd903` fixed; the
  README and roadmap items were already fixed by earlier commits.
- **`docs/schema/metrics-json-v1.md`** — status v1.9 with the v1.8 → v1.9 additive delta
  (`loop_count`, `loop_body_loc`, per-function `parse_health`, `alloc_sites_in_loops`,
  `io_site_count`/`io_sites_in_loops`, `resource_sites[]`); no new required property.
- **`docs/adr/README.md`** — new index for ADR-0001…0015 (status/date only; no ADR text edited).
- **`README.md`** — dropped the stale "will be finalized in a later release" promise (H4 closed it).
- **Plan/roadmap** — `polish-report` H5 ✅ (D-pf-285), plan status `done`, DoD vision note; roadmap
  status row updated and its stale "metrics-json-v1.md still says 1.8" forward-reference corrected.
- **Review fixes** — `resource_sites[]` attribution in the `[0.5.0]` note corrected (it covers
  C/Rust in-loop allocations and all-language external-I/O sites); vision wording aligned with the
  H4 verdict; evidence logs committed.

## Notes

- `metrics-json-v1.md` has no v1.4–v1.6 delta paragraphs (pre-existing gap, not introduced here);
  deferred as A-pf-136 rather than invented. The same follow-up covers the pre-existing
  `src/schema/mod.rs` v1.9 docstring that names only three additive fields.
- The gate rewrites its own transcript/PNG evidence file set; those binary refreshes are committed
  separately with this evidence doc. Commits after the transcript's `6d7375e` add only
  docs/state/evidence, which `GATE.txt` explicitly allows.
