# Handoff — A-pf-133 --story-html entry point (D-pf-298) + burst stack (2026-12-09)

**Updated:** 2026-12-09
**Repo:** `Perfpal` (root; `main` — local unpushed stack above `4e97e3b`: A-pf-103, A-pf-125, A-pf-133 + closeouts; no tag)
**Session:** founder: continue deferred sequentially (context low) → A-pf-103 → A-pf-125 (decision gate) → A-pf-133 (decision gate: flag form)
**Verdicts:** all three items panel APPROVED (≥1 APPROVE/family each; Q2 path-b doc amendments on A-pf-125 rechecked APPROVED; fresh confirmations APPROVED).

## Objective (this segment)

A-pf-133: "add a perfpal story <repo> entry point if pursued; keep standalone sim as reference player;
F8/A2 deferred; no A12 reversal." Founder chose `--story-html` flag form at decision gate (literal
subcommand rejected: positional-PATH collision + help byte-locks, zero rendering benefit; ADR-0012 D5
permits flag form). No push/tag without founder go.

## Verification (claim → evidence)

| Claim | Command | Observed result | Exit |
|---|---|---|---|
| Flag emits story.html + layout, implies --story | pipeline/artifact tests (fixer) + R1 trace `cli/mod.rs:328-333` | exact set +2; both-flags layout exactly once | 0 |
| F6a purity (shared artifacts byte-identical) | `story_html_flag_emits_standalone_story_and_changes_no_shared_artifact` (pipeline_e2e) | verbatim bytes incl. report.html; only metrics/report.md provenance-masked (pre-existing pattern) | 0 |
| Artifact matrix accounting | `story_html_is_opt_in_and_implies_atlas_layout_only` | opt-in row; default set unchanged | 0 |
| Full suite | `cargo test --locked` (fixer) | 1155 passed / 0 failed / 2 ignored (1151+4) | 0 |
| Lint/format/help/version | fmt check; clippy `-D warnings`; `--help`/`--version` runs (fixer) | All exit 0; version bytes unchanged; help names flag | 0 |
| Standalone renders from file:// | Playwright/Chromium on hyperfine scan `perfpal-a133-hyp1/story.html` (orchestrator) | 2 scripts, beat 1/16 transport, 0 pageerrors, scrollH 1244 | 0 |
| Vision gate | `@vision` on `/var/tmp/opencode/shots/perfpal-a133-story-{top,full}.png` | ACCEPTABLE-WITH-NOTE both (inherited density quirks; whole-repo expander carried verbatim) | 0 |
| sim/ untouched | `git diff -- sim/` (orchestrator) | 0 lines | 0 |

## Deliverables (A-pf-133)

- `src/cli/mod.rs` — `--story-html` flag; emission (layout when story||story_html, then story.html).
- `src/reporter/atlas_story_render.rs` — `render_standalone_story_html` (unscoped sim.css, verbatim section, inline payload with `<` neutralizer, generic title).
- `tests/artifact_matrix.rs`, `tests/pipeline_e2e.rs` — opt-in row + F6a-extension test (+ cli/CSS unit tests).
- `docs/report/output-contract.md` registry row; `README.md` flag row.
- Burst below: A-pf-103 (4719bc9), A-pf-125 (14d7a1a) as in prior handoffs / D-pf-296/297.

## Decisions (live)

- `D-pf-298` — STORY-HTML ENTRY POINT 2026-12-09 (A-pf-133 complete; local `549f7df`).

## Observations (non-blocking)

1. Standalone carries the whole-repo `<details>` expander verbatim (vision noted; accepted reuse, not forked).
2. Test-hardening suggestions (panel): add story.html to link-resolution page list; pin `url(` in CSS banned list; double-run byte-equality for story.html; combined-flags set assert. All non-blocking, none applied this burst.
3. Vision evidence for story.html is single-corpus (hyperfine), initial frame only (Q2-noted gap).
4. Inherited entry-fallback embeds scan-root basename in noscript narrative (pre-existing in report.html too).

## Risks (open)

- `R-pf-109`/`R-pf-110` (low) unchanged. Page-fit/story-aggregate residual = A-pf-138.

## Blockers

- n/a (local stack; push awaits founder go)

## Next actions

1. Push stack `4e97e3b..HEAD` on founder go (main only, no tag unless directed).
2. `A-pf-138` — story aggregate projection + shipped-page first-screen fold (vision-gated).
3. Named-trigger residuals: A1b, F3, F5, founder A2 (fresh holdout), M-17/M-02, F8/A2 story read.

## Panel trail (A-pf-133)

- R1 APPROVED (implication exact, shared-section reuse, neutralizer inherited, tests non-vacuous) ·
  R2 APPROVED (A12 intact, F6a order/matrix, offline, CLI contract, no hijack) ·
  Q1 APPROVED (flag form faithful per ADR-0012 D5; sim preserved; F8/A2 correctly not done) ·
  Q2 APPROVED (1151→1155 reconciled; F6a chain strong; vision gaps noted non-blocking).

## Commits (this session, all unpushed)

- `4719bc9` A-pf-103 · `26b718d` closeout (D-pf-296)
- `14d7a1a` A-pf-125 · `b134bc8` closeout (D-pf-297)
- `549f7df` A-pf-133 (--story-html) · this closeout (D-pf-298)

**Resume:** push on founder go; fresh session for A-pf-138 with signposts (`main` local @closeout, D-pf-296/297/298 local).
Deferred queue otherwise clear.
