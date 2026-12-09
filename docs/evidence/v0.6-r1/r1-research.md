# v0.6 R1 — Research-first note + baseline audit (2026-12-09)

**Owner:** orchestrator · **Phase:** v0.6 R1 (baseline + presentation-schema freeze) · **Plan:** `docs/plans/v0.6-report-finalize.md`
**Status:** founder-approved 2026-12-09 (approved as proposed, incl. findings-detail sentences-primary choice); implemented docs-only in this commit. No product code, schema, or golden change.

## 1. Research — viewer types, their questions, best formats

Per the human viewer types in the plan (newcomer / experienced / AI-assisted developer), plus the
machine consumers that must *not* be designed for in HTML:

| Viewer | Questions they bring | Format that serves them best | Density / terminology |
|---|---|---|---|
| Newcomer / returning maintainer (timed read on an unfamiliar repo, cf. R5) | What is this codebase's shape? Where do I look first? What can I safely ignore? What breaks if I touch this? | One answer sentence → at most three answer-first views (one question/encoding each) → graph as support; progressive disclosure | Low density; plain language; no unglossed jargon in the primary view |
| Experienced perf-minded developer | Where might time plausibly go? How strong is the evidence (severity/confidence/resolver)? Cost relative to what? Is loop trip known? | Ranked list/table with unit+anchor on every number and evidence states, led by one plain sentence per row; technical detail on demand (R3 toggle target) | Medium density; technical terms allowed when defined at first use |
| AI-assisted developer (primary beta audience, "audits what AI wrote") | What waste did the generator leave? What do I fix first? Is this certain or a candidate? | Finding as a sentence packet — What / Where (`path:line`) / Why it may cost / How sure / Confirm with a profiler; rule ID demoted to a secondary line | Plain sentence first; machine identifiers secondary |
| LLM / tooling (not an HTML viewer) | Complete machine-readable record | `metrics.json` (schema 1.9) and `agent-report.md` stay technical and unchanged by R2 | Technical, verbatim |

Format findings that apply across surfaces:

- Narrative sentence first, ranked list second, graph third. The graph answers coupling/path
  questions; it is never the only path to an answer (`docs/specs/map-intelligibility.md`:
  answer-first key views in plain language; dense explorer stems allowed only when labelled).
- Every number carries unit + anchor adjacent to it (binding `atlas-metrics.md` rule) — in wordsy
  form, e.g. "47 units, about 12× a typical function", never a bare ratio.
- One honesty caveat, stated once prominently ("static inference — profile to confirm"), then not
  restated per surface. Static-not-ground-truth framing is preserved, not diluted.
- Definitions inline at first use; never below-the-fold microtext.

## 2. Baseline audit — method

Fresh scans at `01d33e0` (shipped binary, `--story --story-html`): `examples-python` (20 files,
29 findings) and `examples` C (13 files, 83 findings), served over local HTTP and screenshotted at
1440×1000. Six screenshots committed alongside this note (`r1-*.png`, sha256 in §5), read by
`@vision` (both Python and C report tops, full report, findings-detail top, story top, and the sim
inspector open on the hottest node). Template/jargon inventory from `src/reporter/mod.rs`,
`src/reporter/atlas_story_render.rs`, `src/reporter/views.rs`, `src/reporter/atlas_metrics.rs`,
`sim/sim.js`; governing contracts from `report-format.md`, `map-intelligibility.md`,
`atlas-story.md`, `atlas-metrics.md`, ADR-0009/0014/0015.

## 3. Baseline defects (evidence-backed)

Vision's ranked cross-surface top 5, confirmed identical in shape on the Python and C corpora
(template-level, not corpus-specific):

1. **Competing primaries.** `report.html` answer strip (`Open first: 04_stdio_churn.py:8` py /
   `01_allocator_churn.c:66` C) conflicts with the graph's ENTRY (py `arch_helpers.py` / C
   `03_deep_nesting.c`) and HOTTEST (py `01_alloc_churn.py` / C `09_membership_scan.c`). The hero
   visual is mostly the UNREACHED stack: py "1 of 20 source files reachable (5.0%) · 0 of 0 file
   pairs drawn", aggregates `+11 more`, no visible connecting edges on frame 1. The answer strip
   does name a first file explicitly, but the graph's ENTRY/HOTTEST cues present two rival
   "start here" signals that weaken that single primary (panel R1 correction, 2026-12-09).
2. **Unglossed jargon in primary views.** Graph/node/legend: `static cost units (v2)`,
   `× median function`, `BFS-derived`, `scene (root)`, `structural edges`, `type-only /
   literal-observed / unresolved`, `depth 0 · ENTRY`, `UNREACHED`. Inspector (§sim below): `fan-out`,
   `loop trip`, `annotation`, `data slice`, `v1 table`. Findings-detail: `KV1 order` (undefined
   on-page), `finding_id`, `PERF-…` codes, `resolver`, snake_case flags (`macro_suspect`,
   `error_node_overlap`), `evidence k=v`, `threshold name=value`. Quantified on py
   findings-detail visible text: `PERF-` ×108, `static cost`/`median`/`production` ×28 each,
   `confidence` ×26, `severity` ×23, `resolver` ×22 — with no on-page glossary.
3. **Tiny / overlapping microtype.** Every node card's `× median function` line crosses the card
   border; faint `top N% of files` overlaps the ENTRY outline; edge labels 7.5px (sim CSS), node
   stat lines 9px, badges 8.5px, inspector meta 8px in-report — the weakest text carries required
   anchors (unit+anchor rule). The hull-spill fix (D-pf-292) contains spill, but 1 payload still
   drops by design.
4. **Clipping / wrapping.** Atlas key-strip footer clipped at the fold on both corpora;
   findings-detail trailing (confidence) column clipped at the table edge — current R-pf-109;
   mid-word path breaks (`07_membership_s/can.py:19`); truncated node names
   (`05_recursion...mplexity.py`); inspector TOP FUNCTIONS names break across 3 lines
   (`loop_inva/riant_con/struction`).
5. **Duplication / clutter / wasted space.** Findings appear complete in the ranked table *and*
   again in per-rule 11-column tables (same id/title/severity/confidence, location split across
   both); header counts repeat three times on findings-detail. "Static inference, profile to
   confirm" is restated 4+× on one `report.html` (answer strip, honesty strip, key-defs, trust
   panel, footer). The story-head is rendered twice (one copy CSS-hidden). The same canvas renders
   identically in report top, report full, and `story.html`; frame 1 ("beat 1/8 — entry → stages →
   loops → I/O → stop") shows no stages/loops/sequence, and Play/step/beat/CASE controls are
   unexplained on first frame. ~1/3 of the canvas is empty on small graphs.

**Sim inspector specifics** (open on py hottest node, `r1-py-story-inspector.png`): the panel is
the best node-level answer found (cost, rank, findings with plain titles + lines, `Why:` line) but
(a) leads with raw meta + capped findings and buries `Why:` at the foot above its scroll fold —
answer-first order inverted; (b) `fan-out`/`loop trip: unknown` columns are unexplained and repeat
per row; (c) the badge must explain itself away (`WARN ×1` dominant-only on the map vs
`FINDINGS · 3` inside); (d) as a 340px absolute overlay it covers graph context (typically the
UNREACHED/hottest columns it describes) with no reflow; (e) it does not say what to fix first
inside the file, nor why this file when the answer strip named a different one. Inspector code:
`sim/sim.js:1302-1460`, shell `sim/index.html:103-109`, CSS `sim/sim.css:558-597`.

**Atlas Story graph specifics:** key strip crowds ENTRY/HOTTEST/PATH/CAPS/START on one row (PATH
now wraps, D-pf-292, at the cost of strip height/fold); C-corpus edges are near-invisible with
detached `int · type-only` labels floating without a legible line; HOTTEST node badged `INFO ×4`
while a lower node carries `HOT ×4` — badge logic unreadable at a glance; dimmed-node stat lines
near the contrast floor (pre-existing `docs/evidence/atlas-sim/NOTES.md` note). Fixed and *not*
re-opened here: PATH ellipsis, hull-spill containment (0/49 DOM spill), sim verify 316/316 PASS at
`be4b3fa`, 3k scale 44/44.

## 4. Frozen presentation schema (summary; normative text in `report-format.md` §10)

- `report.html` order: header → answer sentence(s) → Atlas Story (key facts, canvas, journey/key-path,
  inspector) → drill links → provenance footer. The answer strip is the single primary; ENTRY/HOTTEST
  become labelled graph facts, never competing headlines.
- `findings-detail.html`: ranked plain-language sentences are the primary complete list (KV1 order
  unchanged, complete-list role unchanged); per-rule technical tables retained below as a clearly
  labelled technical appendix (rule IDs, evidence, thresholds — the R3 Technical-mode target).
- Sim inspector order: `Why:` sentence first → plain meta → finding sentences (cap 8 unchanged) →
  TOP FUNCTIONS with renamed/glossed columns → data-stores/unresolved technical section → honesty line.
- Story graph: plain key labels (Start / Most costly / Likely path), legend as sentences, edge
  payloads as plain verbs; dense stems labelled explorer-only.
- Frozen invariants: schema 1.9, KV1/KV3 orders, 25/25 caps + `N of M`, fixed filenames, byte-
  determinism, script bans (ADR-0014), JS-off scoped fallback, type floors, 524,288 B ceiling.
  `metrics.json` / `agent-report.md` stay technical in R2.

## 5. Evidence inventory

| File | sha256 (prefix) | What it shows |
|---|---|---|
| `r1-py-report-top.png` | `cd3ad2d8…` | py Atlas top: competing primaries, UNREACHED stack, border-crossing ratios, clipped footer |
| `r1-py-report-full.png` | `eca47d5e…` | py Atlas full: below-fold microtext caveats/legend |
| `r1-py-findings-top.png` | `6744ef3f…` | ranked table: clipped confidence column, mid-word breaks, `KV1`/`finding_id` jargon |
| `r1-py-story-top.png` | `b50923aa…` | story frame 1: promise vs disconnected stack |
| `r1-py-story-inspector.png` | `ce8e9cf8…` | inspector open: crushed TOP FUNCTIONS, buried `Why:`, badge mismatch |
| `r1-c-report-top.png` | `cff2660c…` | C Atlas top: same template-level defects, invisible edges |

Corpora: `examples-python` (20 files · 68 functions · 29 findings) and `examples` (13 files,
83 findings), `perfpal 0.5.1` debug binary at `01d33e0`, `--story --story-html`, 1440×1000.

Full hashes: `SHA256SUMS` in this directory (`sha256sum -c SHA256SUMS`, panel fix). Reproducible
visible-text jargon extraction: `jargon-counts.txt`. Gate/diff transcript: `gates.txt`.
