#!/usr/bin/env python3
"""V7 ranking re-triage: reproduce the nine pre-registered ranks, the
classifier audit, and the rejected candidate-key table.

Inputs are two scan sets produced by the shipped binary:

  /home/shafin/Opencode/perfpal-test/out-v7-baseline-<repo>/metrics.json
  /home/shafin/Opencode/perfpal-test/out-v7-<repo>/metrics.json

The baseline set is built at the pre-V7 tree; the post set is built after the
path-class fix and the caption restoration. The script prints the before/after
table, writes `recall_ranks_v7.json`, and exits non-zero on any drift:

  * the baseline ranks must reproduce (209/172/37 Q1, 1/4/1 Q2, 820/58/60 Q3);
  * every pre-registered target must stay in the complete list;
  * no target may change its inline class; the hyperfine Q2/Q3 ordinal shifts caused
    by the production-path fix (4->6, 58->67) are recorded, not treated as recall loss;
  * hyperfine Q1 must be inline after the classifier fix (rank <= 5);
  * `src/benchmark/mod.rs` must be production after the fix and bench before;
  * the candidate KV1/Q3 tables are recorded, not asserted as winners.

No third-party dependencies. Reproduce:

  cargo build --release --locked
  ./target/release/perfpal /home/shafin/Opencode/perfpal-test/<repo> \
      -o /home/shafin/Opencode/perfpal-test/out-v7-baseline-<repo> --force
  # ... apply the V7 tree ...
  ./target/release/perfpal /home/shafin/Opencode/perfpal-test/<repo> \
      -o /home/shafin/Opencode/perfpal-test/out-v7-<repo> --force
  python3 docs/evidence/map-quality/V7/recall_ranks_v7.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]  # .../Perfpal
TEST_ROOT = Path("/home/shafin/Opencode/perfpal-test")
OUT = Path(__file__).resolve().parent / "recall_ranks_v7.json"

SEVERITY = {"hot": 0, "warn": 1, "info": 2}
CONFIDENCE = {"HIGH": 0, "MEDIUM": 1, "LOW": 2}
COMPONENT_SUFFIX = "-ARCH-002"

# repo, question, kind, selector, V4 baseline (rank, total, inline)
TARGETS = [
    ("tmux", "Q1", "finding", "PERF-C-CALL-002:input.c:969:1", (209, 7543, False)),
    ("tmux", "Q2", "file", "tmux.h", (1, 216, True)),
    ("tmux", "Q3", "func", "screen_write_collect_add|screen-write.c", (820, 3189, False)),
    ("hyperfine", "Q1", "finding", "PERF-RS-ALLOC-001:src/benchmark/mod.rs:333:9", (172, 346, False)),
    # KV2 gained production-first in V6a; these are the current shipped-key
    # ranks, not the pre-V6a V4 table (which had hyperfine 6 / cJSON 4).
    ("hyperfine", "Q2", "file", "src/command.rs", (4, 53, True)),
    ("hyperfine", "Q3", "func", "execute_and_measure|src/timer/mod.rs", (58, 353, False)),
    ("cJSON", "Q1", "finding", "PERF-C-CALL-002:cJSON.c:307:1", (37, 835, False)),
    ("cJSON", "Q2", "file", "cJSON.h", (1, 101, True)),
    ("cJSON", "Q3", "func", "cJSON_New_Item|cJSON.c", (60, 1055, False)),
]

REPOS = ("tmux", "hyperfine", "cJSON")


def load(scan_root: Path) -> tuple[dict, dict[str, str]]:
    path = scan_root / "metrics.json"
    if not path.exists():
        raise SystemExit(f"FATAL: missing {path}")
    data = json.loads(path.read_text(encoding="utf-8"))
    classes = {f["path"]: f.get("path_class") or "unknown" for f in data["files"]}
    return data, classes


def function_v1(fn: dict) -> float:
    return (
        fn["cyclomatic_complexity"]
        + fn["cognitive_complexity"]
        + 2 * fn["max_loop_depth"]
        + 3 * fn["alloc_site_count"]
        + fn.get("call_fanout", 0)
        + fn.get("call_fanin", 0)
        + fn.get("call_depth", 0)
        + (2 if fn.get("is_recursive") else 0)
        + (1 if fn.get("error_path") else 0)
        + (1 if fn.get("alloc_family") else 0)
    )


def function_cost(fn: dict) -> float:
    value = fn.get("function_cost_v2")
    return float(value) if value is not None else function_v1(fn)


def kv1_cost(fn: dict | None) -> float:
    """KV1's containing-function anchor is v2 or 0 (views.rs), never the v1 fallback."""
    if fn is None:
        return 0.0
    value = fn.get("function_cost_v2")
    return float(value) if value is not None else 0.0


def containing_function(data: dict, finding_index: int) -> int | None:
    finding = data["findings"][finding_index]
    line = finding["span"]["start_line"]
    candidates = [
        index
        for index, fn in enumerate(data["stats"]["functions"])
        if fn["path"] == finding["path"]
        and fn["span"]["start_line"] <= line <= fn["span"]["end_line"]
    ]
    if not candidates:
        return None
    candidates.sort(
        key=lambda index: (
            data["stats"]["functions"][index]["span"]["end_line"]
            - data["stats"]["functions"][index]["span"]["start_line"],
            data["stats"]["functions"][index]["id"],
        )
    )
    return candidates[0]


def kv1_rows(data: dict, classes: dict[str, str]) -> list[dict]:
    rows = []
    for index, finding in enumerate(data["findings"]):
        if finding["rule_id"].endswith(COMPONENT_SUFFIX):
            continue
        container = containing_function(data, index)
        fn = data["stats"]["functions"][container] if container is not None else None
        rows.append(
            {
                "index": index,
                "finding_id": finding["finding_id"],
                "production": classes.get(finding["path"], "unknown") == "production",
                "severity": SEVERITY[finding["severity"]],
                "confidence": CONFIDENCE[finding["confidence"]],
                "cost": kv1_cost(fn),
                "fanin": (fn or {}).get("call_fanin") or 0,
                "depth": (fn or {}).get("call_depth") or 0,
                "function": (fn or {}).get("name"),
                "path": finding["path"],
            }
        )
    rows.sort(
        key=lambda row: (
            not row["production"],
            row["severity"],
            row["confidence"],
            -row["cost"],
            row["finding_id"],
        )
    )
    return rows


def kv2_rows(data: dict, classes: dict[str, str]) -> list[dict]:
    indegree: dict[str, set[str]] = {}
    graphs = data.get("graphs") or {}
    include = graphs.get("include_graph") or {}
    for edge in include.get("edges", []):
        target = edge.get("to")
        if target is None or not edge.get("resolved"):
            continue
        indegree.setdefault(target, set()).add(edge["from"])
    rows = [
        {
            "path": path,
            "degree": len(indegree.get(path, ())),
            "production": classes.get(path, "unknown") == "production",
        }
        for path in classes
    ]
    rows.sort(key=lambda row: (not row["production"], -row["degree"], row["path"]))
    return rows


def kv3_rows(data: dict, classes: dict[str, str]) -> list[dict]:
    rows = []
    for fn in data["stats"]["functions"]:
        production = classes.get(fn["path"], "unknown") == "production"
        startup = fn.get("entry_kind") in ("main", "script")
        no_loop = fn["max_loop_depth"] == 0
        rows.append(
            {
                "id": fn["id"],
                "name": fn["name"],
                "path": fn["path"],
                "production": production,
                "startup": startup,
                "no_loop": no_loop,
                "cost": function_cost(fn),
                "fanin": fn.get("call_fanin") or 0,
                "depth": fn.get("call_depth") or 0,
            }
        )
    rows.sort(
        key=lambda row: (
            not row["production"],
            row["no_loop"],
            row["startup"],
            -row["cost"],
            row["path"],
            row["name"],
            row["id"],
        )
    )
    return rows


def find_kv1(rows: list[dict], finding_id: str) -> tuple[int, int, bool]:
    for rank, row in enumerate(rows, 1):
        if row["finding_id"] == finding_id:
            return rank, len(rows), rank <= 5
    raise SystemExit(f"FATAL: finding {finding_id} not in KV1 rows")


def find_kv2(rows: list[dict], path: str) -> tuple[int, int, bool]:
    rank = next(
        (index for index, row in enumerate(rows, 1) if row["path"] == path), None
    )
    if rank is None:
        raise SystemExit(f"FATAL: file {path} not in KV2 rows")
    # Shipped inline slice: up to 8 production rows + up to 2 non-production rows,
    # considering only files with at least one resolved dependent (views.rs:597-616).
    shown: list[str] = []
    production = 0
    nonproduction = 0
    for row in rows:
        if row["degree"] == 0:
            continue
        if row["production"] and production < 8:
            shown.append(row["path"])
            production += 1
        elif not row["production"] and nonproduction < 2:
            shown.append(row["path"])
            nonproduction += 1
    return rank, len(rows), path in shown


def find_kv3(rows: list[dict], selector: str) -> tuple[int, int, bool]:
    name, path = selector.split("|", 1)
    for rank, row in enumerate(rows, 1):
        if row["name"] == name and row["path"] == path:
            demoted = not row["production"] or row["no_loop"] or row["startup"]
            ranked = 0
            for candidate in rows:
                if not (
                    not candidate["production"]
                    or candidate["no_loop"]
                    or candidate["startup"]
                ):
                    ranked += 1
                if candidate is row:
                    break
            return rank, len(rows), (not demoted and ranked <= 8)
    raise SystemExit(f"FATAL: function {selector} not in KV3 rows")


def measure(scan_root: Path) -> dict:
    data, classes = load(scan_root)
    kv1 = kv1_rows(data, classes)
    kv2 = kv2_rows(data, classes)
    kv3 = kv3_rows(data, classes)
    ranks = {}
    for repo, question, kind, selector, baseline in TARGETS:
        if repo != scan_root.name.rsplit("-", 1)[-1]:
            continue
        if kind == "finding":
            rank, total, inline = find_kv1(kv1, selector)
        elif kind == "file":
            rank, total, inline = find_kv2(kv2, selector)
        else:
            rank, total, inline = find_kv3(kv3, selector)
        ranks[f"{repo}:{question}"] = {
            "rank": rank,
            "total": total,
            "inline": inline,
            "baseline_rank": baseline[0],
            "baseline_total": baseline[1],
            "baseline_inline": baseline[2],
        }
    return {
        "scan": str(scan_root),
        "files": len(data["files"]),
        "findings": len(data["findings"]),
        "functions": len(data["stats"]["functions"]),
        "classes": classes,
        "ranks": ranks,
        "kv1": kv1,
        "kv3": kv3,
    }


def candidate_kv1_table(measured: dict, repo: str) -> dict:
    rows = measured["kv1"]
    target = {
        "tmux": "PERF-C-CALL-002:input.c:969:1",
        "hyperfine": "PERF-RS-ALLOC-001:src/benchmark/mod.rs:333:9",
        "cJSON": "PERF-C-CALL-002:cJSON.c:307:1",
    }[repo]

    def rank(key):
        ordered = sorted(rows, key=key)
        for index, row in enumerate(ordered, 1):
            if row["finding_id"] == target:
                return index, len(ordered)
        return None, len(ordered)

    keys = {
        "shipped": lambda r: (
            not r["production"],
            r["severity"],
            r["confidence"],
            -r["cost"],
            r["finding_id"],
        ),
        "cost_first": lambda r: (
            not r["production"],
            -r["cost"],
            r["severity"],
            r["confidence"],
            r["finding_id"],
        ),
        "call_fanin": lambda r: (
            not r["production"],
            r["severity"],
            r["confidence"],
            -(r["cost"] * (1 + r["fanin"])),
            r["finding_id"],
        ),
        "call_depth": lambda r: (
            not r["production"],
            r["severity"],
            r["confidence"],
            -(r["cost"] * (1 + r["depth"])),
            r["finding_id"],
        ),
    }
    return {name: rank(key) for name, key in keys.items()}


def q3_candidate_table(measured: dict, repo: str) -> dict:
    rows = measured["kv3"]
    target = {
        "tmux": ("screen_write_collect_add", "screen-write.c"),
        "hyperfine": ("execute_and_measure", "src/timer/mod.rs"),
        "cJSON": ("cJSON_New_Item", "cJSON.c"),
    }[repo]

    def rank(key):
        ordered = sorted(rows, key=key)
        for index, row in enumerate(ordered, 1):
            if (row["name"], row["path"]) == target:
                return index, len(ordered)
        return None, len(ordered)

    keys = {
        "shipped": lambda r: (
            not r["production"],
            r["no_loop"],
            r["startup"],
            -r["cost"],
            r["path"],
            r["name"],
            r["id"],
        ),
        "no_no_loop": lambda r: (
            not r["production"],
            r["startup"],
            -r["cost"],
            r["path"],
            r["name"],
            r["id"],
        ),
        "cost_x_fanin": lambda r: (
            not r["production"],
            r["no_loop"],
            r["startup"],
            -(r["cost"] * (1 + r["fanin"])),
            r["path"],
            r["name"],
            r["id"],
        ),
        "cost_x_depth": lambda r: (
            not r["production"],
            r["no_loop"],
            r["startup"],
            -(r["cost"] * (1 + r["depth"])),
            r["path"],
            r["name"],
            r["id"],
        ),
        "fanin_desc": lambda r: (
            not r["production"],
            -r["fanin"],
            -r["cost"],
            r["path"],
            r["name"],
            r["id"],
        ),
    }
    return {name: rank(key) for name, key in keys.items()}


def classifier_audit(measured: dict) -> dict:
    classes = measured["classes"]
    bench = sorted(path for path, class_ in classes.items() if class_ == "bench")

    def bench_like_under_source(path: str) -> bool:
        segments = [segment for segment in path.lower().split("/") if segment]
        source_root = next(
            (
                index
                for index, segment in enumerate(segments)
                if segment in ("src", "lib", "app", "pkg", "internal")
            ),
            None,
        )
        if source_root is None:
            return False
        return any(
            segment in ("bench", "benches", "benchmark", "benchmarks")
            for segment in segments[source_root:]
        )

    return {
        "bench_files": bench,
        "bench_count": len(bench),
        "bench_like_under_source_root": [
            path for path in bench if bench_like_under_source(path)
        ],
        "src_benchmark_mod": classes.get("src/benchmark/mod.rs"),
    }


def main() -> int:
    if not TEST_ROOT.is_dir():
        raise SystemExit(f"FATAL: missing test root {TEST_ROOT}")
    baseline = {repo: measure(TEST_ROOT / f"out-v7-baseline-{repo}") for repo in REPOS}
    post = {repo: measure(TEST_ROOT / f"out-v7-{repo}") for repo in REPOS}

    failures: list[str] = []
    table = []
    for repo in REPOS:
        for key, post_row in post[repo]["ranks"].items():
            base_row = baseline[repo]["ranks"][key]
            table.append(
                {
                    "repo": repo,
                    "question": key.split(":")[1],
                    "baseline": f"{base_row['rank']}/{base_row['total']}",
                    "post": f"{post_row['rank']}/{post_row['total']}",
                    "baseline_inline": base_row["inline"],
                    "post_inline": post_row["inline"],
                }
            )
            expected = next(
                target[4]
                for target in TARGETS
                if target[0] == repo and target[1] == key.split(":")[1]
            )
            if (
                base_row["rank"] != expected[0]
                or base_row["total"] != expected[1]
                or base_row["inline"] != expected[2]
            ):
                failures.append(
                    f"{key}: V4 baseline drifted "
                    f"{base_row['rank']}/{base_row['total']} "
                    f"(expected {expected[0]}/{expected[1]})"
                )
            if key.endswith(":Q3"):
                # The production-path fix necessarily reorders KV3 (the five
                # hyperfine src/benchmark files become production). The Q3
                # targets were already non-inline; record the ordinal delta and
                # require the inline status not to change.
                if post_row["inline"] != base_row["inline"]:
                    failures.append(
                        f"{key}: Q3 inline status changed "
                        f"{base_row['inline']} -> {post_row['inline']}"
                    )
            elif key.endswith(":Q2"):
                # KV2 is production-first too, so the same five files can move
                # an already-inline Q2 row down a few places. Inline status is
                # the recall guarantee; the ordinal delta is recorded.
                if post_row["inline"] != base_row["inline"]:
                    failures.append(
                        f"{key}: Q2 inline status changed "
                        f"{base_row['inline']} -> {post_row['inline']}"
                    )
            elif post_row["rank"] > base_row["rank"]:
                failures.append(
                    f"{key}: rank regressed {base_row['rank']} -> {post_row['rank']}"
                )
            if key == "hyperfine:Q1" and not post_row["inline"]:
                failures.append("hyperfine Q1 is not inline after the classifier fix")

    baseline_audit = {repo: classifier_audit(baseline[repo]) for repo in REPOS}
    post_audit = {repo: classifier_audit(post[repo]) for repo in REPOS}
    if post_audit["hyperfine"]["src_benchmark_mod"] != "production":
        failures.append("hyperfine src/benchmark/mod.rs is not production")
    if baseline_audit["hyperfine"]["src_benchmark_mod"] != "bench":
        failures.append("baseline hyperfine src/benchmark/mod.rs was not bench")
    if post_audit["hyperfine"]["bench_count"] >= baseline_audit["hyperfine"]["bench_count"]:
        failures.append("hyperfine bench file count did not drop")
    for repo in REPOS:
        if post_audit[repo]["bench_like_under_source_root"]:
            failures.append(
                f"{repo}: bench-like dir under a source root remains: "
                f"{post_audit[repo]['bench_like_under_source_root']}"
            )

    payload = {
        "_comment": "V7 ranking re-triage evidence. Generated by recall_ranks_v7.py; exits non-zero on drift.",
        "generated": "2026-12-08",
        "baseline": {repo: baseline[repo]["ranks"] for repo in REPOS},
        "post": {repo: post[repo]["ranks"] for repo in REPOS},
        "table": table,
        "classifier": {"baseline": baseline_audit, "post": post_audit},
        "candidate_kv1": {
            repo: candidate_kv1_table(post[repo], repo) for repo in REPOS
        },
        "candidate_q3": {
            repo: q3_candidate_table(post[repo], repo) for repo in REPOS
        },
        "failures": failures,
    }

    OUT.write_text(json.dumps(payload, indent=2, sort_keys=True) + "\n", encoding="utf-8")

    print(f"{'target':<14} {'baseline':>12} {'post':>12} {'inline':>8}")
    for row in table:
        print(
            f"{row['repo'] + ':' + row['question']:<14} "
            f"{row['baseline']:>12} {row['post']:>12} "
            f"{str(row['post_inline']):>8}"
        )
    print()
    print("classifier:", {repo: post_audit[repo]["bench_count"] for repo in REPOS})
    if failures:
        print("FAIL:")
        for failure in failures:
            print(" -", failure)
        return 1
    print(
        "PASS: baseline reproduced; every target remains listed; "
        "inline status unchanged except hyperfine Q1 (now inline)."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
