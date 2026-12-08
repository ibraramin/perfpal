# Handoff — A-pf-103 semantic topology lock (D-pf-296) (2026-12-09)

**Updated:** 2026-12-09
**Repo:** `Perfpal` (repo root; `main` — implementation `4719bc9` committed locally, **not pushed**; no tag)
**Session:** founder: start next burst with a deferred item (context low) → picked A-pf-103 (lightest bounded) →
explorer recon → fixer → parallel panel → local commit
**Verdicts:** R1/R2/Q1/Q2 all APPROVED round 1, zero blocking. No post-panel delta.

## Objective

Close A-pf-103 / R-pf-103: regression lock for chart/report topology under `--features semantic-clang`,
which today has no committed lock (golden comparator is default-build-only because semantic output
changes topology/confidence unmaskably). No push/tag without explicit founder go — nothing pushed.

## Phase / plan

- North-star: deterministic quantified metrics + birdseye map; locking semantic-tier topology protects the
  map's edge/component structure under the feature build. No drift. (`NORTH-STAR.md` stage text still lags
  v0.5.1 reality — founder-owned, flag only.)
- Starting HEAD: `4e97e3b` (clean tree, D-pf-294/295 pushed).
- Deviation recorded (Q1-approved): ledger remedy said "semantic-specific golden set"; implemented a pinned
  **projection** instead — byte-exact semantic goldens are brittle across libclang versions (documented
  22.1→23.1 drift, `docs/evidence/i5-map-proof.md:53-60`). Expected constants function as the golden set in
  projected form. Rationale in test doc comment + D-pf-296.

## Verification (claim → evidence)

| Claim | Command | Observed result | Exit |
|---|---|---|---|
| New test runs for real under libclang | `PERFPAL_SEMANTIC_TESTS=1 cargo test --locked --features semantic-clang --test resolver_health semantic_topology_projection_is_pinned -- --nocapture` (orchestrator) | Pipeline output for both trees (3 files/15 findings; 4 files/9 findings), no skip note, `test ... ok`, 3.93s | 0 |
| Non-vacuity | R1 read of `src/analyzer/heuristics/arch.rs` fallback vs resolved branches | Syntactic fallback = LOW/Syntactic/no resolved evidence; pins require MEDIUM/semantic/resolved=true + resolver "ok" — silent no-op fails (a)–(c) simultaneously | 0 |
| Default suite unchanged | `cargo test --locked` (fixer) | 1147 passed / 0 failed / 2 ignored (new test cfg-off) | 0 |
| Feature suite | `PERFPAL_SEMANTIC_TESTS=1 cargo test --locked --features semantic-clang` (fixer) | 1150 passed / 0 failed / 2 ignored; Q2 reconciled +3 delta arithmetically from cfg gates | 0 |
| Lint/format both builds | `cargo clippy --locked --all-targets [--features semantic-clang] -- -D warnings`; `cargo fmt --all -- --check` (fixer) | All exit 0 (structural `ExpectedProjection` struct, no `#[allow]`) | 0 |
| Determinism + skip path | single-test rerun (fixer); feature run without env (fixer) | Rerun ok; without env passes in 0.00s with skip note (never-fail contract) | 0 |
| Scope holds | `git diff --stat` (fixer + orchestrator pre-commit) | Exactly `tests/resolver_health.rs` +255/−0; no src/goldens/harness/Cargo changes | 0 |
| Screenshot gate | n/a — test-only change, no rendered surface altered | Not applicable | — |

## Deliverables

- `tests/resolver_health.rs` — `semantic_topology_projection_is_pinned` (+ `normalize_projection_path`,
  tuple aliases, `ExpectedProjection`): pins for `e2e` and `e2e-mixed` — ARCH-003 tuples, call-graph edges,
  per-C-file resolver states, component `(id,prefix,finding_count)`, `graph.dot` `->` lines, component page
  filenames. Volatiles excluded (provenance, float densities, absolute paths via `ABS:<basename>`, USRs).
  Mixed-tree Rust `lib.rs` resolver `"failed"` honestly excluded from (c) as non-C (documented in-test).
- State closeout: `state/session-state.json` (D-pf-296, A-pf-103 done, R-pf-103 closed), this handoff,
  `docs/activeContext.md`, `CHANGELOG.md` Unreleased entry.

## Decisions (live)

- `D-pf-296` — SEMANTIC TOPOLOGY LOCK 2026-12-09 (A-pf-103 complete, R-pf-103 closed; local `4719bc9`;
  projection-instead-of-byte-goldens rationale). (Full text: hot state.)

## Observations (non-blocking, panel-noted)

1. ABS normalization covers `matched_path`/`to_path` only; other pinned fields are raw-relative (an absolute
   leak would fail the pin, never pass nondeterministically). POSIX-only (`/` prefix); Windows absolute
   would fail closed. Accepted.
2. Projection (e) `graph.dot` alone would not catch a resolver no-op (syntactic edge renders the same line);
   semantic discrimination is carried by (a)–(c) — by design.
3. Byte-exact semantic goldens remain available as a future item if a libclang version is ever pinned in CI;
   full-artifact semantic coverage (page contents, other rules) is out of this item's topology scope.
4. Hot state is 11,794 B (pre-existing >8 KB drift; entries kept terse).

## Risks (open)

- `R-pf-109` (low) — H3 visual nits; unchanged.
- `R-pf-110` (low) — 3k full-composition 511,459 B, 12,829 B headroom; unchanged.
- `R-pf-103` — **closed** by D-pf-296.

## Blockers

- n/a (implementation committed locally; push awaits explicit founder go)

## Next actions

1. Deferred: `A-pf-125` (F treemap / memchr fold / map follow-ups — needs scoping decision gate first),
   `A-pf-133` (Atlas Story `perfpal story` entry point).
2. Optional founder calls: push D-pf-296; Plan B label declutter; bottom `mod.rs` card placement.

## Panel trail

- R1 APPROVED (non-vacuity vs syntactic fallback; fixture/golden cross-checks; Rust exclusion honest) ·
  R2 APPROVED (cfg exact, skip panic-safe, determinism, no allow-suppression; ABS-uniformity suggestion accepted as note) ·
  Q1 APPROVED (projection deviation within discretion; both C trees + chart/report sides covered) ·
  Q2 APPROVED (+3 count reconciled; named-ok caveat closed by orchestrator `--nocapture` real run).

## Commits (this session)

- `4719bc9` — test(semantic): pin chart/report topology projection (A-pf-103). **Not pushed.**
- This state closeout commit — local only, no push/tag.

**Resume in a fresh session:** A-pf-103 done locally (4719bc9 + closeout), awaiting founder push go.
Pick next from deferred `A-pf-125/133`.
