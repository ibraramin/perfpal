# Housekeeping session — small residuals bundle (2026-12-09)

**Status:** DONE 2026-12-09 (D-pf-301; H1 `a5ad70c`, H2 `de09473`, H3 `7ecc617`, H4 `be4b3fa` + closeout, local only — no push/tag. H5: 516,030 B ≤ 524,288 B, headroom 8,258 B, recorded in handoff/R-pf-110. H4 note: first gate run F5 flake 315/316, standalone 316/316, re-run PASS.)
**Owner:** orchestrator
**Risk tier:** R1 — local, reversible. **Blast radius:** shipped `report.html` header meta line (1 line of text), print CSS only, tests, one spec placement amendment. No schema/CLI/exit-code change. **Revert:** `git revert <housekeeping-commit>` per item, or pre-push `git reset --hard 4e97e3b` for the whole stack (local only until founder push go).

## 1. Objective

Clear every small open residual that needs no external trigger: M-17/M-02 spec reconciliation, the
panel-suggested test-hardening bundle, print-CSS explicitness, and a fresh sim gate transcript —
in one short session, one commit per item.

## 2. Precondition

Push or explicitly carry the local stack (`4e97e3b..f431aa8`, A-pf-103/125/133/138). Session starts
from pushed main, or from local HEAD if founder says carry.

## 3. Items (in order)

### H1 — M-17/M-02 reconciliation (spec vs shipped page)
Recon facts: `docs/specs/atlas-metrics.md:51` M-02 places reachable-files in "canvas footer + answer
line"; `:66` M-17 expects page-header scope counts incl. functions. Shipped page header today shows
files + findings only (no functions count); reachable % lives in the canvas footer only.
- **M-17 → implement:** add functions count (`doc.stats.functions` total) to the shipped page-header
  meta line. Files: `src/reporter/mod.rs` (`html_header`), goldens regen. Vision-check header line.
- **M-02 → amend spec:** placement becomes "canvas footer" only (answer strip stays one-line action per
  D-pf-284); edit `atlas-metrics.md` M-02 row + note in `docs/plans/atlas-build.md:38` follow-up closed.
- Decision checkpoint inside session is fine (both options pre-approved here); if functions count is not
  reachable at the header callsite without plumbing, fall back to spec-amend for M-17 too and record why.

### H2 — Test-hardening bundle (panel suggestions, all test-only)
1. Add `story.html` to artifact-matrix link-resolution page list (`tests/artifact_matrix.rs` ~695).
2. Pin `url(` (+ `@import` already?) in standalone-CSS banned list (`atlas_story_render` tests ~559).
3. Double-run byte-equality assert for `story.html` (mirror layout/report checks `pipeline_e2e` ~1242).
4. Combined `--story --story-html` invocation set assert (layout exactly once).
5. `verify.py`: assert aggregate `pointer-events="none"`; assert aggregate rects within stage bounds.
No production-code change expected; any failure found is a finding, not a license to weaken.

### H3 — Print CSS explicitness
`STORY_FLUID_CSS` has no `@media print` block: print inherits screen relocation + 100vh clamp
(R2-assessed not-broken). Make it deliberate: add explicit print rule (designer picks: caption order
restored above canvas in print, or documented caption-below). Files: `atlas_story_render.rs` (+goldens).
Vision: print-emulation screenshot of shipped page (python fixture).

### H4 — Fresh sim gate transcript
Post-commit: `bash sim/gate.sh` full run (now clean tree), commit regenerated
`docs/evidence/atlas-sim/GATE.txt` + checks.json/capped.png as-is. Replaces stale 2026-12-08 transcript.

### H5 — Budget recheck (informational, 2 min)
`cargo test --locked --test full_composition_budget -- --ignored --nocapture` → record headroom vs
524,288 B in handoff (R-pf-110). No action unless ceiling breached (then stop + report).

## 4. Gates (session DoD, all must pass)

- `cargo fmt --all -- --check` → 0
- `cargo clippy --locked --all-targets -- -D warnings` → 0
- `cargo test --locked` → 0 failed (count ≥1157)
- `python3 sim/verify.py` → all checks pass (313 baseline + any H2 additions)
- `bash sim/gate.sh` post-commit → exit 0 (clean tree by then)
- Vision: header line (H1) + print shot (H3) ACCEPTABLE-or-better
- Parallel panel ≥2 `@reviewer` + ≥2 `@requirements-reviewer` before closing; commit per item (H1..H4), state closeout last. **No push/tag without founder go.**

## 5. Signpost (paste into fresh session)

```
Perfpal, main @<HEAD>. Read state/session-state.json · state/handoff/latest.md · docs/activeContext.md · docs/NORTH-STAR.md, then execute docs/plans/housekeeping-2026-12-09.md (H1 M-17/M-02, H2 test hardening, H3 print CSS, H4 gate transcript, H5 budget recheck). One commit per item, panel before done, no push/tag without explicit go.
```

## 6. Weakest assumption + alternative

**Weakest:** M-17 functions count is trivially available at the header callsite. **Alternative:** if
plumbing costs more than a one-liner, amend M-17 placement like M-02 (spec-only) and record why —
never grow plumbing in a housekeeping session.
