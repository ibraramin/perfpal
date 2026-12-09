# v0.6 R2 — `@vision` audit record (2026-12-09)

**Owner:** orchestrator · **Screenshots:** `r2-*.png` in this directory (`SHA256SUMS` verifies bytes)
**Contract:** `docs/specs/report-format.md` §11 · **Baseline dispositions:** `docs/evidence/v0.6-r1/r1-research.md` §3

## Round 1 — CHANGES_REQUESTED (7 shots at `d8dfe42`)

- Verified FIXED: inspector `Why:` first (both shells), caveat-once shipped chrome (answer-strip
  sentence + trimmed honesty strip, brand clause removed), findings sentences primary with P4
  appendix framing, no `KV1`/`finding_id`/rule codes in primary sentences, 390px findings view
  with no horizontal overflow (R-pf-109 primary-list fix holds), py/C template parity.
- **BLOCKING (1):** inspector "Most costly functions" table clipped at panel width — `Loop count`
  column off the right edge; function names broke mid-word (`loop_inv/ariant_c/onstruct/ion`).
- Nits: duplicate rank numbering ("1. 1. …"); lowercase sentence-initial priority in P1 strip;
  raw `(N hot, N warn, N info)` header counts; badge-explanation note wording; some rule-message
  why-clauses still jargon-heavy (e.g. `O(n²)` scan text); appendix tables scroll (technical,
  sanctioned); honesty footer below the panel fold in first-view shots (DOM-verified by
  `verify.py`, not visible).

Fix commit `f2fda8d`: functions table → stacked `.insp-fn` list preserving every column as
labelled meta (focus hook `is-fn` preserved), single `<ol>` numbering, capitalized strip
priority, plain header counts, plain badge note. Screenshots re-taken at `f2fda8d`
(8 shots incl. `r2-py-story-inspector-bottom.png`).

## Round 2 — APPROVED (confirmation, 5 shots at `f2fda8d`)

- Blocking defect fixed: names intact (`loop_invariant_construction`), all fields
  (`Line · Est. cost · Calls out · Loop depth · Loop count`) visible inside the panel in both
  shells; honesty footer fully visible in the scrolled shot, verbatim plain text.
- Report top: header "(0 high-priority, 12 medium-priority, 17 low-priority)"; strip second
  sentence capitalized. Findings top: single numbering restored. No regressions.
- New blocking defects: none. Remaining nits: `Loop count / unknown` wraps "unknown" alone
  (accepted tradeoff of the stacked layout); a rule ID wraps in inspector findings rows;
  why-clause jargon in some rule messages (accepted — messages are rule-authored data also
  shown verbatim in the technical appendix; rewording 78 messages is out of R2 scope);
  canvas node truncation/overlap remains R4-owned.

## R1 defect dispositions after R2

| R1 defect | Disposition |
|---|---|
| Competing primaries | PARTIAL — sole P1 headline + plain key labels; canvas ENTRY/HOTTEST node badges are R4 |
| Unglossed jargon | PARTIAL — primary surfaces fixed per §11.2; residual why-clause/message terms + R4 canvas terms remain |
| Tiny / overlapping microtype | PARTIAL — R2 surfaces legible (inspector meta/Why/table raised); canvas microtype R4 |
| Clipping (R-pf-109) | FIXED for findings primary + inspector; appendix keeps sanctioned internal scroll |
| Duplication | FIXED — appendix explicitly owns the repeat; caveat chrome trimmed (§11.5) |
| Inspector Why buried | FIXED — Why first in both shells, DOM-order checked in `verify.py` |

Founder approval of this audit + the R2 implementation is the remaining gate before R3
(plan §5); it is requested at the session summary, not self-recorded.

## Panel-fix confirmation — APPROVED (`ae43973`, 3 shots + empty state)

Panel round 1 (R1/R2 APPROVED; Q1/Q2 CHANGES_REQUESTED on docs/evidence mechanics) produced the
`ae43973` fix commit (§10.1 nav order, function-level completeness wording + aggregate note,
why-sentence robustness, singulars — see gates.txt). Re-shoots at `ae43973` (9 PNGs now):
answer strip is the first block under the header on py+C tops (drill nav below the story, out of
viewport — DOM order pinned by `sim_page_orders_header_strip_story_nav_footer`; no duplication);
findings heading/intro verified verbatim incl. "1 component-level finding ranks whole components
rather than functions; it appears only in the technical appendix below."; new
`r2-py-story-inspector-empty.png` shows the zero-findings inspector state (Why first, plain empty
state, honesty footer visible). Verdict: APPROVED, no new blocking defect.
Fresh confirmation lane caught one further blocking item post-panel: the stacked `.insp-fn*`
classes missed the shipped 13px floor override (11px/10px in report.html). Fixed in `e8039a7`
(floor list + dead `.insp-table` removal); vision confirmation APPROVED at floored sizes and
the fresh lane APPROVED on recheck. Panel complete: R1/R2/Q1/Q2/fresh all APPROVED.
