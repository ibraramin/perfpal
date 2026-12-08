# Launch-film GitHub user-attachment asset

**Uploaded:** 2026-12-09 · **HTTP:** 201 Created · **Uploads (this record):** exactly one POST;
do not re-upload — reuse this URL (duplicates would orphan assets).

**Asset URL (bare, for README embedding):**

https://github.com/user-attachments/assets/21b08792-54f8-48cd-9601-dee9512c9872

## Provenance

| Field | Value |
|---|---|
| Source file | `docs/assets/perfpal-launch.mp4` |
| Size | 2,735,933 B |
| SHA-256 | `8d2d5aaf55fab93838ca18dc5b38bcdfc2f3c8e994a4f65659158d4fef1a0f9b` |
| ffprobe | H.264, 1920×1080, 30/1 fps, yuv420p, duration 24.000000 s, no audio stream |
| Endpoint | `POST https://uploads.github.com/user-attachments/assets?name=perfpal-launch.mp4&repository_id=1265726347` |
| Content-Type | `video/mp4` |
| Authorization | `Bearer $(gh auth token)` (token never recorded) |
| Raw response | [`user-attachments-upload.json`](user-attachments-upload.json) — `{"url": "https://github.com/user-attachments/assets/21b08792-54f8-48cd-9601-dee9512c9872"}` |

Context: founder decision D-pf-290 (2026-12-09) to embed the launch film on GitHub because the
README sanitizer drops a relative `<video src="docs/assets/…">`. The asset exists server-side now;
it becomes referenced by the README only after the founder-approved push (no push/tag in this task).

## Verification

- Markdown API (`POST /markdown`, mode `gfm`, `context=ibraramin/perfpal`) on the bare URL: renders a
  `<video>` player (see redacted transcript in `video-asset-render.txt`); without `context` the same URL
  renders as a plain link. A whole-README render with the repo context was also checked: `<video>`
  present, poster/GIF/repo-MP4 fallbacks intact, relative `<video>` gone.
- `python3 docs/evidence/launch/check_links.py`: 0 missing (repeated after the README edit).
