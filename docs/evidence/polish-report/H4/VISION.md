# H4 vision gate — rewrite — 2026-12-08

Report: hyperfine fixture (`/var/tmp/opencode/h4-report-b/report.html`, schema 1.9), H4 worktree
(`ce743ac` + H4). Reviewer: `@vision`. Capture method: Playwright (pinned Chromium 1243, headless,
DPR 1), captures in `/var/tmp/opencode/h4-shots/`; script `capture.py` (regenerable). The shipped
`report.html` and the four drill/detail pages were captured; overflow/console metrics were measured
at 1280/1440/3072 (screenshots at 1440 for the subpages, all three widths for the report; the
subpage visual review is at 1440, their overflow/console checks at all three).

## Verdicts

| Capture | Verdict | Reason |
|---|---|---|
| `report-1280-top.png` | **PASS-WITH-NITS** | Atlas marker + one-line answer strip correct; PATH key value now single-line (nit fixed and re-checked). |
| `report-1280-story.png` | **PASS-WITH-NITS** | Full chrome, no overlap/clipping; 13 px floor visually satisfied. |
| `report-1440-top.png` | **PASS-WITH-NITS** | All surfaces present; PATH value single-line (fixed). |
| `report-1440-story.png` | **PASS-WITH-NITS** | Story complete and legible. |
| `report-3072-top.png` | **PASS** | No wrap/clipping; everything fits the viewport. |
| `report-3072-story.png` | **PASS-WITH-NITS** | Chrome intact; disclosure bar ~74% width, right disclaimer edge-flush. |
| `atlas-weight-1440-top.png` | **PASS-WITH-NITS** | Body/table legible; breadcrumb now aligned with the content column (fixed and re-checked). |
| `atlas-q2-1440-top.png` | **PASS-WITH-NITS** | DSM table legible; breadcrumb aligned (fixed). |
| `findings-detail-1440-top.png` | **PASS-WITH-NITS** | Legible, no clipping; location cells split long tokens (pre-existing table behavior, R-pf-109). |
| `profile-queue-1440-top.png` | **PASS-WITH-NITS** | Legible; location splits line numbers (pre-existing, R-pf-109). |

**Overall: PASS-WITH-NITS — no blocking visual defect.**

## Non-blocking nits (recorded)

- Location-cell token/number splits in findings-detail and profile-queue at 1440 — pre-existing
  table overflow behavior (R-pf-109); the `.table-scroll` escape hatch is unchanged.
- Header-pattern variance: findings/profile pages use the shared detail header; the two Atlas drills
  use the h1/h2 drill header. By design (H3).
- 3072 story disclosure bar ends at ~74% width and the right disclaimer is edge-flush; the story
  stage remains full-width per the H2 decision.
- The 13 px floor is confirmed visually; the exact computed sizes are recorded in `GATE.md` from the
  Playwright `getComputedStyle` probe (13–14 px chrome, 16 px body, 13 px drill tables).

## Supplementary — panel type floor (post-fix captures)

| Capture | Verdict | Reason |
|---|---|---|
| `report-1440-inspector.png` | **PASS-WITH-NITS** | 13 px text legible, no clipping/overlap; the `fan-out` header wrapped mid-word in the capture (fixed with `white-space:nowrap`); the table body below the capture boundary is scrollable in the panel. |
| `report-1440-s4-panel.png` | **PASS-WITH-NITS** | PROFILE QUEUE / TRUST ACCOUNTING columns align cleanly; scene-card detail lines are dense but not clipped or overlapping. |

## Fixes landed from the first pass

- Drill breadcrumb padding now aligns with the 72rem content column at every width (measured link
  left = h1 left: 80 px @1280, 160 px @1440, 976 px @3072). **Re-checked PASS** at 1440 for both
  drills (breadcrumb flush with the h1/content column, no new clipping).
- The story `#key-path` value is single-line with ellipsis instead of mid-word wrapping.
  **Re-checked PASS** at 1280 and 1440 (single line, ellipsis, no clipping/overlap).
- The inspector `th` headers stay on one line (`white-space:nowrap`).
