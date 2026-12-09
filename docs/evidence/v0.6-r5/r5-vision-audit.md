# R5 @vision audit — bat surfaces (2026-12-10)

**Verdict: CHANGES_REQUESTED.** Auditor saw: report top Plain, report top Technical,
findings-detail top, report 390px (all bat scan, 1440×900 unless noted). Shots in
`audit/`; timed-read shots in `lanes/`.

## Passes confirmed

- Answer strip is one clear primary sentence; Plain pill visibly default-checked in
  Plain shot, Technical pill filled in Technical shot (toggle state reverses cleanly).
- Technical strip swaps in raw terms over the same layout
  (`HOT · HIGH · 276 static cost units (v2) · 55× median · top 1% · production`).
- Findings page: numbered ranked plain sentences, no wide table, no edge clipping;
  sentences wrap in margins.
- Narrow 390px: no page-level horizontal overflow; meta/strip/toggle/controls wrap;
  control row wraps to a second line.

## Findings + R5 dispositions (carried to founder go/no-go, not fixed in R5)

R5 is finalize-only (gates/README/go-no-go) with 817 B budget headroom; graph/CSS
legibility changes are an R4-class research-first phase. Each finding is therefore
recorded verbatim here as go/no-go evidence rather than patched or waived silently.

1. Top view not plain-sentences-first overall: technical meta-line precedes the strip
   and the dense graph fills most of the viewport; story sentences begin below the
   fold. → Known bat-scale density; strip-primary contract (§10) still demonstrably
   carried the timed-read actions (both vision lanes).
2. Unglossed jargon remains in primary view (schema_version, priority grades,
   "estimated cost units", "unknown target", "summary boxes", …); no glossary
   visible on report page. → §11 contract allows the shipped technical twins in
   Technical mode; Plain-mode residuals at bat scale recorded as a limitation
   candidate for the go/no-go decision.
3. Graph legibility extensive defects at desktop on bat (overlapping unknown-target
   labels, edges crossing box text, colliding column sub-headers). → Same class as
   timed-read blockers; R4 approval covered smaller py/C fixtures.
4. "Most costly jquery.js" story line lacks the not-reached qualifier in the same
   sentence (qualifier only in a distant column header). → Misleading-by-omission
   candidate recorded for go/no-go.
5. Findings sentences carry residual unglossed terms (per-iteration allocation,
   loop depth, allocator churn, hoisting); "Words we use" disclosure present but
   collapsed. → Accepted-design disposition recorded (§11.2 P5 disclosure exists;
   collapsed state is the shipped default).
6. Narrow caveat truncated: "Static estimate, not mea…" cut where CASE control sits.
   → Pre-recorded R4 carried nit (handoff observation 6), still open.
7. Narrow graph is an illegible miniature blob at 390px. → Fixed-scale artboard
   behavior; story text below remains readable. Recorded limitation candidate.

## Gate consequence

CHANGES_REQUESTED stands. R5 closeout presents this audit + the timed-read blockers
to the founder's v0.6.0 go/no-go (release form, or hold-for-legibility) — v0.6 does
not self-certify on this evidence. No product change is made in R5 in response.
