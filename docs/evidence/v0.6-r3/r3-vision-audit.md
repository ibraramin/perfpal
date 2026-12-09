# v0.6 R3 — `@vision` audit record (2026-12-09)

Auditor: `@vision` (deep visual-model audit, plan §5) against `report-format.md` §12.
Screenshots: 16 PNGs in this directory (`SHA256SUMS` verified before audit;
13 in rounds 1–2, +3 in round 3 below);
fresh debug-binary scans at `f7d098a`+fix round (`--story --story-html`):
examples-python 20 files/29 findings; examples (C) 13 files/83 findings.
Playwright Chromium 1440×1000 (390×844 narrow), `file://` pages.

## Round 1 — CHANGES_REQUESTED

Confirmed correct: strip P1↔raw-twin swap with caveat retained; findings Plain
(sentences primary, appendix absent) / Technical (appendix primary) / `:target`
reveal after a "Technical details" click / print forcing Plain (no toggle control
in print flow) / narrow no-overflow. Canvas/entry tokens technical in both modes
noted as R4-owned (§12.3), not an R3 defect.

Blocking (1): both inspector captures clipped the panel at the findings list —
functions gloss↔`fan-out`/`trip` header swap, data/unresolved show/hide, and
honesty-last were unverifiable (§12.2/§12.4 evidence requirement).

Nits: masthead toggle type smaller than findings pills; appendix `.table-scroll`
right edge (pre-existing sanctioned R2 disposition, §11.5 — accepted, unchanged);
P4 framing referenced hidden sentences in Technical; no visible `:target` highlight.

## Fix round (`3fea349`)

- Inspector re-shot scrolled to the functions area and panel bottom in both modes
  (`r3-c-inspector-plain-fn/bottom`, `r3-c-inspector-technical-fn/bottom`).
- `.view-toggle` 13px floor: `sim.css` base + fs-8 floor list in `STORY_FLUID_CSS`;
  legend/label explicit 9.5px removed so the floor genuinely applies.
- P4 framing split: `.w` "sentences above…" line / `.t` "These tables are the
  complete list…" line (+ the detail page's missing `.w` hide rule).
- `#findings tr:target` cream highlight.

## Round 2 — APPROVED

Plain inspector: gloss + plain headers (`CALLS OUT`, `LOOP COUNT`), no
data/unresolved, honesty last. Technical: gloss hidden, raw headers
(`FAN-OUT`, `TRIP`), "Data this file touches" + unresolved sections visible,
honesty still last; §10.3 order intact in both. Masthead pills legibly sized, no
overlap with transport. Findings Technical framing mode-correct; `:target` wash
visible on the linked row. No new defects; blocking list empty.

Non-blocking observation (accepted): inspector function-row prose still reads
"Calls out 0 · Loop count unknown" under the raw Technical headers — §12.2
specifies the header swap only; row wording is unchanged R2 data prose.

## Round 3 — APPROVED (panel evidence-matrix completion)

After panel round 1 (Q2: narrow/print shots existed only for findings-detail),
3 shots added (`r3-py-report-plain-narrow.png`, `r3-py-report-print.png`,
`r3-c-inspector-plain-narrow.png`) and confirmed by `@vision`: report at 390px
shows toggle + wordsy strip usable with no horizontal overflow hiding content;
report print emulation with Technical checked shows forced Plain (wordsy strip,
no `.t` twin, no toggle/transport controls); inspector at 390px fits width with
Why-first readable. No blocking defects. Disposition (fresh-lane suggestion):
no standalone `story.html` screenshot — the shell is byte-identical to the
audited `report.html` embedding and its toggle group is asserted by
`tests/atlas_story.rs::masthead_view_toggle_single_group_on_shipped_and_standalone_pages`;
visual coverage of the identical shell in `report.html` shots stands as evidence.
