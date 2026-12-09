# v0.6 R3 — Research-first note: developer mode (2026-12-09)

**Owner:** orchestrator · **Phase:** v0.6 R3 (developer mode) · **Plan:** `docs/plans/v0.6-report-finalize.md`
**Status:** research + freeze committed before any template change (plan §5 research-first gate).
Implementation, screenshots, and the `@vision` audit follow in later R3 commits; founder approval gates R4.
Builds on R1 research (`docs/evidence/v0.6-r1/r1-research.md`), the §10 freeze, and the R2 wordsy
contract (§11) in `docs/specs/report-format.md`. Normative contract: `report-format.md` §12 (this phase).

## 1. Per-surface research — viewer, question, format

R1/R2 established the viewer types and sentence → ranked list → graph order. R3 adds the second mode:
the same deterministic data, with technical density on demand (§10 viewer contract).

| Surface | Plain (wordsy, default) | Technical (developer mode) |
|---|---|---|
| `report.html` answer strip | Newcomer/returning maintainer: "Where do I look first, how sure are we?" — P1 sentence packet, sole primary (§10.1) | Maintainer verifying the answer: raw `severity · confidence` tokens, `cost_anchor` string, production/path-class — the fields already on `StartAction` (`atlas_brief.rs:51-65`), currently rendered only as a tooltip |
| `findings-detail.html` | Reader deciding what to check: P2 ranked sentences (§10.2) | Developer verifying a finding: per-rule appendix tables (`finding_id`, rule, evidence/threshold/flags) — already fully rendered in DOM (§10.2 names it "the R3 Technical mode target") |
| Sim inspector | Graph reader: "Why this file? What is wrong here?" — P3 Why-first (§10.3) | Analyst in the graph: raw function-table headers (`fan-out`, `trip`), data-stores/unresolved sections (§10.3's "technical section") |
| Story canvas / key values / legend | — | — | **R4-owned, unchanged by R3** (§10.4; §11.5 JS-off narrative likewise R4) |

Cross-cutting: `metrics.json` / `agent-report.md` stay technical and are not redesigned (§10). Technical
surfaces are exempt from the §11.2 banned-jargon list (§11 preamble) — that exemption is the legal seam
for raw tokens inside Technical-mode containers only.

## 2. Mechanism research — one global toggle, no JS

Requirement constraints: works JS-off (`findings-detail.html` is pinned script-free; ADR-0014 script
bans §7), opens from `file://`, degrades to the wordsy default on failure, print defaults to wordsy,
adds few bytes (R-pf-110: 516,398/524,288 B full-composition, 7,890 B headroom).

| Mechanism | Support / failure mode | A11y | Verdict |
|---|---|---|---|
| Radio pair + sibling `~` | `:checked`/`~` Baseline since 2015; safest degrade. But a sibling selector needs every controlled region under one following wrapper — the answer strip precedes the story section and the inspector is JS-injected inside it, so structure forbids it without breaking story-section parity between compositions | Native radios: Tab/arrows/Space; never `display:none` the inputs | Rejected on structure, kept as named alternative |
| **Radio pair + `body:has(:checked)`** | `:has()` Baseline Dec 2023 (Chrome 105, Safari 15.4, Firefox 121); unsupported browsers drop the `:has()` rules entirely — with unconditional default rules (`.t` hidden, Plain shown) that is exactly the safe wordsy degrade, toggle merely inert. **Direct in-tree precedent:** the full-comp map pause control (`#atlas-pause` checkbox + `#map:has(#atlas-pause:checked)`, `atlas_render.rs:253-256`, unit-tested) already ships this pattern | Same native radios; `display:none` on the hidden mode block correctly removes duplicates from the a11y tree | **Adopted** — one pattern project-wide, control placement unconstrained (shared story shell) |
| Single checkbox | Same support; cheapest bytes | Binary label does not name the Plain alternative; no arrow-key group behaviour | Rejected: weaker semantics for a named Plain\|Technical choice |
| `<details>` per block | Widely available; no-JS-safe | Native disclosure, but N independent blocks ≠ one global toggle; closed details do not print their content and CSS cannot force `open` | Rejected: fails "one global toggle" |
| `:target` fragment | Baseline since 2015 | Link activation scroll-jumps and moves focus; collides with finding anchors | Rejected as the toggle mechanism (retained only as the appendix-reveal condition, §3.2) |
| JS toggle | Banned on shipped pages (ADR-0014); JS-off `report.html` must still switch; `file://` storage persistence is browser-variable | Needs extra ARIA/state code | Rejected as primary |

Sources: MDN `:checked` / `:has()` / `display` / radio role / printing pages; caniuse `css-has`
(baseline-2023 dates above). Byte estimates are conjectured pre-implementation; the 3k budget test is
the measurement gate (§12.4).

## 3. Decisions locked by the freeze (§12)

1. **One radio group per page** (`name="perfpal-view"`, Plain `checked` in markup), labels
   Plain | Technical, inputs visually hidden but focusable (never `display:none`). Control lives in
   the shared story shell masthead on report/story pages (parity-safe across shipped, full-comp, and
   standalone `story.html`) and at the top of `findings-detail.html`. State is per-page: no-JS means
   no cross-page persistence; every page defaults to Plain. Recorded disposition.
2. **Technical mode reveals, never duplicates data.** Every Technical string is a pure function of
   fields already rendered or already in hand (`severity_confidence`, `cost_anchor`, `path_class` on
   `StartAction`; appendix tables; inspector `node` fields). No payload growth, no schema change.
   Plain mode hides Technical-only blocks; Technical hides the plain glosses/duplicates it replaces.
3. **Findings appendix seam:** the appendix is wrapped as one Technical block, hidden in Plain
   **unless** it contains the `:target` row (per-finding "Technical details" links and cross-page deep
   links keep working in Plain). In Technical the ranked sentences hide and the appendix is primary.
   The `cost_anchor` appendix column is **omitted**: the appendix renderer iterates raw findings and
   has no per-finding anchor in hand (it is a KV1-row computation); the strip twin and `metrics.json`
   carry it (§11.5 disposition, judged at the audit as recorded there).
4. **"File explorer" disposition:** no such named component exists on the shipped page (the H4-removed
   `#explorer` stays removed). The shipped file-exploration surface is the sim canvas + inspector,
   which R3 includes. Full-comp-only `#files`/`#components`/`#map` are already fully technical audit
   surfaces and stay unchanged (§10.1 freezes the full-composition order).
5. **Print = Plain** on every toggled page, forced by `@media print` regardless of the checked radio
   (control hidden, Technical blocks hidden, Plain blocks shown); the inspector remains print-hidden
   as today. Confirmed at the audit with print emulation screenshots.
6. **Weakest assumptions + fallbacks:** (a) the Dec-2023 `:has()` floor is acceptable — precedent:
   `#atlas-pause` already depends on it; fallback is the radio-pair sibling restructure if the founder
   requires pre-2023 support. (b) `:has(:target)` reveal + fragment scroll lands the appendix row in
   view in Plain — Playwright-verified at the audit; fallback is the appendix visible in Plain (exact
   R2 behaviour) with Technical hiding only the sentences, recorded as a §12 amendment.
7. **Out of scope (named):** story canvas/key values/legend wording and the JS-off `<noscript>`
   narrative (R4); `metrics.json` / `agent-report.md` (technical already); cross-page persistence.

## 4. Evidence plan (later R3 commits)

Implementation commits per surface (findings-detail → strip/inspector toggle) → goldens scoped to
`report.html`/`findings-detail.html`/`story.html` → `cargo fmt/clippy/test` + `node --check sim/sim.js`
+ `sim/verify.py` (new mode checks) + 3k budget → Playwright screenshots of both modes on both pages
(desktop + narrow + print emulation) into `docs/evidence/v0.6-r3/` → `@vision` deep audit → parallel
review panel (≥2 reviewer + ≥2 requirements lanes) → founder approval before R4. No push/tag.
