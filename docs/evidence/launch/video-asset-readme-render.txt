# Markdown API render - whole README.md (redacted assertions)
# Command: gh api -X POST /markdown -f text="$(cat README.md)" -f mode=gfm -f context=ibraramin/perfpal
# Run against README.md at commit 47411f0 (D-pf-290); signed JWT URLs redacted (they expire).

video_tag: true
filename_perfpal-launch.mp4: true
asset_uuid_present: true
poster_fallback_present: true
gif_fallback_present: true
repo_mp4_link_present: true
relative_video_tag_absent: true

VIDEO_TAG_HEAD_REDACTED:
<video src="https://private-user-images.githubusercontent.com/84863112/734593471-21b08792-54f8-48cd-9601-dee9512c9872.mp4?jwt=<REDACTED-SIGNED-URL-TRUNCATED>" data-canonical-src="https://private-user-images.githubusercontent.com/84863112/734593471-21b08792-54f8-48cd-9601-dee9512c9872.mp4?jwt=<REDACTED-SIGNED-URL-TRUNCATED>" controls="controls" muted="muted" class="d-block rounded-bottom-2 border-top width-fit" style="max-height:640px; min-height: 200px">
