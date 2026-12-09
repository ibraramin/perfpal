# Handoff — A-pf-125 closeout: F decided + memchr cap (D-pf-297) (2026-12-09)

**Updated:** 2026-12-09
**Repo:** `Perfpal` (root; `main` — local unpushed stack above `4e97e3b`: A-pf-103 `4719bc9`+closeout, A-pf-125 `14d7a1a`+this closeout; no tag)
**Session:** founder: continue deferred sequentially (context low) → A-pf-103 done → A-pf-125 decision gate (F=keep W1, memchr=approve cap) → implement → vision → panel → local commits
**Verdicts:** A-pf-125 panel R1/R2/Q1 APPROVED round 1; Q2 CHANGES_REQUESTED → path (b) honest-scoping docs → R2 delta + Q2 recheck + fresh confirmation APPROVED.

## Objective

Close A-pf-125's executable parts: F treemap decision (D-pf-251 shorthand), memchr fold trigger (D-pf-256),
map-build/A1b follow-ups + plan hygiene. Founder-gated items decided at gate 2026-12-09; data-blocked
residuals keep named triggers. No push/tag without founder go.

## Phase / plan

- North-star: maintainer birdseye map core; bounded Atlas canvas + decided treemap slot serve legibility. No drift.
- Starting HEAD: `4e97e3b` (+ A-pf-103 local stack `4719bc9`/`26b718d` from earlier burst).

## Verification (claim → evidence)

| Claim | Command | Observed result | Exit |
|---|---|---|---|
| Cap logic correct (8 drawn, hidden aggregated, totals kept, tie swap) | unit tests `unreached_column_cap_*`, `unreached_cap_keeps_mandatory_hottest_*` in full suite (fixer) + R1 static trace | 1151 passed / 0 failed / 2 ignored | 0 |
| Canvas bounded ≤718px | render test `viewBox="0 0 868 718"` (`atlas_render.rs`) | Exact assertion passes in suite | 0 |
| Goldens cap-only churn | `PERFPAL_REGEN_GOLDEN=1 cargo test --test p6_hardening regenerate_goldens` (fixer) | 4 trees changed single-line story JSON (rust −4, js −4, python −11, ts −6 nodes); footer totals unchanged in all | 0 |
| Lint/format | `cargo fmt --all -- --check`; clippy default + `--features semantic-clang` (fixer; fmt+atlas lib 164 re-run by orchestrator post-amendment) | All exit 0 | 0 |
| Vision gate (shipped surfaces) | `@vision` on hyperfine + python shots `/var/tmp/opencode/shots/perfpal-a125-{hyperfine,python}-{top,full}.png` (Playwright/Chromium captures) | Full-page ACCEPTABLE-WITH-NOTE both (8 drawn on python; footer discloses totals; no story chip); tops NOT FIXED (story chrome fold, pre-existing) | 0 |
| Page-fit claim scoped honestly | docs amendments §8/§D/cap comment (Q2 path b) | Discharge = bounded canvas height only; page-fit NOT vision-verified; residual A-pf-138 | 0 |
| Screenshot gate | python/hyperfine top+full shots above + vision reads | Done; claim→evidence this table | 0 |

## Deliverables

- `src/reporter/atlas.rs` — `UNREACHED_COLUMN_CAP=8`, cap+aggregate logic, hottest-tie swap, 3 tests.
- `src/reporter/atlas_render.rs` — UNREACHED aggregate title, chip/height test.
- 4 golden `report.html` (rust/js/python/ts) regenerated.
- `docs/specs/atlas-layout.md` §8 + `docs/evidence/accepted-limitations.md` §D scoped discharge.
- `docs/evidence/atlas-visual/v2/step12/F-CANDIDATE.md` decision addendum (keep W1 permanently) +
  plan statuses (map-f-treemap done, map-build superseded, map-intelligibility done).
- State closeout: session-state (D-pf-297, A-pf-138 filed), this handoff, activeContext, CHANGELOG.

## Decisions (live)

- `D-pf-297` — A-pf-125 CLOSEOUT 2026-12-09 (F=keep W1; memchr cap; local `14d7a1a`; panel APPROVED).

## Observations (non-blocking)

1. Story surface draws no aggregate box (pre-existing for reached aggregates too) — filed A-pf-138.
2. Shipped-page first-screen fold: story chrome ≫ older ~120px assumption; canvas-bottom ≤900px
   page claim not made — part of A-pf-138. Edge-label spill on story surface persists (pre-existing, D-pf-292 residue).
3. `state.capped` remains reachable-only semantics (unchanged, test-locked) — unreached aggregate alone
   does not set it; flagged by R1/R2, accepted as intended.
4. Exact-tie hottest swap may break within-tie path order (documented in §8); cost order holds.
5. M-17/M-02 doc reconciliation not done (historical DONE bullet, unclear scope) — carried in Next.

## Risks (open)

- `R-pf-109` (low) H3 visual nits; `R-pf-110` (low) 3k budget 511,459 B — unchanged by this burst
  (golden report.html sizes may shift slightly; budget test in suite green).
- D-pf-256 discharged for column height only (see §D); page-fit residual under A-pf-138.

## Blockers

- n/a (local commits; push awaits founder go)

## Next actions

1. `A-pf-133` — Atlas Story `perfpal story <repo>` entry point (standalone sim stays reference player).
2. `A-pf-138` — story aggregate projection + first-screen fold (vision-gated).
3. Blocked residuals with triggers: A1b inline recall, F3 density minimum, F5 edge honesty, founder A2 (fresh holdout), M-17/M-02 docs.

## Panel trail

- Round 1: R1 APPROVED (cap logic, tie swap, totals) · R2 APPROVED (contract; tie-clause + F-marker suggestions) ·
  Q1 APPROVED (F faithful; story chip = follow-up; blocked items none dropped) ·
  Q2 CHANGES_REQUESTED (vision insufficient for ≤900px page-fit claim as worded; option (b) docs path).
- Amendments (path b + suggestions) → R2 delta APPROVED · Q2 recheck APPROVED · fresh confirmation APPROVED.

## Commits (this session)

- `4719bc9` test(semantic) A-pf-103 + `26b718d` state closeout (prior burst segment) — unpushed.
- `14d7a1a` feat(atlas): cap UNREACHED column at 8 + close F treemap (A-pf-125) — unpushed.
- This state closeout commit — local only.

**Resume:** push stack `4e97e3b..HEAD` on founder go; then A-pf-133, then A-pf-138.
