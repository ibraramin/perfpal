#!/usr/bin/env python3
"""9-repo path-class audit for the V7 bench-inside-source-root rule.

The V7 change is a pure path classifier, so the old and new rules can be
compared over every file path in the nine I5 scan snapshots without rescanning.
This also cross-checks the Python replica against the three post-V7 Rust scans:
the replica must reproduce every `files[].path_class` value exactly.

Inputs (schema-1.6 snapshots; path lists are the scan snapshot):
  /home/shafin/Opencode/perfpal-test/out-i5-<repo>/metrics.json
  /home/shafin/Opencode/perfpal-test/out-v7-<repo>/metrics.json  (validation)

Output: classifier_audit_9repo.json (exit 1 on any replica mismatch).
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

TEST_ROOT = Path("/home/shafin/Opencode/perfpal-test")
OUT = Path(__file__).resolve().parent / "classifier_audit_9repo.json"
REPOS = ("alacritty", "bat", "cJSON", "click", "django", "hyperfine", "postgres", "rich", "tmux")
VALIDATION = ("tmux", "hyperfine", "cJSON")

TEST_SEGMENTS = {"test", "tests", "testing", "spec", "specs"}
EXAMPLE_SEGMENTS = {"example", "examples", "sample", "samples"}
BENCH_DIR_SEGMENTS = {"bench", "benches", "benchmark", "benchmarks"}
TOOLING_SEGMENTS = {"scripts", "tools", "ci", ".github"}
SOURCE_ROOT_SEGMENTS = {"src", "lib", "app", "pkg", "internal"}
FIXTURE_SEGMENTS = {"fixture", "fixtures", "testdata", "test-data", "test_data"}
GENERATED_SEGMENTS = {"generated", "gen", "dist", "build", "out", "target"}
VENDOR_SEGMENTS = {"vendor", "third_party", "third-party", "external", "deps", "node_modules"}


def is_test_segment(segment: str) -> bool:
    return (
        segment in TEST_SEGMENTS
        or (segment.startswith("test-") and segment not in FIXTURE_SEGMENTS)
        or segment.endswith("-test")
        or segment.endswith("-tests")
        or segment.endswith("-spec")
        or segment.endswith("-specs")
    )


def is_test_basename(basename: str) -> bool:
    return (
        basename.startswith("test_")
        or basename.startswith("test-")
        or "_test." in basename
        or ".test." in basename
        or "_spec." in basename
        or ".spec." in basename
        or "-spec." in basename
    )


def is_generated_basename(basename: str) -> bool:
    return ".generated." in basename or ".pb." in basename or basename.endswith("_pb2.py")


def has_tooling(segments: list[str]) -> bool:
    for index, segment in enumerate(segments):
        if segment not in TOOLING_SEGMENTS:
            continue
        under_src_bin = any(
            segments[pair] == "src" and segments[pair + 1] == "bin"
            for pair in range(index - 1)
        )
        if segment in {"scripts", "tools"} and under_src_bin:
            continue
        return True
    return False


def classify(path: str, new_rule: bool) -> str:
    lower = path.lower()
    segments = [segment for segment in lower.split("/") if segment]
    basename = segments[-1] if segments else ""
    if any(is_test_segment(segment) for segment in segments) or is_test_basename(basename):
        return "test"
    if any(segment in EXAMPLE_SEGMENTS for segment in segments):
        return "example"
    if new_rule:
        source_root = next(
            (i for i, segment in enumerate(segments) if segment in SOURCE_ROOT_SEGMENTS),
            None,
        )
        bench = (
            any(segment in BENCH_DIR_SEGMENTS for segment in segments[:source_root])
            if source_root is not None
            else any(segment in BENCH_DIR_SEGMENTS for segment in segments)
        )
        if has_tooling(segments) or bench:
            return "bench"
    elif any(segment in BENCH_DIR_SEGMENTS | TOOLING_SEGMENTS for segment in segments):
        return "bench"
    if any(segment in FIXTURE_SEGMENTS for segment in segments):
        return "fixture"
    if any(segment in GENERATED_SEGMENTS for segment in segments) or is_generated_basename(
        basename
    ):
        return "generated"
    if any(segment in VENDOR_SEGMENTS for segment in segments):
        return "vendor"
    return "production"


def paths(scan: Path) -> list[str]:
    data = json.loads((scan / "metrics.json").read_text(encoding="utf-8"))
    return [file["path"] for file in data["files"]]


def main() -> int:
    failures: list[str] = []
    validation = {}
    for repo in VALIDATION:
        actual = {
            file["path"]: file.get("path_class") or "unknown"
            for file in json.loads(
                (TEST_ROOT / f"out-v7-{repo}" / "metrics.json").read_text(encoding="utf-8")
            )["files"]
        }
        mismatches = [
            (path, expected, classify(path, new_rule=True))
            for path, expected in actual.items()
            if classify(path, new_rule=True) != expected
        ]
        validation[repo] = {"files": len(actual), "replica_mismatches": len(mismatches)}
        if mismatches:
            failures.append(f"{repo}: replica mismatch {mismatches[:5]}")

    audit = {}
    total_changes = 0
    for repo in REPOS:
        scan = TEST_ROOT / f"out-i5-{repo}"
        old = {path: classify(path, new_rule=False) for path in paths(scan)}
        new = {path: classify(path, new_rule=True) for path in paths(scan)}
        changes = [
            {"path": path, "old": old[path], "new": new[path]}
            for path in old
            if old[path] != new[path]
        ]
        total_changes += len(changes)
        audit[repo] = {
            "files": len(old),
            "changes": changes,
            "bench_under_source_root_after": sorted(
                path
                for path, klass in new.items()
                if klass == "bench"
                and any(
                    segment in SOURCE_ROOT_SEGMENTS
                    for segment in path.lower().split("/")[:-1]
                )
            ),
        }

    payload = {
        "_comment": "V7 9-repo path-class audit. Old vs new bench-inside-source-root rule.",
        "generated": "2026-12-08",
        "repos": list(REPOS),
        "validation_against_post_v7_rust_scans": validation,
        "total_changes": total_changes,
        "audit": audit,
        "failures": failures,
    }
    OUT.write_text(json.dumps(payload, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(f"replica validation: {validation}")
    print(f"changed paths across 9 repos: {total_changes}")
    for repo, row in audit.items():
        if row["changes"]:
            print(repo, row["changes"])
    if failures:
        for failure in failures:
            print("FAIL:", failure)
        return 1
    print("PASS: replica matches all three Rust scans; audit written.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
