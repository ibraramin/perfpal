# v0.6 R4 — Research-first note: Atlas Story graph revamp (2026-12-09)

**Owner:** orchestrator · **Phase:** v0.6 R4 (Atlas Story graph revamp) · **Plan:** `docs/plans/v0.6-report-finalize.md`
**Status:** research + freeze committed before any template/sim change (plan §5 research-first gate).
Implementation, screenshots, and the `@vision` audit follow in later R4 commits; founder approval gates R5.
Builds on R1 research (`docs/evidence/v0.6-r1/r1-research.md`), R2 contract (`report-format.md` §11 +
§11.5 deferrals), R3 contract (§12 + §12.3 deferrals), and `docs/specs/map-intelligibility.md`.
Normative contract: `report-format.md` §13 (this phase).

## 1. Per-item research — viewer, question, format

R1/R2/R3 established: sentence → ranked list → graph; graph is support, never the only path to an
answer (§10.1/§10.4). R4 applies that to the graph's own text and rendering. Every R4 item below was
re-verified at `228fd94` (post-R2/R3) by a fresh baseline capture (5 shots in this directory,
`SHA256SUMS` verified) read describe-first by `@vision`, plus a code-surface inventory.

| Item | Viewer + question | Format that serves it (decision) | Baseline defect (evidence) |
|---|---|---|---|
| Node stat lines | Returning maintainer scanning the graph: "what does this file cost, relative to what?" | Three short plain lines per node, same unit+anchor everywhere ("estimated cost units", "about N× a typical function", glossed "top N% of files") — the P3 phrases reused verbatim so canvas and inspector cannot drift | `47 static cost units (v2)` + `12× median function` crossing/underlapping the card edge; pale `top 65% of files` near-invisible under ENTRY |
| Badges | Same reader: "is this the start / the costly one / how many findings?" | Short plain tokens (Start / Most costly / "high priority ×4"); reachability and parse state carried by column + style + legend sentences, not stacked into one badge string | `ENTRY · INFO ×4`, `HOTTEST · WARN ×1 · unreached`, `HOT ×4 · unreached` — × ambiguous against the ratio ×; composite string squashed against the node name |
| Edges + edge labels | Maintainer tracing coupling: "does A call B, and how do we know?" | Plain payload alone (`int`, a literal), class fallback in words ("unknown target"); provenance detail stays in the hover title (on-demand technical copy) | C edges faint dashed loops on the far right apparently pointing back to ENTRY; `int · type-only` labels floating detached; 7.5px labels |
| Column headers | Reader orienting: "where am I in the run?" | Plain position words ("Start file", "N steps from the start", "Not reached from the start") | `depth 0 · ENTRY`, `UNREACHED / no forward path` dominate frame 1 although <10% of files are reached |
| Legend + key definitions | First-time reader: "what do boxes/lines/labels mean?" | Sentences, not token lists (§10.4): one clause per swatch, one sentence for edge labels, one-line definitions for every anchored number | Token row `production · test/bench · unreached · forward · back · path` + `label: type-only · literal-observed · unresolved`; definitions say `ratio × = … median function cost`, `badge ×N = dominant rule annotation` |
| Key strip values | Reader who skipped the strip above: "start? most costly? likely path? limits?" | Same plain templates as nodes/narration; CAPS renamed to what it counts ("Files drawn") | `Start library root (no production main) · … · confidence MEDIUM · 5 alternatives`; `96 cost · 14× median`; `representative path (static, BFS-derived)`; `CAPS … aggregated`; `· scene (root)` after every action |
| Narration (beats, purpose, stop) | Graph reader following the story: "what happens next, and why does it stop?" | The §13.2 sentence templates; purpose/stop reasons in the same plain words as the noscript narrative | Boot: `(static, BFS-derived)`; `Annotation {badge}`; `structural call edges`; loop beat `static cost units · unknown-trip · trip provenance`; `Hottest file`; purpose `structural fallback` |
| JS-off `<noscript>` narrative | No-JS reader (file://, hardened browser, print-adjacent): "tell me the story in words" | Standalone plain paragraph (§13.5): start, most costly, path length, loops/IO, why it stops, drawing limits, first action, drill links — complete without the canvas, no token leakage | One compressed paragraph leaking `BFS-derived`, `confidence MEDIUM`, `scene`/stage/PATH/Q2 jargon; no most-costly file, no limits sentence |
| Narrow (390px) transport | Phone reader: "can I scrub the story?" | Transport wraps; scrubber shrinks instead of overflowing (canvas itself is fixed-scale artboard, §5 exemption — thumbnail there is accepted, overflow of controls is not) | Slider track runs off the right edge; "Static estimate, not mea…" truncated |

Cross-cutting: `metrics.json` / `agent-report.md` / static full-composition SVG stay technical
(§12.2). The graph is identical in Plain and Technical modes (§13.1) — Technical twins on the canvas
would need JS re-rendering on toggle, breaking the CSS-only mechanism (§12.1).

## 2. Baseline method + findings (at `228fd94`)

Fresh debug-binary scans (`--story --story-html`): examples-python (20 files/29 findings), examples
C (13 files/83 findings); Playwright Chromium 1440×1000 + 390×844 + JS-off context, `file://` pages.
`@vision` describe-first read of the 5 committed shots (`r4base-*.png`):

1. **Graph reads as a disconnected list, not a run.** Python: no visible edges on frame 1. C:
   faint dashed loops at the right edge. ~70% of the canvas empty; graph confined to one column.
   (Layout positions are geometry from `atlas_layout`; R4 fixes rendering legibility — opacity,
   label size/contrast, fitted text — not positions. See weakest assumption, §4.)
2. **Jargon dominates even in Plain mode**, verbatim: `depth 0 · ENTRY`, `UNREACHED`,
   `static cost units (v2)`, `× median function`, `BFS-derived`, `scene (root)`, `confidence
   MEDIUM`, `library root (no production main)`, `CAPS`, `top N%` unglossed, `type-only /
   literal-observed / unresolved`, `0 calls in`.
3. **Tiny/detached/faint text.** Edge labels 7.5px; node `top` line unfitted (no width guard —
   inventory-confirmed bug, `sim.js` node draw) and faded when nodes dim during beats; badge
   composited string collides visually with the node name.
4. **Badge confusion.** Severity/count/reachability/test tokens in one string; `×` reused for
   both "N findings" and the cost ratio.
5. **JS-off narrative incomplete and jargony** (table above). The answer strip alone is a complete
   first action; the paragraph adds entry/confidence/stop but in technical tokens and without the
   most-costly file or drawing limits.
6. **Narrow overflow** of the transport slider only (canvas thumbnail is the accepted fixed-scale
   behaviour).

Not re-opened (fixed, per R1 §3): PATH ellipsis/wrap (D-pf-292), hull-spill containment (0/49 DOM
spill), inspector Why-first order (R2), toggle behaviour (R3).

## 3. Seam decision (where plain text is produced)

Inventory-confirmed seams, chosen to keep blast radius at the story surface:

- **Rust story payload projection** (`atlas_story.rs::payload_value` + node/column/meta
  projections): plain strings derived there from the layout-JSON strings. `atlas-layout.json`
  (tooling artifact, `atlas_layout::to_json`) is **unchanged** — geometry, field names and
  `layout_version` 1 all stand; the file stays the technical projection external consumers already
  parse. Static full-composition SVG (`atlas_render.rs` helpers) unchanged (§12.2 technical
  surface). Shared numeric helpers (`format_cost`, `format_multiple`, …) unchanged, so
  `metrics.json`/`agent-report.md`/profile-queue goldens cannot move.
- **Rust shell + noscript** (`atlas_story_render.rs` `STORY_SHELL`, `narrative`, `stop_state`):
  legend/key-definitions/labels as sentences; noscript paragraph per §13.5. `sim/index.html`
  carries the identical shell text and must change in lockstep.
- **JS display layer** (`sim/sim.js`): scene-key display names, edge-label display texts,
  narration/purpose/stop templates, S4/trust wording, ratio re-parse for key strip + inspector.
  Payload data keys (scene ids, edge `label` classes, `path_class`) stay raw.
- **CSS** (`sim/sim.css` → regenerated `sim.report.css` via `sim/scope-story-css.py`): opacity,
  edge-label size/contrast, node-top fill, transport shrink. No HTML type-floor change; canvas
  internals stay on the fixed-scale artboard exemption.

## 4. Weakest assumption + named fallbacks (recorded in §13.4)

**Weakest:** wording + rendering fixes (opacity, size, fitted text, plain sentences) make the
graph legible without touching layout geometry or the edge-routing/label-placement engine.
**Alternative if the `@vision` audit fails on geometry** (detached labels, empty canvas): defer a
layout/label-placement revamp as a named post-R4 follow-up with its own research note — do not
silently expand R4 into the layout engine mid-phase. Smaller named fallbacks (badge token drop,
edge-font revert, budget-shortened ratio phrase) are frozen in §13.4.

## 5. Evidence plan (later R4 commits)

Implementation commits per seam (Rust payload/shell → JS/CSS display → tests/verify) → goldens
scoped to `report.html`/`story.html` ×6 trees → `cargo fmt/clippy/test` + `node --check sim/sim.js`
+ `sim/verify.py` (+ scale/full sim gate as touched) + 3k budget → Playwright screenshots (py+C
report tops, story tops, JS-off, narrow, inspector open, print) into this directory → `@vision`
deep audit of every touched surface/state → parallel review panel (≥2 reviewer + ≥2 requirements
lanes) → founder approval before R5. No push/tag.
