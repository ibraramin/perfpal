# Handoff — Atlas label nits fixed (Plan A minimal containment, D-pf-292) (2026-12-09)

**Updated:** 2026-12-09
**Repo:** `Perfpal` (repo root; `main` — D-pf-292 `6736381` pushed FF on founder go, this closeout pushed after it; no tag)
**Session:** founder-judged hyperfine Atlas nits (PATH truncation + edge-label spill) → Plan A fix → panel → local commit
**Verdicts:** Panel round 1: R2 APPROVED, R1/Q1/Q2 CHANGES_REQUESTED (1 major + procedural/evidence only) →
fixes → round 2: R1/Q1/Q2 APPROVED + fresh confirmation APPROVED. Vision FIXED both nits ×2 rounds.

## Objective

Fix the two genuine nits the founder flagged on the hyperfine Atlas report
(`/var/tmp/opencode/perfpal-hyperfine-20261209/report.html`): PATH label truncation and edge-label
spill outside group bounds. Founder chose Plan A (minimal containment) at the decision gate.
No push/tag without explicit founder go — pushed later on founder go (D-pf-293, main only, no tag).

## Phase / plan

- North-star: maintainer birdseye map is the core feature; label legibility on the shipped Atlas
  serves it directly. No drift. (NORTH-STAR.md `Current stage` text is stale vs v0.5.1 state —
  founder-owned, flagged only.)
- Root causes (reconciled vision vs code): PATH = `#key-path{white-space:nowrap;…ellipsis}` override
  in `src/reporter/atlas_story_render.rs`; spill = story-JS `placeEdgeLabel`/`scoreLabel` in
  `sim/sim.js` had no hull-rect containment (static-canvas pills were not the culprit).
- Starting HEAD: `33f1170` (clean tree, D-pf-291 pushed).

## Verification (claim → evidence)

| Claim | Command | Observed result | Exit |
|---|---|---|---|
| Both nits genuine pre-fix | `@vision` on shots `perfpal-hyperfine-atlas-{top,full}-20261209.png` | PATH `3 steps · rep…` confirmed; `unresolved` labels straddle/outside hulls on all 4 sides confirmed | 0 |
| PATH wraps in full | Rebuilt release rescan of hyperfine → `perfpal-hyperfine-postfix2-20261209`; Playwright DOM + screenshots | `#key-path` = `3 steps · representative path (static, BFS-derived)`; vision: full wrapped text, CAPS/ENTRY/HOTTEST/START unclipped (×2 rounds) | 0 |
| Edge spill eliminated (hyperfine) | `python3 /var/tmp/opencode/atlas-nits-spill.py` → `atlas-nits-spill.log` | OLD spill>0 29/49 (total 9996, max 1207) → NEW 0/49 (total 0); sources grid 43/path 6/margin 0; dropped-payload 1 both | 0 |
| No visual regression | `@vision` round 2 on `…-postfix2-20261209.png` (1440×1000 / 1440×1571) | Both nits FIXED both shots; answer-first PASS; no label on stage edge; residue = dense on-connector stacks inside hulls only | 0 |
| Rescan equivalence | Release binary on `/home/shafin/Opencode/perfpal-test/hyperfine` | 53 files / 348 findings (20 hot, 52 warn, 276 info), identical counts pre/post | 0 |
| Full test gate | `cargo test --locked` (`atlas-nits2-test.log`) | 1147 passed / 0 failed / 2 ignored | 0 |
| Story gate | `python3 sim/verify.py` (`atlas-nits2-verify.log`) | 304/304 checks passed; evidence PNGs/checks.json regenerated | 0 |
| Lint/format/JS syntax | `cargo clippy --locked --all-targets -- -D warnings`; `cargo fmt --all -- --check`; `node --check sim/sim.js` (round-2 logs) | All exit 0, no diagnostics | 0 |
| Size budget | `cargo test … full_composition_3k_budget -- --ignored` (`atlas-nits2-budget.log`) | FULLCOMP_BYTES=511459 ≤ 524288, HEADROOM=12829 (R-pf-110 updated from 508568/15720) | 0 |
| Goldens current | `PERFPAL_REGEN_GOLDEN=1 cargo test --locked regenerate_goldens`; comparator in full gate | 6 report goldens = embedded sim.js + deleted CSS line only | 0 |
| Scope holds | `git diff --name-only HEAD` (`atlas-nits2-diffstat.log`) | 25 files ⊆ {sim.js, atlas_story_render.rs, goldens, atlas-sim evidence}; no schema/CLI/static-canvas/node-placement change; HEAD was 33f1170 pre-commit | 0 |

Raw evidence: `/var/tmp/opencode/atlas-nits2-{test,verify,budget,clippy,fmt-node,diffstat}.log`,
`/var/tmp/opencode/atlas-nits-spill.{py,log}`, screenshots in `/var/tmp/opencode/shots/*postfix2*20261209.png`.

## Deliverables

- `sim/sim.js` — `hullRect`/`labelBounds`/`hullSpillArea` (6px hull-border band + outside-bounds,
  ×16 in `scoreLabel`); `clean` requires `hullSpill === 0`; `safe` fallback score-sorted;
  round-1 R1 fix: removed categorical margin exclusion (sole-clean margin-full keeps payload).
- `src/reporter/atlas_story_render.rs` — deleted the `#key-path` nowrap/ellipsis CSS line.
- 6 × `tests/golden/report*/report.html`; `docs/evidence/atlas-sim/{checks.json,*.png}` (verify regen).
- State closeout: `state/session-state.json` (D-pf-292, R-pf-110 numbers), this handoff,
  `docs/activeContext.md`, `CHANGELOG.md`.

## Decisions (live)

- `D-pf-292` — ATLAS LABEL NITS FIXED 2026-12-09 (Plan A): PATH wraps; story edge labels
  hull-contained; hyperfine spill 29/49 → 0/49; panel all-APPROVED; local commit only, no push/tag.
  (Full text: hot state.)

## Observations (non-blocking)

1. **Dense on-connector label stacks remain** along the left column / inter-column gaps (vision
   round 2): labels sit on dashed connectors inside hulls. Legible-enough residue, not spill;
   the declutter alternative (labels only on-path, Plan B) remains available if the founder wants it.
2. **Bottom-centre `mod.rs` card outside the hull** (vision pre-fix): node placement, unchanged by
   Plan A (likely a <2-member group with no hull drawn) — out of scope, noted for founder judgement.
3. **Margin-clean path unexercised on hyperfine** (0 margin picks): correctness rests on code-path
   inspection (R1 round 2 + fresh lane), not a placement unit test — none exists for sim.js scoring.
4. `docs/evidence/atlas-sim/GATE.txt` is a stale 2026-12-08 transcript (verify.py never writes it);
   pre-existing, left untouched.
5. NORTH-STAR.md `Current stage` text lags reality (v0.5.1/schema 1.9 shipped) — founder-owned, flag only.

## Risks (open)

- `R-pf-109` (low) — H3 visual nits; no functional impact.
- `R-pf-110` (low) — 3k full-composition `report.html` 511,459 B; 12,829 B (2.4%) headroom.

## Blockers

- n/a (D-pf-292 pushed on founder go, D-pf-293)

## Next actions

1. Deferred, unchanged: `A-pf-136` (metrics-doc v1.4–v1.6 backfill), `A-pf-103` (semantic-tier
   goldens), `A-pf-125` (post-beta follow-ups), `A-pf-133` (Atlas Story companion follow-up).
2. Optional founder calls: push D-pf-292; Plan B declutter if dense stacks bother; bottom `mod.rs`
   card placement.

## Panel trail

- Round 1: R1 CHANGES_REQUESTED (major: margin-never-clean payload drop, `sim/sim.js` clean condition) ·
  R2 APPROVED · Q1 CHANGES_REQUESTED (G1 diff-list unavailable in-lane only; no scope defect) ·
  Q2 CHANGES_REQUESTED (evidence logs F1–F5 only). Fixes: margin condition removed + comment corrected;
  all gates re-captured to attributed round-2 logs; `git diff --name-only` supplied.
- Round 2: R1 APPROVED (major closed) · Q1 APPROVED (G1 closed) · Q2 APPROVED (F1–F5 closed) ·
  fresh confirmation APPROVED (delta-only). R2 rested on round-1 approval (contract surface unchanged by delta).

## Commits (this session)

- `6736381` — fix(atlas): wrap PATH label and contain edge labels within hulls (D-pf-292);
  pushed FF `33f1170..6736381` on founder go (main only, no tag) — D-pf-293.
- This state closeout commit — pushed FF after `6736381` as main tip.

**Resume in a fresh session:** D-pf-292/293 pushed; pick from deferred `A-pf-136/103/125/133`.
Nothing awaiting push.
