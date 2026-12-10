# Perfpal Report
> schema_version 1\.9 · perfpal 0\.6\.0 · scanned <ROOT>
> started <MASKED> · duration <MASKED> ms · 20 files

## 1. Executive summary
29 findings: 0 hot, 12 warn, 17 info. Parse health: 20 ok, 0 partial, 0 failed.

### Where do I look first?

Ranked: production code first, then severity, then confidence, then static cost.

1. **Expensive I/O call inside loop** ([`PERF\-PY\-LOOP\-002:04\_stdio\_churn\.py:8:14`](findings-detail.html#finding-PERF-PY-LOOP-002-04-stdio-churn-py-8-14)) — `04\_stdio\_churn\.py:8` · function `read\_each` · warn · MEDIUM · production
   - Cost: `11 static cost units (v2) · 2.8× median · top 10%`
   - Why: 'open' acquires a file/network/subprocess handle every iteration at loop depth 1 — setup dominates the loop; hoisting the handle out of the loop is a candidate optimization
2. **Linear index scan of a list inside loop** ([`PERF\-PY\-LOOP\-007:07\_membership\_scan\.py:19:18`](findings-detail.html#finding-PERF-PY-LOOP-007-07-membership-scan-py-19-18)) — `07\_membership\_scan\.py:19` · function `index\_scan` · warn · MEDIUM · production
   - Cost: `11 static cost units (v2) · 2.8× median · top 12%`
   - Why: list 'data' is indexed by loop variable 'i' at depth 1 — CPython's list subscript is O\(1\) per access, but a scan over the whole list re\-walks it per outer iteration \(O\(n²\)\); iterating directly, using \`enumerate\`, or building a set/dict lookup is a candidate optimization
3. **Linear list scan inside loop** ([`PERF\-PY\-LOOP\-007:07\_membership\_scan\.py:9:12`](findings-detail.html#finding-PERF-PY-LOOP-007-07-membership-scan-py-9-12)) — `07\_membership\_scan\.py:9` · function `contains\_any` · warn · MEDIUM · production
   - Cost: `10 static cost units (v2) · 2.5× median · top 15%`
   - Why: list 'table' is tested with 'in' inside a loop at depth 1 — CPython's list membership is an O\(n\) linear scan, so re\-testing per outer iteration is O\(n²\); building a set/dict lookup or iterating directly is a candidate optimization
4. **Superlinear list accumulation in loop** ([`PERF\-PY\-ALLOC\-003:10\_comprehension\.py:12:9`](findings-detail.html#finding-PERF-PY-ALLOC-003-10-comprehension-py-12-9)) — `10\_comprehension\.py:12` · function `transform\_all` · warn · MEDIUM · production
   - Cost: `8 static cost units (v2) · 2.0× median · top 19%`
   - Why: list 'out' is grown with 'append' inside the loop at depth 1 without being rebuilt there — the container accumulates across iterations, so list\_resize growth plus any scan over it makes the loop superlinear; accumulating into a local or using a comprehension is a candidate optimization
5. **Superlinear list accumulation in loop** ([`PERF\-PY\-ALLOC\-003:10\_comprehension\.py:21:9`](findings-detail.html#finding-PERF-PY-ALLOC-003-10-comprehension-py-21-9)) — `10\_comprehension\.py:21` · function `accumulate\_multi` · warn · MEDIUM · production
   - Cost: `8 static cost units (v2) · 2.0× median · top 18%`
   - Why: list 'out' is grown with 'append' inside the loop at depth 1 without being rebuilt there — the container accumulates across iterations, so list\_resize growth plus any scan over it makes the loop superlinear; accumulating into a local or using a comprehension is a candidate optimization

showing top 5 of 28 actions

[Complete ranked list](findings-detail.html#ranked-actions) — all 28 ranked actions (29 findings, production-first).

0 non-production files demoted · 1 component-level finding not ranked.

### What breaks if I touch it?

- `pkg/cycle\_a\.py` — 2 dependents · 10% of scanned files · top 5%
- `pkg/cycle\_b\.py` — 2 dependents · 10% of scanned files · top 10%
- `pkg/arch\_helpers\.py` — 1 dependent · 5% of scanned files · top 15%

showing top 3 of 3 files with resolved dependents · 0 non-production files demoted

Blast-radius bars: [atlas-q2.html](atlas-q2.html). resolved 5 of 10 include edges.

### Where might time plausibly go?

Bars scale within each block: blue = ranked functions, grey = demoted functions.

- `03\_deep\_nesting\.py:4` `triple\_nested` — 25 static cost units (v2) · 6.3× median · top 3% · unknown-trip ×3 — estimate incomplete
- `03\_deep\_nesting\.py:14` `double\_nested` — 15 static cost units (v2) · 3.8× median · top 4% · unknown-trip ×2 — estimate incomplete
- `08\_range\_len\.py:4` `positional\_sum` — 15 static cost units (v2) · 3.8× median · top 6% · unknown-trip ×2 — estimate incomplete
- `01\_alloc\_churn\.py:38` `eager\_materialise` — 11 static cost units (v2) · 2.8× median · top 7% · unknown-trip ×1 — estimate incomplete
- `01\_alloc\_churn\.py:5` `loop\_invariant\_construction` — 11 static cost units (v2) · 2.8× median · top 9% · unknown-trip ×1 — estimate incomplete

showing top 5 of 68 functions

[Complete cost-ranked list (68 functions)](profile-queue.md).

0 startup functions demoted · 42 no-loop functions demoted · 0 non-production files demoted.

## 2. Scan provenance & parse health
- Tool: perfpal 0\.6\.0
- Scan root: `<ROOT>`
- Files scanned: 20

### Parse health summary

| status | files |
|---|---:|
| ok | 20 |
| partial | 0 |
| failed | 0 |

No failed or partially parsed files.

Findings overlapping parse-error regions are flagged (`error_node_overlap`) and confidence-capped — never silently dropped.

### Coverage disclosure

| coverage | files |
|---|---:|
| files without functions | 0 |
| partially parsed source files | 0 |

## 3. Codebase statistics
- Languages: python
- Total LOC: 278 code / 48 comment / 109 blank

Top files by code LOC:

| path | loc.code | loc.comment | loc.blank | functions |
|---|---:|---:|---:|---:|
| 05\_recursion\_complexity\.py | 44 | 4 | 8 | 5 |
| 01\_alloc\_churn\.py | 27 | 9 | 12 | 7 |
| 07\_membership\_scan\.py | 26 | 4 | 8 | 5 |
| 14\_async\_blocking\.py | 16 | 5 | 12 | 6 |
| 03\_deep\_nesting\.py | 14 | 2 | 4 | 3 |
| 09\_try\_in\_loop\.py | 14 | 2 | 4 | 3 |
| 10\_comprehension\.py | 14 | 2 | 6 | 4 |
| 13\_pandas\.py | 14 | 3 | 7 | 4 |
| pkg/arch\_helpers\.py | 13 | 0 | 5 | 3 |
| 02\_string\_building\.py | 12 | 2 | 4 | 3 |

Distribution — cyclomatic\_complexity:

| bucket | count |
|---|---:|
| 01\-04 | 67 |
| 05\-09 | 0 |
| 10\-14 | 0 |
| 15\-24 | 1 |
| 25\-49 | 0 |
| 50\+ | 0 |

Distribution — max\_loop\_depth:

| bucket | count |
|---|---:|
| 0 | 42 |
| 1 | 23 |
| 2 | 2 |
| 3 | 1 |
| 4 | 0 |
| 5 | 0 |
| 6\+ | 0 |

## 4. Findings
22 rules: 29 of 29 total findings (0 hot, 12 warn, 17 info).

| rule_id | findings | hot | warn | info | top exemplar |
|---|---:|---:|---:|---:|---|
| `PERF\-PY\-ALLOC\-003` | 3 | 0 | 3 | 0 | Superlinear list accumulation in loop (`PERF\-PY\-ALLOC\-003:01\_alloc\_churn\.py:23:15`) — `01\_alloc\_churn\.py:23:15` |
| `PERF\-PY\-LOOP\-007` | 3 | 0 | 3 | 0 | Linear index scan of a list inside loop (`PERF\-PY\-LOOP\-007:07\_membership\_scan\.py:19:18`) — `07\_membership\_scan\.py:19:18` |
| `PERF\-PY\-ASYNC\-001` | 2 | 0 | 2 | 0 | Blocking call inside \`async def\` (`PERF\-PY\-ASYNC\-001:14\_async\_blocking\.py:10:12`) — `14\_async\_blocking\.py:10:12` |
| `PERF\-PY\-ASYNC\-002` | 1 | 0 | 1 | 0 | \`await\` inside a loop (`PERF\-PY\-ASYNC\-002:14\_async\_blocking\.py:27:16`) — `14\_async\_blocking\.py:27:16` |
| `PERF\-PY\-LOOP\-002` | 1 | 0 | 1 | 0 | Expensive I/O call inside loop (`PERF\-PY\-LOOP\-002:04\_stdio\_churn\.py:8:14`) — `04\_stdio\_churn\.py:8:14` |
| `PERF\-PY\-N1\-001` | 1 | 0 | 1 | 0 | DB/HTTP call inside loop \(N\+1\) (`PERF\-PY\-N1\-001:12\_io\_n1\.py:8:16`) — `12\_io\_n1\.py:8:16` |
| `PERF\-PY\-STR\-001` | 1 | 0 | 1 | 0 | String accumulation in loop (`PERF\-PY\-STR\-001:02\_string\_building\.py:8:9`) — `02\_string\_building\.py:8:9` |
| `PERF\-PY\-ARCH\-003` | 3 | 0 | 0 | 3 | Cross\-file call coupling (`PERF\-PY\-ARCH\-003:15\_cross\_file\_and\_arch\.py:8:12`) — `15\_cross\_file\_and\_arch\.py:8:12` |
| `PERF\-PY\-ALLOC\-001` | 1 | 0 | 0 | 1 | Loop\-invariant construction inside loop (`PERF\-PY\-ALLOC\-001:01\_alloc\_churn\.py:9:15`) — `01\_alloc\_churn\.py:9:15` |
| `PERF\-PY\-ALLOC\-004` | 1 | 0 | 0 | 1 | Eager iterable materialisation inside loop (`PERF\-PY\-ALLOC\-004:01\_alloc\_churn\.py:42:22`) — `01\_alloc\_churn\.py:42:22` |
| `PERF\-PY\-ARCH\-001` | 1 | 0 | 0 | 1 | Import cycle (`PERF\-PY\-ARCH\-001:pkg/cycle\_b\.py:3:1`) — `pkg/cycle\_b\.py:3:1` |
| `PERF\-PY\-ARCH\-002` | 1 | 0 | 0 | 1 | Hot component (`PERF\-PY\-ARCH\-002:05\_recursion\_complexity\.py:16:1`) — `05\_recursion\_complexity\.py:16:1` |
| `PERF\-PY\-CALL\-001` | 1 | 0 | 0 | 1 | Direct recursion (`PERF\-PY\-CALL\-001:05\_recursion\_complexity\.py:8:12`) — `05\_recursion\_complexity\.py:8:12` |
| `PERF\-PY\-CALL\-002` | 1 | 0 | 0 | 1 | High cyclomatic complexity (`PERF\-PY\-CALL\-002:05\_recursion\_complexity\.py:16:1`) — `05\_recursion\_complexity\.py:16:1` |
| `PERF\-PY\-COMPREHENSION\-001` | 1 | 0 | 0 | 1 | Manual loop collapsible to a comprehension (`PERF\-PY\-COMPREHENSION\-001:10\_comprehension\.py:12:9`) — `10\_comprehension\.py:12:9` |
| `PERF\-PY\-EXECUTOR\-001` | 1 | 0 | 0 | 1 | Executor/event\-loop creation per iteration (`PERF\-PY\-EXECUTOR\-001:11\_executors\.py:9:14`) — `11\_executors\.py:9:14` |
| `PERF\-PY\-LOOP\-001` | 1 | 0 | 0 | 1 | Deep loop nesting (`PERF\-PY\-LOOP\-001:03\_deep\_nesting\.py:9:13`) — `03\_deep\_nesting\.py:9:13` |
| `PERF\-PY\-LOOP\-003` | 1 | 0 | 0 | 1 | \`range\(len\(seq\)\)\` iteration (`PERF\-PY\-LOOP\-003:08\_range\_len\.py:8:18`) — `08\_range\_len\.py:8:18` |
| `PERF\-PY\-LOOP\-009` | 1 | 0 | 0 | 1 | \`try\`/\`except\` inside a loop (`PERF\-PY\-LOOP\-009:09\_try\_in\_loop\.py:8:9`) — `09\_try\_in\_loop\.py:8:9` |
| `PERF\-PY\-MEM\-002` | 1 | 0 | 0 | 1 | Container copy inside loop (`PERF\-PY\-MEM\-002:06\_memory\_ops\.py:10:16`) — `06\_memory\_ops\.py:10:16` |
| `PERF\-PY\-PANDAS\-001` | 1 | 0 | 0 | 1 | Row\-wise pandas iteration (`PERF\-PY\-PANDAS\-001:13\_pandas\.py:9:19`) — `13\_pandas\.py:9:19` |
| `PERF\-PY\-PANDAS\-002` | 1 | 0 | 0 | 1 | \`concat\`/\`append\` in loop (`PERF\-PY\-PANDAS\-002:13\_pandas\.py:18:15`) — `13\_pandas\.py:18:15` |

All 29 of 29 findings: [findings-detail.html](findings-detail.html) — complete ranked action list and per-finding detail (22 rules).

## 5. Visual evidence (static charts)
Static charts of the same `metrics.json` source — open any figure at full size; each stays a pure function of the scan.

[Dependency graph — internal import dependencies between scanned files.](charts/include-graph.svg)
[File hot-path map — top files by degree with reachable reserve, heat by candidate function cost (v2 where available; v1 fallback); highest-cost shown file outlined (ties → path-asc first).](charts/layer-file.svg)
[Entry-stratified cost map — files stratified by resolved entry reachability, heat by candidate function cost; LOW-confidence call edges excluded.](charts/layer-entry.svg)
[Component coupling — cross-file call edges between components.](charts/component-coupling.svg)
[Hot components — ranking by candidate finding density.](charts/hot-components.svg)
[Workspace map — components as nodes over inter-component call/include edges, heat by candidate finding density.](charts/layer-workspace.svg)
[Component bands — files grouped under capped components, cross-component file edges aggregated as counted bands.](charts/layer-bands.svg)
[Findings map — severity-weighted finding density (hot 3 / warn 2 / info 1 per candidate), dots = severity fill + confidence ring; profile to confirm.](charts/layer-findings.svg)

Component ranking (hottest first — showing top 2 of 2 components):

| component | path prefix | rank | finding density (per KLOC) |
|---|---|---:|---:|
| \. | \. | 1 | 105.26 |
| pkg | pkg | 2 | 96.77 |

Component detail pages (one per component above):

[Component \. — per-file hot-path map.](charts/component-01-root.svg)
[Component pkg — per-file hot-path map.](charts/component-02-pkg.svg)

The dependency graph reflects resolved internal include/module edges between scanned files — Python `import` bindings; unresolved internal edges are retained as data, and external (system headers/crates) dependencies are excluded from coupling edges.
Coupling heat weighs each edge at 1 + mean endpoint cost ÷ scan max, with function cost = cyclomatic + cognitive + 2·loop_depth + 3·alloc_sites + call fanout/fanin/depth (+2 recursive, +1 per error_path/alloc_family) — charts remain pure functions of metrics.json.
Machine-readable graph: [graph.dot](charts/graph.dot) — deterministic DOT export of the include/call/component graphs (same source data as the SVGs above).
Standing caveat: cross-file call edges are LOW confidence until a semantic resolver tier exists (ADR-0001).

## Appendix A. Heuristic reference
| rule_id | title | description |
|---|---|---|
| `PERF\-PY\-ALLOC\-001` | Loop\-invariant construction inside loop | Detects a container/object constructor \(list/dict/set/tuple/str/bytes/open/DataFrame/Series/array/ndarray\) called inside a loop with only literal \(or no\) arguments — a loop\-invariant value rebuilt each pass; f\-string\-in\-loop is NOT a finding \(98–99\.6% of raw C hits were f\-strings\)\. |
| `PERF\-PY\-ALLOC\-003` | Superlinear list accumulation in loop | Detects non\-in\-place \`acc = acc \+ \[\.\.\.\]\` concatenation of a list\-bound name reassigned inside the loop, and append/extend onto a list\-bound receiver NOT rebuilt inside any enclosing loop \(the accumulator carried across iterations\) — CPython rebuilds and copies the list each pass \(O\(n²\)\)\. Silent when the receiver is reset inside the loop \(the benign CTL\-APPEND\-LOCAL control\)\. Flagship\. |
| `PERF\-PY\-ALLOC\-004` | Eager iterable materialisation inside loop | Detects \`list\(\)\`/\`dict\(\)\`/\`set\(\)\`/\`tuple\(\)\` with a non\-literal iterable argument inside a loop — forces an eager O\(n\) allocation and copy, defeating lazy iteration\. |
| `PERF\-PY\-ARCH\-001` | Import cycle | Detects cycles among RESOLVED internal Python import edges \(via break\_cycles\); unresolved internal imports stay data\-only with no finding\. Info, conservative — thresholds are not decision\-grade on Python\. |
| `PERF\-PY\-ARCH\-002` | Hot component | Ranks directories by aggregated cyclomatic complexity and reports only the hottest component above a conservative floor\. Info — thresholds are not measured on Python in W0 \(measured in W4\)\. |
| `PERF\-PY\-ARCH\-003` | Cross\-file call coupling | Detects name\-based cross\-file call edges \(a callee name with exactly one other\-file definition\); LOW confidence because Python duck typing makes name coupling noisy\. |
| `PERF\-PY\-ASYNC\-001` | Blocking call inside \`async def\` | Detects \`time\.sleep\`, blocking HTTP clients \(requests/httpx/urllib\), synchronous DB driver methods and \`open\` inside an \`async def\` — the blocking call stalls the single event\-loop thread\. The \`async def\` gate is required \(166 production blocking calls in sync functions vs 0 real hits\)\. |
| `PERF\-PY\-ASYNC\-002` | \`await\` inside a loop | Detects an \`await\` whose event metadata reports \`in\_loop\_depth ≥ 1\` \(additive AwaitEvent stream\) — sequential awaits serialise latency that \`asyncio\.gather\` could overlap\. |
| `PERF\-PY\-CALL\-001` | Direct recursion | Detects a function body containing a direct call to its own name; framed as CPython call cost and \`RecursionError\` depth, not C stack cost\. |
| `PERF\-PY\-CALL\-002` | High cyclomatic complexity | Detects branch\-count complexity above threshold \(default ≥ 15\), reported per function\. |
| `PERF\-PY\-COMPREHENSION\-001` | Manual loop collapsible to a comprehension | Detects a loop whose body is a single \`list\.append\` statement \(single\-statement gate\) appending to a list\-bound receiver — a list comprehension compiles to a specialised \`LIST\_APPEND\` with inline iteration\. |
| `PERF\-PY\-EXECUTOR\-001` | Executor/event\-loop creation per iteration | Detects \`ThreadPoolExecutor\(\.\.\.\)\`, \`ProcessPoolExecutor\(\.\.\.\)\` and \`asyncio\.new\_event\_loop\(\)\` constructed inside a loop — worker/selector setup is re\-paid every iteration and never amortises\. |
| `PERF\-PY\-LOOP\-001` | Deep loop nesting | Detects loop nesting depth exactly 3 \(one finding per maximal nest entry\) — an O\(n^k\) candidate zone under interpreted iteration\. |
| `PERF\-PY\-LOOP\-002` | Expensive I/O call inside loop | Detects file/network/subprocess/socket I/O inside a loop — direct I/O names, network\-rooted methods, and filehandle read/write methods\. \`print\`/\`input\` are deliberately excluded \(72–83% of the C rule's raw hits were logging\)\. The message splits hoistable handle setup \(open/urlopen/Popen/\.\.\.\) from element\-wise streaming transfer \(batching is the candidate\); evidence carries io\_kind\. |
| `PERF\-PY\-LOOP\-003` | \`range\(len\(seq\)\)\` iteration | Detects \`range\(len\(seq\)\)\` inside a loop \(the \`len\(\)\` gate keeps it false\-positive\-free\) — prefer direct iteration or \`enumerate\`\. |
| `PERF\-PY\-LOOP\-007` | Linear index scan of a list inside loop | Detects \(a\) membership \`x in list\` / \`x not in list\` where the container is a list\-bound name \(additive \`ComparisonEvent\.operator\`\), and \(b\) a list\-bound name subscripted by an enclosing loop's induction variable — including a lone \`seq\[i\]\` and deeper \`seq\[i\]\.field\` chains\. The kind gate excludes set/dict \(kills the CTL\-IN\-SET false\-positive class\)\. Flagship\. |
| `PERF\-PY\-LOOP\-009` | \`try\`/\`except\` inside a loop | Detects a \`try\_statement\` whose event metadata reports \`in\_loop\_depth ≥ 1\` \(additive TryEvent stream\) — CPython sets up per\-iteration exception handling\. Honest that the zero\-cost\-\`try\` claim is version\-dependent \(CPython ≥ 3\.11\)\. Info\. |
| `PERF\-PY\-MEM\-002` | Container copy inside loop | Detects \`copy\`/\`deepcopy\` \(module function or \`\.copy\(\)\` method\) inside a loop — a whole new container is materialised per iteration \(\`deepcopy\` also walks the graph with a memo dict\)\. |
| `PERF\-PY\-N1\-001` | DB/HTTP call inside loop \(N\+1\) | Detects a DB/HTTP round\-trip per iteration \(receiver\-root and call\-name family gated\) — the N\+1 pattern; batch into \`IN \(\.\.\.\)\`, a JOIN, or a bulk request\. Flagship\. |
| `PERF\-PY\-PANDAS\-001` | Row\-wise pandas iteration | Detects \`iterrows\`/\`itertuples\` or \`apply\(axis=1\)\` \(receiver\-root gated\) — pandas materialises a Python object per row, dwarfing the vectorised work\. Info; frequency caveat \(4 hits on the W0 corpora\)\. |
| `PERF\-PY\-PANDAS\-002` | \`concat\`/\`append\` in loop | Detects \`pd\.concat\`/\`DataFrame\.append\` inside a loop — the whole frame is copied per iteration \(O\(n²\)\)\. \`\.append\` is syntactically indistinguishable from \`list\.append\`, so the receiver must be a proven DataFrame\. Info; 0 hits on the W0 corpora\. |
| `PERF\-PY\-STR\-001` | String accumulation in loop | Detects string accumulation across iterations on a \`str\`\-bound identifier inside a loop: both the explicit \`s = s \+ piece\` form and the in\-place \`s \+= piece\` form \(additive augmented\-assignment BinaryOpEvent\)\. Gated on the name being reassigned within the loop \(accumulation, not a loop\-invariant read\) — CPython strings are immutable, so each pass allocates and copies \(O\(n²\)\); \`str\.join\` is the fix\. |

## Appendix B. How to read this report
**Severity** bands (`hot`, `warn`, `info`) rank expected runtime or architecture impact: review `hot` findings first, schedule `warn`, and treat `info` as context signal feeding aggregation.
**Confidence** tiers (`HIGH`, `MEDIUM`, `LOW`) express the false-positive risk of the detection shape — pure-syntax detections are HIGH, shape heuristics with documented FP classes are MEDIUM, and approximations (size models, cross-file name matching) are LOW. Downgrade flags (`macro_suspect`, `error_node_overlap`) mark findings whose evidence quality is reduced; their confidence is capped at MEDIUM.
Every finding is an **optimization candidate, never a certainty**: a candidate for human review, not a defect claim. Perfpal v1 runs on a purely syntactic tier (`resolver_tier: syntactic`) — no macro expansion, no type resolution.
For programmatic consumption, read `metrics.json` — the source of truth — and validate it against the bundled schema `metrics.schema.v1.9.json` shipped alongside it. Where this report and `metrics.json` ever disagree, `metrics.json` wins.
