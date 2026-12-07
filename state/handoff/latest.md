# Handoff — revised post-v0.5.1 roadmap agreed; H4 redefined (2026-12-08)

**Objective:** turn the report.html showcase review into the revised project roadmap and re-baseline
H4/H5.

**Status:** **roadmap agreed and written; no product code changed.** D-pf-283: **H4 → H5 → V7 →
launch**. H4 is redefined as **Atlas surface coherence + type scale** (one session). D1 closed
(narrative-only JS-off; **ADR-0014 Decision 5** + `report-format` §5/§7 amendment — A12's script budget
is unchanged); Explorer reframed (`report.md` §5 "Visual evidence (static charts)", `#explorer` dropped
from the audit composition, stale `explorer.html` spec requirement retired); no action teaser;
`v0.5.1` stays **Pre-release** (`v0.1.0` keeps Latest — GitHub forbids Latest on a prerelease).
**No push/tag.**

## What changed

- `docs/roadmap.md` — new **"Revised roadmap — post-v0.5.1 (2026-12-08)"** section; refreshed status
  snapshot (v0.5.1, schema 1.9, Cargo 0.5.1), milestone historical note, map-first status note,
  C++/JS-TS deferred line, versioning.
- `docs/plans/polish-report.md` — **H4 redefined** (old "move Explorer to explorer.html" scope
  superseded; no `explorer.html` exists), H5 scoped to finalize the polish program.
- `state/session-state.json` — D-pf-283 added; D-pf-277/278/279/280/281/282 moved to the cold ledger
  (settled); R-pf-063/067 resolved and moved; A-pf-136 removed (v0.5.1 assets verified); A-pf-134
  rewritten; hot state **5,231 B**.
- `docs/activeContext.md` — current task / next updated.

## Next — H4 (one session)

1. Read `docs/plans/polish-report.md` H4 + `docs/roadmap.md` → revised section; read the review.
2. Implement: answer strip + Perfpal Atlas rename; `report.md` §5 reframe; remove `#explorer` from
   `html_architecture` (+ nav/jump links, dead `.atlas-explorer` CSS); type contract (body 16 px,
   UI/table 13 px, SVG label 12 px) on `atlas-weight.html` (9–10 px today), `findings-detail.html`
   (.72–.8 rem today), `atlas-q2.html`, `profile-queue.html`, story, shared shell; `report.md` §2
   files-without-functions / partial-parse disclosure; amend **ADR-0014 Decision 5** + `report-format`
   §5/§7 (A12 unchanged); retire the `explorer.html` requirement in `report-format` §5/§8; reconcile
   `output-contract.md` §5 + `agent-report.md` Explorer wording; fix the stale schema 1.8 line.
3. Evidence: full gate + story gate + goldens + byte-determinism; `@vision` at 1280/1440/3072; 3k
   full composition ≤ 524,288 B. No push/tag.

## Verification

| Claim | Evidence | Result |
|---|---|---|
| Revised roadmap written | `grep -n "Revised roadmap — post-v0.5.1" docs/roadmap.md` | found |
| H4 redefined in the plan | `grep -n "REDEFINED 2026-12-08" docs/plans/polish-report.md` | found |
| Hot state valid, ≤ 8 KB | `jq -e . state/session-state.json`; `wc -c` | valid; 5,231 B |
| Cold ledger appended | `tail -8 state/archive/ledger.jsonl` | 5 settled decisions (277–282) + 2 resolved risks |
| v0.5.1 release untouched | `gh release edit v0.5.1 --latest` → HTTP 422; decision recorded | no mutation |
| v0.5.1 assets real | `gh release view v0.5.1 --json assets` | 6 binaries + `.sha256` + legal + SBOM |
| No code changed | `git status --short` | docs/state only |
| Review panel | R1 (correctness) CHANGES_REQUESTED → fixes → APPROVE; fresh R2 confirmation APPROVE; Q1 (requirements) CHANGES_REQUESTED → fix → APPROVED | 3 lanes green |

Panel scope: lightest workflow per the session instruction — two `@reviewer` lanes (original + fresh
confirmation) and one `@requirements-reviewer` lane (two passes); no second requirements lane.

## Uncommitted files / state

`docs/roadmap.md`, `docs/plans/polish-report.md`, `docs/activeContext.md`, `CHANGELOG.md`,
`state/session-state.json`, `state/archive/ledger.jsonl`, `state/handoff/latest.md`.
No code, no push/tag, no release mutation.
