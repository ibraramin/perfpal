# v0.6 R2 — Research-first note: wordsy default view (2026-12-09)

**Owner:** orchestrator · **Phase:** v0.6 R2 (wordsy default view) · **Plan:** `docs/plans/v0.6-report-finalize.md`
**Status:** research + style contract committed before any template change (plan §5 research-first gate).
Implementation, screenshots, and the `@vision` audit follow in later R2 commits; founder approval gates R3.
Builds on the R1 baseline/research (`docs/evidence/v0.6-r1/r1-research.md`) and the §10 freeze in
`docs/specs/report-format.md`. Normative contract: `report-format.md` §11 (this phase).

## 1. Per-item research — viewer, question, format (extends R1 §1 per surface)

R1 established the viewer types and the sentence → ranked list → graph order. R2 applies it per item:

| Surface / item | Viewer + question | Best format (R1 finding) | R2 treatment |
|---|---|---|---|
| `report.html` answer strip | Newcomer/returning maintainer: "Where do I look first?" AI-assisted: "What do I fix first?" | One plain answer sentence packet; sole primary (§10.1) | Sentence pattern P1 (`report-format.md` §11.4): start-here location+title, plain priority/evidence words, function when known, caveat clause once |
| `report.html` story shell chrome (subline, honesty strip, key labels) | All: "What am I looking at?" | Labels as plain words; caveat stated once prominently (§10.1) | Brand-subline caveat clause removed; honesty strip shortened to one clause; key labels renamed ENTRY→Start, HOTTEST→Most costly, PATH→Likely path, START→Start here. Key-definitions line kept as definitions (no imperative restatement) |
| `findings-detail.html` ranked list | Experienced: "What are all findings, in what order do I check them?" AI-assisted: "What / where / why / how sure?" | Ranked plain sentences as the primary complete list (§10.2); every number with unit+anchor | Sentence pattern P2 per finding (KV1 order unchanged, complete-list role unchanged); section intro states the order + the once-only confirm-with-a-profiler clause |
| `findings-detail.html` per-rule tables | Experienced: "Show me rule codes, evidence, thresholds." | Technical detail on demand (§10.2 appendix; R3 toggle target) | Retained verbatim below a labelled "Technical appendix" heading; jargon allowed there and defined by the on-page glossary |
| Sim inspector | Experienced/AI-assisted inside the graph: "Why this file? What is wrong here?" | Why sentence first, then evidence (§10.3) | Pattern P3: Why-first sentence, plain meta labels, finding sentences (cap 8 unchanged), renamed/glossed function-table columns, technical data/unresolved sections, honesty line last |
| Story canvas / legend / key values | All: graph questions | Graph as support, never the only path (§10.4) | **R4-owned, unchanged by R2** (contract §11.2 lists the scheduled banned terms so R4 inherits them explicitly) |

Cross-cutting format findings carried from R1 §1: definitions inline at first use; one honesty caveat
prominent per narrative surface, not restated per block (collapsed technical detail and on-demand
panel footers are exempt — they are not primary flow); `metrics.json` / `agent-report.md` stay
technical and are not designed for in HTML.

## 2. Template inventory (what R2 touches, evidence for §3)

- Shipped `report.html` = sim-only page (`render_sim_report_at_width`, `src/reporter/mod.rs:686`);
  answer strip `sim_answer_strip` (`mod.rs:743-764`) currently emits fragments
  (`Open first: … — {title} ({SEVERITY} · {CONFIDENCE}).`) plus a caveat span. Data: first
  `atlas_brief::start_actions` row (`atlas_brief.rs:92-118`): location, title, containing function,
  `severity_confidence` token pair, href to the findings-detail anchor. The library/audit full
  composition order is frozen by §10.1 ("no section is removed by this freeze") and is not removed.
- Story shell (`STORY_SHELL`, `atlas_story_render.rs:354-482`; standalone copy `sim/index.html`):
  brand subline, honesty strip, key-strip labels ENTRY/HOTTEST/PATH/CAPS/START (`:389-408`),
  key-definitions + structural-caveat line (`:426-430`), whole-repo `<details>` caveat (`:479`).
  Caveat repeats on the shipped page today: answer strip, brand subline, story-head sub, honesty
  strip, structural-caveat line, whole-repo detail (R1 defect 5).
- `findings-detail.html`: ranked 9-column table (`html_ranked_actions`, `mod.rs:824-859`, heading
  "Complete ranked action list (KV1 order)"), then per-rule 11-column tables
  (`html_findings_table`/`html_finding_row`, `mod.rs:2218-2285`) under severity counts
  (`mod.rs:2167-2176`). KV1 order (`views.rs:469-480`) and the `#ranked-actions` / `#finding-…`
  anchor contract (cross-page links from Atlas surfaces) must not change.
- Sim inspector: `renderInspector()` (`sim/sim.js:1314-1444`) appends meta, findings (cap 8),
  TOP FUNCTIONS (`fan-out`/`loop`/`trip` columns at `@1361`), DATA STORES, UNRESOLVED CALLS, and
  the `Why:` line **last** (`@1442-1443`, 8.5px muted CSS `sim/sim.css:728-733`). `sim/verify.py`
  asserts no Why position today; R2 adds that check. `sim/sim.report.css` is generated
  (`sim/scope-story-css.py`).
- Budget: full-composition 3k `report.html` is 516,030 B ≤ 524,288 B (R-pf-110, headroom 8,258 B).
  Answer-strip/shell text is <1 KB combined; the inspector reorder is size-neutral; glosses cost
  bytes 1:1 in generated pages and are budgeted in §11.5.

## 3. Decisions locked by the style contract (§11)

1. **Sentence packets are pure functions of existing fields** — no new data, no schema change.
   Finding "why" = first sentence of the rule-authored `message` (instantiated per finding);
   "how sure" = plain words for severity/confidence tokens; flags become plain clauses;
   estimated-cost number (not the `× median` ratio) rides in the primary sentence when a
   containing function exists, with the glossary defining units. Ratio/top-% stay in
   `metrics.json` (technical surface) — a recorded disposition, revisited at the R3 toggle audit.
2. **Caveat-once scope:** shipped-page narrative (answer strip is the one prominent statement).
   The story honesty strip is shortened to a single clause rather than restated imperatives;
   collapsed `<details>` (whole-repo detail) and the inspector footer honesty line are on-demand
   technical surfaces and keep their line (§10.3 explicitly orders an inspector honesty line last).
3. **R-pf-109 fix:** the primary surface stops being a wide table. The appendix table loses the
   `#findings table{min-width:72rem}` rule (`FINDINGS_TABLE_CSS`, `mod.rs:1658-1662`) that forced
   page-edge overflow in the 72rem detail body; the existing `.table-scroll` wrapper remains the
   guard at narrow widths. Verified by screenshot at desktop and narrow widths in the audit step.
4. **Weakest assumption + alternative (plan §6):** template sentences (title + message-first-sentence)
   carry the plain-language goal without a shipped model. If the `@vision` audit shows rule
   messages still read as jargon to the target viewers, the fallback is a title-only packet
   (What/Where/How-sure) with the message demoted to the technical appendix — decided at the audit
   gate with evidence, then recorded as a §11 amendment. R7's spike moves earlier only on that evidence.
5. **Out of scope (named deferrals):** story canvas node/edge labels, legend phrasing, key-strip
   *values* formatting (R4); Plain|Technical toggle (R3); any `metrics.json` / `agent-report.md`
   wording.

## 4. Evidence plan (later R2 commits)

Fresh `--story --story-html` scans of `examples-python` + `examples` at the implementation commit;
Playwright screenshots (1440×1000 + narrow) of report top, findings-detail top + appendix, story
inspector open (populated + empty states) into `docs/evidence/v0.6-r2/` with `SHA256SUMS`;
`@vision` deep audit of every touched surface/state against §11; gates per plan §5
(fmt/clippy/test + `sim/verify.py` + goldens + 3k budget); parallel review panel (§11.6); founder
approval before R3. No push/tag without separate founder go.
