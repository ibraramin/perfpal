# Perfpal — Roadmap (post-v0.5.1)

> Authoritative post-MVP roadmap. Supersedes the "Post-MVP Roadmap (direction only)"
> section of `docs/specs/perfpal-core-spec.md` (which listed C++/Python next) and the
> session-23 milestone sequence.
>
> **Re-based in session 35:** the founder direction recorded in session 34 is now formalized
> (spec `evidence-beta-spec`, plan `evidence-beta`, ADR-0003…0006). The pre-reset M1/M2/M3
> labels (`rust-backend` / `beta-release` / website) **no longer** correspond to the M1–M6+
> numbering below.

## Direction (formalized — session 35)

> Source of truth: `docs/specs/evidence-beta-spec.md` (repo scope). Decisions recorded as
> ADR-0003 (language order), ADR-0004 (cross-language deferral), ADR-0005 (evidence/publish
> gate), ADR-0006 (shipping scope). Execution plan: `docs/plans/evidence-beta.md` (M1–M6+).

**Goal:** ship Perfpal's first *evidence-backed* release — a polished beta whose pitch is
**"Perfpal audits what AI wrote"**: **verifiable truth** per finding, **benchmark evidence**,
and a **verified showcase** on large **AI-assisted** codebases. (The "100%-AI-written
C/Rust" framing is dropped — it is unsubstantiable: no famous large mostly-AI-generated
C/Rust OSS exists.)

**Publish gate (ADR-0005):** **NO release** until (a) the benchmark suite is built **and run**,
and (b) the AI-code credibility showcase is **verified**.

**Language order (ADR-0003):** **C → Rust → Python → JS → TS → C++** (Python promoted, C++
demoted — data: AI-generated code share Python 41.7%, JS 15.4%, C++ 7.8%, TS 7.8%, C 3.7%, Rust not
top-8; arXiv 2603.27130). JS and TS are **separate** milestones.

**Cross-language linking (ADR-0004):** mixed-language coupling is a **separate milestone
AFTER** the language sequence — **not** in M1–M5; language-tagged analysis (no cross-language
edges) stays as-is until then.

**Sequence to first release:**

| # | Node | Purpose |
|---|---|---|
| M1 | Precision Gate (C+Rust) | kill the 5 noise rules (≈89% of self-scan volume) + per-rule precision KPI |
| M2 | Benchmark suite — **build + RUN** | mutation ground-truth + scale ladder + determinism proof |
| M3 | Python backend | unlocks the popular AI-generated repos |
| M4 | AI-code showcase | verified findings on **Aider** (Apache-2.0, 88% self-written) + **chunkhound** (MIT, 100% AI) + a famous human-written C/Rust repo for scale |
| M5 | **First release** | gated on M2 run + M4 verified; un-parks `beta-release` |
| M6+ | JS → TS → C++ ; then cross-language linking | fast-follow reach |

**Evidence discipline ("verifiable truth"):** a repro packet (pinned URL+commit+license,
one-command scan, expected counts, determinism proof) + hand-verified true positives +
an explicit accepted-limitations page. Showcase only **MIT/Apache-2.0/BSD** with minimal
attributed spans.

**Shipping scope (T0 + T2 — ADR-0006):** GitHub Releases with the existing **6 unsigned
binaries** (linux musl x86_64/aarch64, linux gnu, macOS x86_64/aarch64, windows msvc) +
minisign `SHA256SUMS` + SBOM + legal docs; **packaging** = winget (`portable`), own Scoop
bucket, own Homebrew tap (macOS+Linux), AUR `-bin`, cargo-binstall. **Signing/notarization
(T1) DEFERRED to GA** — Azure Artifact Signing is likely ineligible (Bangladesh is not a
listed country; Individual Public Trust is US/Canada only), signing does **not** silence
SmartScreen (reputation accrues over weeks), and macOS notarization needs $99/yr + a
`.pkg`/`.dmg`.

## Revised roadmap — post-v0.5.1 (2026-12-08)

> Founder session 2026-12-08 (D-pf-283). Supersedes the "next" queue after `v0.5.1`; the M1–M6
> sections below remain as the evidence-beta record. Inputs: the item-by-item showcase review
> (`docs/evidence/polish-report/H4/SHOWCASE-REVIEW.md`) and the decisions taken on it.

**Locked decisions.**

- **Decision A** — the shipped `report.html` stays **sim-only** (`render_sim_report_at_width`); the
  full composition (`render_html_with_story_at_width`) stays **library/audit-only**.
- **D2** — add the one-line answer strip and rename the page **Perfpal Atlas**.
- **D1 (closed)** — JS-off on the shipped page is **narrative + drill links** (no flag, no second
  SVG, no raster); the "complete static canvas + `<noscript>` narrative" fallback stays scoped to the
  full composition. H4 amends **ADR-0014 Decision 5** (the fallback clause — A12's three-script
  budget is unchanged) and `report-format` §5 + §7 to say exactly that.
- **Explorer (closed)** — reframe, do not delete: `report.md` §5 becomes **"Visual evidence (static
  charts)"** with a one-line intro, keeping the eight chart SVGs, the component ranking table, the
  component detail pages and `graph.dot` linked; the `#explorer` section is removed from the
  library-only composition. Charts stay on disk. H4 also retires the stale `explorer.html`
  requirement in `report-format` §5 + §8 (no `explorer.html` was ever emitted).
- **No action teaser** on the Atlas page — answer strip + story + nav only (founder, 2026-12-08).
- **Latest marker** — `v0.5.1` stays a GitHub **Pre-release** (GitHub forbids Latest on a prerelease,
  and the notes say "Pre-release evaluation build"); `v0.1.0` keeps the Latest badge until a
  non-prerelease ships. Do not rewrite the notes to game the badge.
- **Typography is a shipped defect**, not an audit-page nicety: the 9–10 px drill type is fixed in H4.

**Sequence — one session per step: H4 → H5 → V7 → launch.**

### H4 — Atlas surface coherence + type scale (implemented 2026-12-08, D-pf-284)

The old H4 scope ("move `#explorer` into `explorer.html`") is **superseded**; no `explorer.html` was
ever emitted. Scope:

- **Shipped IA:** D2 answer strip (one sentence: where to look first + "static, profile to confirm");
  h1 → "Perfpal Atlas"; nav: Atlas (current-page marker, no self-link) → full report → findings detail
  → weight drill → blast-radius drill → profile queue → agent report → metrics.json.
- **Static visual evidence:** `report.md` §5 retitled ("Visual evidence (static charts)") with a
  one-line intro; keep the eight chart links, component ranking table, component detail pages and
  `graph.dot`; shorten the long caveat. Remove the `#explorer` section from `html_architecture`
  (`src/reporter/mod.rs:1811`) plus its nav/jump links (`html_nav`, `atlas_brief.rs:643`,
  `atlas_render.rs:1557`); charts stay on disk. Retire the stale `explorer.html` requirement in
  `report-format` §5 + §8 acceptance test 3, reconcile the remaining "Explorer" wording across
  `docs/report/output-contract.md` (the `report.html` row, §4, §5) and `report-format` §6, plus
  `docs/specs/agent-report.md:235`, and update the wording/tests that name the old Explorer section (`src/reporter/mod.rs:1084`,
  `agent_report.rs:933`, `tests/style_contract.rs`, `tests/reporter_render.rs`, `tests/pipeline_e2e.rs`,
  `tests/i4_annotations.rs`, `tests/atlas_rail.rs`, `tests/atlas_parity.rs`, `tests/atlas_story.rs`,
  `tests/key_views.rs`, `tests/report_html.rs`); drop the dead `.atlas-explorer` CSS
  (`atlas_render.rs:97`).
- **Type scale:** one contract — body 16 px, UI/table floor 13 px, SVG label floor 12 px, tabular
  numerics, one table/spacing block — applied to the shipped drill pages (`atlas-weight.html` 9–10 px,
  `findings-detail.html` .72–.8 rem, `atlas-q2.html`, `profile-queue.html`), the story player where
  under floor, and the shared shell (which covers the audit page for free).
- **Noise/confidence:** `report.md` §2 gains the `files_without_functions` / partial-parse disclosure
  as a table row (the data is already derived for the Atlas coverage view); the audit-only noise block
  stays frozen with the full composition.
- **D1 implementation:** amend **ADR-0014 Decision 5** (the fallback clause; A12's three-script
  budget is unchanged) + `report-format` §5 and §7 (static canvas scoped to the full composition;
  shipped page = narrative + drill links). No flag, no second SVG, no raster. Also fix
  `report-format` §7's stale "schema 1.8" line.
- **Evidence:** full gate + story gate + goldens + byte-determinism; `@vision` at 1280/1440/3072;
  full-composition 3k ≤ 524,288 B (R-pf-110); no push/tag.

### H5 — Finalize (implemented 2026-12-08, D-pf-285)

Full gate (fmt/clippy/test/deny/semantic), story gate, golden regen, docs (README/output-contract/
specs/CHANGELOG), state/handoff/EOL, ADR index. DoD: every command exits 0; artifacts unique per the
H3 matrix; `@vision` PASS-WITH-NITS / no blocking defect stands — H5 has no visual delta (approved
with the H5 plan). No push/tag. This
closes the polish program; V7 is a later track.

Result: the two `[Unreleased]` blocks are merged, `[0.5.0]` (structural freeze) is recorded,
`metrics-json-v1.md` refreshed to schema 1.9 with the v1.8→v1.9 delta, `docs/adr/README.md` indexes
ADR-0001…0015, the stale "Fix before the next publish" drift list is folded (cross-platform runbook
schema 1.3→1.9; the README/roadmap items were already fixed), and the full gate + story gate +
golden comparator passed with no visual delta.

### V7 — Map/ranking quality (1–2 sessions; new track)

Plan: `docs/plans/v7-ranking.md` (implemented 2026-12-08, D-pf-287).

A-pf-108 (V7): re-triage the shipped ranking keys — KV1 rank key (R-pf-105), call-weighted/per-iteration
Q3 ranking (R-pf-106); fix or explicitly accept A-pf-098/099/100 (R-pf-098/099/100); resolve R-pf-108
(structural LOW/MEDIUM edges on the hero canvas) with a fix or a written accepted limitation. Re-golden
and record evidence; keep precision/benchmark baselines unchanged. DoD: gate green; ranked-order
changes documented; no silent recall loss.

**Implemented 2026-12-08 (D-pf-287).** The confirmed defect was the production-path classifier
(hyperfine `src/benchmark/` → `bench`): the Q1 target moves 172/346 → **3/346 (inline)**. The same
rule treats postgres `src/bin/scripts/*.c` compiled clients as production (12 files); the 13 postgres
`src/tools/*` developer-tool paths stay bench by the tooling carve-out (F4). KV1's
severity-first key is retained (cost-first degrades tmux 209→2,008; call-weighted tiebreaks do not
make tmux/cJSON inline and would bump the agent-report contract); Q3 is accepted as a
static-analysis limitation (no existing-field key restores the targets; complete profile queue keeps
traceability); R-pf-098/099/100 are explicitly accepted; R-pf-108's ADR-0009 caption is restored and
the residual accepted. A1b is scoped: complete-list recall is the guarantee, inline recall is measured.
Evidence `docs/evidence/map-quality/V7/`; plan `docs/plans/v7-ranking.md`.

### Launch / release follow-ups (founder-driven, last)

Brag video/GIF in the README after H4 + V7 (the demo shows the final surface and ranking); release
asset verification; keep R-pf-063/R-pf-067 closed (unsigned checksum-only shipped at v0.5.1;
EULA/PRIVACY contact real) and re-open only if signing returns; run the periodic
`docs/cross-platform-verification.md` runbook.

**Out of scope:** new languages (C++ deferred), cross-language linking, T1 signing, the website repo,
new features. The full composition is frozen except the shared-CSS pass and the `#explorer` removal.

**Why this order:** the Atlas is the product's face and the review is fresh; H5 closes the polish
program; V7 changes ranking content, not composition, so it re-goldens independently; launch assets
come last so the demo shows the final surface and ranking.

## v0.6 — Report finalize program (founder-directed 2026-12-09)

> Founder direction 2026-12-09. Immediate priority above all deferred items below. The report's design
> and data are close (post-revision page is far less cluttered), but the surface needs one major,
> deliberate revision pass: freeze the presentation schema, make the default view plain-language,
> add a technical developer view, and revamp the Atlas Story graph. **All v0.6 tasks are high priority.**
> Plan: `docs/plans/v0.6-report-finalize.md`.

**Hard rules for every v0.6 step (R0, codified in project `AGENTS.md`):**

1. **Research-first:** before implementing any visual or textual item, run a full research session —
   what content and formats best serve each viewer type (e.g. newcomer vs experienced vs AI-assisted
   developer) and the questions each type brings. Implementation follows the research findings.
2. **Visual-audit + founder approval:** after every step, a deep visual-model audit (`@vision`, all
   touched surfaces/states, screenshots as evidence) **and explicit founder approval** are required
   before the next step. No step self-certifies.

**Phases (one session/work-burst each; research → implement → audit → founder approval):**

- **R1 — Baseline audit + presentation-schema freeze.** Inventory today's report (jargon density,
  clutter, broken/cluttered story graph) as before-evidence. Decide and freeze the final presentation
  structure of `report.html` + drills (`docs/specs/report-format.md` amendment). **Presentation only —
  `metrics.json` schema 1.9 untouched** (metrics rework is post-v0.6, see R6).
- **R2 — Wordsy default view.** Plain-language rendering of the same data on `report.html`,
  `findings-detail.html` (file explorer), and the story sim inspector panel (node-click window —
  powerful but data-bombarding today). Deterministic shipped pattern templates (regex/feature
  patterns → intuitive sentences; styled by a wordsy style contract: banned-jargon list, glossary,
  sentence-pattern catalogue). Technical artifacts (`metrics.json`, `agent-report.md`) unchanged.
- **R3 — Developer mode.** Global in-page **Plain language | Technical** toggle (wordsy = default),
  same data both views. Preferred mechanism: no-JS (checkbox + CSS), preserving the JS-off contract
  and byte-determinism; a `--technical` CLI flag is deferred unless a sharing use case appears.
  Print default (to confirm at the R3 audit): paper/PDF shows wordsy.
- **R4 — Atlas Story graph revamp.** The story works but its graph is partly broken/cluttered;
  redesign the graph rendering for legibility (research-first, per R0). Includes the inspector
  panel's data density where it belongs to the graph view.
- **R5 — Finalize.** Goldens re-cut, full gates + budget + gate transcript, founder timed read on an
  unfamiliar repo (A2-style), README/screenshot refresh, then founder go/no-go on a v0.6.0 release
  (prerelease vs Latest is a founder call).

**Post-v0.6 (documented now, touched later):**

- **R6 — Metrics rework.** More metrics; schema version decision (MINOR vs 2.0) made then. R1's
  presentation freeze must leave clean seams for this.
- **R7 — Shipped-model spike.** Test a shipped neural model for pattern diagnosis behind a decision
  gate (determinism exception? offline/size/license criteria?). Until then, R2's templates carry the
  wordsy layer.

**Long-term agenda (founder-ordered 2026-12-09; all below v0.6):**

1. **C++ backend** — on the agenda, explicitly *not* the priority atm.
2. **Cross-language linking** — "a big deal"; second item.
3. **Runtime-profile ingestion** — third item.
4. **Divergence paper track** — running in parallel under a separate session (not this roadmap's queue).
5. **Optional / not priority:** GA + paid licensing, T1 signing, T2 packaging channels, website repo.

## Status snapshot (2026-12-08, post-v0.5.1)

| Item | Value |
|---|---|
| Published | **`v0.5.1`** (tag `v0.5.1`, 2026-11-27) — sim-only Atlas report, schema 1.9, unsigned checksum-only assets; GitHub **Pre-release** by decision (`v0.1.0` keeps Latest until a non-prerelease ships). `v0.5.0` = frozen structural research instrument |
| `Cargo.toml` version | `0.5.1` at snapshot date (superseded by `0.6.0` — see Versioning §) |
| `metrics.json` schema | **1.9** |
| Languages supported | **C** + **Rust** + **Python** + **JavaScript** + **TypeScript/TSX** (`.c`/`.h`/`.rs`/`.py`/`.pyi`/`.js`/`.jsx`/`.mjs`/`.cjs`/`.ts`/`.mts`/`.cts`/`.tsx`; `.ipynb` and declaration-only `.d.*` excluded) |
| Specs | `perfpal-core-spec` · `evidence-beta-spec` · `report-format` · `maintainer-map` · `atlas-{feature,layout,metrics,story}` · `map-*` · `divergence-study` · `merge-train` |
| ADRs | `0001`–`0015` (parser · visualization · language order · cross-language deferral · evidence gate · shipping scope · python · map idiom · atlas core · animation · js-ts · story companion · branch reconciliation · in-report story · artifact consolidation) |
| Plans | `evidence-beta` ✅ M1–M4 · `python-backend` ✅ · `js-ts` ✅ merged · `polish-report` H1–H5 ✅ (H5 2026-12-08, D-pf-285) · `map-build` I1–I5 (I5 open) · `map-intelligibility` successor |

## Milestone sequence

Ordered. One milestone = one or more focused sessions; one task per session. The milestone
steps are owned by plan `evidence-beta` (`docs/plans/evidence-beta.md`). **Historical:** M1–M4 are
complete; M5's `v0.2.0-beta.1` publish was superseded by the v0.5.x public line — the current queue
is the revised roadmap above.

### M1 — Precision Gate (C+Rust) *(dispositions + KPI harness landed)*
The existential milestone. The self-scan is ~89% noise (`docs/evidence/dogfood-rust-backend.md`:
1219 findings, 5 rules dominate). Triage and disposition the 5 rules — ALLOC-001 per-finding
`format!`/`to_string`, ARCH-003 name-based `new` coupling, STR-001 `Vec::push` collision,
MEM-002 `.clone` copies, LOOP-008 member chains — deciding per rule to **suppress**, **reframe**
(severity/confidence), or **fix**.
- **Status — 5 dispositions LANDED.** `ALLOC-001` now aggregates one finding per innermost loop (with literal-receiver suppression), `ARCH-003` name-based edges require a single-definition-file match, `MEM-002` dropped `clone`/`to_vec`, `LOOP-008` requires a `Subscript` element, and `STR-001` is retired for Rust (Rust tier = 22 rules). Self-scan `perfpal src` (33 files): **1219 → 304 findings** (658 hot / 214 warn / 347 info → 76 / 97 / 131); the 5 rules **1084 → 168** (`ALLOC-001` 511→74, `ARCH-003` 204→90, `STR-001` 145→0, `MEM-002` 128→0, `LOOP-008` 96→4).
- **Precision KPI harness LANDED.** Labeled ground-truth (mutation) corpus (`tests/fixtures/precision/`, C+Rust) + `tests/precision_kpi.rs` runs the REAL full pipeline and ratchets per-rule precision/recall against a committed baseline; all 9 C+Rust M1 gate rules measure **1.0/1.0** under both the default and `semantic-clang` builds. Evidence: `docs/evidence/precision-baseline.md`. Goldens regenerated (`report-rust`, `report-mixed`; C `report` unchanged) and byte-idempotent.
- **Close-out** — dual review (@reviewer + @requirements-reviewer) + founder-approved commit.

### M2 — Benchmark suite (build + **RUN**)
Ground-truth (mutation) fixtures + a **scale ladder** (small/medium/large corpora) + a
**determinism proof** (byte-stable artifacts across runs). **Run it** and record results as
evidence in `docs/evidence/`. Hard precondition for the publish gate (ADR-0005): the metric is
measured precision/recall against planted ground truth — never designed-on-paper.
- **Status — BUILT and RUN.** A deterministic in-code mutation catalog (`tests/benchmark/corpus.rs`) + harness (`tests/benchmark/mod.rs`, entry `tests/benchmark.rs`) run the **REAL** pipeline (`cli::run_with`) over a three-rung ladder: `small` **142 files** plants a TP + silent control for **all 78 active rules** (C + Python + Rust + JS/TS) (+ the retired `PERF-RS-STR-001` always-silent control); `medium` **132 files** and `large` **418 files** replicate the **nine** existential M1 gate rules with per-replica unique names. Per-rule TP/FP/FN → precision/recall **ratchets** against `tests/fixtures/benchmark/baseline.json` (intended 1.0/1.0, never lowered), with a no-vacuous-cell guard, a 78-id coverage lock, and a stale-baseline check. All rules measure **1.00/1.00** on every rung. A **byte-determinism proof** runs every rung (plus an unlabeled mixed `src/`+`examples/`+`examples-rust/`+`examples-python/` real-code rung) twice under a **provenance-only** mask (metrics.json: only `scan.started_at`/`duration_ms`/`root_path` textually neutralized; report.md: provenance/root only, the §4 block NOT stripped; charts + bundled schema byte-exact) → **PASS**. All corpora parse cleanly (0 partial/failed); the ladder is always-on at **~4.3 s**. Evidence: `docs/evidence/benchmark-suite.md`. IR-only semantic sub-cases (proven-`fclose`, resolved-format, resolved-edge; ARCH-001 deep-chain/hub) are covered by the `tests/fixtures/ir/` fixtures + `semantic-clang`, not plain source.
- **Close-out** — dual review (@reviewer + @requirements-reviewer; reviewer CHANGES_REQUESTED → fix wave → re-review **APPROVED**) + founder-approved commit.

### M3 — Python backend
Add a Python scanner backend over the official **tree-sitter-python** grammar (MIT, exact pin
per ADR-0001 G5), mirroring the **full catalog** with **`PERF-PY-*`** rule ids and honest
reframing to Python idioms. Schema **MINOR bump** admitting the `"python"` language token
(`rule_id` pattern is already open, modules.md §5.2). Add an `examples-python/` corpus. The
`semantic-clang` resolver tier stays **C-only**.
- **Status — COMPLETE (`python-backend` W0–W4).** W0 canary (rule-frequency evidence) → W1
  grammar pin + design record → W2 scanner backend + binding/alias inference + import
  resolution → W3 the **22-rule `PERF-PY-*` catalog** (13 reframed mirrors + 9 Python-native;
  10 C/Rust rules retired) + schema **1.2 → 1.3** → W4 the proof package: `examples-python/`
  (20-file real package) fires **all 22** rules exactly (29 findings, 0 hot / 12 warn / 17 info;
  `tests/examples_python_coverage.rs`), a 6-rule Python precision KPI at 1.0/1.0
  (`tests/fixtures/precision/python/`), the benchmark `small` rung wide to 67 rules (at Python W4; later
  78 with the JS/TS track), and a 4th
  golden tree `report-python`. Python is syntactic-tier only.

### M4 — AI-code credibility showcase
Scan the flagship AI-authored repos — **Aider** (Apache-2.0, ~88% self-written) and
**chunkhound** (MIT, 100% AI) — plus a famous human-written C/Rust repo for scale. **Hand-verify**
true positives; produce a **repro packet** per repo (pinned URL+commit+license, one-command
scan, expected counts, determinism proof) and an **accepted-limitations page**. Verification of
this showcase is a hard precondition for the publish gate (ADR-0005).
- **Status — EVIDENCE RECORD COMPLETE.** Four pinned repos scanned — Aider `v0.86.0`
  (`a4be6ccd…`), chunkhound `v6.0.0` (`a8553ae6…`), ripgrep `14.1.1` (`4649aa97…`), curl
  `curl-8_11_1` (`75a2079d…`) — **2056 files / 22010 findings**, all runs exit 0 and
  `metrics.json` byte-identical **modulo provenance** (`started_at`/`duration_ms`). Hand-verified
  **stratified sample (174 findings): 70% TP / 26% FP / 4% AMBIG**. Deliverables:
  `docs/evidence/ai-code-showcase.md` (umbrella), `docs/evidence/showcase-{aider,chunkhound,ripgrep,curl}.md`
  (repro packets), `docs/evidence/showcase/<repo>/{counts.json,verified.json}`, and
  `docs/evidence/accepted-limitations.md`. Honest headline: **72% of volume is the single
  `ARCH-003`** name-based coupling rule; name-matching rules (`ARCH-003`/`CALL-001`/`MEM-002`) are
  the FP engine; the **Rust backend is weakest** (ripgrep 42% TP). Evidence only — no product code.

### M5 — First release — un-parks `beta-release`
With M2 run **and** M4 verified, clear the residual beta blockers (EULA/privacy **contact
address** + **`MINISIGN_SECRET_KEY`**/**`MINISIGN_PASSWORD`** secrets) and publish
**`v0.2.0-beta.1`** as a clearly-labelled GitHub **pre-release** (`--prerelease --latest=false`,
never displacing `v0.1.0` as *Latest*), then execute **T2 packaging** (ADR-0006). The release
candidate itself is already built by plan `beta-release`:
- Hardening: `[profile.release]` `opt-level=3`, fat LTO, `codegen-units=1`, `strip="symbols"`,
  `panic="unwind"` kept deliberately (the CLI maps a caught panic to exit 3 via
  `std::panic::catch_unwind`, modules.md §8.2); `--remap-path-prefix` in every release build.
  `strip` + path-remapping are size/path hygiene, **not** obfuscation; `obfstr` **not adopted**
  (no sensitive literals compiled in).
- Integrity: per-target `.sha256` + aggregate **minisign-signed** `SHA256SUMS`
  (`SHA256SUMS.minisig`; public key `minisign.pub` committed). GitHub **artifact attestations
  deferred** (need GitHub Enterprise Cloud on private repos; the beta repo stays private).
- **SBOM** (`cargo-sbom`, SPDX 2.3) + **THIRD-PARTY-NOTICES** (`cargo-about`) attached by the
  tag-time pipeline; `cargo-deny` GPL deny-list remains the standing enforcement gate.
- **Legal bundle** (`LICENSE` + `EULA.md` + `PRIVACY.md`) attached; noncommercial evaluation
  notice surfaced in `--help` only (`--version` byte-exact); `docs/release-notes-header.md`
  prepended to generated notes.
- **Tag discipline:** GitHub runs the workflow file from the tagged commit, so the tag must point
  at the commit containing the current `.github/workflows/release.yml`; re-point a not-yet-validated
  tag after any workflow edit, and for an **already-published** tag delete/replace the release
  assets first (the publish step never rewrites a published release's assets).
- **Out of scope at beta:** deep obfuscation (no viable license-clean Rust tooling) and
  license-key/activation (deferred to paid GA).
- Plan: `docs/plans/beta-release.md` (linked `perfpal-core-spec`).

### M6+ — Fast-follow reach *(JS/TS merged; C++ deferred)*
**JS → TS → C++** backends as separate milestones (ADR-0003), then **cross-language linking** as
its own milestone **after** the language sequence (ADR-0004). Status: **JS + TS/TSX are merged into
main and shipped in the v0.5.x line** (plan `js-ts` ✅: 11 shared `PERF-JS-*` rules, six language
tokens, `examples-js`/`examples-ts` + `report-js`/`report-ts` goldens). **C++ remains deferred.** Each
remaining language becomes its own plan/session family when reached; recorded here so scope cannot
creep into M1–M5.

### Website (separate repo, separate session family)
Attractive showcase site covering the **full scope** (shipped + planned). **Different repo:**
`~/Perfpal-Website`, versioned independently. Source of truth: `docs/website/scope-and-content.md`
(brief + sitemap + page content spec) in THIS repo. Not tracked by a plan here.

## Map-first track (post-I5, founder-directed 2026-10-21)

`map-build` ended at **I5** (I1–I5; there is no I6). The I5 human A5 test **failed** —
the founder judged the visuals unintelligible — so I5 is not closed and the map work moves to
the successor plan/spec `map-intelligibility`:

1. **Diagnose** with a mandatory `@vision` loop: is the gap data (H1) or visualisation (H2)?
2. **Redesign the key views** as answer-first (one question each, plain language); keep dense
   stems only as labelled explorers.
3. **Vision-gate and founder-test** every key view (unfamiliar repo, 3 actions, <10 min).
4. **Re-triage** R-pf-098 (entry strata), R-pf-099 (production/literal-trip ranking),
   R-pf-100 (tiny-scope density) against the new visual/data decisions.

This track runs **before** the JS/TS backends and the paper queue (a core feature nobody can
read is not shippable). M5 remains gated by B-pf-001/B-pf-002 and is otherwise unaffected.
**Status (2026-12-08):** the track ran and the Atlas shipped; JS/TS is merged. Its remaining
ranking-quality items are **V7** in the revised roadmap above.

## Sequencing rationale
- **Precision before exposure** (M1) — a noisy first impression on a famous repo is
  irrecoverable (ADR-0005).
- **Benchmark before release** (M2) — the pitch is a truth claim; measured precision is the
  evidence.
- **Python at M3** — the highest AI-generated-code share unlocks the flagship showcase (ADR-0003).
- **Release at M5** — the already-built beta simply waits behind the gate; nothing is discarded.
- **Website is orthogonal** — its own repo, parallelizable without touching the product.

## Deferred (founder-ordered 2026-12-09 — see v0.6 section above; not cancelled)
- **Long-term agenda order:** #1 C++ backend (deprioritized atm) · #2 cross-language linking ("a big
  deal") · #3 runtime-profile ingestion · divergence paper track in parallel (separate session) ·
  GA/paid licensing, T1 signing, T2 packaging, and the website repo are optional / not priority atm.
- **C++ backend** — sequenced M6+ (ADR-0003); **JS + TS are shipped/merged**, so the remaining
  backend work is C++. Cross-language linking stays its own milestone (ADR-0004).
- **T1 code signing / notarization** — deferred to GA (ADR-0006).
- **LOOP-004 resolver-constness** follow-up (semantic tier).
- **Runtime-profile ingestion** (CONFIRMED-1).
- Release follow-ups: Node-24 action pins, `/Brepro` + darwin-x64 binary reproducibility,
  toolchain-pin drift guard.
- `stats.distributions` activation (MINOR bump on proposal acceptance).
- Housekeeping: Cargo.toml PolyForm SPDX alignment; `modules.md` §8 CLI doc drift.
- R5 deferred test-hygiene nits (mirror const import, control-needle uniqueness,
  `copy_tree_excluding` symlink skip, panic-path temp-dir RAII, `materialize_fixture` descriptor).
- Optional: `examples/README.md`; corpus extension to fire the ARCH-001 hub-fanout sub-case.

## Versioning
- `0.1.0` (initial) → … → `0.5.1` (2026-11-27: sim-only Atlas report, schema 1.9,
  unsigned pre-release) → **H4/H5** (report surface finalize) → **V7** (map/ranking) →
  **`0.6.0`** (current, 2026-12-10: v0.6 report finalize R1–R5, schema 1.9, unsigned
  Pre-release; `v0.1.0` keeps Latest) → later betas/GA as scoped.
- `metrics.json` schema follows its own `MAJOR.MINOR` (currently **1.9** — the JS/TS track landed the
  additive 1.7 → 1.8 MINOR admitting `"js"`/`"ts"`/`"tsx"`, and the structural line landed 1.9 (the
  in-report story made no schema change); contract: `docs/schema/metrics.schema.v1.9.json`. `docs/schema/metrics-json-v1.md` carries
  the 1.9 contract, refreshed in H5.)
