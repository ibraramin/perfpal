//! In-report Atlas story embedding (ADR-0014, plan `polish-report` H1/2B2).
//!
//! Every `report.html` carries exactly one `#atlas-story` section:
//!
//! 1. the player shell ported from `sim/index.html` (no external `<script src>`,
//!    no load-error panel, and a `#story-stage-host` div in which the player
//!    creates its stage SVG at runtime);
//! 2. a `<noscript>` narrative built from the same payload;
//! 3. one inline `<script type="application/json">` data block whose every
//!    `<` is written as `\u003c`;
//! 4. one fixed `<script id="atlas-story-script">` with [`STORY_SCRIPT`].
//!
//! The standalone sim shell is also used by the v0.5.1 CLI's sim-only
//! `report.html`, which carries exactly two script elements (the inline data
//! and the fixed player — no pan/zoom script). The full library composition
//! additionally carries the unchanged [`crate::reporter::report_script`] block,
//! for three scripts there (ADR-0014 as amended). Both variants are offline:
//! no fetch/HTTP, no eval, `file://`-safe.
//!
//! The section is scoped under `#atlas-story` by `sim/sim.report.css`, which is
//! generated from `sim/sim.css` by `sim/scope-story-css.py`. The stylesheet is
//! a fixed repository constant, never generated per scan.
//!
//! [`render_standalone_story_html`] (A-pf-133 option c) wraps that same
//! section verbatim in a standalone `story.html` document whose head carries
//! the unscoped `sim/sim.css`; emitted only with `--story-html`.

use std::path::Path;

use serde_json::Value;

use crate::reporter::atlas_story::StoryBundle;
use crate::reporter::escape_html;
use crate::schema::MetricsDocument;

/// The fixed player source (repository constant, not generated per scan).
pub const STORY_SCRIPT: &str = include_str!("../../sim/sim.js");

/// The scoped story stylesheet (generated from `sim/sim.css`).
const STORY_CSS: &str = include_str!("../../sim/sim.report.css");

/// The unscoped standalone stylesheet: the exact file `sim/index.html`
/// links (`<link rel="stylesheet" href="sim.css">`). Used only as the head
/// `<style>` of the standalone `story.html` page (A-pf-133 option c), where
/// no report chrome surrounds the player.
const STANDALONE_STORY_CSS: &str = include_str!("../../sim/sim.css");

/// Report-only fluid overrides layered AFTER [`STORY_CSS`] (same `<style>`
/// element — no extra script). `sim/sim.css` / `sim/sim.report.css` are
/// generated sources and stay untouched.
///
/// Type sizes use the same anchored `clamp()` ramp as the map, keyed on
/// `--report-max` (not the viewport), but floored at the H4 type contract:
/// the player chrome (kickers, transport, key strip, legend, narration,
/// footer, inspector, whole-repo summary) never renders below the 13 px UI
/// floor. The small tiers floor at 13–15 px (their original 1.5× ceilings sat
/// below the floor, so they stay flat at wide widths); the body tier still
/// scales 16→24 px. The
/// fixed-height chrome rows become `auto` so the larger type can wrap instead
/// of clipping. A pinned `--report-width` therefore keeps the pinned page's
/// type sizes even on a wider monitor. The story stage's fixed-scale SVG
/// artboard is untouched — its user units already scale with the viewBox.
///
/// First-screen fold (A-pf-138 part 2): at 1440×900 the shipped page's canvas
/// bottom sat at ~1344 px (report chrome ~226 px + story head/masthead/
/// honesty/key-strip ~403 px + canvas ~715 px). The tail of this stylesheet
/// pulls the canvas up without shrinking any type below its current size:
/// the key strip moves below the canvas as its caption block (transport and
/// honesty stay above it) and its rows stop wasting lines to flex wrapping
/// (entry/hottest/path/caps get deliberate line breaks instead of narrow
/// columns); on the shipped report page only (`body[data-report-width]` —
/// present in both report compositions, absent on the standalone
/// `story.html`) the duplicated story head is visually hidden (the heading
/// stays in the accessibility tree for `aria-labelledby`), the block margins
/// above the section tighten, and the canvas width is capped by viewport
/// height — but never below 85% of its full width, so the artboard's
/// effective text size drops by at most ~15%. Standalone `story.html` needs
/// no cap: with the key strip below the canvas it already ends ~873 px.
/// Fold polish: the shipped page's generic `header{margin-bottom:1.25rem}`
/// rule also landed on the player's masthead (20 px dead gap above the
/// honesty strip) — removing it shipped-only, plus the answer strip's
/// vertical padding .65rem→.5rem (the body top-margin trim is absorbed by
/// margin collapsing), lifts the relocated
/// ENTRY caption line fully above the 900 px fold at the same canvas scale
/// (standalone `story.html` never had that margin and is untouched).
/// Print (H3): caption-below is deliberate in print too — canvas (order 3)
/// then key-strip (order 4), matching standalone DOM print; the shipped-only
/// duplicate story head stays hidden (masthead carries the title); the print
/// block resets canvas width off the 100vh clamp to 100%.
const STORY_FLUID_CSS: &str = r#"#atlas-story{--story-fs-8:clamp(13px,calc(4.4704px + .0024512*var(--report-max,100vw)),18px);--story-fs-8-5:clamp(13.5px,calc(4.7498px + .0026044*var(--report-max,100vw)),19.125px);--story-fs-9:clamp(14px,calc(5.0292px + .0027576*var(--report-max,100vw)),20.25px);--story-fs-9-5:clamp(14px,calc(5.3086px + .0029108*var(--report-max,100vw)),21.375px);--story-fs-12:clamp(15px,calc(6.7056px + .0036768*var(--report-max,100vw)),22.5px);--story-fs-16:clamp(16px,calc(8.9408px + .0049024*var(--report-max,100vw)),24px)}
#atlas-story .page{max-width:min(100%,var(--report-max,100vw));height:auto;min-height:0}
#atlas-story .canvas-shell{max-width:100%;flex:0 0 auto;aspect-ratio:1400/718;height:auto;min-height:0}
#atlas-story .story-head{max-width:min(100%,var(--report-max,100vw))}
#atlas-story .story-kicker{font-size:var(--story-fs-8)}
#atlas-story .story-sub{font-size:var(--story-fs-8-5)}
#atlas-story .story-head h2{font-size:var(--story-fs-16)}
#atlas-story .kicker{font-size:var(--story-fs-8)}
#atlas-story .subline{font-size:var(--story-fs-8-5)}
#atlas-story .transport-btn,#atlas-story #speed,#atlas-story #beat-label{font-size:var(--story-fs-9-5)}
#atlas-story #case-select{font-size:var(--story-fs-9)}
#atlas-story .case-wrap,#atlas-story .chip{font-size:var(--story-fs-8)}
#atlas-story .honesty,#atlas-story #case-select{height:auto;min-height:26px}
#atlas-story .honesty{flex:0 0 auto;min-height:30px}
#atlas-story .honesty-label{font-size:var(--story-fs-8-5)}
#atlas-story .key-strip{height:auto;min-height:56px;flex:0 0 auto}
#atlas-story .key-row{height:auto;flex-wrap:wrap;row-gap:2px;white-space:normal}
#atlas-story .key-top,#atlas-story .key-mid,#atlas-story .key-bottom{height:auto;min-height:18px}
#atlas-story .key{flex-wrap:wrap}
#atlas-story .key-label{font-size:var(--story-fs-8)}
#atlas-story .key-value{font-size:var(--story-fs-9);white-space:normal;text-overflow:clip;overflow-wrap:anywhere}
#atlas-story .key-caps,#atlas-story .start-actions,#atlas-story .legend,#atlas-story .legend-sub,#atlas-story .lg,#atlas-story .key-defs{font-size:var(--story-fs-8)}
#atlas-story .legend{flex-wrap:wrap;row-gap:2px;gap:6px}
#atlas-story .starts{flex-wrap:wrap;overflow:visible}
#atlas-story .start-actions{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}
#atlas-story .key-defs{flex-wrap:wrap;row-gap:2px;white-space:normal;overflow:visible}
#atlas-story .key-defs .definition,#atlas-story .key-defs .caveat{white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}
#atlas-story .narration{height:auto;min-height:44px;flex:0 0 auto;align-items:flex-start;padding:4px 2px}
#atlas-story .narration-title{font-size:var(--story-fs-12);white-space:normal;max-width:min(24rem,100%)}
#atlas-story .narration-body{font-size:var(--story-fs-9);display:block;overflow:visible;-webkit-line-clamp:unset;line-height:1.4}
#atlas-story .canvas-footer{height:auto;min-height:19px;flex:0 0 auto;padding:2px 0;font-size:var(--story-fs-8);line-height:1.35;white-space:normal;overflow:visible;text-overflow:clip;overflow-wrap:anywhere}
#atlas-story .stub-card p,#atlas-story .stub-card .stub-note,#atlas-story .insp-path,#atlas-story .insp-meta,#atlas-story .insp-section h3,#atlas-story .insp-note,#atlas-story .insp-findings,#atlas-story .insp-findings .sev,#atlas-story .insp-io,#atlas-story .insp-unresolved,#atlas-story .insp-why,#atlas-story .insp-fn-name,#atlas-story .insp-fn-meta,#atlas-story .insp-honesty,#atlas-story .insp-empty,#atlas-story .s4-panel h2,#atlas-story .s4-caps,#atlas-story .s4-scene-path,#atlas-story .s4-badge,#atlas-story .s4-scene-meta,#atlas-story .s4-files li,#atlas-story .s4-note,#atlas-story .s4-queue-row,#atlas-story .s4-pathclass,#atlas-story .s4-trust,#atlas-story .s4-trust dt,#atlas-story .s4-caveat,#atlas-story .view-toggle{font-size:var(--story-fs-8)}
#atlas-story details.s4-detail>summary.s4-summary{font-size:var(--story-fs-8)}
#atlas-story .stub-kicker,#atlas-story .inspector-kicker{font-size:var(--story-fs-8)}
#atlas-story .error-card .error-kicker,#atlas-story .error-card p,#atlas-story .error-card pre,#atlas-story .error-card .error-note{font-size:var(--story-fs-8)}
#atlas-story .page>*{order:0}
#atlas-story .masthead{order:1;min-height:30px}
#atlas-story .honesty{order:2;min-height:26px}
#atlas-story .canvas-shell{order:3}
#atlas-story .key-strip{order:4}
#atlas-story .narration{order:5}
#atlas-story .canvas-footer{order:6}
#atlas-story .page{padding-top:2px}
#atlas-story .key-entry{flex:1 1 100%}
#atlas-story .key-hottest{flex:1 1 58%}
#atlas-story .key-path{flex:0 1 auto}
#atlas-story .key-caps-key{flex:1 1 auto}
#atlas-story .key-top .key,#atlas-story .key-mid .starts{flex-wrap:nowrap}
#atlas-story .key-mid .starts{flex:1 1 100%}
#atlas-story .key-mid .legend{flex:1 1 auto}
body[data-report-width]{margin-top:.5rem}
body[data-report-width]>header{margin-bottom:.5rem}
body[data-report-width]>nav{margin-bottom:.5rem}
body[data-report-width] .answer-strip{margin-bottom:.5rem;padding-top:.5rem;padding-bottom:.5rem}
body[data-report-width] #atlas-story .masthead{margin-bottom:0}
body[data-report-width] #atlas-story .story-head{padding:0}
body[data-report-width] #atlas-story .story-kicker,body[data-report-width] #atlas-story .story-sub{display:none}
body[data-report-width] #atlas-story .story-head h2{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
body[data-report-width] #atlas-story .canvas-shell{width:clamp(85%,calc((100vh - 288px)*1400/718),100%)}
@media print{body[data-report-width] #atlas-story .canvas-shell{width:100%}#atlas-story .canvas-shell{order:3}#atlas-story .key-strip{order:4}body[data-report-width] #atlas-story .story-kicker,body[data-report-width] #atlas-story .story-sub{display:none}body[data-report-width] #atlas-story .story-head h2{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}}"#;

/// The inline data block's `id`.
pub const STORY_DATA_TAG: &str = "perfpal-atlas-story-data";

/// The fixed player script's `id`.
pub const STORY_SCRIPT_ID: &str = "atlas-story-script";

/// Render the complete, always-on `#atlas-story` section.
///
/// `doc` is only consulted for a safe narrative fallback when the payload has
/// no entry line; `bundle` supplies the already-built layout/payload pair.
#[must_use]
pub fn render_story_section(doc: &MetricsDocument, bundle: &StoryBundle) -> String {
    debug_assert_story_script_safe();

    let payload: Value = serde_json::from_str(&bundle.payload_json).unwrap_or(Value::Null);
    let narrative = narrative(&payload, doc);
    let inline = inline_story_json(&bundle.payload_json);

    let mut out = String::with_capacity(STORY_CSS.len() + STORY_SCRIPT.len() + inline.len() + 4096);
    out.push_str("<section id=\"atlas-story\" class=\"atlas-story\" data-atlas-block=\"story\" aria-labelledby=\"atlas-story-title\">\n");
    // Visible story heading; the player's duplicate brand is hidden in-report.
    out.push_str("<div class=\"story-head\"><div class=\"story-kicker\">ATLAS STORY</div><h2 id=\"atlas-story-title\">The inferred run, beat by beat</h2><p class=\"story-sub\">entry → stages → loops → I/O → stop</p></div>\n");
    out.push_str("<noscript><style>#atlas-story .page,#atlas-story #s4-detail{display:none!important}</style></noscript>\n");
    out.push_str("<style>\n");
    out.push_str(STORY_CSS);
    out.push_str(STORY_FLUID_CSS);
    out.push_str("</style>\n");
    out.push_str(STORY_SHELL);
    out.push_str(&narrative);
    out.push_str(&format!(
        "<script type=\"application/json\" id=\"{STORY_DATA_TAG}\">{inline}</script>\n"
    ));
    out.push_str(&format!("<script id=\"{STORY_SCRIPT_ID}\">\n"));
    out.push_str(STORY_SCRIPT.trim_end_matches('\n'));
    out.push_str("\n</script>\n</section>\n");
    out
}

/// Render the standalone, self-contained `story.html` page (A-pf-133
/// option c): a minimal `file://`-openable document carrying the SAME
/// story section the shipped `report.html` embeds — [`render_story_section`]
/// verbatim (shell, `<noscript>` narrative, the one inline
/// `<script type="application/json">` payload block, and the one fixed
/// [`STORY_SCRIPT`] player; exactly two script elements, no fetch adapter,
/// no external references). The head `<style>` is the unscoped
/// `sim/sim.css` (the stylesheet `sim/index.html` links); the section's own
/// scoped stylesheet + fluid overrides still ride along inside the section,
/// exactly as in `report.html`.
///
/// `doc` is threaded through to [`render_story_section`] so its narrative
/// fallback matches the in-report page byte-for-byte. Pure function of
/// `(doc, bundle)`: generic title, no timestamps, no absolute scan path —
/// byte-deterministic across runs and machines. Doc comment at module level
/// states the offline/`file://` contract.
#[must_use]
pub fn render_standalone_story_html(doc: &MetricsDocument, bundle: &StoryBundle) -> String {
    debug_assert!(
        !STANDALONE_STORY_CSS.contains("</style"),
        "standalone story CSS closes its tag"
    );
    debug_assert!(
        !STANDALONE_STORY_CSS.contains("http://") && !STANDALONE_STORY_CSS.contains("https://"),
        "standalone story CSS has an HTTP URL"
    );
    debug_assert!(
        !STANDALONE_STORY_CSS.contains("@import"),
        "standalone story CSS imports"
    );

    let mut out = String::with_capacity(
        STANDALONE_STORY_CSS.len() + STORY_SCRIPT.len() + bundle.payload_json.len() + 4096,
    );
    out.push_str("<!doctype html>\n<html lang=\"en\">\n<head>\n");
    out.push_str("<meta charset=\"utf-8\">\n");
    out.push_str("<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n");
    out.push_str("<title>Perfpal Atlas Story</title>\n");
    out.push_str("<style>\n");
    out.push_str(STANDALONE_STORY_CSS);
    if !STANDALONE_STORY_CSS.ends_with('\n') {
        out.push('\n');
    }
    out.push_str("</style>\n</head>\n<body>\n");
    out.push_str(&render_story_section(doc, bundle));
    out.push_str("</body>\n</html>\n");
    out
}

/// Build the inline data block body and neutralize every `<`.
///
/// Replacing `<` with `\u003c` (still the same JSON string after `JSON.parse`)
/// makes `</script>` breakout impossible regardless of scanned path content.
fn inline_story_json(payload_json: &str) -> String {
    let body = format!(
        "{{\"index\":{{\"cases\":[{{\"id\":\"scan\",\"label\":\"this scan\",\"file\":\"inline\"}}]}},\"cases\":{{\"scan\":{payload_json}}}}}"
    );
    body.replace('<', "\\u003c")
}

/// `<noscript>` narrative from the payload: entry, stage path, stop state,
/// first action anchor, and the drill links. Every interpolated value is
/// escaped exactly like the rest of the report.
fn narrative(payload: &Value, doc: &MetricsDocument) -> String {
    let entry = payload
        .pointer("/meta/entry")
        .and_then(Value::as_str)
        .filter(|text| !text.is_empty() && *text != "—")
        .map(str::to_string)
        .unwrap_or_else(|| fallback_entry(doc));
    let hottest = payload
        .pointer("/meta/hottest")
        .and_then(Value::as_str)
        .filter(|text| !text.is_empty())
        .unwrap_or("no file drawn");
    let caps = payload
        .pointer("/meta/caps")
        .and_then(Value::as_str)
        .filter(|text| !text.is_empty());
    let caps_sentence = match caps {
        Some(text) => format!("{}. ", escape_html(text)),
        None => String::new(),
    };
    // §13.5: steps is the leading number of the plain `meta.path`, falling
    // back to the trace length when it does not parse.
    let trace_len = payload
        .get("trace")
        .and_then(Value::as_array)
        .map_or(0, Vec::len) as u64;
    let steps = payload
        .pointer("/meta/path")
        .and_then(Value::as_str)
        .and_then(leading_count)
        .unwrap_or(trace_len);
    let stop = stop_state(payload.get("state").unwrap_or(&Value::Null));
    let (loops, io) = summary_counts(payload);
    let first = match (
        payload
            .pointer("/meta/actions/0/anchor")
            .and_then(Value::as_str)
            .filter(|text| !text.is_empty()),
        payload
            .pointer("/meta/actions/0/title")
            .and_then(Value::as_str)
            .filter(|text| !text.is_empty()),
    ) {
        (Some(anchor), Some(title)) => {
            format!("{} — {}", escape_html(anchor), escape_html(title))
        }
        (Some(anchor), None) => escape_html(anchor),
        _ => "no ranked action on the drawn slice".to_string(),
    };

    format!(
        "<noscript>\n<p class=\"atlas-story-noscript\">The map needs JavaScript, so here is the story in words. Start file: {entry}. Most costly file: {hottest}. The likely path has {steps} {step_word} through files that call each other (inferred from calls between files; the program was not run). {loops} {function_word} {contain_word} loops; {io} {site_word} {pass_word} data in or out. Why the story stops there: {stop}. {caps_sentence}First thing to check: {first}. See also <a href=\"atlas-weight.html\">files by estimated cost</a>, <a href=\"atlas-q2.html\">the reverse drill</a>, <a href=\"findings-detail.html#ranked-actions\">ranked findings</a>, or <a href=\"profile-queue.html\">the profile queue</a>.</p>\n</noscript>\n",
        entry = escape_html(&entry),
        hottest = escape_html(hottest),
        step_word = if steps == 1 { "step" } else { "steps" },
        function_word = if loops == 1 { "function" } else { "functions" },
        contain_word = if loops == 1 { "contains" } else { "contain" },
        site_word = if io == 1 { "call site" } else { "call sites" },
        pass_word = if io == 1 { "passes" } else { "pass" },
        stop = escape_html(&stop),
    )
}

/// Leading grouped-decimal count of `text` (`"4 steps along …"` → `Some(4)`).
fn leading_count(text: &str) -> Option<u64> {
    let token = text.split_whitespace().next()?;
    if token.is_empty() || !token.bytes().all(|b| b.is_ascii_digit() || b == b',') {
        return None;
    }
    token.replace(',', "").parse().ok()
}

/// Counts used by the JS-off narrative: every node function with a loop
/// (`maxLoopDepth > 0`) or an unknown trip count, and the emitted I/O rows.
/// The player's `trust.io.rows` is the canonical count (there is no `total`).
fn summary_counts(payload: &Value) -> (u64, u64) {
    let io = payload
        .pointer("/trust/io/rows")
        .and_then(Value::as_u64)
        .unwrap_or(0);
    let loops = payload
        .pointer("/trust/loopBearingFunctions")
        .and_then(Value::as_u64)
        .unwrap_or(0);
    (loops, io)
}

/// Readable stop reason for the payload's state flags.
///
/// Mirrors the player's `stopText`: the path/state reason comes first and the
/// parse/test/file caveats are appended as notes. `partialParse` is not a
/// primary stop reason (the cJSON fixture is partial but still ends at a leaf).
fn stop_state(state: &Value) -> String {
    let on = |key: &str| state.get(key).and_then(Value::as_bool) == Some(true);
    let primary = if on("empty") {
        "the scan found no source files"
    } else if on("noEntry") {
        "no production starting file was found"
    } else if on("library") {
        "the starting file is a library (it has no main function), so there is no forward path to follow"
    } else if on("capped") {
        "the map reached its drawing limit (too many files to draw at once)"
    } else {
        "the likely path ends at a file that calls nothing further we could resolve"
    };
    let mut parts = vec![primary.to_string()];
    if on("partialParse") {
        parts.push("some files could only be partly read".to_string());
    }
    if on("allTest") {
        parts.push("all scanned files are test or bench code".to_string());
    }
    if on("singleFile") {
        parts.push("the scan was a single file".to_string());
    }
    parts.join("; ")
}

/// Safe entry fallback when the payload carries none (e.g. an empty scan).
fn fallback_entry(doc: &MetricsDocument) -> String {
    Path::new(&doc.scan.root_path)
        .file_name()
        .and_then(|name| name.to_str())
        .filter(|name| !name.is_empty())
        .unwrap_or("not determined")
        .to_string()
}

/// The player shell ported from `sim/index.html:11-137` with the ADR-0014
/// changes: no load-error panel, no static stage `<svg>`, and a
/// `#story-stage-host` container the fixed script fills at runtime.
const STORY_SHELL: &str = r##"<div class="page">
  <header class="masthead">
    <div class="brand">
      <div class="kicker" id="brand-kicker">PERFPAL · ATLAS</div>
      <div class="wordmark" id="brand-wordmark">Atlas</div>
      <div class="subline" id="brand-subline">entry-flow map</div>
    </div>

    <fieldset class="view-toggle"><legend>View</legend><input type="radio" name="perfpal-view" id="perfpal-view-plain" checked><label for="perfpal-view-plain">Plain</label><input type="radio" name="perfpal-view" id="perfpal-view-technical"><label for="perfpal-view-technical">Technical</label></fieldset>

    <div class="transport" role="group" aria-label="Run story transport">
      <button id="play-pause" class="transport-btn play" type="button" aria-label="Play story">▶ <span>Play</span></button>
      <button id="step-back" class="transport-btn" type="button" aria-label="Previous beat" title="Previous beat (←)">◀ step</button>
      <button id="step-forward" class="transport-btn" type="button" aria-label="Next beat" title="Next beat (→)">step ▶</button>
      <input id="scrub" type="range" min="0" max="1" step="10" value="0" aria-label="Scrub the static run story">
      <output id="beat-label" aria-live="off">beat 1/1</output>
      <select id="speed" aria-label="Playback speed">
        <option value="0.5">0.5×</option>
        <option value="1" selected>1×</option>
        <option value="2">2×</option>
        <option value="4">4×</option>
      </select>
      <button id="reset" class="transport-btn" type="button" aria-label="Reset story to the beginning" title="Reset (Home)">Reset</button>
    </div>
  </header>

  <div class="honesty" id="honesty" role="note">
    <span class="honesty-label">Static estimate, not measured time</span>
    <label class="case-wrap" for="case-select">case
      <select id="case-select" aria-label="Choose a case"></select>
    </label>
    <span id="synthetic-chip" class="chip chip-synth" hidden>synthetic state demo</span>
  </div>

  <section class="key-strip" aria-label="Atlas key facts">
    <div class="key-row key-top">
      <div class="key key-entry">
        <span class="key-label">Start</span>
        <span id="key-entry" class="key-value mono">—</span>
      </div>
      <div class="key key-hottest">
        <span class="key-label">Most costly</span>
        <span id="key-hottest" class="key-value mono"><span id="key-hottest-path"></span><span id="key-hottest-meta"></span></span>
      </div>
      <div class="key key-path">
        <span class="key-label">Likely path</span>
        <span id="key-path" class="key-value mono">0 steps</span>
      </div>
      <div class="key key-caps-key">
        <span class="key-label">Files drawn</span>
        <span id="key-caps" class="key-caps"></span>
      </div>
    </div>
    <div class="key-row key-mid">
      <div class="starts">
        <span class="key-label">Start here</span>
        <span id="start-actions" class="start-actions"></span>
      </div>
      <div class="legend" id="legend" aria-label="Map legend">
        <span class="legend-item"><span class="sw sw-prod" aria-hidden="true"></span>production code</span>
        <span class="legend-item"><span class="sw sw-nonprod" aria-hidden="true"></span>test or bench code</span>
        <span class="legend-item"><span class="sw sw-unreached" aria-hidden="true"></span>not reached from the start</span>
        <span class="legend-item"><span class="sw sw-forward" aria-hidden="true"></span>calls forward</span>
        <span class="legend-item"><span class="sw sw-back" aria-hidden="true"></span>calls back (a cycle)</span>
        <span class="legend-item"><span class="sw sw-path" aria-hidden="true"></span>the likely path</span>
        <span class="legend-item legend-labels" title="what the labels on lines mean">labels on lines name the argument passed between files when it can be found in the code (for example a type such as int, or a literal value); unknown target means the called function could not be identified.</span>
      </div>
    </div>
    <div class="key-row key-bottom">
      <div class="key-defs">
        <span class="definition" id="median-def">about N× a typical function = this file's estimated cost divided by the median function's cost</span>
        <span class="definition" id="badge-def">badge = the file's most common finding type and how many times it occurs, not a file total</span>
        <span class="definition" id="top-def">top N% = among the N% of files with the highest estimated cost</span>
        <span class="caveat" id="structural-caveat">Edges, costs and loop counts are inferred from the code, not measured.</span>
      </div>
    </div>
  </section>

  <div class="canvas-shell" id="canvas-shell">
    <div id="story-stage-host"></div>

    <div id="stub" class="stub" hidden>
      <div class="stub-card">
        <div class="stub-kicker">SYNTHETIC STATE DEMO</div>
        <h2 id="stub-title"></h2>
        <p id="stub-body"></p>
        <p class="stub-note">No nodes, edges, costs, or findings are fabricated for this state.</p>
      </div>
    </div>

    <aside id="inspector" class="inspector" hidden aria-label="File inspector">
      <div class="inspector-head">
        <div class="inspector-kicker">FILE INSPECTOR</div>
        <button id="inspector-close" class="inspector-close" type="button" aria-label="Close file inspector">×</button>
      </div>
      <div id="inspector-body"></div>
    </aside>
  </div>

  <section class="narration" aria-live="polite" aria-atomic="true">
    <div id="narration-title" class="narration-title">Boot</div>
    <div id="narration-body" class="narration-body">Loading the static inferred run story…</div>
    <div id="narration-chips" class="narration-chips"></div>
  </section>

  <div class="canvas-footer" id="canvas-footer"></div>
</div>

<details id="s4-detail" class="s4-detail" aria-label="Whole-repo detail" hidden>
  <summary class="s4-summary">Whole-repo detail — scenes, profile queue and trust accounting (open to expand)</summary>
  <div class="s4-panel" id="s4-scenes-panel">
    <h2>File groups</h2>
    <p class="s4-caps" id="s4-scenes-caps"></p>
    <div class="s4-scene-grid" id="s4-scene-grid"></div>
  </div>
  <div class="s4-panel" id="s4-profile-panel">
    <h2>PROFILE QUEUE</h2>
    <p class="s4-caps" id="s4-profile-caps"></p>
    <ol class="s4-queue" id="s4-queue"></ol>
  </div>
  <div class="s4-panel" id="s4-trust-panel">
    <h2>How much to trust these figures</h2>
    <dl class="s4-trust" id="s4-trust-list"></dl>
    <p class="s4-caveat">Static inference only — costs, scenes and call edges are candidates, not a runtime measurement. Validate with a profiler.</p>
  </div>
</details>
"##;

/// Hard offline/safety locks for the fixed script. Called by the renderer in
/// debug builds and asserted by the unit test below.
fn debug_assert_story_script_safe() {
    debug_assert!(
        !STORY_SCRIPT.contains("</script"),
        "story script closes its tag"
    );
    debug_assert!(!STORY_SCRIPT.contains("fetch("), "story script fetches");
    debug_assert!(
        !STORY_SCRIPT.contains("http://"),
        "story script has an HTTP URL"
    );
    debug_assert!(
        !STORY_SCRIPT.contains("https://"),
        "story script has an HTTPS URL"
    );
    debug_assert!(!STORY_SCRIPT.contains("eval("), "story script evals");
    debug_assert!(!STORY_CSS.contains("</style"), "story CSS closes its tag");
    debug_assert!(
        !STORY_FLUID_CSS.contains("</style"),
        "story override CSS closes its tag"
    );
    debug_assert!(!STORY_CSS.contains("http://"), "story CSS has an HTTP URL");
    debug_assert!(
        !STORY_CSS.contains("https://"),
        "story CSS has an HTTPS URL"
    );
    debug_assert!(!STORY_CSS.contains("@import"), "story CSS imports");
    debug_assert!(
        !STORY_SCRIPT.contains("Function("),
        "story script builds functions"
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn story_script_is_offline_and_non_empty() {
        assert!(!STORY_SCRIPT.is_empty());
        for banned in [
            "</script",
            "fetch(",
            "http://",
            "https://",
            "eval(",
            "Function(",
            "XMLHttpRequest",
            "setTimeout",
            "setInterval",
            "innerHTML",
            "outerHTML",
            "document.write",
            "new Date",
            "Math.random",
        ] {
            assert!(
                !STORY_SCRIPT.contains(banned),
                "banned string {banned:?} in the fixed story script"
            );
        }
        debug_assert_story_script_safe();
    }

    #[test]
    fn summary_counts_reads_io_rows_and_all_loop_bearing_functions() {
        let payload = serde_json::json!({
            "trust": {"io": {"rows": 4}, "loopBearingFunctions": 2}
        });
        assert_eq!(summary_counts(&payload), (2, 4));
    }

    #[test]
    fn stop_state_names_the_reason() {
        assert_eq!(
            stop_state(&serde_json::json!({})),
            "the likely path ends at a file that calls nothing further we could resolve"
        );
        assert_eq!(
            stop_state(&serde_json::json!({"empty": true})),
            "the scan found no source files"
        );
        assert_eq!(
            stop_state(&serde_json::json!({"noEntry": true})),
            "no production starting file was found"
        );
        assert_eq!(
            stop_state(&serde_json::json!({"capped": true})),
            "the map reached its drawing limit (too many files to draw at once)"
        );
        assert_eq!(
            stop_state(&serde_json::json!({"library": true})),
            "the starting file is a library (it has no main function), so there is no forward path to follow"
        );
        assert_eq!(
            stop_state(&serde_json::json!({"partialParse": true})),
            "the likely path ends at a file that calls nothing further we could resolve; some files could only be partly read"
        );
        assert_eq!(
            stop_state(&serde_json::json!({"allTest": true})),
            "the likely path ends at a file that calls nothing further we could resolve; all scanned files are test or bench code"
        );
        assert_eq!(
            stop_state(&serde_json::json!({"singleFile": true})),
            "the likely path ends at a file that calls nothing further we could resolve; the scan was a single file"
        );
        assert_eq!(
            stop_state(
                &serde_json::json!({"capped": true, "partialParse": true, "singleFile": true})
            ),
            "the map reached its drawing limit (too many files to draw at once); some files could only be partly read; the scan was a single file"
        );
    }

    #[test]
    fn story_shell_carries_plain_legend_key_and_headings() {
        for expected in [
            "<span class=\"key-label\">Files drawn</span>",
            "production code",
            "test or bench code",
            "not reached from the start",
            "calls forward",
            "calls back (a cycle)",
            "the likely path",
            "title=\"what the labels on lines mean\"",
            "labels on lines name the argument passed between files when it can be found in the code (for example a type such as int, or a literal value); unknown target means the called function could not be identified.",
            "about N× a typical function = this file's estimated cost divided by the median function's cost",
            "badge = the file's most common finding type and how many times it occurs, not a file total",
            "top N% = among the N% of files with the highest estimated cost",
            "Edges, costs and loop counts are inferred from the code, not measured.",
            "<h2>File groups</h2>",
            "<h2>How much to trust these figures</h2>",
            // ids/classes/data hooks unchanged.
            "id=\"key-caps\"",
            "id=\"median-def\"",
            "id=\"badge-def\"",
            "id=\"structural-caveat\"",
            "id=\"legend\"",
            "id=\"s4-detail\"",
            "id=\"s4-scenes-panel\"",
            "id=\"s4-trust-panel\"",
            "sw sw-prod",
            "sw sw-unreached",
            "legend-labels",
        ] {
            assert!(STORY_SHELL.contains(expected), "shell missing {expected:?}");
        }
        for banned in [
            "BFS-derived",
            "scene (root)",
            "UNREACHED",
            "static cost units",
            "× median",
            "type-only",
            "literal-observed",
            "edge label classes",
            "ratio × =",
            "dominant rule annotation",
            ">CAPS<",
            ">SCENES<",
            "TRUST ACCOUNTING",
            "depth 0",
            "no forward path",
        ] {
            assert!(
                !STORY_SHELL.contains(banned),
                "banned token {banned:?} in STORY_SHELL"
            );
        }
    }

    #[test]
    fn narrative_is_the_plain_story_in_words() {
        let doc = crate::reporter::atlas::test_support::application_fixture();
        let payload = serde_json::json!({
            "meta": {
                "entry": "production main · src/main.c:1 main · strong evidence · 0 other possible starts",
                "hottest": "src/big.c · 611 estimated cost units · about 87× a typical function",
                "path": "3 steps along the likely path (inferred from calls between files, not run)",
                "caps": "4 of 9 files reachable from the start are drawn · 5 grouped into summary boxes",
                "actions": [{"anchor": "src/main.c:1", "title": "Expensive call"}],
            },
            "state": {"allTest": true},
            "trace": [{"path": "src/main.c", "step": 1}],
            "trust": {"io": {"rows": 1}, "loopBearingFunctions": 2},
        });
        let text = narrative(&payload, &doc);
        assert_eq!(
            text,
            "<noscript>\n<p class=\"atlas-story-noscript\">The map needs JavaScript, so here is the story in words. Start file: production main · src/main.c:1 main · strong evidence · 0 other possible starts. Most costly file: src/big.c · 611 estimated cost units · about 87× a typical function. The likely path has 3 steps through files that call each other (inferred from calls between files; the program was not run). 2 functions contain loops; 1 call site passes data in or out. Why the story stops there: the likely path ends at a file that calls nothing further we could resolve; all scanned files are test or bench code. 4 of 9 files reachable from the start are drawn · 5 grouped into summary boxes. First thing to check: src/main.c:1 — Expensive call. See also <a href=\"atlas-weight.html\">files by estimated cost</a>, <a href=\"atlas-q2.html\">the reverse drill</a>, <a href=\"findings-detail.html#ranked-actions\">ranked findings</a>, or <a href=\"profile-queue.html\">the profile queue</a>.</p>\n</noscript>\n"
        );
        for banned in [
            "BFS-derived",
            "scene (root)",
            "structural",
            "UNREACHED",
            "depth",
            "static cost units",
            "× median",
            "confidence",
        ] {
            assert!(
                !text.contains(banned),
                "banned token {banned:?} in narrative"
            );
        }
        assert_eq!(leading_count("3 steps along"), Some(3));
        assert_eq!(leading_count("1,234 steps"), Some(1234));
        assert_eq!(leading_count("steps along"), None);
    }

    #[test]
    fn narrative_falls_back_to_trace_length_for_steps() {
        let doc = crate::reporter::atlas::test_support::application_fixture();
        let payload = serde_json::json!({
            "meta": {"entry": "x", "hottest": "no file drawn", "path": "not drawn", "actions": []},
            "state": {},
            "trace": [{"path": "a", "step": 1}, {"path": "b", "step": 2}],
            "trust": {"io": {"rows": 0}, "loopBearingFunctions": 1},
        });
        let text = narrative(&payload, &doc);
        assert!(
            text.contains("The likely path has 2 steps through files"),
            "trace-len fallback missing: {text}"
        );
        assert!(text.contains("1 function contains loops; 0 call sites pass data in or out."));
        assert!(
            text.contains("First thing to check: no ranked action on the drawn slice."),
            "{text}"
        );
    }

    #[test]
    fn story_css_is_scoped_and_offline() {
        assert!(STORY_CSS.contains("#atlas-story"));
        for banned in ["</style", "http://", "https://", "@import", "url("] {
            assert!(
                !STORY_CSS.contains(banned),
                "banned string {banned:?} in the scoped story CSS"
            );
            assert!(
                !STORY_FLUID_CSS.contains(banned),
                "banned string {banned:?} in the fluid override CSS"
            );
        }
        // The report-only override keeps the story page and canvas fluid and
        // leaves the generated stylesheet alone.
        assert!(STORY_FLUID_CSS.contains("#atlas-story .page{max-width:min(100%,var(--report-max"));
        assert!(STORY_FLUID_CSS.contains("#atlas-story .canvas-shell{max-width:100%"));
        // First-screen fold (A-pf-138 part 2): key strip below the canvas,
        // shipped-only chrome trims, and a canvas cap floored at 85% width.
        assert!(STORY_FLUID_CSS.contains("#atlas-story .key-strip{order:4}"));
        assert!(
            STORY_FLUID_CSS
                .contains("body[data-report-width] #atlas-story .canvas-shell{width:clamp(85%")
        );
        // Print (H3): caption-below pinned (canvas 3, key-strip 4), canvas
        // width reset off the viewport-height clamp, duplicate story head
        // deliberately kept hidden in print.
        assert!(STORY_FLUID_CSS.contains(
            "@media print{body[data-report-width] #atlas-story .canvas-shell{width:100%}"
        ));
        assert!(
            STORY_FLUID_CSS
                .contains("#atlas-story .canvas-shell{order:3}#atlas-story .key-strip{order:4}")
        );
        assert!(STORY_FLUID_CSS.contains(
            "body[data-report-width] #atlas-story .story-kicker,body[data-report-width] #atlas-story .story-sub{display:none}body[data-report-width] #atlas-story .story-head h2{position:absolute"
        ));
        assert!(!STORY_FLUID_CSS.contains("<script"));
    }

    #[test]
    fn standalone_css_is_the_unscoped_offline_sim_stylesheet() {
        // Unscoped (standalone page) markers from `sim/sim.css` itself.
        assert!(STANDALONE_STORY_CSS.contains(":root{"));
        assert!(STANDALONE_STORY_CSS.contains("--paper:#f4f1ea"));
        assert!(!STANDALONE_STORY_CSS.contains("#atlas-story"));
        for banned in [
            "</style", "http://", "https://", "@import", "fetch(", "url(",
        ] {
            assert!(
                !STANDALONE_STORY_CSS.contains(banned),
                "banned string {banned:?} in the standalone story CSS"
            );
        }
    }

    #[test]
    fn inline_data_never_contains_a_raw_less_than() {
        let hostile = "{\"path\":\"</script><img src=x onerror=alert(1)>.c\"}";
        let body = inline_story_json(hostile);
        assert!(!body.contains('<'), "raw `<` survived: {body}");
        assert!(!body.contains("</script"), "script breakout survived");
        assert_eq!(
            serde_json::from_str::<Value>(&body).expect("inline JSON parses")["cases"]["scan"]["path"],
            "</script><img src=x onerror=alert(1)>.c"
        );
    }
}
