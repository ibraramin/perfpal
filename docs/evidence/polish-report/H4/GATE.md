# H4 gate evidence — Atlas surface coherence + type scale — 2026-12-08

Plan: `docs/plans/polish-report.md` H4 (redefined 2026-12-08, D-pf-283). Worktree start:
`ce743ac`. No push/tag.

## Claim → evidence

| Claim | Evidence (command / artifact) | Result |
|---|---|---|
| Shipped page is Perfpal Atlas with the D2 answer strip | `grep -o '<title>Perfpal Atlas[^<]*' tests/golden/report/report.html`; `grep -o '<h1>Perfpal Atlas</h1>'`; `grep -o 'data-atlas-answer="sim"'` | title `Perfpal Atlas — schema 1.9`, h1 `Perfpal Atlas`, strip present |
| Nav marks Atlas current, no self-link; no action teaser; no `#explorer` | `sed -n '/<nav aria-label="Artifacts">/,/<\/nav>/p' tests/golden/report/report.html`; `grep -c 'href="#explorer"'` | Atlas is `<span aria-current="page">`; 8 nav items; 0 `#explorer` links |
| Type contract measured in a browser (1280/1440/3072, DPR 1) | Playwright `getComputedStyle` probe (`capture.py`, `/var/tmp/opencode/h4-shots/captures.json`) | body 16 px; story chrome 13–14 px (narration title 15–18 px); inspector/S4 panels 13 px (all probed classes); drill body 16 px, table 13 px; findings/profile body 16 px |
| No horizontal overflow at 1280/1440/3072 | Playwright `scrollWidth == innerWidth` on report.html **and** all four drill/detail pages at all three widths | every page: 1280/1280, 1440/1440, 3072/3072 |
| No console/page errors | Playwright console capture, all widths/pages | `[]` |
| Legacy `#explorer` removed, charts stay on disk | `cargo test --locked` (`i4_annotations`, `key_views`, `atlas_parity`, `atlas_story`, `report_html` locks); `ls tests/golden/report/charts/*.svg` | full composition renders no `#explorer`/`figure.pz`; 8 overview stems + component pages still emitted |
| `report.md` §5 reframed, §2 coverage disclosure | `sed -n '/## 5. Visual evidence/,/## Appendix A/p' tests/golden/report/report.md`; `sed -n '/Coverage disclosure/,/## 3/p'` | title + one-line intro + 8 links + component table/detail + graph.dot + shortened coupling note; coverage table rows present |
| Hostile data escaped on the shipped answer strip | `cargo test --locked --test report_html sim_answer_strip_escapes_hostile_document_data` | passes |
| Deterministic / goldens regenerated | `PERFPAL_REGEN_GOLDEN=1 cargo test --locked --test p6_hardening regenerate_goldens`; `cargo test --locked` | 6 golden trees regenerated; comparator green |
| Format / lint / tests / licenses | `cargo fmt --all -- --check`; `cargo clippy --locked --all-targets -- -D warnings`; `cargo test --locked --offline`; `cargo deny check licenses` | all exit 0; `licenses ok` |
| Semantic tier | `cargo clippy --locked --all-targets --features semantic-clang -- -D warnings`; `PERFPAL_SEMANTIC_TESTS=1 cargo test --locked --offline --features semantic-clang` | exit 0 |
| Story gate | `python3 sim/verify.py` | `304/304 checks passed` |
| 3k scale gate | `bash sim/scale.sh` | `44/44 passed` (one cold-start timing retry; warm run green) |
| Full-composition 3k ≤ 524,288 B (R-pf-110) | `cargo test --locked --offline --test full_composition_budget -- --ignored --nocapture`; `docs/evidence/polish-report/H4/budget.txt` | **508,540 B**, headroom **15,748 B** ([budget.txt](budget.txt)) |
| Vision | `docs/evidence/polish-report/H4/VISION.md` — `@vision` at 1280/1440/3072 + supplementary panel captures | **PASS-WITH-NITS**, no blocking defect |
| No schema / dependency change | `git diff --stat Cargo.toml Cargo.lock docs/schema` | empty |

## Surfaces verified

- `tests/golden/report*/report.html` (shipped sim page), `report.md`, `findings-detail.html`,
  `profile-queue.html`, `atlas-weight.html`, `atlas-q2.html` across all six golden corpora.
- The full audit composition (`render_html_with_story`) is covered by the integration tests; it no
  longer carries `#explorer`, the resolver-tier caveat moved onto the `#map` page, and the eight
  chart files stay on disk and are linked from `report.md` §5.

## Notes

- The story's fixed-scale SVG artboard (node/edge labels, ~9–12 px user units) is intentionally
  unchanged: its user units scale with the viewBox (H2 decision), and enlarging them would break the
  node layout. Every HTML surface — page chrome, the file inspector overlay and the expanded
  whole-repo panel (scenes/profile/trust), and the failure-state cards — now renders at the 13 px
  floor (verified by computed style + vision captures). The standalone chart-set SVGs keep their
  chart-set-v1 metrics (documented exception in `report-format` §6).
- Golden `report.html` holds the sim page only; the 3k full-composition number is measured by the
  committed ignored test above.
