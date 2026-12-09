# Spec: report-format

Scope: feature

# Spec: report-format (feature)

**Status:** proposed (design lock for the `polish-report` program)
**Owns:** the contract for every human/agent-facing artifact Perfpal emits into `perfpal-report/` —
roles, rank keys, formatting, Atlas composition, display scaling, and the in-report Atlas story
(ADR-0014).
**Does not own:** the metrics schema (`docs/schema/metrics.schema.v1.9.json`), the analyzer, or the
standalone prototype player in `sim/` (evidence/reference only).

## 1. Principles

1. **One audience per artifact.** Every emitted file names its consumer. No file exists "because we
   already had it". No two artifacts carry the same complete list.
2. **One ranking.** All action artifacts use the shipped KV1 order; all function/profile artifacts use
   KV3. No renderer may re-rank.
3. **No silent caps.** Every bounded view prints `N of M` and names the cap in
   `data_quality.caps`; the complete list lives in exactly one machine contract
   (`agent-actions.json`).
4. **Canonical data once.** `metrics.json` is the only data source. Markdown/HTML renderings are pure
   functions of it; they never introduce facts.
5. **Static means static.** No network, no telemetry, no external assets, no timestamps/durations in
   byte-deterministic surfaces, no absolute paths except the verbatim CLI `root_path` provenance.
6. **The map is the product.** The Atlas section answers "where do I look first, what breaks if I
   touch it, where might time go"; everything else supports or drills into that answer.

## 2. Artifact roles (binding matrix)

One row per emitted filename; the matrix is the source of truth for "who opens this, and what do
they do with it". An artifact without a consumer is deleted, not kept. `tests/artifact_matrix.rs`
and `docs/evidence/polish-report/H3/ARTIFACTS.md` are the executable mirror of this table.

| Artifact | Audience | Consumer | Action | Unique role | Cap | Canonical |
|---|---|---|---|---|---|---|
| `metrics.json` | tools / LLM / downstream | downstream tools / LLM planners | parse and validate; treat as the source of truth | canonical scan record (schema 1.9) | none | **yes** |
| `metrics.schema.v1.9.json` | tooling | JSON-schema validators | validate `metrics.json` offline without the repo | bundled schema mirror, discovered by `schema_version` → filename | n/a | mirror |
| `report.md` | human | terminal / Markdown reader | read the narrative and follow links to the detail | bounded narrative + Atlas summary; no full findings appendix | summary caps named | no |
| `report.html` | human | browser | read the shipped answer strip + the always-on story; open the drills (the full Atlas map is the library/audit composition) | designed Atlas-first page + always-on story | summary caps named | no |
| `findings-detail.html` | human | browser, opened from `report.md` §4 / `#ranked-actions` | read the complete ranked list and every finding row (static; no filter) | canonical complete human detail | none | human detail |
| `profile-queue.md` | human | terminal / diffing | read or diff the complete KV3 list | complete KV3 function list (Markdown) | none | KV3 detail (md) |
| `profile-queue.html` | human | browser | scan the complete KV3 list | complete KV3 function list (HTML) | none | KV3 detail (html) |
| `atlas-weight.html` | human | browser, from the weight chart | read the complete weight detail | complete weight drill | complete per metric | no |
| `atlas-q2.html` | human | browser, from the blast chart | read the reverse/blast and DSM detail | complete blast-radius drill | complete per metric | no |
| `agent-report.md` | LLM / agent | LLM or agent triage | read the top 25 actions, rule rollup and top 25 profile rows | bounded digest | 25 / 25 / 100 | no (digest) |
| `agent-actions.json` | agents / tools | agents / tooling | load the complete action list; profile top 100 | complete machine action contract | actions uncapped; profile 100 | complete action list |
| `charts/graph.dot` | tooling | Graphviz / graph tools | render or diff the graph | deterministic DOT export | n/a | graph export |
| `charts/*.svg` | human / diff | browser / visual diff | view the overview and map charts; never parse | deterministic overview/map chart stems | top-50 / named | chart data |
| `charts/component-*.svg` | human | browser, from the component index | read one per-component map | capped per-component detail page | top-50 | chart data |
| `atlas-layout.json` (opt-in, `--story`) | tooling / story consumer | `sim/` reference player + external story consumers | overlay/project the run story | story geometry (canvas, flow, purpose, profile, scenes) | `layout_version` 1 | no |

Rules:
- `report.md` Appendix C (full findings) is **removed**; §4 instead carries
  `All <N> of <M> findings: [findings-detail.html](findings-detail.html) — complete ranked action
  list and per-finding detail (<R> rules).` Section order is 1..5, Appendix A, Appendix B.
- `findings-detail.md` is **dropped** (decided H3, 2026-10-28): no concrete consumer for a Markdown
  mirror was ever named, so the `.md` duplicate is not emitted. `findings-detail.html` is the
  canonical complete human detail; the fixed artifact set is **9 files** (output-contract §2).
- The schema copy is **kept** (decided H3): contractually required — an offline consumer validates
  `metrics.json` without the Perfpal repo, and discovery maps `schema_version` to the filename
  (`"1.9"` ⇒ `metrics.schema.v1.9.json`).
- The 25-action / 25-profile caps are unchanged (ratified D1, `docs/specs/agent-report.md:27`); every
  capped view prints `N of M` and names the cap in `data_quality.caps`. `agent-actions.json` remains
  the complete machine contract.
- Remaining MD/HTML pairs (`report.{md,html}`, `profile-queue.{md,html}`) are intentional format
  variants of the same content — they must be generated from the same section model, never
  hand-written twice. `findings-detail.html` is HTML-only by decision.

## 3. Rank keys and caps

- **KV1 (actions)** — verbatim shipped order. `agent-actions.json.actions` is complete; every Markdown
  view that shows fewer must print `showing top N of M actions; the complete list is
  agent-actions.json` (or the per-artifact equivalent).
- **KV3 (profile)** — verbatim shipped order. `profile-queue.*` is complete; JSON profile is capped at
  100 with the cap named in-file.
- **Cap policy:** 25 detail actions / 25 profile rows in `agent-report.md` is ratified D1
  (`docs/specs/agent-report.md:27`). Rationale: an inline complete index is ~170k tokens on a
  7.5k-finding scan; the digest must stay loadable. Keep 25 as the default; do not add a flag unless a
  real consumer asks. Disclose the cap and the full-list pointer in the header, not only the footer.

## 4. Formatting contract

One style contract, shared by every Markdown/HTML artifact (implemented H3, 2026-10-28):

- **Palette (one palette, one token source for the shell).** HTML artifacts use the Atlas warm-paper
  tokens only — paper `#f4f1ea`, ink `#202b35`, muted `#6f6a61`, rule `#d6d0c4`, card `#fffdf8`,
  accent `#7c2d12`, table head `#ece8df`, zebra `#fbf9f4`. The report-family shell declares them once
  as constants and CSS custom properties (`src/reporter/format.rs`), and the Atlas drill pages consume
  those constants; the Atlas `#map` renderer's CSS/SVG embeds the same literal values in its own
  block. There is no second palette or alternate value for any token.
- **Typography:** sans-serif body; monospace reserved for code and paths; one heading scale (H1
  artifact title, H2 numbered top-level sections, H3 subsections, H4 row labels; no skipped levels,
  and no heading-shaped content generated from user data — escape or fence it); tabular numerals
  for counts and costs.
- **Drill heading scale / density exception.** `atlas-weight.html` and `atlas-q2.html` carry
  `<h1>Perfpal Atlas</h1>` plus `<h2>Weight detail</h2>` / `<h2>Blast drill</h2>` on the shared
  heading scale (h1 1.6rem, h2 1.15rem with the top rule). Their drill body keeps the 10px density
  as a documented exception to the report-family base size.
- **One HTML shell.** `report.html`, `findings-detail.html` and `profile-queue.html` share one
  head/style/header/table markup; detail pages do not fork the report's CSS. Only `report.html`
  carries the fixed `REPORT_SCRIPT` (pan/zoom on the legacy linked figures); `findings-detail.html`,
  `profile-queue.html` and the Atlas drill pages are script-free, and no page carries a filter bar.
  The Atlas drill pages (`atlas-weight.html`, `atlas-q2.html`) share the palette and heading scale
  but keep their drill-specific markup and dense body CSS.
- **Escaping:** every interpolated path/title/message passes the shared escaper
  (`escape_md`/`escape_html` — no per-artifact escaper). Markdown renderers structure-escape
  backticks/pipes/headings and flatten CR/LF/TAB to `\r`/`\n`/`\t`; agent-report code-span values
  neutralize `<script` / `</script` to `&lt;script` / `&lt;/script`, while `report.md` /
  `profile-queue.md` backslash-escape `<` / `>`. A hostile scanned value therefore cannot inject a
  line, section or executable script tag anywhere in a Markdown artifact; HTML renderers escape
  `&<>"'`.
  Quoted analyzer provenance is verbatim in JSON, escaped in Markdown/HTML (JSON keeps the original
  bytes).
- **Tables:** same column conventions (rank, location, class, cost/why), same alignment, same
  `<table>`/`<thead>` markup in HTML, same `N of M` header note. Links use one style (relative
  paths, `#anchors`, no trailing punctuation).
- **Empty states:** every artifact renders a named stub (e.g. `no findings recorded`), never a blank
  section or a broken table. `profile-queue.md` gains the `## Complete cost-ranked list` section and
  renders `No functions recorded.` when the queue is empty. `findings-detail.html` always emits the
  `#ranked-actions` section; on an empty scan it renders `No function-level findings in this scan.` there,
  so `report.html`'s ranked-actions links always resolve.
- **Section order:** fixed per artifact and asserted by tests. The MD/HTML parity rule applies to
  `profile-queue.md` / `profile-queue.html`; `report.md` and `report.html` each follow their own
  fixed order (the Atlas composition is H4).
- **Determinism:** no clock, no random, no set iteration; sorted traversals; byte-identical output for
  the same inputs on repeated runs (the existing determinism suite is the arbiter).
- **Style-contract test:** `tests/style_contract.rs` asserts the heading order per artifact,
  hostile-input escaping, and the table/link/empty-state contract; `tests/artifact_matrix.rs`
  asserts the role matrix, one owner per content class/format, cap disclosures and link consumers.

## 5. Atlas composition (report.html)

Answer-first order, top to bottom:

1. Header: schema/version + file/finding counts (no clock).
2. **Answer line** (restored): one sentence naming the elected entry, why, the largest static-cost
   file, the single first action, and the structural caveat.
3. **Atlas map**: canvas + detail rail (current step-11/12 composition), then the four charts
   (weight, blast radius, file detail, coverage).
4. **Ranked actions** (restored): top KV1 actions with severity/confidence, path class, anchor,
   why/trip provenance, same-location dedupe; link to the complete list.
5. Components → files → findings (group-and-fold), with honest `N of M` notes.
6. Footer: noise/confidence detail restored (`files_without_functions`, `partial_parse_files`, plus
   the existing seven phrases), caveats.

**H4 (2026-12-08): the legacy `#explorer` section is removed from `report.html`.** No
`explorer.html` is emitted — that draft requirement is retired. The eight chart stems stay on disk
and remain linked from `report.md` §5 ("Visual evidence (static charts)") with the component
ranking table, the component detail pages and `graph.dot`; the answer-first Atlas page stays the
first-page answer. The full-composition order is therefore header → `#map` → `#atlas-story` →
components → files → findings → Appendix A.

**Branch parity (binding).** The pre-merge `feat/atlas-sim` report (schema 1.7) exposed seven
`data-atlas-block` surfaces — `answer`, `actions`, `weight`, `blast`, `cards`, `noise`, `links` —
plus the inline `atlas-drill-q2` / `atlas-drill-weight` sections and a 1400px graph-only hero. Every
one must have a main equivalent after H1: rendered in place, or exposed through an equivalent linked
surface with the same content. Nothing branch-authored may be silently dropped. Main's rail and four
charts stay as additions; they must not replace a branch block.

| Branch block | Required main equivalent |
|---|---|
| `answer` | one-sentence answer line (entry, why, largest cost, first action, caveat) |
| `actions` | ranked-actions block: top KV1 rows with severity/confidence, path class, anchor, why/trip, dedupe |
| `weight` | weight chart **plus** the branch share/coverage prose (not chart-only) |
| `blast` | blast-radius chart **plus** the branch dependent/coverage prose |
| `cards` | file cards with per-function list + dominant finding (rail stays as a summary) |
| `noise` | noise/confidence disclosure incl. `files_without_functions` / `partial_parse_files` |
| `links` | drills block linking the complete lists and drill pages |
| hero | full-width canvas (fluid; rail below or beside at wide widths) |
| inline drills | inline collapsible sections **or** the existing separate pages with a prominent link block — content-equivalent, decided in H1 |

**Story integration (ADR-0014; founder decision 2026-10-27).** The interactive story is **always
embedded** in `report.html`; ADR-0012 Decision 5 is superseded. The amended A12 script contract is
exactly three elements: the unchanged fixed `REPORT_SCRIPT`, one fixed `STORY_SCRIPT`, and one
inline `<script type="application/json">` data block. The player is self-contained (no fetch/HTTP,
no eval/`Function`, no `setTimeout`/`setInterval`, no randomness, no `innerHTML`), scoped under `#atlas-story`, starts at
the final frame under reduced motion, prints the final frame, and works from `file://`. The JS-off
fallback is scoped by composition: the full/audit page keeps the complete static Atlas canvas
(canonical final frame) plus a `<noscript>` beat narrative and drill links; the shipped sim-only
page falls back to the narrative plus drill links (no static canvas, no second SVG, no raster). The story payload is projected once in Rust
from the typed document/Atlas blocks; `sim/` remains the evidence prototype. `--story` no longer
gates the page; it only emits `atlas-layout.json` and must leave every shared artifact byte-identical.
F6 is redefined as flag purity (F6a), double-render identity (F6b) and inline-data integrity (F6c).
Measured budget (1440×900, `file://`, median of 3): `report.html` ≤ 384 KiB at hyperfine
(134 KB baseline, 108 ms FCP), ≤ 320 KiB at cJSON (105 KB, 128 ms), ≤ 512 KiB at the 3k fixture
(109 KB, 108 ms); story-on FCP ≤ 300 ms (≤ 400 ms at 3k). Any breach triggers the explicit
fallback: a self-contained `story.html` linked by a constant pointer, with the blocker recorded in
ADR-0014. Do not ship a fetch-based report.

## 6. Resolution and display scaling

**Shipped behaviour (H2).** The report is responsive by default. `body` uses a fluid max width
(`min(100%, 100vw)`) and fluid padding; `#map` keeps its full-bleed band with fluid gutters
anchored to the page body (never `100vw`), so a classic scrollbar cannot create a horizontal
overflow; the
Atlas canvas stays `width:100%` with the preserved `868`-wide viewBox; the four Atlas chart blocks
fill their grid; and the map/story chrome uses a `clamp()` type ramp anchored so **1440 px renders
the H1 sizes** and **3072 px caps at 1.5×**. The always-on Atlas story is full-width too: `.page`,
`.story-head` and `.canvas-shell` follow the page width, and the story canvas keeps its
`1400/718` aspect ratio. There are no linked SVG figures inside `report.html` after H4: the eight chart stems are linked
from `report.md` §5 as static evidence and are **not upscaled past their intrinsic width** in a
viewer — upscaling them would turn the page into a multi-thousand-pixel vertical stretch without
adding information.

**Optional fixed width.** `--report-width <auto|1280|1440|1920|2560|3072>` (default `auto`) is a
public, layout-only render hint. It changes only `report.html` CSS: the `--report-max` design width
and the `data-report-width` breakpoint marker. Pinned widths use their own design width for the
type ramp, the rail placement (1280 stacked, 1440 beside, ≥1920 below) and the gutter. Data, the
inline story payload, scripts and every other artifact stay byte-identical. It is not a scan
setting and never detects the scanning machine's display.

**No scan-machine resolution detection as the default.** A report is a static file opened later,
possibly on another machine; baking the scanning display's resolution would be wrong more often
than right. A future "match my display" convenience would be an explicit separate decision.

**Type scale (H4, shipped).** One contract: body 16 px, UI/table text floor 13 px, SVG label
floor 12 px at the figure's design scale, tabular numerics on every numeric table, and one shared
table/spacing block. It applies to `atlas-weight.html`, `atlas-q2.html`, `findings-detail.html`,
`profile-queue.html`, the shared shell (so the full composition inherits it) and the in-report
story chrome (kickers, transport, key strip, legend, narration, footer). The fixed-scale Atlas
hero canvas and the story stage keep their H2-approved viewBox unit scale — enlarging those user
units would break the node layout that the artboard was designed around. The standalone chart-set
SVGs (`charts/*.svg`) are also a documented exception: they keep chart-set-v1 metrics (11 px user
units at intrinsic size), because they are linked audit figures rather than report-family UI and
re-scaling their labels would re-open the ratified chart-set layout. The 12 px floor is the design
target for report-family SVG labels added or edited by H4.

**High-DPI.** All output is vector; charts and the canvas stay DPR-independent (no rasterization,
no `image-rendering` hacks). Acceptance runs at DPR 1 and 2.

**Page height (A8 re-baseline, 2026-10-28).** The first-page fold target is unchanged: the answer
line must end above the fold at every supported width (measured bottom: 427 px at 1280/1440, 428 at 1920,
424 at 2560, 436 at 3072). The document-height budget is re-baselined with evidence on the hyperfine fixture:
16,927 px at 1440 and 21,241 px at 3072 (H1: 18,747 / 20,646); the story section is 1,029 px at
1440 and 1,875 px at 3072 (H2; H4's type floor measures 1,273 px at 1440 and 1,974 px at 3072). The 1440 height was lower than H1 because the
legacy Explorer pan/zoom figures downscaled to their figure; H4 removes those figures from the
page entirely, so the measured heights above are the H2 baseline and H5 re-baselines the final
numbers. The 3072 growth is the full-width story canvas. Wider layouts grow with content, not by stretching legacy
figures; cJSON and the 3k fixture are recorded in
`docs/evidence/polish-report/H2/PAGE-HEIGHT.md`.

**Acceptance.** Render and review at 1280, 1440, 1920, 2560 and 3072 CSS px at DPR 1 and 2:
no horizontal scroll (especially 1280), the Atlas SVG fills its container, no clipped SVG labels,
the story boots to the final summary beat, and the JS-off fallback keeps every static node visible.
`@vision` signs off at 1440 and 3072.

## 7. Invariants (must not break)

- Schema stays 1.9 unless a deliberate contract change is approved (prefer none).
- A12 as amended (ADR-0014), scoped by composition: the **shipped sim-only** `report.html` carries
  exactly two script elements — the fixed `STORY_SCRIPT` and one inline `application/json` data
  block; the **library/audit full composition** carries exactly three — those two plus the unchanged
  fixed `REPORT_SCRIPT`. No fetch/HTTP, no eval/`Function`, no `setTimeout`/`setInterval`, no
  randomness; story data inline; JS-disabled fallback scoped by composition (full composition:
  canonical static canvas + `<noscript>` narrative; shipped page: `<noscript>` narrative + drill
  links); `--story` changes no shared artifact.
- No network/external assets; no telemetry.
- Byte-determinism: repeated runs are byte-identical on deterministic surfaces.
- Output-contract §2 layout: fixed filenames; any removal/merge is an explicit contract change with
  golden regeneration and ADR/spec update.
- Static analysis stays framed as optimization candidates, not ground truth.

## 8. Acceptance tests

1. Artifact matrix (`tests/artifact_matrix.rs`): every emitted filename has a role entry; one owner
   per content class/format; no two artifacts carry the same complete list; every cap is printed and
   named in `data_quality.caps`; every link consumer resolves to an emitted artifact.
2. Style contract (`tests/style_contract.rs`): heading order per artifact (including the drill
   `<h1>`/`<h2>` scale and the shared 16 px body / 13 px UI type contract), hostile-input escaping,
   and the table/link/empty-state contract (including the empty-scan `#ranked-actions` stub).
3. Atlas composition: answer line → map → ranked actions → components/files/findings order asserted;
   `#explorer` absent from `report.html`; no `explorer.html` is emitted; the eight chart stems stay
   on disk and are linked from `report.md` §5.
4. Resolution: render at the five widths above; assert no horizontal overflow at 1280, canvas fills
   its container, and the page is usable with JS disabled.
5. Determinism: existing byte-determinism suite green; no `preserve_order`.
6. Gates: `cargo fmt`, `cargo clippy`, `cargo test`, `cargo deny check licenses`, semantic
   clippy/tests, story gate (`sim/gate.sh`), golden regeneration.
7. Vision: `@vision` APPROVED at 1440 and 3072 before any formatting claim is considered done.

## 9. Open decisions (H1/H2/H3)

- **Decided (founder, 2026-10-27; ADR-0014): include the interactive story in-report, always
  embedded.** `--story` is layout-artifact-only and must not change shared artifacts. The fallback
  (self-contained `story.html` + constant link) is explicit if a precondition or budget fails.
- Inline drill sections vs the existing separate drill pages (content-equivalent): **decided in H1 —
  keep the separate pages plus a prominent links block** (`answer`/`links` blocks link them).
- **Decided (H1, 2026-10-27):** the canvas is full-width; the detail rail sits beside it at 1440 px
  and below it at ≥1600 px (stacked below 1360). Recorded in ADR-0014 and the vision evidence.
- **Decided (H3, 2026-10-28): drop `findings-detail.md`.** No named consumer existed for a Markdown
  mirror; `findings-detail.html` is the canonical complete human detail (ADR-0015).
- **Decided (H3, 2026-10-28): keep the shipped schema copy.** Contractually required for validation
  without the repo, and for `schema_version` → filename discovery.
- **Decided (H3, 2026-10-28): one warm-paper style contract for all human artifacts.** The shared
  HTML shell uses the Atlas palette and typography (§4); the `.md` artifacts share the same heading
  scale, escaping helpers, table/link conventions and named empty-state stubs.
- **Decided (founder, 2026-10-28):** `--report-width` is public in v0.4.x — documented in
  `--help`, the README CLI table and output-contract §2; the accepted values are
  `auto|1280|1440|1920|2560|3072`. It is layout-only and changes no shared artifact.
- **Decided (H2, 2026-10-28):** the A8 first-page fold stays "answer line above the fold" (measured
  ≤ 436 px at every width); the document-height budget is re-baselined per fixture at 3072 with
  evidence (`docs/evidence/polish-report/H2/PAGE-HEIGHT.md`), and legacy linked SVG figures are not
  upscaled.

## 10. v0.6 presentation-schema freeze (R1, founder-approved 2026-12-09)

R1 baseline + research: `docs/evidence/v0.6-r1/r1-research.md` (viewer types/questions/formats,
jargon/clutter/graph defects, six `@vision`-audited baseline screenshots). This section freezes the
presentation structure for v0.6 R2–R4; it changes no data contract (§7 invariants hold verbatim:
schema 1.9, KV1/KV3 orders, 25/25 caps + `N of M`, fixed filenames, byte-determinism, ADR-0014
script bans, JS-off scoped fallback, type floors, 524,288 B ceiling).

Frozen surface order (top-level; within-surface order may be revised only via the phase's
`@vision` audit gate in `docs/plans/v0.6-report-finalize.md` §5):

1. **`report.html`:** header → answer sentence(s) (the single primary; ENTRY/HOTTEST are labelled
   graph facts, never competing headlines) → Atlas Story (key facts → canvas → journey/key-path →
   inspector) → drill links → provenance footer. The static-not-ground-truth caveat appears once,
   prominently, not restated per block. This freezes the shipped sim-only page (§5); the
   library/audit full-composition order in §5 is unchanged, and no section is removed by this freeze.
2. **`findings-detail.html`:** ranked plain-language sentences are the primary complete list (KV1
   order and complete-list role unchanged); the per-rule technical tables are retained below as a
   clearly labelled technical appendix (rule IDs, `evidence`/`threshold`/flags — the R3 Technical
   mode target). No finding is dropped; the appendix is a re-presentation, not a second list owner.
3. **Sim inspector:** `Why:` sentence first → plain-language meta → finding sentences (cap 8
   unchanged) → TOP FUNCTIONS with renamed, glossed columns (`fan-out`/`trip` banned unglossed) →
   data-stores/unresolved technical section → honesty line.
4. **Atlas Story graph:** plain key labels (Start / Most costly / Likely path), legend rendered as
   sentences, edge payloads as plain verbs; dense stems are labelled explorer-only and are never the
   only path to an answer (`map-intelligibility.md`).

Viewer/format contract (frozen): newcomer/returning maintainer = answer sentence + ≤3 answer-first
views, plain language; experienced developer = ranked evidence with unit+anchor on every number,
technical detail on demand; AI-assisted developer = finding sentence packets (What / Where / Why it
may cost / How sure / Confirm with a profiler) with rule IDs secondary. `metrics.json` and
`agent-report.md` stay technical in R2. R2 owns the banned-jargon list, glossary, and sentence-pattern
catalogue; R3 owns the Plain|Technical toggle seams (wordsy default, no-JS mechanism preferred,
print default wordsy); R4 owns graph legibility fixes. No phase may re-rank, drop a cap disclosure,
or restate the caveat per block.

## 11. Wordsy style contract (R2, 2026-12-09)

Research: `docs/evidence/v0.6-r2/r2-research.md` (per-surface viewer/question/format analysis building
on R1). This section is normative for the wordsy default surfaces: shipped `report.html` answer strip
and story-shell chrome text, `findings-detail.html` primary list, and the sim inspector. Technical
surfaces (`metrics.json`, `agent-report.md`, the findings-detail technical appendix, and the R3
Technical mode) are exempt from §11.2 bans. §10 invariants hold verbatim (schema 1.9, KV1/KV3, caps,
filenames, byte-determinism, ADR-0014 script bans, type floors, 524,288 B ceiling); R2 adds no data
field and re-ranks nothing.

### 11.1 Principles

1. Sentence first, table second, graph third (R1 research). A primary-surface fact is stated as a
   plain sentence a newcomer can act on without opening a table or the graph.
2. Every number in a primary sentence carries its unit and, where the data has one, its anchor in
   plain words ("about N× a typical function"), never a bare ratio or unexplained token.
3. One honesty caveat per narrative surface, stated once prominently ("static inference — profile
   to confirm"), never restated per block. Collapsed technical detail and on-demand panel footers
   are hived off as technical and keep their own line (§10.3 orders the inspector honesty line last).
4. Definitions inline at first use (§11.3 glossary); never below-the-fold microtext for a term the
   primary sentence needs.

### 11.2 Banned-jargon list (primary surfaces)

Banned unless immediately glossed in plain words on the same surface. "R4" marks terms whose
primary-surface occurrences live on the story canvas/legend/key values, which R4 owns (§10.4);
R2 lists them here so R4 inherits the ban explicitly, and R2 changes none of those renderings.

| Banned term | Plain replacement (R2 surfaces) | Allowed in |
|---|---|---|
| `KV1 order`, `KV1` | "in the order to check them" (+ the order explained once in prose) | appendix, metrics, docs |
| `finding_id` | (no identifier in the primary sentence; anchor link instead) | appendix |
| `PERF-…` rule codes as primary text | rule title; code is secondary text after the title | appendix, inspector secondary line |
| `resolver`, resolver tiers | "how the call target was found" (appendix header gloss) | appendix |
| `evidence k=v`, `threshold name=value` | "measured values recorded for this finding" (appendix only) | appendix |
| `macro_suspect`, `error_node_overlap` (snake_case flags) | "may sit inside a macro, so treat the location with extra care" / "overlaps an error-handling path" | appendix (verbatim flag names) |
| `fan-out` (inspector header) | "calls out" = distinct functions this one calls | inspector data gloss |
| `trip` / `loop trip` unglossed | "loop count" + basis stated ("unknown" = the count could not be determined) | data gloss |
| `annotation` (inspector meta label) | "map badge" | key-definitions |
| `static cost units (v1|v2)`, `× median function`, `top N%` | "estimated cost N units"; "about N× a typical function" | appendix, metrics (`cost_anchor` stays technical) |
| `BFS-derived`, `scene (root)`, `structural edges`, `UNREACHED`, `depth 0 · ENTRY` (R4) | plain verbs/labels per §10.4 | R4 scope until then |
| severity/confidence raw tokens (`HOT/HIGH/…`) as primary words | §11.4 word maps (high/medium/low priority; strong/moderate/weak evidence) | appendix, metrics, shell chips |

### 11.3 Glossary (plain definitions; on-page copy on findings-detail, inline in inspector)

- **Priority** (severity): how soon to check this finding. High / medium / low — a triage order, not a certainty.
- **Evidence strength** (confidence): strong / moderate / weak — how sure the static check is. A static
  check is a candidate, not a measurement; profile the program to confirm.
- **Estimated cost units**: Perfpal's relative estimate of where time may plausibly go, inferred from
  the code shape. Not measured time. "About N× a typical function" compares against the median function.
- **Loop depth**: how deeply nested the hottest loop is. **Loop count**: how many times a loop was
  determined to run; "unknown" means it could not be determined from the code.
- **Calls out**: the distinct functions one function calls (fan-out).
- **Production / test or tooling code**: shipping code vs test, benchmark or script code (`path class`, appendix term).
- **Map badge**: the dominant finding type in a file (`WARN ×N` = N warning-severity findings of the
  dominant rule), not a file total (pre-existing key-definition, kept).
- **Profile queue**: the ordered list of functions/files most worth profiling first.

### 11.4 Sentence-pattern catalogue (deterministic; pure functions of existing fields)

Escaping, ordering, and caps are unchanged; patterns only rephrase fields already rendered.

- **P1 — answer strip (shipped `report.html`, sole primary).**
  `Start here: {location} — {title}. {PriorityWord} priority, {EvidenceWord} evidence{, in function {name} if known}.`
  followed by the single caveat span `Static inference — profile to confirm before changing code.`
  Fallback (no ranked actions): `No function-level findings in this scan. Start with the profile
  queue — the files most worth profiling first.` + the same caveat span (the once).
  Word maps: HOT→high, WARN→medium, INFO→low; HIGH→strong, MEDIUM→moderate, LOW→weak.
- **P2 — ranked finding sentence (`findings-detail.html` primary list, KV1 order, `#ranked-actions`).**
  Section intro (once): the order explained in prose ("higher-priority findings first, stronger
  evidence before weaker, then higher estimated cost") + the confirm clause
  ("These are static checks, not measurements — profile the program to confirm where time actually goes.").
  If component-level aggregates exist (excluded from the KV1 ranking), the intro names their count and appendix-only location in plain words; heading and prose claim function-level completeness only.
  Per finding, one list item:
  `{title} — {path}:{line}{ in function {name}}{ (test or tooling code) if non-production}. {message-first-sentence} {PriorityWord} priority, {EvidenceWord} evidence.{flag clauses}{ Estimated cost of the containing function: {cost} units.}` (the list numbering supplies the rank; the strong text is the title only)
  Flag clauses (§11.2 wording) appear only when the flag is set. "Why" = first sentence of the
  rule-authored `message`; if the message is empty the clause is omitted, never fabricated.
  Each item ends with a link to its technical-appendix row (anchor contract unchanged; the
  appendix row keeps the `#finding-…` id, items carry distinct ids). Empty state:
  `No function-level findings in this scan.`
- **P3 — inspector (sim panel, §10.3 order).** Why first:
  `Why this file: {rank phrase} by estimated cost ({cost} units{, about {ratio}× a typical function}), with {n} findings recorded here.`
  built only from node fields already in hand (`median` wording replaced by `typical function` in
  this sentence only; canvas wording is R4). Then plain meta labels (`Kind`, `Estimated cost`,
  `Rank`, `Group`, `Map badge`), finding sentences `{title} · line {n}` with the rule code as
  secondary text (cap 8 and its `Showing the first 8 of {n}` disclosure unchanged), a functions
  section headed `Most costly functions in this file` with columns `Function | Line | Est. cost |
  Calls out | Loop depth | Loop count` and a one-line gloss, then the technical
  data/calls sections (headings `Data this file touches` / `Calls whose target we could not
  resolve`; rows stay technical), and the honesty footer line last:
  `These numbers are inferred from the code, not measured at runtime — profile the program to confirm.`
- **P4 — appendix framing.** `Technical appendix` heading + one prose line ("the sentences above are
  the complete list; the tables below repeat the same findings with rule codes and recorded
  values"). Per-rule tables, headings, and counts keep their technical wording and numbers.
- **P5 — glossary block.** A collapsed "Words we use" `<details>` on findings-detail carrying §11.3
  definitions; inspector terms are glossed inline (P3), so no panel glossary is added.
  The on-page glossary carries the §11.3 definitions for terms used on this page; inspector-only terms (loop depth/count, calls out, map badge) are glossed inline under P3.

### 11.5 Dispositions and budgets

- **Cost anchor:** the plain estimated-cost number rides in P2/P3 when a containing function exists
  (unit + glossary anchor). The `cost_anchor` ratio/top-% string is not rendered in HTML by R2; it
  remains in `metrics.json` untouched. Recorded here so the omission is a decision, not drift;
  R3's Technical mode may surface it, judged at the R3 audit.
- **Caveat-once:** P1's span is the shipped page's one prominent statement. Story-shell trims:
  brand subline drops its caveat clause; the honesty strip shortens to one clause
  (`Static estimate, not measured time`); the key-definitions structural line keeps its definitional
  content without the imperative restatement. Whole-repo `<details>` and JS canvas-footer text are
  on-demand technical copies (exempt per §11.1.3) and are not primary flow.
- **Key labels:** ENTRY→Start, HOTTEST→Most costly, PATH→Likely path, START→Start here (visible
  label text only; ids, meta keys, and values unchanged — values are R4). CAPS label is unchanged
  in R2 (its value phrasing is R4 key-value work).
- **Budgets:** R-pf-110 still binds (516,030 B ≤ 524,288 B at R2 start). P1/P3 shell text changes are
  byte-neutral-to-negative except glossary/gloss additions, which are small and counted by the 3k
  budget test at the implementation gate. R-pf-109 is discharged by P2 removing the wide primary
  table plus dropping `#findings table{min-width:72rem}`; appendix tables keep `.table-scroll`.
- **JS-off narrative:** the shipped page's `<noscript>` beat narrative (story-derived static text, incl. key-fact tokens) is R4-owned with the story surface it narrates; R2 does not reword it, and its wording is judged at the R4 audit like the canvas labels.
- **Shipped-page order** follows §10.1 literally: header → answer strip → story → drill-links nav → footer.

### 11.6 Gates (R2 exit, per plan §5)

Style-contract conformance is checked by: updated template tests asserting P1/P2/P3 strings, banned
tokens absent from primary surfaces (appendix/`metrics.json` exempt), anchors resolving; goldens
regenerated for the six trees; `cargo fmt/clippy/test`, `sim/verify.py` (with a new Why-position
check), and the 3k budget test; screenshots + `@vision` audit of every touched surface/state;
parallel review panel (≥2 reviewer + ≥2 requirements lanes); founder approval before R3.
Schema 1.9 / KV1-KV3 / caps / filenames / determinism unchanged — any golden diff outside
`report.html` / `findings-detail.html` / `story.html` surfaces is a stop-and-investigate.

## 12. Developer mode (R3, 2026-12-09)

Research: `docs/evidence/v0.6-r3/r3-research.md` (per-surface viewer/question/format analysis building
on R1/R2; mechanism comparison). This section is normative for the Plain|Technical toggle seams.
§10/§11 invariants hold verbatim (schema 1.9, KV1-KV3, caps, filenames, byte-determinism, ADR-0014
script bans, JS-off scoped fallback, type floors, 524,288 B ceiling); R3 adds no data field, no
payload field, and re-ranks nothing. Technical-mode containers are exempt from §11.2 bans (§11
preamble); Plain mode is exactly the R2 wordsy surfaces plus the toggle control and the
findings-appendix visibility rule in §12.2.

### 12.1 Mechanism (one global toggle per page, no JS)

- One radio group per toggled page: `name="perfpal-view"`, ids `perfpal-view-plain` (carrying the
  `checked` attribute in markup, so the no-CSS/no-JS default is Plain) and
  `perfpal-view-technical`; visible labels `Plain` / `Technical` inside a `View` fieldset. Inputs are
  visually hidden but focusable — never `display:none` — with a `:focus-visible` outline on the label.
- Switching is pure CSS via `body:has(#perfpal-view-technical:checked)` (the strip and findings rules
  use the body form; in-report inspector rules scope to
  `#atlas-story .page:has(#perfpal-view-technical:checked)` — the form the scoped-CSS generator
  passes through, equivalent in standalone `story.html` where `.page` is unscoped). Precedent: the
  `#atlas-pause` control (`atlas_render.rs`). Default rules are separate
  and unconditional (`.t {display:none}`), so a browser without `:has()` degrades to Plain with an
  inert control — never to Technical.
- Classes: `.t` = technical-only block (hidden in Plain, shown in Technical); `.w` = plain-only block
  (shown in Plain, hidden in Technical). No other mode classes.
- Placement: shared story-shell masthead on `report.html`/`story.html` (identical in shipped,
  full-composition, and standalone pages — story-section parity preserved); top of the findings
  section on `findings-detail.html`. State is per-page: without JS there is no cross-page persistence
  and every page defaults to Plain (recorded disposition).
- Print: `@media print` forces Plain on every toggled page regardless of the checked radio —
  toggle control hidden, `.t` blocks hidden, `.w` blocks shown. The inspector stays print-hidden.
- Script counts unchanged (shipped `report.html` 2, full composition 3, `story.html` 2,
  `findings-detail.html` 0).

### 12.2 Surface deltas (Technical mode; everything not listed is identical in both modes)

| Surface | Plain (default) | Technical |
|---|---|---|
| `report.html` answer strip (shipped page) | P1 `.w` sentence + caveat span as R2 | `.w` sentence hidden; `.t` twin shown: location — title (`severity · confidence`{`, cost_anchor` if present}{`, production` / `non-production (path_class)`}), built only from `StartAction` fields already in hand. Caveat span visible in both modes. Empty-scan fallback has no twin |
| Sim inspector (all compositions) | Why-first P3 as R2; plain function-table gloss shown; data-stores/unresolved sections hidden | §10.3 order unchanged; gloss hidden; raw function-table headers (`fan-out`, `trip`) shown instead of the plain header row; data-stores/unresolved sections shown; honesty line still last |
| `findings-detail.html` | P2 ranked sentences primary; glossary shown; the appendix block hidden **unless** it contains the `:target` row (deep links and "Technical details" links keep working) | `#ranked-actions` hidden; appendix block shown as the primary complete list; glossary shown |

- The findings appendix block (P4 framing line through the per-rule tables) is wrapped in one
  Technical container (`<div class="t" id="technical-appendix">` or equivalent single wrapper);
  existing anchor ids (`#finding-…`, `#rule-…`) and the `#ranked-actions` id do not change.
- `cost_anchor` is **not** added as an appendix column: the appendix renderer has no per-finding
  anchor in hand (it is a KV1-row computation). It is surfaced on the strip twin above and stays in
  `metrics.json` (§11.5; judged at the R3 audit as recorded there).
- "File explorer" (plan §3): no such shipped component exists; the shipped file-exploration surface
  is the sim canvas + inspector, included above. Full-composition-only `#files`/`#components`/`#map`
  are already fully technical audit surfaces and are unchanged (§10.1).

### 12.3 Out of scope (named deferrals)

Story canvas / key values / legend wording, edge payloads, and the JS-off `<noscript>` narrative
(R4, §10.4/§11.5); `metrics.json` / `agent-report.md` wording (technical already); cross-page toggle
persistence (impossible without JS — §12.1 disposition). Named fallbacks, decided at the `@vision`
audit gate with evidence and recorded as §12 amendments if used: (a) if the `:has(:target)` appendix
reveal does not scroll the target row into view, the appendix stays visible in Plain (exact R2
behaviour) and Technical hides only the ranked sentences; (b) if hiding the inspector data sections
in Plain misleads, they return to visible-in-both-modes.

### 12.4 Gates (R3 exit, per plan §5)

Toggle conformance is checked by: template tests asserting exactly one `perfpal-view` group per
toggled page with Plain `checked` in markup, banned tokens occurring only inside `.t` containers on
primary surfaces (appendix/`metrics.json` exempt as before), anchors resolving, script counts
unchanged; `sim/verify.py` mode checks (Technical reveals inspector technical blocks and hides the
plain gloss; Plain restores); goldens regenerated for the six trees scoped to
`report.html`/`findings-detail.html`/`story.html`; `cargo fmt --check`, `clippy -D warnings`,
`cargo test --locked`, `node --check sim/sim.js`, `sim/verify.py`, and the 3k budget test;
screenshots of both modes on both pages (desktop, narrow, print emulation) + `@vision` audit of
every touched surface/state; parallel review panel (≥2 reviewer + ≥2 requirements lanes); founder
approval before R4. Any golden diff outside `report.html` / `findings-detail.html` / `story.html`
surfaces is a stop-and-investigate. Schema 1.9 / KV1-KV3 / caps / filenames / determinism unchanged.

## 13. Atlas Story graph revamp (R4, 2026-12-09)

Research: `docs/evidence/v0.6-r4/r4-research.md` (R1 graph findings re-verified at `228fd94` by
fresh baseline screenshots + `@vision` describe-first audit + surface inventory). This section is
normative for the story canvas, legend, key strip, narration, S4/trust panels, and the JS-off
narrative; it discharges the deferrals named in §11.5 (canvas/key values/CAPS/JS-off) and §12.3
(story canvas, key values, legend, edge payloads, noscript). §10/§11/§12 invariants hold verbatim:
schema 1.9, KV1-KV3 orders, cap numbers (words only change), filenames, byte-determinism, ADR-0014
script bans, JS-off scoped fallback, HTML type floors, 524,288 B ceiling. No payload field is
added, removed, or renamed; `atlas-layout.json` (geometry, field names, `layout_version` 1) and
the static full-composition SVG are unchanged; `metrics.json`/`agent-report.md`/profile-queue stay
technical (§12.2).

### 13.1 Seam and mode disposition

- Plain strings are produced once in the Rust story payload projection (`atlas_story.rs`:
  meta/node/column projections over the layout JSON) and in the Rust shell/noscript templates
  (`atlas_story_render.rs`); display-layer plain mapping lives in `sim/sim.js` (scene-key display
  names, edge-label display texts, narration/purpose/stop templates, S4/trust wording). Payload
  data keys (scene ids, edge `label` classes, `path_class`) stay raw — keys raw, labels plain at
  render. `sim/index.html` mirrors the shell text and changes in lockstep with `STORY_SHELL`.
- The canvas, legend, key strip, and narration are **identical in Plain and Technical modes**
  (the graph is a support view, §10.4). Canvas `.t` twins are rejected: they would require JS
  re-rendering on toggle, breaking the CSS-only mechanism (§12.1). Technical tokens remain in
  `metrics.json`, the findings appendix, and the inspector's Technical sections; the inspector
  `Rank`/`Map badge` rows inherit the plain payload strings in both modes (§12.2 otherwise
  unchanged). Print behaviour is unchanged.

### 13.2 Plain mappings (normative; `{n}`/`{m}` are the existing formatted numbers)

Node lines (payload `costText`/`ratioText`/`topText`/`badge`):

| From | To |
|---|---|
| `{n} static cost units (v1\|v2)` | `{n} estimated cost units` |
| `{m}× median function` | `about {m}× a typical function` |
| `top {p}% of files` | unchanged (glossed in §13.3; the inspector P3 sentence grammar depends on this form) |
| badge `ENTRY` / `HOTTEST` | `Start` / `Most costly` |
| badge finding `{SEV} ×{count}` (HOT/WARN/INFO) | `{high\|medium\|low} priority ×{count}` |
| badge `unreached` / `partial` | `not reached` / `partly read` (fallback §13.4a may drop both) |
| badge path-class token | unchanged (glossed via the legend's test/bench sentence) |

Key strip (`meta.*`, all produced in the payload projection):

- `entry`: policy map — `production main` → `production main`; `production script (Python __main__)`
  → `production script (file run directly)`; `library root (no production main)` →
  `library file (no main function)`; `no entry` → `no starting file found`. The `{path}:{line}
  {function}` segment (when present) is unchanged; `confidence HIGH|MEDIUM|LOW|UNKNOWN` →
  `strong|moderate|weak|unknown evidence`; `{n} alternative(s)` → `{n} other possible start(s)`.
  Segments joined with ` · ` exactly as today.
- `hottest`: `{path} · {cost plain} · about {m}× a typical function` (ratio segment omitted when
  absent); the no-file fallback becomes `no file drawn`.
- `path`: `{n} step(s) along the likely path (inferred from calls between files, not run)`
  (singular `step` at 1), replacing `PATH · … (static, BFS-derived)`.
- `caps`: `{shown} of {total} files reachable from the start are drawn · {agg} grouped into
  summary boxes`; the key label `CAPS` becomes `Files drawn`.
- `footer` parts, in order: `{r} of {t} source files can be reached from the start ({p}%)` ·
  `{a} of {b} file pairs drawn` (unchanged) · `{m} medium-confidence / {l} low-confidence call
  links` (+ ` / {h} high-confidence` when present) · `not reached from the start — production:
  {x} · test/other: {y}` · `files read: {ok} fully · {p} partly · {f} not at all` · `{u} of {t}
  file references could not be resolved` (zero-total fallback wording is the implementer's plain
  equivalent, asserted by test) · `{n} test/bench files ranked lower`.
- Columns: label `depth 0 · ENTRY` → `Start file`; `depth {d}` → `{d} step(s) from the start`;
  `depth {cap}+` → `Steps {cap} and beyond`; `UNREACHED` → `Not reached from the start` with
  sublabel `no forward path` → `no path from the start file`; count suffix `· {n} aggregated` →
  `· {n} grouped into summary boxes`.

Scene display (`sim.js`): the scene key `(root)` displays as `top-level directory`; any other
key displays raw. Applies to start-action suffixes, enter-beat narration, narration chips, and
S4 scene headings (the raw key stays in `title`/data attributes).

Edge labels (`sim.js` display only; payload `label`/`payload` unchanged): payload present → the
payload alone (e.g. `int`); class-only fallbacks — `type-only` → `argument type known`,
`literal-observed` → `literal argument`, `unresolved` → `unknown target`. The `<title>` tooltip
keeps its full technical text (on-demand copy).

Narration/purpose/stop sentences (`sim.js` templates; `{…}` are existing fields):

- Boot: `{meta.entry}. The story follows the likely path through the code, worked out from calls
  between files; nothing is run.`
- Enter: `{costText}{from} · {ratioText} · {topText}.` (segments omitted when absent) +
  ` Map badge: {badge}.` when a badge exists + scene sentence ` Group: {scene} — {files} files,
  {production} of them production code.` (or ` Group: {scene}.`) + stores text unchanged.
- Loop: `{name} (line {line}) has an estimated cost of {cost} units · loops nest {depth} deep ·
  {unknown} loop(s) have an unknown count · counts are inferred from the code, not measured runs.`
  The trip-basis fragment, when present, is appended in plain words (no `trip`/`provenance` token).
- Branch: `{n} call link(s) {leave|leaves} {file} away from the likely path (largest: {detail}).
  The story does not follow them; they are inferred, not measured.`
- Hottest: `Most costly file: {name} · {costText} · {ratioText} · {topText}.` + `Most costly
  function: {name} (line {line}, {path}) · {cost} units.` + `Top finding in this file: {title} —
  {high|medium|low} priority ({ruleId}), line {line}.` (segments omitted when absent).
- Purpose subline: readme kind → `{text} · from {source}`; fallback → `{text} · guessed from the
  file structure` (the `PURPOSE ·` prefix and the `(README claim)`/`(claim filter)` tokens are
  dropped; withheld-with-source → `A stated purpose was found but is left out.`, withheld without
  → `No purpose stated in the README.`).
- Stop reasons (JS mirror and Rust `stop_state`, same sentences): empty → `the scan found no
  source files`; no entry → `no production starting file was found`; library → `the starting file
  is a library (it has no main function), so there is no forward path to follow`; capped → `the
  map reached its drawing limit (too many files to draw at once)`; otherwise → `the likely path
  ends at a file that calls nothing further we could resolve`. Notes: partial parse → `some files
  could only be partly read`; all-test → `all scanned files are test or bench code`; single-file
  → `the scan was a single file`.

S4/trust panel (`sim.js` + shell headings): headings `SCENES` → `File groups`, `TRUST ACCOUNTING`
→ `How much to trust these figures`; badges `ENTRY`/`HOTTEST` → `Start`/`Most costly`; scene meta
`{cost} estimated cost units`; caps lines use `up to {n} files shown per group` and `groups/files
left out`; `unknown-trip` → `loops with unknown count` / trust term `functions with unknown loop
counts`; trust terms `caps` → `drawing limits`, `scenes` → `groups`, `partial parse` → `any file
only partly read`; profile caps `production rows ranked lower (start-up code or no loops)`;
`test/bench` → `test or bench code` in these panel strings.

### 13.3 Legend and key definitions as sentences (§10.4)

Both shell copies carry identical text. Swatches stay; their labels become clauses:

- `production code` · `test or bench code` · `not reached from the start` · `calls forward` ·
  `calls back (a cycle)` · `the likely path`
- Edge-label sentence (replaces the `type-only / literal-observed / unresolved` chips):
  `labels on lines name the argument passed between files when it can be found in the code (for
  example a type such as int, or a literal value); unknown target means the called function could
  not be identified.` The group `title` becomes `what the labels on lines mean`.

Key definitions (ids unchanged):

- `about N× a typical function = this file's estimated cost divided by the median function's cost`
- `badge = the file's most common finding type and how many times it occurs, not a file total`
- new `top N% = among the N% of files with the highest estimated cost`
- caveat unchanged: `Edges, costs and loop counts are inferred from the code, not measured.`

### 13.4 Legibility fixes (canvas internals; fixed-scale artboard exemption stands)

- **L1 node-top fitted:** the third node line gets the same `fitted()` width guard as lines 1–2,
  at creation and on the loop-beat text swap. Amended at the `@vision` round-1 audit: fixed
  baselines (+41/+56/+71) spill below the box at the drawn heights these corpora use (`h=51`;
  layout range 46–80), so baselines now adapt to `node.h` — three stat lines only when `h ≥ 64`;
  shorter boxes draw cost + ratio inside the card and keep `top%` in the node title (the inspector
  `Rank` row still shows it). Off-path edge labels (grid/margin placements) additionally draw a
  2px solid leader line back to their edge midpoint so they never float detached.
- **L2 badge/name crowding:** shorter badge tokens (§13.2) plus the node name fitted to
  `node.badge ? max(node.w − 84, 60) : 138`.
- **L3 edge visibility:** `.edge` stroke-opacity `.34` → `.5`; `.edge.is-dim`/`.edge-label.is-dim`
  `.18` → `.3`; pending-path inline opacity `.22` → `.35` (edges and labels); `.node.is-dim`
  `.45` → `.6` (dimmed stat lines stay readable).
- **L4 edge-label type:** `.edge-label` 7.5px → 9px; `LABEL_CHAR_W` 4.4 → 5.4; `LABEL_MAX_W`
  150 → 175 (collision scoring must use the new advance).
- **L5 faded top line:** `.node-top` fill `#5c665f` → `#46524b`.
- **L6 aggregate boxes:** `0 calls in` → `no calls into these files found`; otherwise
  `{n} calls into these files`.
- **L7 narrow transport:** the scrub range shrinks (`min-width:0`, flexible basis) and the
  masthead may wrap, so at 390px no control overflows horizontally (outcome checked by screenshot;
  exact rules are the implementer's).
- **L8 narration box height:** the narration bar grows 44px/clamp-2 → 59px/clamp-3. Recorded at
  the panel gate (Q1): the plain trust-beat narration (longer plain caps/terms) needs three lines
  and clipped at 44px (measured content 46px vs 31px client; `sim/verify.py` S3 clipping checks
  guard it). The `@vision` audits judged the resulting layout in the round-2/3 screenshots.
- Named fallbacks, recorded as §13 amendments if used at the `@vision` audit: (a) badge still
  unreadable → drop the `not reached`/`partly read` badge tokens (column/footer carry them);
  (b) the L4 font raise materially increases dropped edge payloads in `sim/verify.py` → revert
  L4 sizes only, keep L3 opacity raises; (c) 3k budget breach (R-pf-110) → the node ratio line
  drops `about ` (`{m}× a typical function`), recorded here in advance.

### 13.5 JS-off narrative (Rust template, standalone story.html included)

`narrative()` emits one plain paragraph (same `<noscript>` element, same four drill hrefs):

`The map needs JavaScript, so here is the story in words. Start file: {meta.entry}. Most costly
file: {meta.hottest}. The likely path has {steps} step(s) through files that call each other
(inferred from calls between files; the program was not run). {loops} function(s) contain loops;
{io} call site(s) pass data in or out. Why the story stops there: {stop plain}. {meta.caps}.
First thing to check: {first action anchor} — {first action title}. See also [files by estimated
cost](atlas-weight.html), [the reverse drill](atlas-q2.html), [ranked findings]
(findings-detail.html#ranked-actions), or [the profile queue](profile-queue.html).`

`{steps}` is the leading number of the plain `meta.path` (fallback: trace length); `{stop plain}`
is the §13.2 stop table. No §11.2 banned token (`BFS-derived`, `scene (root)`, `structural`,
`UNREACHED`, `depth`, `static cost units`, `× median`, `confidence` raw token) appears in the
paragraph.

### 13.6 Gates (R4 exit, per plan §5)

Conformance is checked by: Rust unit/template tests asserting the §13.2 plain strings for
meta/node/column projections, banned tokens absent from `STORY_SHELL` + noscript output and from
payload meta/node display fields, `stop_state` plain strings, and unchanged `atlas-layout.json`
(golden/determinism tests untouched); `sim/verify.py` DOM checks (key strip shows `Files drawn`
and the plain hottest/path strings, legend sentences present, narration + canvas labels free of
banned tokens, edge-label plain set, inspector Why still derives the ratio from plain
`ratioText`); goldens regenerated for the six trees scoped to `report.html` (no golden tree carries a
standalone `story.html`; that page is covered by `tests/atlas_story.rs` and the sim verify/scale
gates); `cargo fmt --check`, `clippy -D warnings`, `cargo test --locked`, `node --check sim/sim.js`,
`sim/verify.py`, the full sim gate, and the 3k budget test; screenshots (py+C report tops, story
tops, JS-off, narrow, inspector open, print emulation) + `@vision` audit of every touched
surface/state; parallel review panel (≥2 reviewer + ≥2 requirements lanes); founder approval
before R5. Any golden diff outside `report.html`/`story.html` surfaces (six trees) is a
stop-and-investigate.
