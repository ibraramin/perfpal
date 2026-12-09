# R5 timed read — delegated vision lanes (bat) — results

**Date:** 2026-12-10 · **Method:** founder-delegated (`@vision`, founder instruction this
session), two fresh-context lanes, screenshots only (`lanes/01-top.png`, `02-scroll1.png`,
1440×900, hashes in `lanes/MANIFEST.txt`). **Not the founder's own eye-test** (A2 §1
discipline). Method limits: lanes cannot zoom/pan the canvas, click nodes, scrub beats, or
toggle modes — screenshot-only reading may overstate diagram illegibility vs an interactive
read; elapsed time not measured/meaningful.

## Consensus (both lanes, independently)

1. **Three concrete actions — PASS.** Identical actions from the answer strip:
   profile `src/printer.rs:842 print_line`, `src/bin/bat/app.rs:336`,
   `src/bin/bat/main.rs:219` (heap allocation in loop, high priority/strong evidence).
2. **Where to look first + trust — calibrated PASS.** Strip instruction trusted as
   *first place to profile*; finding itself not trusted as proof — both lanes cite the
   page's own "Static inference — profile to confirm before changing code" framing.
3. **Understandable without external context — NO (both lanes).** Headline + warning
   clear; diagram terms/mechanics not: "unknown target", "summary boxes"/"+N more",
   "beat", Play/step controls, "estimated cost units" scale, "top N%", "Nx a typical
   function", Plain/Technical and CASE controls unexplained in the first view.

## Blockers (deduped, both lanes)

- Central diagram dense/illegible at 1440×900 on this 84-file repo: tiny overlapping
  labels, repeated "unknown target", crossing lines; likely path to `printer.rs`
  not traceable visually. (Fixtures py/C in R4 were far smaller.)
- `jquery.js` prominent as most costly (~1,743× typical) yet under "Not reached from
  the start" — relevance unclear (both lanes).
- "Start" overloaded: start file `main.rs` vs banner "Start here" at `printer.rs:842`.
- Counts unreconciled in-page: 84 scanned vs 74 source files; 30/74 reached;
  90/250 unresolved refs; 601 low-confidence links (lane A).
- Summary boxes hide member files with no visible expansion in a static shot (lane B).

## Disposition for R5 / go-no-go

Recorded, not fixed in R5: R5 scope is finalize (gates/README/go-no-go); the report
budget headroom is 817 B and graph-legibility work is an R4-class research-first phase,
not a finalize patch. The strip-primary contract (§10) demonstrably works on an
unfamiliar repo; the dense-graph legibility limit at bat scale is carried into the
founder's v0.6.0 go/no-go decision as evidence, labelled a known limitation candidate
(zoom/click interaction in a live browser was not tested by these lanes). A founder
interactive re-read remains available and would not be blind on `bat` after this run.
