# Perfpal Report
> schema_version 1\.9 · perfpal 0\.6\.0 · scanned <ROOT>
> started <MASKED> · duration <MASKED> ms · 3 files

## 1. Executive summary
15 findings: 7 hot, 6 warn, 2 info. Parse health: 3 ok, 0 partial, 0 failed.

### Where do I look first?

Ranked: production code first, then severity, then confidence, then static cost.

1. **Heap allocation inside loop** ([`PERF\-C\-ALLOC\-001:src/main\.c:34:21`](findings-detail.html#finding-PERF-C-ALLOC-001-src-main-c-34-21)) — `src/main\.c:34` · function `process` · hot · HIGH · production
   - Cost: `14 static cost units (v2) · 2.0× median · top 25%`
   - Why: per\-iteration heap allocation via 'malloc' at loop depth 1 — allocator churn dominates runtime; hoisting or buffer reuse is a candidate optimization
2. **Deallocation inside loop** ([`PERF\-C\-ALLOC\-002:src/main\.c:37:9`](findings-detail.html#finding-PERF-C-ALLOC-002-src-main-c-37-9)) — `src/main\.c:37` · function `process` · hot · HIGH · production
   - Cost: `14 static cost units (v2) · 2.0× median · top 25%`
   - Why: deallocation via 'free' at loop depth 1 — repeated frees per iteration; hoisting the free or restructuring buffer ownership is a candidate optimization
3. **Heap allocation inside loop** ([`PERF\-C\-ALLOC\-001:src/main\.c:73:15`](findings-detail.html#finding-PERF-C-ALLOC-001-src-main-c-73-15)) — `src/main\.c:73` · function `grow` · hot · HIGH · production
   - Cost: `13 static cost units (v2) · 1.9× median · top 33%`
   - Why: per\-iteration heap allocation via 'realloc' at loop depth 1 — allocator churn dominates runtime; hoisting or buffer reuse is a candidate optimization
4. **String accumulation in loop** ([`PERF\-C\-STR\-001:src/main\.c:52:9`](findings-detail.html#finding-PERF-C-STR-001-src-main-c-52-9)) — `src/main\.c:52` · function `join` · hot · HIGH · production
   - Cost: `7 static cost units (v2) · 1.0× median · top 67%`
   - Why: 'strcat' accumulates into 'out' at loop depth 1 — each call rescans the destination from the start; tracking the running length or sizing the buffer up front is a candidate optimization
5. **Realloc linear growth in loop** (same location as #3) ([`PERF\-C\-ALLOC\-003:src/main\.c:73:15`](findings-detail.html#finding-PERF-C-ALLOC-003-src-main-c-73-15)) — `src/main\.c:73` · function `grow` · hot · MEDIUM · production
   - Cost: `13 static cost units (v2) · 1.9× median · top 33%`
   - Why: 'realloc' grows by addition inside a loop at depth 1 — each growth copies the whole buffer; doubling the capacity instead of adding a fixed amount is a candidate optimization

showing top 5 of 14 actions

[Complete ranked list](findings-detail.html#ranked-actions) — all 14 ranked actions (15 findings, production-first).

0 non-production files demoted · 1 component-level finding not ranked.

### What breaks if I touch it?

- `src/util\.h` — 2 dependents · 67% of scanned files · top 33%

showing top 1 of 1 files with resolved dependents · 0 non-production files demoted

Blast-radius bars: [atlas-q2.html](atlas-q2.html). resolved 2 of 2 include edges.

### Where might time plausibly go?

Bars scale within each block: blue = ranked functions, grey = demoted functions.

- `src/main\.c:84` `dispatch` — 57 static cost units (v2) · 8.1× median · top 8% · unknown-trip ×2 — estimate incomplete
- `src/main\.c:57` `deep\_sum` — 27 static cost units (v2) · 3.9× median · top 17% · unknown-trip ×3 — estimate incomplete
- `src/main\.c:31` `process` — 14 static cost units (v2) · 2.0× median · top 25% · unknown-trip ×1 — estimate incomplete
- `src/main\.c:69` `grow` — 13 static cost units (v2) · 1.9× median · top 33% · unknown-trip ×1 — estimate incomplete
- `src/main\.c:78` `report` — 9 static cost units (v2) · 1.3× median · top 50% · unknown-trip ×1 — estimate incomplete

showing top 5 of 12 functions

[Complete cost-ranked list (12 functions)](profile-queue.md).

1 startup function demoted · 5 no-loop functions demoted · 0 non-production files demoted.

## 2. Scan provenance & parse health
- Tool: perfpal 0\.6\.0
- Scan root: `<ROOT>`
- Files scanned: 3

### Parse health summary

| status | files |
|---|---:|
| ok | 3 |
| partial | 0 |
| failed | 0 |

No failed or partially parsed files.

Findings overlapping parse-error regions are flagged (`error_node_overlap`) and confidence-capped — never silently dropped.

### Coverage disclosure

| coverage | files |
|---|---:|
| files without functions | 1 |
| partially parsed source files | 0 |

## 3. Codebase statistics
- Languages: c
- Total LOC: 102 code / 29 comment / 18 blank

Top files by code LOC:

| path | loc.code | loc.comment | loc.blank | functions |
|---|---:|---:|---:|---:|
| src/main\.c | 93 | 23 | 13 | 11 |
| src/util\.h | 5 | 2 | 3 | 0 |
| src/util\.c | 4 | 4 | 2 | 1 |

Distribution — cyclomatic\_complexity:

| bucket | count |
|---|---:|
| 01\-04 | 11 |
| 05\-09 | 0 |
| 10\-14 | 0 |
| 15\-24 | 1 |
| 25\-49 | 0 |
| 50\+ | 0 |

Distribution — max\_loop\_depth:

| bucket | count |
|---|---:|
| 0 | 5 |
| 1 | 6 |
| 2 | 0 |
| 3 | 1 |
| 4 | 0 |
| 5 | 0 |
| 6\+ | 0 |

## 4. Findings
13 rules: 15 of 15 total findings (7 hot, 6 warn, 2 info).

| rule_id | findings | hot | warn | info | top exemplar |
|---|---:|---:|---:|---:|---|
| `PERF\-C\-ALLOC\-001` | 2 | 2 | 0 | 0 | Heap allocation inside loop (`PERF\-C\-ALLOC\-001:src/main\.c:34:21`) — `src/main\.c:34:21` |
| `PERF\-C\-ALLOC\-002` | 2 | 1 | 1 | 0 | Deallocation inside loop (`PERF\-C\-ALLOC\-002:src/main\.c:37:9`) — `src/main\.c:37:9` |
| `PERF\-C\-ALLOC\-003` | 1 | 1 | 0 | 0 | Realloc linear growth in loop (`PERF\-C\-ALLOC\-003:src/main\.c:73:15`) — `src/main\.c:73:15` |
| `PERF\-C\-ARCH\-002` | 1 | 1 | 0 | 0 | Hot component (`PERF\-C\-ARCH\-002:src/main\.c:84:1`) — `src/main\.c:84:1` |
| `PERF\-C\-LOOP\-002` | 1 | 1 | 0 | 0 | Expensive setup or I/O call inside loop (`PERF\-C\-LOOP\-002:src/main\.c:80:9`) — `src/main\.c:80:9` |
| `PERF\-C\-STR\-001` | 1 | 1 | 0 | 0 | String accumulation in loop (`PERF\-C\-STR\-001:src/main\.c:52:9`) — `src/main\.c:52:9` |
| `PERF\-C\-CALL\-002` | 1 | 0 | 1 | 0 | High cyclomatic complexity (`PERF\-C\-CALL\-002:src/main\.c:84:1`) — `src/main\.c:84:1` |
| `PERF\-C\-LOOP\-001` | 1 | 0 | 1 | 0 | Deeply nested loops (`PERF\-C\-LOOP\-001:src/main\.c:61:13`) — `src/main\.c:61:13` |
| `PERF\-C\-MEM\-001` | 1 | 0 | 1 | 0 | sizeof misuse in allocation argument (`PERF\-C\-MEM\-001:src/main\.c:118:19`) — `src/main\.c:118:19` |
| `PERF\-C\-STR\-003` | 1 | 0 | 1 | 0 | Unbounded string operation (`PERF\-C\-STR\-003:src/main\.c:52:9`) — `src/main\.c:52:9` |
| `PERF\-C\-TYPE\-001` | 1 | 0 | 1 | 0 | Large struct passed by value (`PERF\-C\-TYPE\-001:src/main\.c:113:1`) — `src/main\.c:113:1` |
| `PERF\-C\-ARCH\-003` | 1 | 0 | 0 | 1 | Cross\-file call coupling (`PERF\-C\-ARCH\-003:src/main\.c:127:20`) — `src/main\.c:127:20` |
| `PERF\-C\-LOOP\-004` | 1 | 0 | 0 | 1 | Variable\-divisor division in innermost loop (`PERF\-C\-LOOP\-004:src/main\.c:62:24`) — `src/main\.c:62:24` |

All 15 of 15 findings: [findings-detail.html](findings-detail.html) — complete ranked action list and per-finding detail (13 rules).

## 5. Visual evidence (static charts)
Static charts of the same `metrics.json` source — open any figure at full size; each stays a pure function of the scan.

[Dependency graph — internal #include dependencies between scanned files.](charts/include-graph.svg)
[File hot-path map — top files by degree with reachable reserve, heat by candidate function cost (v2 where available; v1 fallback); highest-cost shown file outlined (ties → path-asc first).](charts/layer-file.svg)
[Entry-stratified cost map — files stratified by resolved entry reachability, heat by candidate function cost; LOW-confidence call edges excluded.](charts/layer-entry.svg)
[Component coupling — cross-file call edges between components.](charts/component-coupling.svg)
[Hot components — ranking by candidate finding density.](charts/hot-components.svg)
[Workspace map — components as nodes over inter-component call/include edges, heat by candidate finding density.](charts/layer-workspace.svg)
[Component bands — files grouped under capped components, cross-component file edges aggregated as counted bands.](charts/layer-bands.svg)
[Findings map — severity-weighted finding density (hot 3 / warn 2 / info 1 per candidate), dots = severity fill + confidence ring; profile to confirm.](charts/layer-findings.svg)

Component ranking (hottest first — showing top 1 of 1 components):

| component | path prefix | rank | finding density (per KLOC) |
|---|---|---:|---:|
| src | src | 1 | 147.06 |

Component detail pages (one per component above):

[Component src — per-file hot-path map.](charts/component-01-src.svg)

The dependency graph reflects resolved internal include/module edges between scanned files — C `#include` directives; unresolved internal edges are retained as data, and external (system headers/crates) dependencies are excluded from coupling edges.
Coupling heat weighs each edge at 1 + mean endpoint cost ÷ scan max, with function cost = cyclomatic + cognitive + 2·loop_depth + 3·alloc_sites + call fanout/fanin/depth (+2 recursive, +1 per error_path/alloc_family) — charts remain pure functions of metrics.json.
Machine-readable graph: [graph.dot](charts/graph.dot) — deterministic DOT export of the include/call/component graphs (same source data as the SVGs above).
Standing caveat: cross-file call edges are LOW confidence until a semantic resolver tier exists (ADR-0001).

## Appendix A. Heuristic reference
| rule_id | title | description |
|---|---|---|
| `PERF\-C\-ALLOC\-001` | Heap allocation inside loop | Detects malloc/calloc/realloc/aligned\_alloc/strdup calls nested anywhere inside a loop body\. |
| `PERF\-C\-ALLOC\-002` | \`free\(\)\` inside loop | Detects free\(\) directly inside a loop body \(paired with ALLOC\-001 it indicates allocator churn\)\. |
| `PERF\-C\-ALLOC\-003` | \`realloc\(\)\` linear growth in loop | Detects realloc\(p, n\+k\) additive\-growth shapes nested in loops — quadratic memmove behavior\. |
| `PERF\-C\-ARCH\-002` | Hot\-component aggregation | Ranks components by aggregated metrics \(complexity sum, alloc\-site density, max loop depth, finding density\)\. |
| `PERF\-C\-ARCH\-003` | Cross\-file call coupling \(name\-based\) | Detects cross\-file call edges via name matching — LOW confidence until a semantic resolver tier exists\. |
| `PERF\-C\-CALL\-002` | High cyclomatic complexity | Detects branch\-count complexity above threshold \(default ≥ 15\), reported per function\. |
| `PERF\-C\-LOOP\-001` | Deep loop nesting \(≥3\) | Detects loop nesting depth ≥ 3 — O\(n^k\) candidate zones and primary input to hotspot maps\. |
| `PERF\-C\-LOOP\-002` | Expensive setup / I/O call inside loop | Detects printf\-family, file\-I/O, getenv, system, and regex\-compilation calls nested in loops\. The message splits hoistable setup \(hoisting or batching is the candidate\) from intrinsic streaming I/O \(read/write — batching into block transfers is the candidate\); evidence carries io\_kind\. Calls in do\-while\(0\) wrapper bodies stay silent\. |
| `PERF\-C\-LOOP\-004` | Integer div/mod with variable divisor in innermost loop | Detects / or % with a non\-literal divisor inside the innermost loop body \(literal divisors skipped by design\)\. |
| `PERF\-C\-MEM\-001` | sizeof\-misuse shapes in allocation args | Detects malloc\(x \* sizeof\(ptr\)\) and sizeof misplacement shapes in allocation arguments — wrong\-size allocations\. |
| `PERF\-C\-STR\-001` | String accumulation in loop \(\`strcat\` family\) | Detects strcat/strncat with a destination reused across loop iterations \(O\(n²\) rescan\)\. |
| `PERF\-C\-STR\-003` | Unbounded copy family \(\`strcpy\`/\`sprintf\`/\`gets\`\) | Detects unbounded copy calls \(strcpy, strcat, sprintf, gets, scanf %s\) — unbounded\-latency hotspots\. |
| `PERF\-C\-TYPE\-001` | Large struct passed by value | Detects struct\-typed by\-value parameters whose TU\-defined struct reaches the approximate\-size floor \(LOW confidence — no real type layout at MVP\)\. |

## Appendix B. How to read this report
**Severity** bands (`hot`, `warn`, `info`) rank expected runtime or architecture impact: review `hot` findings first, schedule `warn`, and treat `info` as context signal feeding aggregation.
**Confidence** tiers (`HIGH`, `MEDIUM`, `LOW`) express the false-positive risk of the detection shape — pure-syntax detections are HIGH, shape heuristics with documented FP classes are MEDIUM, and approximations (size models, cross-file name matching) are LOW. Downgrade flags (`macro_suspect`, `error_node_overlap`) mark findings whose evidence quality is reduced; their confidence is capped at MEDIUM.
Every finding is an **optimization candidate, never a certainty**: a candidate for human review, not a defect claim. Perfpal v1 runs on a purely syntactic tier (`resolver_tier: syntactic`) — no macro expansion, no type resolution.
For programmatic consumption, read `metrics.json` — the source of truth — and validate it against the bundled schema `metrics.schema.v1.9.json` shipped alongside it. Where this report and `metrics.json` ever disagree, `metrics.json` wins.
