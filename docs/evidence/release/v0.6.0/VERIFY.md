# Release-asset verification — perfpal v0.6.0

**Verified:** 2026-12-10 · **Release:** [v0.6.0](https://github.com/ibraramin/perfpal/releases/tag/v0.6.0) ·
**Tag commit:** `008bb11` (annotated tag) · **Published:** 2026-12-10T09:12:39Z ·
**Workflow run:** `48511655023` (release.yml, exit 0)
**Scope:** post-publish verification of the v0.6.0 asset set + form. Founder go D-pf-313
(Pre-release form; proxy timed-read + vision dispositions accepted as known limitations).

## Verdict

**PASS.** **18/18** assets present with GitHub sha256 digests; release is a published
**Pre-release** (`isPrerelease=true`, `isDraft=false`); `releases/latest` still resolves to
**v0.1.0** (Latest untouched, per founder decision). Downloaded x86_64-musl binary:
per-file `.sha256` OK, aggregate `SHA256SUMS` entry OK, runs and reports
`perfpal 0.6.0 (metrics schema 1.9)`. SBOM job's no-copyleft assertion passed in-workflow.
Assets are checksum-only/unsigned, as at v0.5.1.

## Release metadata

| Field | Observed |
|---|---|
| Tag / name | `v0.6.0` / `perfpal v0.6.0` |
| Tag object → commit | annotated tag → `008bb111c06ad72bafee2aa78cb9ed9abac91afa` |
| State | `isDraft=false`, `isPrerelease=true` |
| Published | `2026-12-10T09:12:39Z` |
| Assets | **18** (6 binaries, 6 per-file `.sha256`, `SHA256SUMS`, SPDX SBOM, `THIRD-PARTY-NOTICES.md`, `EULA.md`, `PRIVACY.md`, `LICENSE`) |
| Latest release | `v0.1.0` (unchanged) |
| Signing | checksum-only; no signature asset |

API snapshot: [`release.json`](release.json) · aggregate manifest: [`SHA256SUMS.txt`](SHA256SUMS.txt) ·
release gates: `docs/evidence/v0.6-r5/gates-0.6.0.txt` · panel: R1/R2/Q1 APPROVED, Q2 closed,
fresh confirmation APPROVED (this session).
