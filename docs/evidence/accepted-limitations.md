# Accepted limitations & false-positive classes

> Required by ADR-0005 / `evidence-beta-spec` §6: *"an accepted-limitations page — an explicit, honest
> list of the tool's approximate/FP classes."* Perfpal is **static analysis**: every finding is an
> *optimization candidate*, never a proven bottleneck. This page is the cranky truth, consolidated from
> the M4 showcase (`docs/evidence/ai-code-showcase.md`), the M1 dogfood
> (`docs/evidence/dogfood-rust-backend.md`), the W0 canary (`docs/evidence/python-canary.md` §9), and the
> Python tier notes (`docs/architecture/python-backend.md` §10).
>
> **Framing.** Disclosing these is the product's differentiator (honesty), not a defect. A finding's
> `confidence` (`HIGH`/`MEDIUM`/`LOW`) and `severity` (`hot`/`warn`/`info`) are the prioritization hints;
> the FP classes below concentrate in the **`LOW`-confidence, name-matching** rules.

## A. Rule-level FP classes observed in the M4 showcase

`TP/FP` = hand-verified in the M4 stratified sample (`docs/evidence/showcase/*/verified.json`).

| Rule | Mechanism of the FP | M4 evidence | Verdict |
|---|---|---|---|
| `ARCH-003` (PY/C/RS) | **Name-only** cross-file coupling: a call to `x.foo()` is matched to any definition `foo` reachable by name, ignoring the receiver type. Duck-typing (Python), libc/std same-names (C/Rust) collide. | `print` vs `InputOutput.print` (aider); `strdup` ↔ `src/tool_strdup.c` (curl); `PathBuf::from` ↔ a local `from` (chunkhound) | mixed; always `LOW`/`info`; **72% of all M4 volume** |
| `CALL-001` (PY/RS) | Direct-recursion test matches a **method name** against the enclosing function name, but not the receiver type → name collisions count as "self-calls". | `super().start_section` (aider); `HashSet::new`, `Connection::open`, `self.progress.add_task` (chunkhound); `GlobSetBuilder::build` (ripgrep) | PY `1/6`, RS `0/4` TP |
| `CALL-001` (C) | (C) same name-collision risk between static functions in different TUs. | not hit in the curl sample (both TP) | watch |
| `TYPE-001` (RS) | Flags a **by-value parameter** as a copy, but Rust *moves* by-value args (ownership transfer) unless `Copy`; a single startup call is not hot. | `from_low_args(mut low: LowArgs)`, `new(config: DbConfig)` (ripgrep/chunkhound) | `0/4` TP |
| `TYPE-002` (RS) | Claims field-ordering **padding** on structs that are **not** `#[repr(C)]`/FFI — Rust reorders fields, so declared-order padding is meaningless. | `struct HiArgs`, `struct PipelineConfig` | `0/3` TP |
| `STR-002` (RS) | "Loop-invariant length" FPs on `O(1)` calls (`len()`, `is_empty()`) whose operand is loop-varying. | `e.is_empty()`, `e.len()` (chunkhound); `col1.len()` reassigned each iter (ripgrep) | `0/4` TP |
| `STR-002` (C) | Flags `strlen()` of a string that is **reassigned** each iteration (hoisting would be wrong). | `strlen(link)` (curl `crawler.c:151`) | 1 FP of 2 |
| `STR-003` (RS) | A string-conversion smell that over-matches `File::set_len` (a bounded file truncate). | `walk.rs:1922`, `tests/util.rs:119` | `0/2` TP |
| `LOOP-002` (RS/PY) | "Blocking I/O in loop" over-matches **in-memory** `write!` to a `String`, `Command::new`, and **async** (non-blocking) `await readline()`. | ripgrep `help.rs:102`; chunkhound `client_proxy.py:300` | 2 FPs of 4 |
| `LOOP-004` (C/RS) | "Non-constant divisor" FPs when the divisor is a compile-time constant (`RAND_MAX`, `sizeof(...)`, a `const`). | curl `crawler.c:142`, `cf-https-connect.c:361`; chunkhound `differ.rs:122` | `0/3` TP |
| `ALLOC-001` (PY) | "Container literal in loop" over-matches `open()` (file) and `Event.set()` (method) — the name heuristic is too loose. | chunkhound `hyde.py:233`, `client_proxy.py:180` | 2 FPs of 4 |
| `MEM-002` (PY) | Matches any `copy`-named call, including **`shutil.copy`** — a *filesystem* copy, not `copy.copy`/`deepcopy`. | aider `benchmark.py:768/1014` | `0/2` TP |
| `COMPREHENSION-001` (PY) | Flags a loop whose body appends to a list when the body also contains other statements (e.g. an early `break`) — not a comprehension candidate. | chunkhound `ia.py:328` | 1 FP of 5 |
| `ARCH-001` (PY/RS) | Import-cycle FP when the import is `TYPE_CHECKING`-gated (Python) or `#[cfg(test)]`-gated (Rust) — no **runtime** cycle. | chunkhound `indexing_coordinator.py:27`; ripgrep `flags/mod.rs:18` (FP) and `flags/parse.rs:9` (AMBIG) | 2 FP + 1 AMBIG |
| `LOOP-006` (C) | Indirect-call FP on a raw `#ifdef` preprocessor line — a **macro-parse artifact** (the file parsed partially). | curl `socketpair.c:224` | 1 FP of 2 |
| `LOOP-008` (RS, carried) | Member/deref-chain modelling (`R-pf-078`): chains are flagged even when the base is loop-invariant and hoistable — TP but low action value. | (not re-checked in M4 sample) | open |

**Ambiguous-but-technically-present** (`AMBIG`) cases are also disclosed, not hidden: a `dict()` inside a
loop that runs ≤1× (aider `base_coder.py:193`); a deliberate **retry** `while True` with per-attempt I/O
(aider `base_coder.py:1459`); **pagination** HTTP in a `while` (aider `issues.py:89`); a guarded one-time
container init (aider `linter.py:283`); a `+=` whose target is reset each pass (chunkhound `search.py:235`).

## B. Language-tier approximations

- **Python** (`PERF-PY-*`, syntactic only): `ARCH-*` thresholds are conservative and **not
  decision-grade**; inference is single-assignment and best-effort; the attribute-path key is
  **root-only**; `.ipynb` is excluded. **Root-package relative imports** (a `.py` directly under the scan
  root doing `from .sibling import …`) do **not** resolve — the candidate is built as
  `"{package}.{rest}"`, so an empty package yields a leading-dot candidate that never matches
  (`R-pf-094`). T2 cross-module resolver and T3 runtime profiles are out of scope.
- **Rust** (`PERF-RS-*`, syntactic only): `TYPE-002` `repr(C)`/layout reasoning and the residual
  name-based coupling above are the known gaps; a `r#`-raw-identifier receiver nit (`R-pf-080`) and the
  `LOOP-008` deref-chain model (`R-pf-078`) remain open.
- **C** (`PERF-C-*`, syntactic, optional `semantic-clang`): libclang upgrades ARCH-003 cross-file edges to
  MEDIUM only when present; a USR-ambiguity guard (`R-pf-077`) is a known resolver limit. Macro-heavy
  code parses **partially** (curl: 236/923 files) and partial regions can host parse artifacts.
- **`.pyi` / `.h`**: stub/header files are scanned but carry no bodies, so most rules are silent there.

## C. Global modelling limits (all languages)

- **Static ≠ runtime.** A flagged pattern may sit on a cold path, be provably bounded, or be dominated by
  I/O the tool cannot see. Runtime profiling (T3) is post-MVP.
- **Severity hooks are local.** Downgrade hooks (macro origin, parse-error overlap → MEDIUM) and severity
  hooks (allocation co-occurrence → hot; guarded I/O → warn) operate within a single function/loop scope.
- **No cross-language edges** (deferred, ADR-0004): mixed C/Rust/Python call graphs are separate;
  architecture findings never span languages.
- **Determinism over cleverness.** Every traversal is sorted for byte-identical output; where two
  resolutions are equally plausible the tool reports the conservative one.

## D. Atlas page — first-page-fit limitation (library class; fix landed 2026-12-09)

- **What:** on a library-class scan with a large UNREACHED column, the Atlas canvas can extend below
  the canonical 1440×900 fold. The reference is the published `memchr` crate payload at
  `bd6068c30e9074a90c285e47912fa0b047d07597`: canvas top → bottom **120 → 1,282.2 px** (canvas
  height 1,162.7; 23 production + 7 non-production files in the UNREACHED cluster). Application-class
  postgres fits (**120 → 871.2 px**).
- **Why accepted:** A2 was a delegated PASS on both classes (4/4 blind lanes named 3 concrete
  actions in 87–120 s and answered understandable YES; pause/reduced-motion/print PASS —
  `docs/evidence/map-vision/v8/a2.md`). The strip, rail and first scroll carry the actions even when
  the canvas runs past the fold; the page stays truthful and state-unconditional. The approved
  step-13 composition is unchanged.
- **Explicitly not claimed (historical, at beta acceptance):** the `atlas-layout` first-page-fit
  clause (canvas bottom ≤ 900 px) was **not met for this class** at that time. It was a documented
  beta residual, not a silent omission.
- **Fix trigger — MET for the column-height claim, fix landed (D-pf-297; "memchr fold cap approved
  2026-12-09"):** the UNREACHED column now caps drawn files at the first 8 (`UNREACHED_COLUMN_CAP`,
  cost-descending; mandatory HOTTEST swapped in on an exact boundary tie) with the remainder in one
  counted `+N more` aggregate box; global unreached totals in the footer/chip are unchanged and the
  global `NODE_CAP=20` budget is untouched (see `docs/specs/atlas-layout.md` §8 for the derivation).
  Code + unit/render tests landed with the fix (canvas bounded at 718px nominal); golden regeneration
  was run, churn cap-only. **Vision gates (2026-12-09):** D-pf-297 round read ACCEPTABLE-WITH-NOTE
  full-page (story then drew no aggregate box) / NOT FIXED tops (chrome fold). **A-pf-138 closed both
  residuals:** story aggregates are now projected and drawn (`+N more` boxes, vision FIXED on
  python-full + capped fixture), and the shipped-page fold is discharged **as bounded in
  `atlas-layout.md` §8** (canvas-shell bottom 859px + ENTRY line in frame at 1440×900 on
  examples-python and hyperfine; story.html 873px; remaining caption lines continue below the fold;
  key strip relocated below canvas as a named intent change; `caps_line` "aggregated" is
  reachable-only by definition with unreached disclosed via the column box + footer). Vision
  ACCEPTABLE-WITH-NOTE on the fold change. ~~Revisit at the first post-beta layout pass or when a real
  user reports the fold as a blocker.~~ (Trigger discharged for column height by the landed fix
  above; page-fit boundary discharged by A-pf-138 as scoped in §8.)
- **Evidence:** `docs/evidence/map-vision/v8/a2.md` §8; `docs/evidence/atlas-visual/v2/STEP15.md`.

## E. Disposition

None of the classes above **blocks** the M4 evidence record (the gate asks for an honest showcase, and
this page is that honesty). The M4-observed rule-level FPs are **follow-up candidates** — the strongest
arguable precision work is the name-matching family: `CALL-001` (PY/RS recursion name collisions),
`ARCH-003` receiver-type awareness, and the Rust `TYPE-001/002`, `STR-002/003`, `LOOP-002` over-matches.
Any fix must be precision-measured against the M1 KPI + M2 benchmark before landing (never lowered).

## F. Map/ranking limitations (V7, 2026-12-08)

These are the V7 re-triage outcomes; evidence is
`docs/evidence/map-quality/V7/{RECALL.md,recall_ranks_v7.json}` and `docs/plans/v7-ranking.md`.

- **F1 — static cost cannot rank per-byte/per-call leaves (R-pf-106, accepted).** The three
  pre-registered Q3 targets are no-loop leaves whose call frequency lives in data-dependent
  (unknown-trip) loops. The V5 falsifier shows removing the no-loop guard alone is insufficient
  (820→325, 58→46, 60→45); existing-field call-weighted keys do not restore them either
  (`RECALL.md` §4). The complete profile queue keeps every target traceable. Revisit when an
  additive call-site frequency field or runtime-profile ingestion exists; do not guess unknown trips.
- **F2 — entry strata over-mark C lib-roots (R-pf-098, accepted).** `entry_kind` marks 612/923 curl
  and 1,592/2,566 postgres files as lib-root entries. The built-in key views do not use entry strata
  (KV3 demotes only `main`/`script`); the Atlas elects one entry and does not render layer-entry
  columns. Layer-entry is an Explorer-only legacy stem. A reachable-only Q3 would also hide cJSON
  `cJSON_New_Item` (`reachable_from_entry=false`).
- **F3 — density is denominator-sensitive (R-pf-100, accepted).** `finding_density` is a raw ratio:
  postgres `src/include/pch` 1000.0 from 3 findings; `rich .` 333.33 from 1. The Atlas uses production
  cost share, not density; density views are Explorer-only and no key view is density-ranked. Future
  trigger: a chart-side minimum (e.g. ≥5 findings or ≥200 LOC) with an honest "N small scopes hidden"
  caption.
- **F4 — known-trip ranking behaviour + tooling carve-out (R-pf-099, accepted).** Literal-trip
  inflation (django 10,000× retry, tmux `format.c`) is disclosed by the `known trip ×N — verify it
  actually runs` badge and the no-loop demotion. A ranking guard would have to guess whether a literal
  loop is real; the badge is the honest disclosure. The production-path classifier defect is fixed
  (hyperfine `src/benchmark/`; postgres `src/bin/scripts/*` compiled client utilities are production).
  The 13 postgres `src/tools/*` paths remain `bench` by the tooling carve-out (developer tools, not
  shipped server code); no key view excludes them, and the 9-repo audit records the 17 total changes
  (`docs/evidence/map-quality/V7/classifier_audit_9repo.json`).
- **F5 — structural LOW/MEDIUM edges on the hero canvas (R-pf-108, accepted residual).** ADR-0009
  option A is ratified; the full-composition caption is restored to
  `structural (LOW name-based + MEDIUM semantic), may over/under-approximate` and the `N MEDIUM / M LOW`
  mix prints. The delegated A2 read treated the edges as candidates, not runtime
  (`docs/evidence/map-vision/v8/a2.md`). The ADR reversal trigger stays live: if blind reads mistake
  structural edges for runtime behaviour, strengthen labelling or move to the resolved-only option B.
- **F6 — A1b scope (V7).** The complete deterministic ranked list (KV1 actions + KV3/profile queue) is
  the recall guarantee; the 3–5 inline slice is answer-first, not a completeness claim. Inline recall
  is measured and recorded; hyperfine Q1 is inline after the classifier fix (#3), tmux/cJSON Q1 and
  all three Q3 targets remain outside the inline slice under the retained severity-first/static-cost
  keys. No target leaves the complete list.
- **F7 — KV1 severity-first key retained (R-pf-105).** Cost-first degrades tmux Q1 (209→2,008);
  call-weighted variants improve ordinals (tmux→101, cJSON→35) but do not make the targets inline and
  would require an agent-report contract bump. The confirmed defect was the `src/benchmark/`
  production-path classification, now fixed.

