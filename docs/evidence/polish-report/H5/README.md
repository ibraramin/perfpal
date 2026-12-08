# H5 evidence — provenance

The six run logs were executed on 2026-12-08 against the worktree at commit `6d7375e` (docs: H5
finalize); the two git captures were taken at `7a6e6b7`, before the final evidence/state bookkeeping
commit `c79765c` (which adds only docs/evidence/state, so it cannot change those results).
`docs/evidence/atlas-sim/GATE.txt` is the gate transcript re-run at `6d7375e`; the logs here are the
durable copies of the runs the transcript does not cover.

| File | Command | Run at |
|---|---|---|
| `fmt-clippy-test-deny.log` | `cargo fmt --all -- --check` · `cargo clippy --locked --all-targets -- -D warnings` · `cargo test --locked --offline` · `cargo deny check licenses` | `6d7375e` |
| `semantic-clippy.log` | `cargo clippy --locked --all-targets --features semantic-clang -- -D warnings` | `6d7375e` |
| `semantic-test.log` | `PERFPAL_SEMANTIC_TESTS=1 cargo test --locked --features semantic-clang` | `6d7375e` |
| `golden-regen.log` | `PERFPAL_REGEN_GOLDEN=1 cargo test --locked --offline --test p6_hardening regenerate_goldens` | `6d7375e` |
| `golden-comparator.log` | `cargo test --locked --offline --test p6_hardening` | `6d7375e` |
| `artifact-matrix.log` | `cargo test --locked --offline --test artifact_matrix` | `6d7375e` |
| `no-product-diff.txt` | `git diff --stat/--name-only 81d9c68..HEAD -- src Cargo.toml Cargo.lock tests` | `7a6e6b7` |
| `no-push-tag.txt` | `git log --oneline origin/main..main` · `git tag --list` | `7a6e6b7` |

The semantic-clippy log is a single `Finished` line (cargo's success case with no warnings); the
feature was genuinely exercised by `semantic-test.log` (resolver tests ran, 0 failures).
