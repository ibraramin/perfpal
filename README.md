# Perfpal

**Static analysis for the age of AI-generated code — one offline scan, a designed bottleneck map, and metrics an LLM can actually reason about.**

[![CI](https://github.com/ibraramin/perfpal/actions/workflows/ci.yml/badge.svg)](https://github.com/ibraramin/perfpal/actions/workflows/ci.yml)
[![Release](https://github.com/ibraramin/perfpal/actions/workflows/release.yml/badge.svg)](https://github.com/ibraramin/perfpal/actions/workflows/release.yml)
[![License](https://img.shields.io/badge/license-PolyForm%20Strict%201.0.0-blue.svg)](LICENSE)
[![Rust](https://img.shields.io/badge/rust-1.92.0%2B-orange.svg)](rust-toolchain.toml)

> **Pre-release `0.5.1`** · metrics schema `1.9` · noncommercial evaluation only. See [License & legal](#license--legal).

<a href="docs/assets/perfpal-launch.mp4"><img src="docs/assets/perfpal-launch-poster.jpg" alt="Perfpal Atlas answer strip: Open first src/output/report.rs:144 — watch the 24-second film" width="820"></a>

## The 24-second film

A silent 24-second tour of one real scan: the terminal summary, the three outputs, the Atlas answer, and the machine layer. No audio track, no music, no voiceover — the film is deliberately mute. The film was captured from the `0.5.1` report; the current report keeps the same three outputs with plainer wording (see [Atlas](#what-perfpal-does) below).

https://github.com/user-attachments/assets/21b08792-54f8-48cd-9601-dee9512c9872

![Perfpal Atlas: the answer strip reads "Open first: src/output/report.rs:144"](docs/assets/perfpal-demo.gif)

[MP4](docs/assets/perfpal-launch.mp4) · [poster](docs/assets/perfpal-launch-poster.jpg) · [GIF preview](docs/assets/perfpal-demo.gif) · the per-frame hashes and every script under [`docs/evidence/launch/`](docs/evidence/launch/).

## What Perfpal does

AI-generated codebases are large, often non-compiling, and frequently missing headers or build configuration — exactly where a compiler-based performance pipeline stops working. Perfpal uses bundled tree-sitter grammars, so it needs **no build flags, no compile database, no macro expansion, and no network access**. One deterministic scan produces three complementary outputs:

| Output | What it gives you |
|---|---|
| **Atlas** (`report.html`) | The core feature: a one-line answer strip, the ranked hot-spot map, Start/Most costly keys and a scrubbable story of where a run plausibly goes. Plain-language by default, with an in-page Plain\|Technical toggle over the same data when you want the raw terms. Self-contained, offline, works from `file://`. |
| **Quantified metrics** (`metrics.json`) | A versioned, LLM-consumable document: rule findings, call/include graphs, component ranks, per-function static cost, parse health, and explicit confidence/severity on every finding. |
| **Human + agent reports** (`report.md`, `agent-report.md`, `agent-actions.json`) | Bounded, ranked actions for people and coding agents, plus complete drill-down pages for the cases that need depth. |

Every finding is an **optimization candidate to confirm with a profiler**, never a certainty. Static analysis is approximate by design; Perfpal makes the hypothesis explicit and quantified instead of asking an LLM to guess.

## Quickstart

Perfpal is not on crates.io (`publish = false`); it ships as release assets from [`ibraramin/perfpal`](https://github.com/ibraramin/perfpal). Each `v0.5.1` release carries **18 assets**: six target binaries with per-file `.sha256` checksums, an aggregate `SHA256SUMS` manifest, an SPDX 2.3 SBOM, third-party notices, `EULA.md`, `PRIVACY.md` and `LICENSE`.

| Asset | Platform |
|---|---|
| `perfpal-x86_64-unknown-linux-musl` | Linux x86-64, statically linked (musl) |
| `perfpal-aarch64-unknown-linux-musl` | Linux arm64, statically linked (musl) |
| `perfpal-x86_64-unknown-linux-gnu` | Linux x86-64, glibc (semantic-tier vehicle) |
| `perfpal-x86_64-apple-darwin` | macOS x86-64 |
| `perfpal-aarch64-apple-darwin` | macOS arm64 (Apple Silicon) |
| `perfpal-x86_64-pc-windows-msvc.exe` | Windows x86-64 (MSVC) |

```bash
gh release download v0.5.1 --repo ibraramin/perfpal --pattern 'perfpal-x86_64-unknown-linux-musl*'
chmod +x perfpal-x86_64-unknown-linux-musl
sha256sum -c perfpal-x86_64-unknown-linux-musl.sha256
./perfpal-x86_64-unknown-linux-musl path/to/your-project
```

The `.sha256` embeds the shipped filename, so `sha256sum -c` works as-is; `SHA256SUMS` covers all six binaries. Nothing is signed at `v0.5.1` — no Authenticode, no notarization, no minisign. The gnu, darwin and Windows builds include the default-OFF `semantic-clang` feature and use libclang when installed (`LIBCLANG_PATH`); without it they degrade gracefully to the syntactic tier. The musl builds are syntactic-only by design.

From source, with the toolchain pinned in `rust-toolchain.toml` (Rust 1.92.0):

```bash
cargo build --release --locked
```

A scan of the `hyperfine` source tree looks like this — real output, real counts:

```console
$ perfpal hyperfine
scanned 53 files (53 ok, 0 partial, 0 failed) · 348 findings (20 hot, 52 warn, 276 info)
report: perfpal-report
```

The summary line is illustrative, not a stability contract; use `-o` to relocate the report. A completed scan leaves exactly this layout:

```
perfpal-report/
├── metrics.json              # raw machine-readable data (schema v1.9)
├── metrics.schema.v1.9.json  # byte-copy of the exact schema for this schema_version
├── report.html               # Perfpal Atlas — main human page, self-contained and offline
├── report.md                 # human-readable report (answer-first key views)
├── findings-detail.html      # complete ranked action list (plain sentences first) + technical detail appendix
├── profile-queue.md          # complete cost-ranked function list (KV3 drill)
├── profile-queue.html        # same list as an HTML table
├── atlas-weight.html         # weight drill (complete file/component share detail)
├── atlas-q2.html             # blast-radius drill (dependents + component DSM)
├── agent-report.md           # bounded LLM-facing triage report
├── agent-actions.json        # complete machine action list
└── charts/                   # deterministic SVG visualizations (set defined by ADR-0002)
    └── <chart-name>.svg
```

**Open these first.** `report.html` for the one-line answer and the map; `metrics.json` for anything a tool consumes (validate against the bundled schema copy); `agent-report.md` (or `agent-actions.json`) to hand the ranked actions to a coding agent. Never parse data out of the SVGs — they are advisory.

`report.html` is Perfpal Atlas and only the Atlas: a warm-paper shell, a one-line answer strip, the artifact nav, and the fixed player that replays the inferred run from an inline JSON payload — no `fetch`, no `eval`, no HTTP, fully offline from `file://`, with a `<noscript>` narrative when JavaScript is off. It is static inference, never a runtime trace. The default view is written in plain language — ranked findings are sentences first, graph labels say what they mean in words — and the shipped pages carry a Plain|Technical toggle (Plain checked by default; print shows Plain) that swaps in the raw severity, confidence and cost terms over exactly the same data.

### CLI

| Flag | Argument | Default | Meaning |
|---|---|---|---|
| `<path>` (positional) | `PATH` | `.` | Directory or single `.c`/`.h`/`.rs`/`.py`/`.pyi`/`.js`/`.jsx`/`.mjs`/`.cjs`/`.ts`/`.mts`/`.cts`/`.tsx` file (declaration-only `.d.*` skipped) |
| `-o`, `--output` | `DIR` | `perfpal-report` | Report directory; the internal layout is fixed |
| `--force` | — | off | Replace an existing directory that contains no `metrics.json` |
| `--story` | — | off | Also emit `atlas-layout.json`, the opt-in geometry/flow payload for the standalone Atlas companion |
| `--story-html` | — | off | Also emit a standalone self-contained `story.html` (implies `--story`) |
| `--report-width` | `auto\|1280\|1440\|1920\|2560\|3072` | `auto` | Layout-only width hint for `report.html`; never changes data or scripts |
| `--version` | — | — | Print `perfpal <version> (metrics schema <schema_version>)`, exit 0 |
| `-h`, `--help` | — | — | Usage text, exit 0 |

stdout carries the short summary only; every diagnostic goes to stderr with no color or cursor control, so output stays pipe-clean.

| Exit | Meaning |
|---|---|
| `0` | Success — report written. Findings never affect the exit code; a zero-file scan succeeds with a valid empty report. |
| `1` | Usage error — unknown flag; missing/unreadable target path. |
| `2` | Output error — cannot create the output dir; safety-guard refusal without `--force`; disk/write failure. |
| `3` | Internal error — unexpected panic/crash, including a `metrics.json` serialization failure. |

## How it works

1. **Scan** — recursive discovery in lexicographic order (dot-directories skipped, symlinks not followed); dependency/build dirs, minified bundles and JS/TS files over 2 MiB are skipped. Five tree-sitter backends parse C, Rust, Python, JavaScript and TypeScript/TSX; parse health (ok/partial/failed) is recorded per file.
2. **Analyze** — 78 catalog heuristics run as pure functions over a parser-agnostic IR. Every finding carries mandatory `confidence` and `severity`; documented downgrade hooks cap confidence instead of silently trusting uncertain data.
3. **Aggregate** — include graph, name-based cross-file call graph, component ranking and per-function statistics become one `metrics.json` with every sort order explicitly owned.
4. **Render** — Atlas, reports and SVG charts are pure functions of `metrics.json` from fixed templates.
5. **Write** — the report directory is built in a temporary sibling and swapped into place atomically; an interrupted run never leaves a half-written report.

## What it detects, and what it does not

The catalog defines **78 heuristics**: 23 C (`PERF-C-*`), 22 Rust (`PERF-RS-*`), 22 Python (`PERF-PY-*`) and 11 shared JavaScript/TypeScript (`PERF-JS-*`). Thresholds are named constants in the catalogs and are not runtime-configurable.

| Language | Rules | Focus |
|---|---|---|
| C | 23 | allocation and copy churn in loops, include fan-out and cycles, recursion and complexity, loop-carried I/O, string growth, struct layout and padding |
| Rust | 22 | the C families reframed honestly (`Vec`/`Box`, `reserve`, `with_capacity`, iterators, `unsafe`) |
| Python | 22 | transferred C/Rust rules plus CPython-native ones: blocking calls in `async def`, sequential `await` in a loop, N+1 DB/HTTP calls, pandas row iteration, `pd.concat` in a loop, executor-per-iteration |
| JavaScript / TypeScript | 11 | literals and immutable-spread accumulation in loops, string `+=`, loop nesting, synchronous Node APIs in loops, membership scans, `await` in loops, relative-import cycles |

Every finding has `confidence` (HIGH/MEDIUM/LOW) and `severity` (`hot`/`warn`/`info`); both are prioritization hints, and documented hooks shift them. Rust, Python and JS/TS are syntactic-tier only; the optional C semantic tier upgrades resolved cross-file edges on builds with libclang present.

**What it does not do.** It does not measure runtime — no profiling ingestion, no timings, no sampling. It does not compile your code, expand macros, or follow a compile database. It does not do C++, cross-language linking, or JS/TS type-checking. It sends nothing anywhere: no telemetry, no network calls. And it does not claim certainty — a static cost unit is a heuristic, never a duration.

Full catalogs, thresholds and false-positive classes: [`docs/heuristics/`](docs/heuristics/).

## Determinism and the output contract

For identical inputs scanned with the same version from the same root path, `metrics.json` and `report.md` are byte-identical except the run-provenance values (`started_at`, `duration_ms`), and `charts/*.svg` are byte-identical. Every ordering obligation has exactly one owner in the pipeline, the JSON serializer emits sorted map keys, and `serde_json`'s `preserve_order` is off and guarded in CI. This covers report artifacts only; release binaries make no bit-for-bit reproducibility claim.

One scan → one directory. `metrics.json` is the source of truth; `report.md` and the charts are derived and lose any disagreement. Built in a temporary sibling and swapped into place, so a crashed run leaves the previous report intact. Perfpal refuses to replace a directory that has no `metrics.json` unless `--force` is given. All text artifacts are UTF-8, LF, with a trailing newline; paths are repo-relative POSIX; embedded paths and messages are escaped against Markdown/XML injection.

Full contract: [`docs/report/output-contract.md`](docs/report/output-contract.md).

## Project docs

- [`docs/architecture/modules.md`](docs/architecture/modules.md) — module decomposition, determinism ownership, CLI surface
- [`docs/architecture/rust-backend.md`](docs/architecture/rust-backend.md), [`python-backend.md`](docs/architecture/python-backend.md), [`js-ts.md`](docs/architecture/js-ts.md) — backend design records
- [`docs/report/output-contract.md`](docs/report/output-contract.md) — the `perfpal-report/` directory contract
- [`docs/specs/atlas-feature.md`](docs/specs/atlas-feature.md), [`atlas-layout.md`](docs/specs/atlas-layout.md), [`atlas-metrics.md`](docs/specs/atlas-metrics.md) — the Atlas contract
- [`docs/heuristics/`](docs/heuristics/) — full rule catalogs with thresholds and false-positive classes
- [`docs/schema/`](docs/schema/) — `metrics.json` contract and versioning policy
- [`docs/adr/`](docs/adr/) — architecture decision records
- [`docs/roadmap.md`](docs/roadmap.md), [`docs/plans/`](docs/plans/), [`docs/evidence/`](docs/evidence/) — roadmap, plans and verification evidence
- [`CHANGELOG.md`](CHANGELOG.md) — release history

## Status and known limits

`0.5.1` is a non-GA pre-release evaluation build. It is **unsigned**: SmartScreen and Gatekeeper may warn, and there is no minisign signature on `SHA256SUMS` — verify downloads with `sha256sum -c`. It is **silent on the network**: no telemetry, no data collection ([`PRIVACY.md`](PRIVACY.md)). Accepted static-analysis limits, including the known beta limitations, are recorded in [`docs/evidence/accepted-limitations.md`](docs/evidence/accepted-limitations.md).

## License & legal

Perfpal is **source-available proprietary** software under the **PolyForm Strict License 1.0.0**: free for noncommercial use; commercial use, modification and redistribution require the owner's explicit permission. The crate is marked `LicenseRef-PolyForm-Strict-1.0.0`. No GPL-family dependency is permitted anywhere in the closure — enforced by `cargo deny check licenses` in CI. The distributed beta binaries are additionally governed by the [`EULA`](EULA.md); [`PRIVACY.md`](PRIVACY.md) carries the no-telemetry statement.
