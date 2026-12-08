#!/usr/bin/env python3
"""Check every target in README.md — images, <video> src, poster, and links.

Badges are nested markdown (`[![alt](IMAGE)](LINK)`), so a naive regex records the image URL
where the link target should be and never checks LICENSE / rust-toolchain.toml. This parser
walks the links properly, then classifies each target: repo-relative (must exist), remote
(https/mailto — allowed, listed), or in-page anchor.

Usage: python3 docs/evidence/launch/check_links.py   # exit 1 if any repo-relative target is missing
"""
from __future__ import annotations

import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[3]
README = ROOT / "README.md"

IMAGE = re.compile(r"!\[[^\]]*\]\(([^)\s]+)")
NESTED = re.compile(r"\[!\[[^\]]*\]\(([^)\s]+)\)\]\(([^)\s]+)\)")
VIDEO = re.compile(r"<(?:video|img)[^>]*\bsrc=\"([^\"]+)\"")
POSTER = re.compile(r"\bposter=\"([^\"]+)\"")
LINK = re.compile(r"(?<!!)\[([^\]]*)\]\(([^)\s]+)\)")


def classify(kind: str, target: str) -> str:
    if target.startswith(("http://", "https://", "mailto:")):
        return f"REMOTE   {kind:10} {target}"
    if target.startswith("#"):
        return f"ANCHOR   {kind:10} {target}"
    path = target.split("#")[0]
    ok = (ROOT / path).exists()
    return f"{'OK      ' if ok else 'MISSING '} {kind:10} {path}"


def main() -> None:
    text = README.read_text()
    rows: list[str] = []

    # Images and their wrapping link targets (badges), consumed as a pair.
    nested = {(img, link) for img, link in NESTED.findall(text)}
    for img, link in sorted(nested):
        rows.append(classify("badge-img", img))
        rows.append(classify("badge-link", link))
    seen = {n[0] for n in nested}
    for img in IMAGE.findall(text):
        if img not in seen:
            rows.append(classify("image", img))
    for src in VIDEO.findall(text):
        rows.append(classify("media-src", src))
    for p in POSTER.findall(text):
        rows.append(classify("poster", p))
    for _, link in LINK.findall(text):
        if not any(link == l for _, l in nested) and link not in seen:
            rows.append(classify("link", link))

    for r in rows:
        print(r)
    miss = [r for r in rows if r.startswith("MISSING")]
    print(
        f"\n{len(rows)} targets: {len(rows) - len(miss)} ok/remote/anchor, "
        f"{len(miss)} missing, "
        f"{sum(1 for r in rows if r.startswith('REMOTE'))} remote, "
        f"{sum(1 for r in rows if r.startswith('ANCHOR'))} anchor(s)"
    )
    sys.exit(1 if miss else 0)


if __name__ == "__main__":
    main()
