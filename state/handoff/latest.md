# Handoff — H4 implemented: Atlas surface coherence + type scale (2026-12-08)

**Objective:** implement the redefined H4 (`polish-report`) — the final shipped Atlas surface and one
typographic contract — then hand off to H5 finalize.

**Status:** **H4 implemented and committed; review panel closed; full `sim/gate.sh` PASS; no push/tag.**
Code/docs commit `3785815`; story-data fingerprint refresh `c0d4749`; gate transcript `docs/evidence/atlas-sim/GATE.txt`. Shipped `report.html` is
**Perfpal Atlas** (D2 one-line answer strip, current-page nav marker, no action teaser); the legacy
`#explorer` section is removed from the full composition while the eight chart files stay on disk and
`report.md` §5 is **"Visual evidence (static charts)"**; §2 carries the coverage disclosure; the
drill/detail pages, shared shell and in-report story chrome meet the 16 px body / 13 px UI-table
contract; ADR-0014 Decision 5 is amended for the narrative-only JS-off shipped page. Evidence:
`docs/evidence/polish-report/H4/{GATE,VISION,budget.txt}`.

## What changed

- **Shipped IA** — `src/reporter/mod.rs`: title/h1 `Perfpal Atlas`, artifact nav with
  `<span aria-current="page">Atlas</span>` (no self-link) then full report → findings detail → weight
  drill → blast-radius drill → profile queue → agent report → metrics.json; `sim_answer_strip()`
  (first KV1 action + "static inference, profile to confirm"; empty-scan fallback to the profile
  queue). No action teaser.
- **Explorer removal** — deleted `html_architecture`/`html_chart_split`/`push_chart_figure`/
  `KNOWN_OVERVIEW_STEMS`, the nav entry, the `#map` links entry, the masthead button, and the dead
  `.atlas-explorer` CSS. The resolver-tier standing caveat moved onto the `#map` page
  (`data-atlas-caveat="resolver"`). Charts stay in `charts/`; `report.md` §5 links them.
- **report.md** — §5 retitled + one-line intro; eight chart links, component table/detail pages and
  `graph.dot` kept; coupling note shortened (formula retained); KV1 demoted line de-Explorer'd; §2
  gains the `files_without_functions` / partially-parsed coverage table.
- **Type scale** — `format.rs` TYPE_SCALE (body 16, `--font-ui-floor:13px`, tabular numerics);
  KEY_VIEW_CSS sub-13 rem sizes → 13 px; drill CSS body 16 / breadcrumb-caption-h4-table 13 + tabular
  numerics + aligned breadcrumb; story fluid ramp floored at 13–14 px with auto-height chrome rows
  (kickers, transport, key strip, legend, narration, footer, failure-state cards); `#key-path`
  single-line ellipsis. Fixed-scale Atlas canvas/story artboards and chart-set SVGs are documented
  exceptions (`report-format` §6).
- **D1 / docs** — ADR-0014 Decision 5 + Gates scoped by composition; `report-format` §5/§6/§7/§8
  reconciled (schema 1.9, two vs three script elements, explorer.html retired); `output-contract`
  report.html row/§2 Atlas page/§4 entry points rewritten for shipped-vs-audit; `agent-report`
  wording + §12 re-measure (+14 B); roadmap/plan status updated.
- **Tests/evidence** — Explorer locks rewritten; new `style_contract` shipped-surface/type test;
  hostile answer-strip test; hardened story-script banned list; `tests/full_composition_budget.rs`
  (ignored, 3k ceiling); six golden trees regenerated.

## Commits

- `3785815` — `feat(report): H4 Atlas surface coherence + type scale` (78 files).
- `c0d4749` — `chore(sim): refresh story data metrics fingerprints for schema 1.9` (2 lines;
  pre-existing v0.5.1 drift caught by the gate, story content unchanged).

## Next — H5 (one session)

Full gate (fmt/clippy/test/deny/semantic), story gate (`bash sim/gate.sh` after the commit makes the
tree clean), golden regen, docs (README/output-contract/specs/CHANGELOG — merge the duplicate
`[Unreleased]` blocks, add `[0.5.0]`, refresh `metrics-json-v1.md` to 1.9, fold the stale 'Fix before
the next publish' drift list), state/handoff/EOL, ADR index. V7 map/ranking is a later track. No
push/tag.

## Verification

| Claim | Evidence | Result |
|---|---|---|
| H4 surface + type contract | `docs/evidence/polish-report/H4/GATE.md` (claim→command table) | all rows pass |
| Vision at 1280/1440/3072 | `docs/evidence/polish-report/H4/VISION.md` | PASS-WITH-NITS, no blocking defect |
| Full-composition 3k ≤ 524,288 B | `cargo test --locked --offline --test full_composition_budget -- --ignored --nocapture`; `H4/budget.txt` | **508,540 B**, headroom 15,748 B |
| Format/lint/tests/deny/semantic | `cargo fmt --check` · `cargo clippy … -D warnings` · `cargo test --locked --offline` · `cargo deny check licenses` · semantic clippy/tests | all exit 0 |
| Story gate / 3k scale | `bash sim/gate.sh` (full transcript) | **PASS** — story 304/304 · scale 44/44 · worktree clean |
| Goldens + byte-determinism | `PERFPAL_REGEN_GOLDEN=1 cargo test --test p6_hardening regenerate_goldens`; suite green | regenerated, comparator green |
| No push/tag | `git log -1` = `ce743ac`; tags unchanged | confirmed |
| Review panel | Round 1: R1 APPROVED (+ story-panel type gap), R2 CHANGES_REQUESTED, Q1/Q2 BLOCKED (doc-contract drift + missing evidence); fixes; fresh R3/Q3 confirmation | R3 APPROVED; Q3 APPROVED after re-check; vision PASS-WITH-NITS; zero blocking findings |

## Uncommitted files / state

Committed in `3785815` + `c0d4749`; only the new `docs/evidence/atlas-sim/GATE.txt` transcript is
pending commit with this handoff. No schema/dependency change; no push/tag/release mutation.
Hot state 6,875 B.
