//! H3 style + contract locks: heading hierarchy, the shared warm-paper shell,
//! hostile-input escaping, empty states, and Markdown table/encoding
//! conventions. Driven by a REAL pipeline run on `tests/fixtures/e2e`.

use std::collections::BTreeMap;
use std::ffi::OsString;
use std::fs;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

use perfpal::analyzer::{Confidence, Severity};
use perfpal::cli::run_with;
use perfpal::ir::{IncludeCounts, LocCounts, ParseStatus, ResolverTier, Span};
use perfpal::reporter::agent_report::{render_actions_json, render_markdown};
use perfpal::reporter::{
    render_findings_detail_html, render_html, render_profile_queue, render_profile_queue_html,
    render_report,
};
use perfpal::schema::{
    FileEntry, FindingEntry, FunctionStats, MetricsDocument, ParseHealthEntry, ScanInfo,
    StatsSection, ToolInfo,
};

// ---------------------------------------------------------------------------
// Pipeline harness
// ---------------------------------------------------------------------------

fn fixture_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("tests/fixtures/e2e")
}

fn temp_dir(tag: &str) -> PathBuf {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .expect("clock before epoch")
        .as_nanos();
    let dir = std::env::temp_dir().join(format!(
        "perfpal-style-{tag}-{}-{nanos}",
        std::process::id()
    ));
    fs::create_dir_all(&dir).expect("create temp dir");
    dir
}

fn run_pipeline(tag: &str) -> PathBuf {
    let root = temp_dir(tag);
    let out = root.join("perfpal-report");
    let argv: Vec<OsString> = [
        OsString::from("perfpal"),
        OsString::from("--output"),
        out.clone().into_os_string(),
        fixture_root().into_os_string(),
    ]
    .into_iter()
    .collect();
    assert_eq!(run_with(argv), 0, "pipeline run must succeed");
    out
}

// ---------------------------------------------------------------------------
// Heading helpers
// ---------------------------------------------------------------------------

/// `(level, line)` for every Markdown ATX heading.
fn md_headings(md: &str) -> Vec<(usize, &str)> {
    md.lines()
        .filter_map(|line| {
            let level = line.chars().take_while(|c| *c == '#').count();
            if level == 0 || level > 6 {
                return None;
            }
            let rest = &line[level..];
            if !rest.starts_with(' ') {
                return None;
            }
            Some((level, line))
        })
        .collect()
}

fn h2_lines(md: &str) -> Vec<&str> {
    md_headings(md)
        .into_iter()
        .filter(|(level, _)| *level == 2)
        .map(|(_, line)| line)
        .collect()
}

fn assert_no_level_skips(headings: &[(usize, &str)], artifact: &str) {
    assert!(!headings.is_empty(), "{artifact}: no headings");
    assert_eq!(headings[0].0, 1, "{artifact}: must start with an H1");
    for pair in headings.windows(2) {
        assert!(
            pair[1].0 <= pair[0].0 + 1,
            "{artifact}: heading level skip {} → {} ({})",
            pair[0].0,
            pair[1].0,
            pair[1].1
        );
    }
}

/// Heading levels in an HTML page, in document order.
fn html_heading_levels(html: &str) -> Vec<usize> {
    let mut levels = Vec::new();
    for n in 1..=4 {
        let pat = format!("<h{n}");
        let mut from = 0;
        while let Some(i) = html[from..].find(&pat) {
            levels.push((from + i, n));
            from += i + pat.len();
        }
    }
    levels.sort_unstable();
    levels.into_iter().map(|(_, n)| n).collect()
}

fn assert_html_hierarchy(html: &str, name: &str) {
    let levels = html_heading_levels(html);
    assert!(!levels.is_empty(), "{name}: no headings");
    assert_eq!(levels[0], 1, "{name}: must start with an H1");
    assert_eq!(
        levels[1], 2,
        "{name}: first heading after H1 must be H2 (found H{})",
        levels[1]
    );
    for pair in levels.windows(2) {
        assert!(
            pair[1] <= pair[0] + 1,
            "{name}: heading level skip H{} → H{}",
            pair[0],
            pair[1]
        );
    }
}

// ---------------------------------------------------------------------------
// 1. Heading order
// ---------------------------------------------------------------------------

#[test]
fn heading_order_report_md() {
    let out = run_pipeline("headings-md");
    let report = fs::read_to_string(out.join("report.md")).expect("report.md");
    let headings = md_headings(&report);
    assert_no_level_skips(&headings, "report.md");
    assert_eq!(
        h2_lines(&report),
        [
            "## 1. Executive summary",
            "## 2. Scan provenance & parse health",
            "## 3. Codebase statistics",
            "## 4. Findings",
            "## 5. Visual evidence (static charts)",
            "## Appendix A. Heuristic reference",
            "## Appendix B. How to read this report",
        ]
    );
    assert!(
        !report.contains("## Appendix C."),
        "Appendix C must be gone"
    );
    assert!(
        !headings.iter().any(|(_, line)| line.starts_with("#### ")),
        "report.md must not carry per-finding detail rows"
    );
}

#[test]
fn heading_order_profile_and_agent_markdown() {
    let out = run_pipeline("headings-other");
    let profile = fs::read_to_string(out.join("profile-queue.md")).expect("profile md");
    let profile_heads = md_headings(&profile);
    assert_no_level_skips(&profile_heads, "profile-queue.md");
    assert_eq!(profile_heads[0].1, "# Perfpal Profile Queue");
    assert_eq!(h2_lines(&profile), ["## Complete cost-ranked list"]);

    let agent = fs::read_to_string(out.join("agent-report.md")).expect("agent report");
    let agent_heads = md_headings(&agent);
    assert_no_level_skips(&agent_heads, "agent-report.md");
    assert_eq!(agent_heads[0].1, "# Perfpal Agent Report");
    assert_eq!(
        h2_lines(&agent),
        [
            "## How to use this report",
            "## Data quality",
            "## Start here — ranked actions",
            "## Action index by rule",
            "## Profile queue",
            "## What this scan cannot see",
        ]
    );
}

#[test]
fn heading_order_html_pages() {
    let out = run_pipeline("headings-html");
    for name in [
        "report.html",
        "findings-detail.html",
        "profile-queue.html",
        "atlas-weight.html",
        "atlas-q2.html",
    ] {
        let html = fs::read_to_string(out.join(name)).expect("page reads");
        assert_html_hierarchy(&html, name);
    }
}

// ---------------------------------------------------------------------------
// 2. Shared warm-paper shell
// ---------------------------------------------------------------------------

const PALETTE: [&str; 3] = ["#f4f1ea", "#202b35", "#7c2d12"];

fn head_html(html: &str) -> &str {
    let end = html.find("</head>").expect("head close");
    &html[..end]
}

fn head_css(html: &str) -> &str {
    let head = head_html(html);
    let start = head.find("<style>").expect("head style") + "<style>".len();
    let end = head[start..].find("</style>").expect("style close") + start;
    &head[start..end]
}

/// Selectors allowed to use monospace: code/pre plus path/label classes.
fn monospace_selector_allowed(selector: &str) -> bool {
    [
        "code",
        "pre",
        "kbd",
        "samp",
        ".mono",
        ".kv-loc",
        ".kv-fn",
        ".kv-anchor",
        ".kv-value",
    ]
    .iter()
    .any(|token| selector.contains(token))
}

#[test]
fn shared_warm_paper_shell_and_no_external_assets() {
    let out = run_pipeline("shell");
    for name in [
        "report.html",
        "findings-detail.html",
        "profile-queue.html",
        "atlas-weight.html",
        "atlas-q2.html",
    ] {
        let html = fs::read_to_string(out.join(name)).expect("page reads");
        for color in PALETTE {
            assert!(html.contains(color), "{name}: missing palette {color}");
        }
        assert!(
            html.contains("font-family:ui-sans-serif,system-ui"),
            "{name}: missing sans body stack"
        );
        assert!(
            !html.contains("rel=\"stylesheet\""),
            "{name}: external stylesheet found"
        );
        let head = head_html(&html);
        assert_eq!(
            head.matches("<style").count(),
            1,
            "{name}: exactly one head <style>"
        );
        // Monospace is reserved for code/pre/path classes.
        for rule in head_css(&html).split('}') {
            let Some((selector, decls)) = rule.split_once('{') else {
                continue;
            };
            if decls.contains("font-family") && decls.contains("monospace") {
                assert!(
                    monospace_selector_allowed(selector),
                    "{name}: monospace leaked into selector {selector:?}"
                );
            }
        }
    }

    // Script policy: v0.5.1 narrows the CLI report.html to the sim-only page
    // (inline story data + fixed story script = two); the pan/zoom
    // REPORT_SCRIPT belongs only to the full composition. Detail,
    // profile-queue, and drill pages stay script-free (the dead
    // findings-filter UI was removed).
    let report_html = fs::read_to_string(out.join("report.html")).expect("report.html");
    assert_eq!(report_html.matches("<script").count(), 2);
    assert_eq!(report_html.matches("</script>").count(), 2);
    for name in [
        "findings-detail.html",
        "profile-queue.html",
        "atlas-weight.html",
        "atlas-q2.html",
    ] {
        let html = fs::read_to_string(out.join(name)).expect("page reads");
        assert_eq!(html.matches("<script").count(), 0, "{name}: script-free");
    }
    for name in ["report.html", "findings-detail.html", "profile-queue.html"] {
        let html = fs::read_to_string(out.join(name)).expect("page");
        for needle in ["filter-bar", "filter-label", "filter-clear"] {
            assert!(
                !html.contains(needle),
                "{name}: dead filter control {needle} present"
            );
        }
    }
    for name in [
        "report.html",
        "findings-detail.html",
        "profile-queue.html",
        "atlas-weight.html",
        "atlas-q2.html",
    ] {
        let html = fs::read_to_string(out.join(name)).expect("page");
        assert!(
            !html.contains("<script src=") && !html.contains("<script src=\""),
            "{name}: external/script-src found"
        );
        let lower = html.to_ascii_lowercase();
        assert!(
            !lower.contains("src=\"http://") && !lower.contains("src=\"https://"),
            "{name}: remote script/image found"
        );
    }
}

// ---------------------------------------------------------------------------
// 3. Hostile-input escaping
// ---------------------------------------------------------------------------

fn loc(code: u32) -> LocCounts {
    LocCounts {
        code,
        comment: code / 10,
        blank: code / 20,
    }
}

fn ok_health() -> ParseHealthEntry {
    ParseHealthEntry {
        status: ParseStatus::Ok,
        error_regions: None,
        error_node_count: 0,
        resolver: None,
    }
}

fn file_entry(path: &str) -> FileEntry {
    FileEntry {
        path: path.to_string(),
        language: "c".to_string(),
        loc: loc(10),
        function_count: 1,
        global_var_count: 0,
        include_counts: IncludeCounts {
            quoted: 0,
            angle: 0,
        },
        parse_health: ok_health(),
        path_class: None,
    }
}

fn function_stats(path: &str, name: &str) -> FunctionStats {
    FunctionStats {
        id: format!("{path}#{name}#1:1"),
        name: name.to_string(),
        path: path.to_string(),
        span: Span::point(1, 1),
        param_count: 0,
        cyclomatic_complexity: 1,
        cognitive_complexity: 0,
        max_loop_depth: 0,
        loop_count: None,
        loop_body_loc: None,
        parse_health: None,
        alloc_sites_in_loops: None,
        io_site_count: None,
        io_sites_in_loops: None,
        resource_sites: Vec::new(),
        alloc_site_count: 0,
        length_lines: 1,
        call_fanout: None,
        call_fanin: None,
        call_depth: None,
        is_recursive: None,
        idiom_hash: None,
        error_path: None,
        alloc_family: None,
        cfg_gated: None,
        entry_kind: None,
        entry_confidence: None,
        reachable_from_entry: None,
        function_cost_v2: None,
        unknown_trip_loops: 0,
        trip_count_source: None,
        known_trip_value: None,
    }
}

const HOSTILE: &str = "evil\n# INJECT `|` <script>alert(1)</script>.c";
const HOSTILE_TITLE: &str = "Title\n# HEADING `|` <script>alert(1)</script>";
const HOSTILE_MSG: &str = "Message\n## BOOM | <script>alert(1)</script>";
const HOSTILE_SYMBOL: &str = "sym\n`| <script>alert(1)</script>";

fn hostile_doc() -> MetricsDocument {
    // A registered rule id is required (Appendix A looks the id up in the
    // frozen catalog); the hostile bytes ride in path/title/message/symbol.
    let rule_id = "PERF-C-ALLOC-001";
    let path = HOSTILE.to_string();
    MetricsDocument {
        schema_version: "1.9".to_string(),
        tool: ToolInfo {
            name: "perfpal".to_string(),
            version: env!("CARGO_PKG_VERSION").to_string(),
        },
        scan: ScanInfo {
            root_path: ".".to_string(),
            started_at: "2026-08-24T00:00:00Z".to_string(),
            duration_ms: Some(1),
            languages: vec!["c".to_string()],
            file_count: 1,
            loc_total: Some(loc(10)),
        },
        parse_health_summary: None,
        files: vec![file_entry(&path)],
        stats: StatsSection {
            functions: vec![function_stats(&path, HOSTILE_SYMBOL)],
            distributions: None,
        },
        findings: vec![FindingEntry {
            finding_id: format!("{rule_id}:{path}:1:1"),
            rule_id: rule_id.to_string(),
            title: HOSTILE_TITLE.to_string(),
            path,
            symbol: Some(HOSTILE_SYMBOL.to_string()),
            span: Span::point(1, 1),
            confidence: Confidence::High,
            severity: Severity::Hot,
            resolver_tier: ResolverTier::Syntactic,
            macro_suspect: true,
            error_node_overlap: true,
            threshold: None,
            message: HOSTILE_MSG.to_string(),
            evidence: {
                let mut m = BTreeMap::new();
                m.insert("key\n#".to_string(), "val|ue".to_string());
                m
            },
        }],
        graphs: None,
        components: None,
    }
}

/// Count Markdown table cells, ignoring `\|` escapes.
fn table_cells(line: &str) -> usize {
    let mut cells: usize = 0;
    let mut escaped = false;
    for c in line.chars() {
        if escaped {
            escaped = false;
            continue;
        }
        match c {
            '\\' => escaped = true,
            '|' => cells += 1,
            _ => {}
        }
    }
    cells.saturating_sub(1)
}

#[test]
fn hostile_input_is_neutralized_everywhere() {
    // Direct escaper checks (rule_id cannot be hostile in a full document:
    // Appendix A resolves the frozen catalog and panics on an unknown id).
    let rule = "PERF-C-X\n#|<script>/`";
    let escaped_rule = perfpal::reporter::escape_md(rule);
    assert!(!escaped_rule.contains('\n'));
    assert!(!escaped_rule.contains("<script>"));
    assert!(escaped_rule.contains("\\#"));
    assert!(escaped_rule.contains("\\|"));
    assert!(perfpal::reporter::escape_html(rule).contains("&lt;script&gt;"));

    let doc = hostile_doc();
    let report = render_report(&doc, &[]);
    assert!(!report.contains("<script>"), "report.md leaked raw script");
    assert!(!report.contains("\n# INJECT"), "report.md line injection");
    assert!(
        !report.contains("\n# HEADING"),
        "report.md heading injection"
    );
    assert!(report.contains("\\n"), "report.md must flatten newlines");
    assert!(
        !md_headings(&report)
            .iter()
            .any(|(_, l)| l.contains("INJECT"))
    );
    assert_eq!(report.matches("## Appendix C.").count(), 0);

    let profile = render_profile_queue(&doc);
    assert!(
        !profile.contains("<script>"),
        "profile-queue.md leaked raw script"
    );
    assert!(
        !profile.contains("\n## BOOM"),
        "profile-queue.md line injection"
    );
    // The profile table DOES render the hostile function name: it must be
    // escaped and stay on one physical line.
    let profile_row = profile
        .lines()
        .find(|line| line.starts_with("| 1 |"))
        .expect("hostile profile row");
    assert!(profile_row.contains("\\<script\\>"));
    assert!(!profile_row.contains("\n"));

    let agent = render_markdown(&doc);
    assert!(
        !agent.contains("<script>"),
        "agent-report.md leaked raw script"
    );

    let report_html = render_html(&doc, &[]);
    let detail = render_findings_detail_html(&doc);
    let profile_html = render_profile_queue_html(&doc);
    for (name, html) in [
        ("report.html", &report_html),
        ("findings-detail.html", &detail),
        ("profile-queue.html", &profile_html),
    ] {
        assert!(
            html.contains("&lt;script&gt;"),
            "{name}: hostile script must be HTML-escaped"
        );
        assert!(
            !html.contains("<script>alert(1)"),
            "{name}: executable script injection"
        );
    }
    // The hostile function name is escaped in the profile HTML too.
    let profile_row_start = profile_html.find("<tr id=").expect("profile row");
    let profile_row = &profile_html[profile_row_start..];
    let profile_row = &profile_row[..profile_row.find("</tr>").expect("row close")];
    assert!(profile_row.contains("&lt;script&gt;"));
    assert!(!profile_row.contains("<script>"));

    // The hostile finding row keeps its 11 columns.
    let row_start = detail.find("<tr id=\"finding-").expect("finding row");
    let row = &detail[row_start..];
    let row = &row[..row.find("</tr>").expect("row close")];
    assert_eq!(row.matches("<td").count(), 11);

    // Metrics JSON keeps the original bytes (values round-trip exactly).
    let json = serde_json::to_string(&doc).expect("doc serializes");
    let value: serde_json::Value = serde_json::from_str(&json).expect("json parses");
    assert_eq!(value["findings"][0]["path"], HOSTILE);
    assert_eq!(value["findings"][0]["title"], HOSTILE_TITLE);
    assert_eq!(value["findings"][0]["message"], HOSTILE_MSG);
    assert_eq!(value["findings"][0]["symbol"], HOSTILE_SYMBOL);
    assert!(json.contains("<script>alert(1)</script>"));

    // Markdown §4 table stays structurally intact (6 columns).
    let sec4 = report
        .split("## 4. Findings")
        .nth(1)
        .and_then(|rest| rest.split("## 5. Visual evidence (static charts)").next())
        .expect("§4 present");
    let table_lines: Vec<&str> = sec4.lines().filter(|l| l.starts_with('|')).collect();
    assert!(table_lines.len() >= 3);
    let expected = table_cells(table_lines[0]);
    assert_eq!(expected, 6);
    for line in &table_lines {
        assert_eq!(
            table_cells(line),
            expected,
            "ragged Markdown table row: {line}"
        );
    }
}

// ---------------------------------------------------------------------------
// 4. Empty states
// ---------------------------------------------------------------------------

fn empty_doc() -> MetricsDocument {
    MetricsDocument {
        schema_version: "1.9".to_string(),
        tool: ToolInfo {
            name: "perfpal".to_string(),
            version: env!("CARGO_PKG_VERSION").to_string(),
        },
        scan: ScanInfo {
            root_path: ".".to_string(),
            started_at: "2026-08-24T00:00:00Z".to_string(),
            duration_ms: Some(1),
            languages: vec!["c".to_string()],
            file_count: 0,
            loc_total: Some(loc(0)),
        },
        parse_health_summary: None,
        files: vec![],
        stats: StatsSection {
            functions: vec![],
            distributions: None,
        },
        findings: vec![],
        graphs: None,
        components: None,
    }
}

#[test]
fn empty_states_are_named_stubs() {
    let doc = empty_doc();
    let report = render_report(&doc, &[]);
    assert!(report.contains("No findings."));
    assert!(
        !report.contains("findings-detail.html"),
        "empty report must not point at detail"
    );

    let report_html = render_html(&doc, &[]);
    assert!(report_html.contains("No findings."));
    let detail = render_findings_detail_html(&doc);
    assert!(detail.contains("No findings."));

    let profile_md = render_profile_queue(&doc);
    assert!(profile_md.contains("No functions recorded."));
    assert!(profile_md.contains("# Perfpal Profile Queue"));
    let profile_html = render_profile_queue_html(&doc);
    assert!(profile_html.contains("No functions recorded."));

    let agent = render_markdown(&doc);
    use perfpal::reporter::agent_report::{STUB_NO_FINDINGS, STUB_NO_FUNCTIONS, STUB_NO_RULES};
    assert!(agent.contains(STUB_NO_FINDINGS));
    assert!(agent.contains(STUB_NO_FUNCTIONS));
    assert!(agent.contains(STUB_NO_RULES));
    let actions: serde_json::Value =
        serde_json::from_str(&render_actions_json(&doc)).expect("actions json");
    assert_eq!(actions["complete_action_count"], 0);
}

// ---------------------------------------------------------------------------
// 5. Markdown table + encoding conventions
// ---------------------------------------------------------------------------

#[test]
fn tables_are_rectangular_and_all_text_is_lf_with_trailing_newline() {
    let out = run_pipeline("tables");
    let mut names: Vec<String> = fs::read_dir(&out)
        .unwrap()
        .flatten()
        .filter_map(|e| e.file_name().into_string().ok())
        .collect();
    names.extend(
        fs::read_dir(out.join("charts"))
            .unwrap()
            .flatten()
            .filter_map(|e| e.file_name().into_string().ok())
            .map(|n| format!("charts/{n}")),
    );
    names.sort();

    for name in &names {
        if !matches!(
            name.rsplit('.').next(),
            Some("md" | "html" | "json" | "dot" | "svg")
        ) {
            continue;
        }
        let bytes = fs::read(out.join(name)).expect("artifact reads");
        let text = std::str::from_utf8(&bytes).expect("text artifact is UTF-8");
        assert!(bytes.ends_with(b"\n"), "{name}: missing trailing newline");
        assert!(!text.contains('\r'), "{name}: CR found (must be LF-only)");
        assert!(!text.contains('\u{0}'), "{name}: NUL found");
        if name.ends_with(".md") {
            let lines: Vec<&str> = text.lines().collect();
            for (i, line) in lines.iter().enumerate() {
                if !line.starts_with('|') {
                    continue;
                }
                // Separator row: all cells are `---`-style.
                let separator = line
                    .split('|')
                    .filter(|c| !c.trim().is_empty())
                    .all(|c| c.trim().trim_matches(':').chars().all(|ch| ch == '-'));
                if !separator || i == 0 {
                    continue;
                }
                let header = lines[i - 1];
                assert!(header.starts_with('|'), "{name}: separator without header");
                let cols = table_cells(header);
                assert_eq!(
                    table_cells(line),
                    cols,
                    "{name}:{} separator/header column mismatch",
                    i + 1
                );
                for row in lines.iter().skip(i + 1) {
                    if !row.starts_with('|') {
                        break;
                    }
                    assert_eq!(
                        table_cells(row),
                        cols,
                        "{name}: ragged table row at {}",
                        i + 1
                    );
                }
            }
        }
    }
}

#[test]
fn shipped_atlas_surface_and_type_scale_contract() {
    let out = run_pipeline("h4-surface-type");
    let report = fs::read_to_string(out.join("report.html")).expect("report.html");

    // D2 shipped IA: Perfpal Atlas, answer strip first, current-page nav
    // marker (no self-link), no action teaser and no legacy #explorer.
    assert!(
        report.contains("<title>Perfpal Atlas — schema "),
        "report.html title must be Perfpal Atlas"
    );
    assert!(
        report.contains("<h1>Perfpal Atlas</h1>"),
        "report.html h1 must be Perfpal Atlas"
    );
    assert!(
        report.contains("aria-current=\"page\">Atlas</span>"),
        "nav must mark Atlas as the current page without a self-link"
    );
    assert!(
        !report.contains("<a href=\"report.html\">Atlas</a>"),
        "nav must not self-link Atlas"
    );
    // The full H4 nav order, and no action teaser block on the page.
    let nav = report
        .split("<nav aria-label=\"Artifacts\">")
        .nth(1)
        .expect("artifact nav")
        .split("</nav>")
        .next()
        .expect("nav close");
    let mut cursor = 0;
    for item in [
        "Atlas</span>",
        ">Full report<",
        ">Findings detail<",
        ">Weight drill<",
        ">Blast-radius drill<",
        ">Profile queue<",
        ">Agent report<",
        ">metrics.json<",
    ] {
        let position = nav[cursor..]
            .find(item)
            .unwrap_or_else(|| panic!("nav item {item} missing or out of order"));
        cursor += position + item.len();
    }
    assert!(
        !report.contains("data-atlas-block=\"actions\""),
        "the shipped page must not carry an action teaser"
    );
    assert!(
        report.contains("data-atlas-answer=\"sim\""),
        "the D2 answer strip must render"
    );
    assert!(
        report.contains("Static inference — profile to confirm before changing code."),
        "the answer strip must carry the static caveat"
    );
    assert!(
        report.contains("<span class=\"w\">Start here:")
            && report.contains("<span class=\"t\"><code>"),
        "the answer strip must carry the .w plain sentence and .t technical twin",
    );
    for needle in [
        ".t{display:none}",
        "body:has(#perfpal-view-technical:checked) .t{display:block}",
        "body:has(#perfpal-view-technical:checked) .w{display:none}",
        "@media print{.t{display:none!important}body:has(#perfpal-view-technical:checked) .w{display:inline}}",
    ] {
        assert!(report.contains(needle), "mode CSS missing: {needle}");
    }
    assert!(
        !report.contains("href=\"#explorer\""),
        "H4 removed #explorer from the shipped page"
    );

    // H4 type contract: body 16 px in the shared shell and drill pages,
    // UI/table text never below 13 px (no sub-13 rem sizes in the shell).
    assert!(
        report.contains("--font-body:16px"),
        "shared shell must declare the 16 px body"
    );
    assert!(
        !report.contains("font-size:.72rem") && !report.contains("font-size:.8rem"),
        "shared shell must not carry sub-13 px key-view type"
    );
    for name in ["atlas-weight.html", "atlas-q2.html"] {
        let drill = fs::read_to_string(out.join(name)).expect("drill page");
        assert!(
            drill.contains("font-size:16px;line-height:1.5"),
            "{name}: drill body must be 16 px"
        );
        assert!(
            drill.contains("font-size:13px") && drill.contains("font-variant-numeric:tabular-nums"),
            "{name}: drill tables must meet the 13 px floor with tabular numerics"
        );
        assert!(
            !drill.contains("font-size:10px") && !drill.contains("font-size:9px"),
            "{name}: drill type must not fall below the 13 px floor"
        );
    }
    for name in ["findings-detail.html", "profile-queue.html"] {
        let page = fs::read_to_string(out.join(name)).expect("detail page");
        assert!(
            page.contains("--font-body:16px"),
            "{name}: shared shell must carry the 16 px body"
        );
        assert!(
            !page.contains("font-size:.72rem") && !page.contains("font-size:.8rem"),
            "{name}: shared shell must not carry sub-13 px key-view type"
        );
    }
}

#[test]
fn js_off_map_forces_the_final_frame_and_ranked_actions_are_sentences() {
    let out = run_pipeline("js-off-final-frame");
    let report = fs::read_to_string(out.join("report.html")).expect("report.html");
    // v0.5.1: the CLI report.html is the sim-only page — there is no static
    // Atlas map whose final frame needs forcing. The JS-off fallback must
    // still explain the player and route readers to the drill pages.
    assert!(
        report.contains("<noscript>"),
        "sim-only report.html must carry a noscript fallback"
    );
    assert!(
        report.contains("The map needs JavaScript, so here is the story in words."),
        "sim-only report.html must carry the JS-off narrative"
    );
    assert!(
        report.contains("<section id=\"atlas-story\""),
        "sim-only report.html must carry the #atlas-story section"
    );
    for drill in [
        "atlas-weight.html",
        "atlas-q2.html",
        "findings-detail.html#ranked-actions",
        "profile-queue.html",
    ] {
        assert!(
            report.contains(&format!("href=\"{drill}\"")),
            "JS-off narrative must link {drill}"
        );
    }
    // H4 story floor regression lock: the small tiers clamp at 13 px and the
    // inspector/S4 panels carry the floor overrides.
    assert!(
        report.contains("--story-fs-8:clamp(13px"),
        "story small-tier floor must be 13 px"
    );
    for selector in [
        "#atlas-story .key-label{font-size:var(--story-fs-8)}",
        "#atlas-story .insp-path",
        "#atlas-story .s4-caveat",
        // The inspector function rows and honesty footer sit in the fs-8
        // selector list (after .insp-why), so the shipped page floors their
        // 11px/10px sim.css base sizes at 13px.
        "#atlas-story .insp-fn-name,#atlas-story .insp-fn-meta,#atlas-story .insp-honesty",
    ] {
        assert!(
            report.contains(selector),
            "story floor override missing: {selector}"
        );
    }
    assert!(
        !report.contains(".insp-table"),
        "the dead .insp-table floor overrides must stay removed from STORY_FLUID_CSS"
    );
    // P2 (R-pf-109): the ranked primary list is plain-language sentences in
    // #ranked-actions, not a wide table — the old `#ranked-actions td.wrap`
    // and `#findings table{min-width:72rem}` rules must stay gone so long
    // titles/locations cannot clip at the page edge.
    let detail = fs::read_to_string(out.join("findings-detail.html")).expect("detail html");
    assert!(
        !detail.contains("#ranked-actions td.wrap"),
        "the ranked td.wrap rule must be gone with the ranked table"
    );
    assert!(
        !detail.contains("#findings table{min-width:72rem}"),
        "R-pf-109: the 72rem min-width table rule must stay removed"
    );
    assert!(
        detail.contains(".ranked-sentences li{margin:0 0 .75rem}"),
        "the detail page must space the ranked sentences"
    );
    let ranked_start = detail
        .find("id=\"ranked-actions\"")
        .expect("ranked-actions");
    let ranked = &detail[ranked_start..];
    let ranked = &ranked[..ranked.find("</section>").expect("ranked close")];
    assert!(
        ranked.contains("<h2>Function-level findings, in the order to check them</h2>"),
        "ranked-actions must carry the P2 heading"
    );
    assert!(
        ranked.contains("<ol class=\"ranked-sentences\">"),
        "ranked-actions must carry the P2 sentence list"
    );
    assert!(
        ranked.contains(">Technical details</a>"),
        "ranked sentences must link to their technical appendix rows"
    );
}
