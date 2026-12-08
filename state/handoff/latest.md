# Handoff — v0.5.1 release-asset verification + Windows runbook (2026-12-09)

**Updated:** 2026-12-09
**Repo:** `Perfpal` (repo root; `main`)
**Session:** launch/release follow-ups (`A-pf-137`) — verification + docs only
**Verdicts:** release-asset verification **PASS** · cross-platform runbook **PASS** · panel round 1
**CHANGES_REQUESTED → fixed** (R1/R2/Q2; Q1 approved) · round 2 **APPROVED** (R1/R2/Q2 + fresh R3;
final `Latest`-assertion delta **APPROVED**)

## Objective

Close the remaining `A-pf-137` verification work without touching the release or the product: verify
the **published** v0.5.1 asset set from a downloader's perspective, re-run the periodic
Windows/Wine cross-platform runbook, and surface the optional MP4-hosting decision.

## Phase / plan

- No new plan: `A-pf-137` follow-up (launch/release track). `launch-demo-readme` remains **implemented**
  and its panel stays closed; this session re-ran only the release/runbook checks.
- Starting HEAD: `aa2b76a` (47 commits ahead of `origin/main`; tags `v0.1.0`, `v0.5.1`,
  `perfpal-v0.5.0-structural`).

## Verification (claim → evidence)

| Claim | Command | Observed result | Exit |
|---|---|---|---|
| Published set is exactly 18 assets | `gh release view v0.5.1 --json assets`; `gh release download v0.5.1` | 18 files; 0 missing, 0 extra | 0 |
| Release is a published prerelease, not Latest | `gh release view`; `gh release list` | `isDraft=false`, `isPrerelease=true`; `v0.1.0` is Latest | 0 |
| GitHub API digests match downloaded bytes | per-asset `sha256:` digest vs local SHA-256 | **18/18 YES** | 0 |
| Aggregate manifest verifies | `(cd $D && sha256sum -c SHA256SUMS)` | **6/6 OK** | 0 |
| Per-file checksums verify and agree | `sha256sum -c ./*.sha256`; cross-check hashes | **6/6 OK**; all equal `SHA256SUMS` | 0 |
| Legal bundle is the tagged content | `sha256sum` vs `git show v0.5.1:<file>` | EULA/PRIVACY/LICENSE **3/3 match** | 0 |
| Revised repro block is executable and passes | `bash` on the verbatim `VERIFY.md` block | fresh `mktemp` download; exit **0** (`repro-run.txt`) | 0 |
| SBOM is complete/licensed/GPL-free | SPDX JSON parse + lock diff | **57** packages; **0** unlicensed; **0** GPL/copyleft; 3 lock-only entries are tree-sitter build-only `cc` chain | 0 |
| Notices are GPL-free | `grep -ciE 'GPL\|copyleft'` (raw-source table escape; the shell pattern is `GPL|copyleft`) | **0** matches; 71,955 B; includes `cc 1.4.4` | 0 |
| Published Linux binaries run | `--version` | musl + gnu: `perfpal 0.5.1 (metrics schema 1.9)` | 0 |
| Published musl binary scans end-to-end | `perfpal-x86_64-unknown-linux-musl --output … examples-python` | **20 files / 29 findings**; `report.html`, `metrics.json`, `agent-report.md`, `agent-actions.json` written; schema 1.9 | 0 |
| Unknown platforms match declared formats | `file perfpal-*` | ELF x86-64 static/PIE, ELF aarch64 static, 2× Mach-O, PE32+ x86-64 | 0 |
| Windows/Wine runbook passes | `scripts/verify-windows-compat.sh` | windows-gnu all-targets + release build; Wine 11.23; `metrics.json` identical to Linux modulo provenance | 0 |
| Product gate untouched | `cargo fmt --all -- --check`; `cargo test --locked`; `git diff --check` | fmt clean; **75 suites / 1147 passed / 0 failed**; diff clean | 0 |
| Film master intact (prior gate carried forward) | `ffprobe`; `ffmpeg -v error … -f null -` | 24.000000 s, 1920×1080, 30/1, h264, yuv420p, one video stream; `DECODE_OK` | 0 |
| README + safe area (prior gate carried forward) | `python3 docs/evidence/launch/check_links.py`; `python3 docs/evidence/launch/film/audit_layout.py` | **39 targets, 0 missing**; audit **PASS** | 0 |
| No release mutation / push / tag | all commands read-only; `git log origin/main..main`; `git tag --list`; `gh release view`; `gh api …/releases/latest` | release unchanged (prerelease, 18 assets, Latest=`v0.1.0`); **48 commits ahead** at `c769c3b`; tags unchanged — see `docs/evidence/release/v0.5.1/no-push-tag.txt` | 0 |

Raw evidence: `docs/evidence/release/v0.5.1/` (`VERIFY.md`, `release.json`, `release-list.txt`,
`SHA256SUMS.txt`, `api-digests.txt`, `spdx-summary.txt`, `binary-smoke.txt`, `e2e-scan.txt`,
`repro-run.txt`, `no-push-tag.txt`) and `docs/evidence/cross-platform/2026-12-09-run.txt`.

## Deliverables

- `docs/evidence/release/v0.5.1/` — release-asset verification record + raw evidence (new).
- `docs/evidence/cross-platform/2026-12-09-run.txt` — runbook transcript (new).
- `docs/cross-platform-verification.md` — new run-log row for `aa2b76a`, Wine 11.23 (periodic re-run).
- `CHANGELOG.md` — one `[Unreleased] ### Changed` entry (verification/docs only).
- `state/session-state.json`, `docs/activeContext.md`, this handoff.

## Decisions (live)

- `D-pf-289` — release-asset verification + Windows/Wine runbook pass (no release mutation).
  (Full text: hot state; cold ledger if demoted later.)

## Observations (non-blocking)

1. **Checksum-only at v0.5.1.** No minisign/signature asset; the founder waived signing for this
   release (documented in `release.yml`). Re-introducing it needs the signing secrets + a restored
   verification step before a future tag.
2. **SBOM is artifact-scoped.** It covers the 57 shipped packages and omits the build-only `cc` chain
   (`cc`, `find-msvc-tools`, `shlex`); the full lock is still covered by `cargo deny check licenses`.
3. **Windows checksum filename.** `perfpal-x86_64-pc-windows-msvc.sha256` hashes the `.exe`; this is
   the workflow's target-suffixed naming, and `sha256sum -c` passes.
4. **Not executed locally:** macOS, Windows MSVC and Linux-aarch64 assets (no host/runtime). Integrity
   is covered by two checksum layers + GitHub's per-asset digest; `file` confirms the formats. The Wine
   runbook covers the windows-gnu source build, not the MSVC release artifact.

## Founder decisions still open

1. **MP4 hosting.** Keep the shipped poster + GIF + direct repository links (recommended for v0.5.1);
   optionally attach `perfpal-launch.mp4` to the **next** release for a stable download URL; an
   external host is only worth it if an embeddable player/distribution reach is wanted.
2. **CLI table.** Keep the compact CLI flag/exit-code table under Quickstart (recommended — documents
   shipped behaviour) or trim it.

## Risks (open)

- `R-pf-109` (low) — H3 visual nits; no functional impact.
- `R-pf-110` (low) — 3k full-composition `report.html` 508,568 B; 15,720 B headroom.

## Blockers

- n/a

## Next actions

1. `A-pf-137` — remaining: the optional MP4 hosting decision. No push/tag or release mutation without
   founder go.
2. Deferred: `A-pf-136`, `A-pf-103`, `A-pf-125`, `A-pf-133`.

## Panel trail

- **Round 1 (2 `@reviewer` + 2 `@requirements-reviewer`, parallel):** R1 **CHANGES_REQUESTED** — the
  legal-bundle loop could false-pass and the digest script printed `18/18` without asserting the
  count; R2 **CHANGES_REQUESTED** — the handoff repo line carried an absolute home path; Q1
  **APPROVED** — all three items present, deferred holds untouched; Q2 **CHANGES_REQUESTED** — the
  repro block's legal loop, SPDX/notices comment and digest paths needed hardening, and the runbook
  header/`Latest` snapshot were unproven.
- **Fixes:** per-file legal failure + `MATCH` echo; `len(assets)==18` assert and `$D` argv; SPDX root +
  notices assertions; `set -euo pipefail` + fresh `mktemp` + cwd note; `chmod +x` (the first verbatim
  run caught GitHub's missing exec bit, exit 126); `Latest` hard assertion; home path removed; volatile
  `downloadCount` note; single-binary `.sha256` guidance; `release-list.txt` + `repro-run.txt`
  evidence; transcript provenance note.
- **Round 2 (confirmation):** R1 **APPROVED**; R2 **APPROVED**; Q2 **APPROVED**; fresh R3
  **APPROVED**. The final `Latest`-assertion delta and regenerated transcript were re-confirmed by the
  fresh lane.

## Commits (this session)

- `c769c3b` — docs(release): verify the v0.5.1 asset set and re-run the Windows runbook
- EOL commit — docs(state): release-verification handoff closeout

**Resume in a fresh session:** `A-pf-137` remaining (MP4 hosting decision), last commit on `main`;
no push/tag.
