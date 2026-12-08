# Perfpal — metrics.json v1: Design & Stability Contract

- **Status:** v1.9 — structural suite (additive loop-shape, per-function parse health, allocation/I-O `resource_sites`; plan `structural-0.5.0`). Formal schema: [`metrics.schema.v1.9.json`](./metrics.schema.v1.9.json) (JSON Schema Draft 2020-12). Internal representation: [`docs/architecture/ir-v1.md`](../architecture/ir-v1.md). Heuristic IDs: [`docs/heuristics/catalog-v1.md`](../heuristics/catalog-v1.md).
- **Audience:** consumers of Perfpal output — humans, tooling, and any LLM. The schema is deliberately **LLM-agnostic**: no vendor fields, no prompt-specific tuning (spec CONFIRMED-4).

---

## 1. Design goals

1. **Self-describing.** Every field carries a `description` in the schema; enums are closed and named. An LLM given only this document + a report can interpret it correctly.
2. **Honest uncertainty.** Confidence and severity are mandatory on every finding (catalog downstream contract); findings are framed as *optimization candidates*, never certainties.
3. **Stable identity.** Heuristic IDs (`PERF-C-*`) are frozen by the signed-off catalog; entity identity follows the ADR-0001 `(path, name, span)` keying — never engine-specific keys.
4. **Stats ≠ findings.** Baseline measurements (catalog §2) carry no severity/confidence and live in `stats`/`files`; only genuine heuristic detections appear in `findings`.

## 2. Document structure

| Section | Purpose | Feeds |
|---|---|---|
| `schema_version`, `tool`, `scan` | Provenance: which schema/binary scanned what, when | Everything |
| `parse_health_summary` *(optional)* + per-file `parse_health` | Parse quality; ERROR regions reported, never analyzed as fiction | Confidence downgrades |
| `files[]` | Per-file baseline stats (LOC, counts) + optional `path_class` (production-first classification: `production`/`test`/`example`/`bench`/`fixture`/`generated`/`vendor`; absent ⇒ `unknown`) | Pillar 1a; KV1/KV3 production-first ranking |
| `stats.functions[]`, `stats.distributions[]` | Per-function measurements (complexity, `loop_count`/`max_loop_depth`, `loop_body_loc`, alloc/I-O sites incl. in-loop counts and `resource_sites[]`, length, per-function `parse_health`) + optional trip provenance (`trip_count_source`: `literal`/`partial`/`unknown`, `known_trip_value`: largest clamped literal trip) | Pillar 1a, ARCH-002; KV3 estimate honesty |
| `findings[]` | Heuristic detections with confidence/severity/evidence | Human report, LLM raw data |
| `graphs.include_graph`, `graphs.call_graph` *(optional)* | Architecture-level structure (quoted vs angle includes; cross-file name-based call edges) | Pillar 1b visualization, ARCH-001/003 |
| `components[]` *(optional)* | Hot-component ranking (ARCH-002 aggregation) | Bottleneck maps |

Only `schema_version`, `tool`, `scan`, `files`, `stats`, `findings` are schema-required; the optional sections may be empty objects/arrays on trivial scans but the fields exist so consumers can rely on their shape when present.

## 3. Enums and their semantics

- **`confidence`: HIGH / MEDIUM / LOW** — catalog §1 model. Mandatory downgrades encoded as flags:
  - `macro_suspect: true` ⇒ confidence capped at MEDIUM (span originates from macro expansion).
  - `error_node_overlap: true` ⇒ confidence capped at MEDIUM (C11/C17 grammar-gap monitor).
  - Cross-file name-based edges (`call_graph`, ARCH-003) are LOW until a semantic resolver exists.
- **`severity`: hot / warn / info** — prioritization hint only: hot = review first; warn = schedule; info = context/aggregation feed. Never a certainty claim.
- **`resolver_tier`: syntactic / semantic / dynamic** — which resolver tier served the record (ADR-0001). MVP emits `syntactic` exclusively; the field exists so tier upgrades never change the schema.
- **`path_class` (v1.7, optional): production / test / example / bench / fixture / generated / vendor / unknown** — deterministic, case-insensitive classification of the repo-relative POSIX path, first match wins in that order (test basenames/segments → example → bench → fixture → generated → vendor → production). `bench` also covers repo tooling/harness paths (`scripts/`, `tools/`, `ci/`, `.github/`), and `compat/` stays `production`. The aggregator emits a concrete class for every scanned file; absence means `unknown` (hand-written/older documents). Demoted files are counted, never dropped.
- **`trip_count_source` (v1.7, optional): literal / partial / unknown** — provenance of the trip counts behind `function_cost_v2`: `literal` = every loop has a canonical literal trip, `partial` = some do, `unknown` = loops but none literal. Omitted when the function has no loops.

## 4. Finding identity

`finding_id = "{rule_id}:{path}:{start_line}:{start_col}"` (e.g. `PERF-C-ALLOC-001:src/net/conn.c:142:9`). The column disambiguates two findings sharing a line; parse by splitting from the RIGHT, since POSIX paths may legally contain colons. Deterministic within a report for dedupe and cross-referencing from `report.md` (step 4). IDs are **not** stable across scans of changed code — re-running on modified sources legitimately yields different locations.

## 5. Versioning & stability policy

Semver-inspired `MAJOR.MINOR`:

- **Minor bumps (v1.x): additive only.** New optional fields, new `rule_id`s (the schema uses an open `pattern`, not a closed enum — new heuristics/languages never break strict validation), new evidence keys, new optional graph/component fields. The schema file is re-emitted per minor version (`metrics.schema.v<MAJOR>.<MINOR>.json`) so validation stays exact.
- **Major bumps (v2+): anything breaking**, explicitly including:
  - removing or renaming fields;
  - changing the **closed enums** (`confidence`, `severity`, `resolver_tier`) in either direction;
  - adding **required** fields anywhere;
  - widening the `threshold.value` type set;
  - changing span conventions or identity formats.
- **Consumer obligations:** tolerate unknown `rule_id`s and unknown `evidence` keys gracefully (forward compatibility within v1); pin the exact minor schema they validate against.
- **Rule of thumb:** if an old consumer reading a new report can misinterpret data → major bump; if it can only miss new information → minor bump.
- **Strictness caveat:** strict validation against an *older* minor schema is guaranteed only until that minor's field set changes — i.e., a v1.0 validator may reject a v1.1 report containing newly added fields. Consumers wanting forward tolerance should validate structurally (required fields + types) rather than with `additionalProperties: false`.

**Minor bump v1.0 → v1.1 (2026-09-02, plan `semantic-resolver` Wave A).** Two additive changes, both backward-compatible (v1.0 documents validate unchanged under the v1.1 schema):

1. **`files[].parse_health.resolver`** — new OPTIONAL field, enum `absent | ok | failed`, recording the semantic (libclang) resolver's per-file outcome (modules.md §4.3). Omitted entirely by producers without a resolver outcome (so v1.0-style `parse_health` objects validate unchanged); `absent` = resolver disabled/unavailable; `ok` = libclang parsed the translation unit; `failed` = libclang reported a TU-level failure. Never deletes or degrades syntactic results.
2. **`graphs.call_graph.edges[].confidence`** — widened from `const "LOW"` to oneOf `["LOW", "MEDIUM", "HIGH"]`. Widening is additive: every v1.0 document (all-LOW) still validates. Wave A producers still emit only `"LOW"`; the semantic tier's unambiguous-resolution upgrades consume the widened set in Wave B (ADR-0001 conservative-upgrade rule).

The schema artifact was re-emitted as `metrics.schema.v1.1.json` (the v1.0 copy, `metrics.schema.v1.json`, is kept as history); the bundled artifact shipped in `perfpal-report/` carries the full v1.1 name.

**Minor bump v1.1 → v1.2 (2026-09-22, plan `rust-backend` R2).** Two additive widenings. The v1.1 FIELD SET remains valid under v1.2 with the version marker updated to `"1.2"`; the widening is backward-compatible for `"c"`-valued documents (a document whose `schema_version` stays `"1.1"` does not match the v1.2 `const`, so it must be re-marked, not re-shaped):

1. **`scan.languages`** — item schema widened from `const "c"` to `enum ["c","rust"]`, and the value is now *derived from the scanned files*: the sorted-unique set of `files[].language` (deterministic `BTreeSet` order). A zero-file scan emits the supported set `["c","rust"]` (`minItems: 1` preserved; semantics = "languages scanned for").
2. **`files[].language`** — widened from `const "c"` to `enum ["c","rust"]`, admitting Rust scanned files.

The schema artifact was re-emitted as `metrics.schema.v1.2.json` (the v1.1 and v1.0 copies are kept as history); the bundled artifact shipped in `perfpal-report/` carries the full v1.2 name.

**Minor bump v1.2 → v1.3 (2026-10-11, plan `python-backend` W3).** Two additive widenings, the same shape as v1.1 → v1.2. The v1.2 field set remains valid under v1.3 with the version marker updated to `"1.3"`:

1. **`scan.languages`** — item schema widened from `enum ["c","rust"]` to `enum ["c","python","rust"]`; still derived from the scanned files (sorted-unique `files[].language`), and a zero-file scan emits the supported set `["c","python","rust"]`.
2. **`files[].language`** — widened from `enum ["c","rust"]` to `enum ["c","python","rust"]`, admitting Python (`.py`/`.pyi`) scanned files.

The schema artifact was re-emitted as `metrics.schema.v1.3.json` (the v1.2, v1.1 and v1.0 copies are kept as history); the bundled artifact shipped in `perfpal-report/` carries the full v1.3 name.

**Minor bump v1.3 → v1.4 (2026-10-15, plan `divergence-revamp` steps 1–2).** Eight additive OPTIONAL `stats.functions[]` fields; no `required` list grew, so every v1.3 document still validates (field set):

1. **`stats.functions[].call_fanout`** — distinct direct-callee count (integer ≥ 0).
2. **`stats.functions[].call_fanin`** — distinct caller count.
3. **`stats.functions[].call_depth`** — longest-path layer index over the cycle-broken call DAG (0 = no in-graph callers). Items 1–3 are the per-function call-shape set, omitted when uncomputed.

4. **`stats.functions[].is_recursive`** — true when the function can reach itself statically (self-loop or directed cycle).
5. **`stats.functions[].idiom_hash`** — token-normalized idiom hash of the function body (comment-strip + whitespace-collapse, FNV-1a hex; clone/idiom-rate bucketing).
6. **`stats.functions[].error_path`** — true when the body contains an error-handling path (try/except, ?/Err-return, do-while(0), #if 0 / cfg(test) gating, error-branch free).
7. **`stats.functions[].alloc_family`** — dominant allocation family, closed tags `real_alloc | empty_ctor | serialize`; majority over alloc-family call sites, ties toward the lexicographically smallest tag; omitted when no alloc sites.
8. **`stats.functions[].cfg_gated`** — precision-gate flag: true only when defined inside a provably-dead region (C `#if 0`); omitted when uncomputed or live. This eighth field landed 2026-10-16 in the precision FP-class fix within the v1.4 minor, before v1.5.

`stats.distributions[]` existed in the v1.3 schema; v1.4 step 1 first POPULATED the `cyclomatic_complexity` + `max_loop_depth` histograms (fixed buckets per `docs/schema/stats-distributions-proposal.md`, `(metric,bucket)` sort) — producer population, not a schema-shape change.

The schema artifact was re-emitted as `metrics.schema.v1.4.json` (v1.3 and earlier kept as history); the bundled artifact shipped in `perfpal-report/` carries the full v1.4 name.

**Minor bump v1.4 → v1.5 (2026-10-17, plan `map-build` I1a C + I1b Rust + I1c Python).** Three OPTIONAL fields, no `required` list grew, v1.4 documents still validate:

1. **`stats.functions[].entry_kind`** — closed enum `main | script | handler | lib-root | unknown-entry` (`main` = C/Rust HIGH; `script` = Python guarded `<module>` HIGH; `handler` = name heuristic MEDIUM; `lib-root` = exported in a main-less/guard-less file MEDIUM; `unknown-entry` = honest stub when the per-language corpus yields zero entries LOW). Omitted when the function is not an entry.
2. **`stats.functions[].entry_confidence`** — closed enum `HIGH | MEDIUM | LOW` matching `entry_kind`; present exactly when `entry_kind` is.
3. **`stats.functions[].reachable_from_entry`** — true when reachable from an entry of its own language over RESOLVED call edges only (MEDIUM+, LOW name-based excluded); populated for every C/Rust/Python function.

The schema artifact was re-emitted as `metrics.schema.v1.5.json` (the v1.4 copy is kept as history); the bundled artifact shipped in `perfpal-report/` carries the full v1.5 name.

**Minor bump v1.5 → v1.6 (2026-10-21, plan `map-build` I2 cost-v2).** Two fields, no `required` list grew, v1.5 documents still validate:

1. **`stats.functions[].function_cost_v2`** — integer ≥ 0, per-iteration weighted cost from the aggregator: v1 base (cyclomatic + cognitive + 2*max_loop_depth + 3*alloc_site_count + `call_fanout` + `call_fanin` + `call_depth` + 2 if recursive + 1 if `error_path` + 1 if `alloc_family` present) plus per loop `min(trip,1_000_000)*(1+loop_depth)` for a known trip or `1*(1+loop_depth)` when unknown; saturating u64; omitted only for pre-I2/parser-free documents; heat consumers prefer it over the retained v1 cost.
2. **`stats.functions[].unknown_trip_loops`** — integer ≥ 0, loops with a genuinely unknown trip count; always emitted (0 = loop-free/fully counted). Known: C canonical counted `for`, Rust canonical literal ranges, Python canonical literal `range()`; honestly unknown otherwise.

The schema artifact was re-emitted as `metrics.schema.v1.6.json` (the v1.5 copy is kept as history); the bundled artifact shipped in `perfpal-report/` carries the full v1.6 name.

**Minor bump v1.6 → v1.7 (2026-10-22, plan `map-intelligibility` V4).** Three additive OPTIONAL fields; every v1.6 document still validates unchanged (no `required` list grew, `additionalProperties: false` stays):

1. **`files[].path_class`** — closed enum `production | test | example | bench | fixture | generated | vendor | unknown`. Computed deterministically by the aggregator from the repo-relative POSIX path (case-insensitive; first match wins: test → example → bench → fixture → generated → vendor → production). `bench` also covers repo tooling/harness roots (`scripts/`, `tools/`, `ci/`, `.github/`); `compat/` is `production`. Absent ⇒ `unknown`; the classifier itself never emits `unknown`.
2. **`stats.functions[].trip_count_source`** — closed enum `literal | partial | unknown`, recording whether the loops feeding `function_cost_v2` carry canonical literal trip counts. Omitted when the function has no loops.
3. **`stats.functions[].known_trip_value`** — the largest clamped literal trip multiplier used by `function_cost_v2` (`max(min(t, MAX_TRIP))`); omitted when no loop has a literal trip.

The schema artifact was re-emitted as `metrics.schema.v1.7.json` (the v1.6 copy is kept as history); the bundled artifact shipped in `perfpal-report/` carries the full v1.7 name.

**Minor bump v1.7 → v1.8 (2026-10-24, plan `js-ts` B2).** Two additive enum widenings, the same shape as v1.1 → v1.2 and v1.2 → v1.3; every v1.7 document still validates once its version marker is re-marked `"1.8"` (no `required` list grew, no field was removed or retyped, `additionalProperties: false` stays):

1. **`scan.languages`** — item schema widened from `enum ["c","rust","python"]` to `enum ["c","js","python","rust","ts","tsx"]`. The value is still derived from the scanned files (sorted-unique `files[].language`); a zero-file scan emits the **binary's supported set**, described generically in the schema so the fallback can track the scanner's actual language list rather than the schema's full vocabulary.
2. **`files[].language`** — widened to the same six sorted tokens, admitting JavaScript, TypeScript and TSX scanned files (the tokens are declared up front; the JS backend emits `js` in B2 and the TS backend emits `ts`/`tsx` in B3).

The schema artifact was re-emitted as `metrics.schema.v1.8.json` (the v1.7 copy is kept as history); the bundled artifact shipped in `perfpal-report/` carries the full v1.8 name.

**Minor bump v1.8 → v1.9 (2026-11-04, structural-suite freeze).** Seven additive OPTIONAL function-level fields; every v1.8 document validates once its version marker is re-marked `"1.9"` (no `required` list grew, no field was removed or retyped, `additionalProperties: false` stays):

1. **`stats.functions[].loop_count`** — number of loop constructs lexically inside the function, counted by the same traversal as `max_loop_depth` (invariant: `loop_count >= 1` iff `max_loop_depth >= 1`). Omitted by pre-1.9 producers.
2. **`stats.functions[].loop_body_loc`** — distinct source lines covered by at least one loop-body span (inclusive line span, union so nested bodies count once); `0` for loop-free functions; omitted when any loop-body span is unidentified. Frozen primary outcome of the structural study.
3. **`stats.functions[].parse_health`** — `{status: ok | partial | failed, overlapping_error_regions}` derived from the file-level parse health; `status` is never `ok` when the file failed, and `overlapping_error_regions` counts file-level error regions intersecting the function span.
4. **`stats.functions[].alloc_sites_in_loops`** — allocation sites whose innermost enclosing loop depth is ≥ 1; C/Rust only, omitted for Python/JS/TS.
5. **`stats.functions[].io_site_count` / `io_sites_in_loops`** — external-I/O call sites (file/stdio/net) for all five languages; `io_site_count` is 0-aware (0 is a real value), and `io_sites_in_loops` is omitted only when the language I/O table is not computable. **Reliability caveat:** the blind site audit put `io_sites_in_loops` below its pre-registered threshold (kappa 0.6617, recall 0.55), so it is descriptive only, never confirmatory — see `docs/evidence/structural-0.5.0/FREEZE.md`.
6. **`stats.functions[].resource_sites[]`** — one record per in-loop allocation (C/Rust) or external-I/O site, sorted by `(line, column, kind, language)` with traversal order as the final tie-break; fields `kind` (`alloc` | `io`), `line` (1-based), `column` (0-based byte column), `loop_depth` (≥ 1), `language`, and `cfg_gated` (C only: `true` inside a provably-dead `#if 0` region; Rust/Python/JS/TS: `null`, never coerced to `false`). Omitted when empty.

The schema artifact was re-emitted as `metrics.schema.v1.9.json` (the v1.8 copy is kept as history); the bundled and `docs/schema/` copies are byte-identical, and `specs/report-format.md` §7 names it.

## 6. Worked example

```json
{
  "finding_id": "PERF-C-ALLOC-001:src/net/conn.c:142:9",
  "rule_id": "PERF-C-ALLOC-001",
  "title": "Heap allocation inside loop",
  "path": "src/net/conn.c",
  "symbol": "process_packets",
  "span": { "start_line": 142, "start_col": 9, "end_line": 142, "end_col": 41 },
  "confidence": "MEDIUM",
  "severity": "hot",
  "resolver_tier": "syntactic",
  "macro_suspect": true,
  "error_node_overlap": false,
  "message": "malloc is called inside the loop beginning at line 138; per-iteration allocation is an optimization candidate (allocator churn dominates runtime).",
  "evidence": { "callee": "malloc", "loop_depth": 2 }
}
```

Note the downgrade in action: allocation call reached through a wrapper macro ⇒ `macro_suspect=true`, confidence MEDIUM instead of the rule's HIGH default. Optional fields (`symbol`, `threshold`, `evidence`) are simply **omitted** when they don't apply — explicit `null`s are not valid for object-typed optionals like `threshold`.

## 7. LLM-consumption guidance (embedded intent)

- Sort/triage by `severity` then `confidence`; treat LOW-confidence architecture edges (ARCH-003) as hypotheses to verify, not facts.
- Use `evidence` for programmatic reasoning; use `message` for human-facing explanation.
- Respect parse health: findings overlapping error regions are already flagged; do not invent findings for unparseable code.
- Aggregate before acting: single `info` findings are weak; density patterns across `components[]` are strong.

## 8. Deliberate non-goals in v1

- No per-finding fix suggestions (LLM's job, not ours).
- No intra-file call graph (noise without semantic resolution).
- No diffing/history semantics (post-MVP concern).
- No vendor/model-specific output variants (CONFIRMED-4).
