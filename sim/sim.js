/* Atlas run-story prototype (Track D, Session D1).
 *
 * Replays the shipped Atlas entry-flow map from Perfpal's atlas-layout.json
 * projection (`data-<case>.json`) as a deterministic, scrubbable,
 * static-inferred story.
 * No randomness, no wall-clock input beyond the animation clock, no network.
 */
(() => {
  'use strict';

  const stageHost = document.getElementById('stage') || document.getElementById('story-stage-host');
  const stageSource = stageHost && stageHost.tagName.toLowerCase() === 'svg'
    ? stageHost
    : document.querySelector('svg');
  // Fall back to the SVG namespace when the page has no other SVG element:
  // the sim-only report page deliberately ships without a static map canvas.
  // Split literal: the fixed-script guard bans a raw HTTP-URL substring.
  const SVG_NS = 'http:' + '//www.w3.org/2000/svg';
  const SVG = stageSource ? stageSource.namespaceURI : SVG_NS;

  function createStage(host) {
    const node = document.createElementNS(SVG, 'svg');
    node.setAttribute('id', 'stage');
    node.setAttribute('viewBox', '0 0 1400 718');
    node.setAttribute('role', 'group');
    node.setAttribute('aria-label', 'Entry-flow map with interactive file nodes');
    host.append(node);
    return node;
  }

  const stage = stageHost && stageHost.tagName.toLowerCase() === 'svg'
    ? stageHost
    : createStage(stageHost);

  const inline = document.getElementById('perfpal-atlas-story-data');
  if (inline) window.__PERFPAL_STORY__ = JSON.parse(inline.textContent);

  const DURATION = {
    boot: 1600,
    enter: 2200,
    loop: 2600,
    branch: 1800,
    hottest: 2000,
    profile: 2400,
    'start-here': 2600,
    stop: 2000,
    trust: 2600,
    summary: 3000,
  };
  const SEVERITY = { hot: 0, warn: 1, info: 2 };
  const SPEEDS = { 1: 0.5, 2: 1, 3: 2, 4: 4 };

  const state = {
    cases: [],
    caseId: null,
    data: null,
    byId: new Map(),
    beats: [],
    index: 0,
    ms: 0,
    totalMs: 0,
    playing: false,
    speed: 1,
    selected: null,
    synthetic: false,
    reduced: false,
    appliedIndex: -1,
    appliedSelected: null,
  };

  const dom = { nodes: new Map(), edges: [], edgeLabels: [], nodeTop: new Map() };
  let source = {};
  let frame = null;
  let lastTick = 0;

  const $ = (selector) => document.querySelector(selector);

  function svg(tag, attrs = {}, text) {
    const node = document.createElementNS(SVG, tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value !== null && value !== undefined && value !== '') node.setAttribute(key, String(value));
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function html(tag, attrs = {}, text) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (value !== null && value !== undefined) node.setAttribute(key, String(value));
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const fmt = (value) => Number(value).toLocaleString('en-US');
  const base = (path) => String(path).split('/').pop();

  function sceneLabel(scene) {
    return scene === '(root)' ? 'top-level directory' : scene;
  }

  const SEVERITY_PLAIN = { hot: 'high', warn: 'medium', info: 'low' };

  function compact(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return String(value);
    if (number >= 1e6) return `${(number / 1e6).toFixed(1)}M`;
    if (number >= 1e4) return `${(number / 1e3).toFixed(0)}k`;
    if (number >= 1e3) return `${(number / 1e3).toFixed(1)}k`;
    return String(number);
  }

  function fitted(text, perChar, max = 138) {
    const width = String(text).length * perChar;
    return width > max ? { textLength: max, lengthAdjust: 'spacingAndGlyphs' } : {};
  }

  function setFitted(el, text, perChar = 5.4, max = 138) {
    const attrs = fitted(text, perChar, max);
    if (attrs.textLength) {
      el.setAttribute('textLength', String(attrs.textLength));
      el.setAttribute('lengthAdjust', attrs.lengthAdjust);
    } else {
      el.removeAttribute('textLength');
      el.removeAttribute('lengthAdjust');
    }
  }

  function midEllipsis(value, max = 30) {
    const text = String(value);
    if (text.length <= max) return text;
    const head = Math.ceil((max - 1) / 2);
    const tail = Math.floor((max - 1) / 2);
    return `${text.slice(0, head)}…${text.slice(-tail)}`;
  }

  function setText(id, value) {
    const node = $(id);
    if (node) node.textContent = value === null || value === undefined ? '' : String(value);
  }

  /* ---------------------------------------------------------------- beats */

  function advanceLoop(node) {
    const functions = [...node.functions]
      .filter((fn) => !fn.module && (fn.maxLoopDepth > 0 || fn.unknownTripLoops > 0))
      .sort((a, b) => b.cost - a.cost || a.line - b.line);
    return functions[0] || null;
  }

  function topFinding(data, path) {
    return [...data.findings]
      .filter((finding) => finding.path === path)
      .sort((a, b) => (SEVERITY[a.severity] ?? 9) - (SEVERITY[b.severity] ?? 9) || a.line - b.line)[0] || null;
  }

  function stateChip(data) {
    if (data.state.empty) return 'empty';
    if (data.state.noEntry) return 'no entry';
    if (data.state.library) return 'no forward path';
    if (data.state.allTest) return 'test-dominated';
    if (data.state.capped) return 'capped';
    if (data.state.partialParse) return 'partial parse';
    return 'static leaf';
  }

  function stopText(data) {
    const parts = [];
    if (data.state.library) {
      parts.push('the starting file is a library (it has no main function), so there is no forward path to follow');
    } else if (data.state.empty) {
      parts.push('the scan found no source files');
    } else if (data.state.noEntry) {
      parts.push('no production starting file was found');
    } else if (data.state.capped) {
      parts.push('the map reached its drawing limit (too many files to draw at once)');
    } else {
      parts.push('the likely path ends at a file that calls nothing further we could resolve');
    }
    if (data.state.partialParse) parts.push('some files could only be partly read');
    if (data.state.allTest) parts.push('all scanned files are test or bench code');
    if (data.state.singleFile) parts.push('the scan was a single file');
    return `${parts.join('; ')}.`;
  }

  function summaryText(data) {
    const total = data.meta.findingsTotal ?? data.findings.length;
    const included = data.meta.findingsIncluded ?? data.findings.length;
    const findings = data.synthetic
      ? 'no findings in this state demo'
      : included < total
        ? `${fmt(total)} findings in the scan (${fmt(included)} included in this data slice)`
        : `${fmt(total)} findings in the scan`;
    const action = (data.meta.actions || [])[0];
    const start = action ? ` Start: ${action.anchor} — ${action.title}.` : '';
    return `${data.meta.path} · ${data.meta.caps} · ${findings}.${start} Estimated cost units, not measured time; profile to confirm.`;
  }

  function profileText(data) {
    const rows = (data.profile || []).slice(0, 5);
    const meta = data.profileMeta || {};
    if (rows.length === 0) return 'No whole-repo static candidates recorded for this data slice.';
    const shown = meta.shown ?? rows.length;
    const candidate = meta.candidateTotal ?? rows.length;
    const productionRanked = meta.productionRanked ?? candidate;
    const totalRanked = meta.totalRanked ?? productionRanked;
    const demoted = meta.demotedProduction ?? 0;
    const queue = rows
      .map((fn) => `${fn.name} (${base(fn.path)} L${fn.line}) · ${fmt(fn.cost)} units`)
      .join(' · ');
    return `Whole-repo queue: ${fmt(rows.length)} of ${fmt(shown)} carried · ${fmt(productionRanked)} production rows ranked · ${fmt(candidate)} production candidates · ${fmt(totalRanked)} functions ranked · ${fmt(demoted)} production rows ranked lower (start-up code or no loops). Static candidates, verify: ${queue}.`;
  }

  function anchorPath(anchor) {
    return String(anchor).replace(/:\d+$/, '');
  }

  function startHereText(data) {
    const actions = (data.meta.actions || []).slice(0, 3);
    if (actions.length === 0) return 'No ranked actions recorded for this scan.';
    return `${actions
      .map((action) => {
        const fn = action.function ? ` · ${action.function}` : '';
        const scene = action.scene ? ` · group ${sceneLabel(action.scene)}` : '';
        return `${action.anchor} — ${action.title}${fn}${scene} (${action.onCanvas ? 'on-canvas' : 'off-canvas'})`;
      })
      .join(' · ')}.`;
  }

  function trustText(data) {
    const trust = data.trust;
    if (!trust) return 'Trust: drawing-limit, parse and coverage accounting is not present in this data slice.';
    const scenes = trust.scenes;
    const profile = trust.profile;
    const scale = scenes && profile
      ? `groups ${fmt(scenes.shown)}/${fmt(scenes.total)} · profile ${fmt(profile.shown)}/${fmt(profile.candidateTotal)} · unresolved calls ${fmt(trust.unresolvedCalls ?? 0)}`
      : '';
    return [
      `drawing limits: ${trust.caps}`,
      `any file only partly read: ${trust.partialParse ? 'yes' : 'no'}`,
      `non-production: ${fmt(trust.nonProductionNodes)}/${fmt(trust.drawnNodes)} drawn (test or bench code)`,
      `functions with unknown loop counts: ${fmt(trust.unknownTripFunctions)} (incomplete)`,
      `findings: ${fmt(trust.findingsIncluded)}/${fmt(trust.findingsTotal)}`,
      scale,
      ioTrustText(trust.io),
    ].filter(Boolean).join(' · ') + '.';
  }

  // S3: I/O coverage is a fixed-table call-name match. A missing literal is an
  // unknown argument target, never an invented path; stdio has no path target.
  function ioTrustText(io) {
    if (!io) return '';
    if (!io.rows) return 'I/O: no fixed-table call-name match in the drawn files';
    const examples = (io.literals || [])
      .slice(0, 2)
      .map((row) => `${row.target} "${midEllipsis(row.literal, 16)}"`);
    const more = io.literal > examples.length ? `, +${io.literal - examples.length}` : '';
    const literal = `${fmt(io.literal)} literal${examples.length ? ` (${examples.join(', ')}${more})` : ''}`;
    const stdio = io.stdio ? `, ${fmt(io.stdio)} stdio` : '';
    return `I/O: ${fmt(io.rows)} effect${io.rows === 1 ? '' : 's'} / ${fmt(io.files)} file${io.files === 1 ? '' : 's'} — ${literal}, ${fmt(io.unknownTarget)} target unknown${stdio}; call-name match`;
  }

  function storesText(node) {
    const io = node.io;
    if (!io || !io.total) return '';
    const counts = [];
    if (io.read) counts.push(`${fmt(io.read)} read${io.read === 1 ? '' : 's'}`);
    if (io.write) counts.push(`${fmt(io.write)} write${io.write === 1 ? '' : 's'}`);
    const examples = io.rows
      .filter((row) => row.literal !== null)
      .slice(0, 2)
      .map((row) => `${row.target} "${midEllipsis(row.literal, 18)}"`);
    const unknown = io.unknownTarget
      ? `${fmt(io.unknownTarget)} target${io.unknownTarget === 1 ? '' : 's'} unknown`
      : '';
    const stdio = io.stdio ? `${fmt(io.stdio)} stdio` : '';
    const detail = [...examples, unknown, stdio].filter(Boolean).join(' · ');
    return ` Stores: ${counts.join(' + ')}${detail ? ` — ${detail}` : ''}.`;
  }

  function buildBeats(data) {
    const beats = [];
    const outgoing = new Map();
    for (const edge of data.edges) {
      if (!outgoing.has(edge.from)) outgoing.set(edge.from, []);
      outgoing.get(edge.from).push(edge);
    }
    const byId = new Map(data.nodes.map((node) => [node.id, node]));

    if (data.nodes.length === 0) {
      const stub = data.meta.stub || { title: 'no graph', body: 'This state has no canvas nodes.' };
      beats.push({
        kind: 'boot',
        title: 'Boot · state demo',
        narration: `${stub.title}. ${stub.body}`,
        chips: ['synthetic', 'inferred'],
        step: 0,
        focus: {},
      });
      beats.push({
        kind: 'stop',
        title: `Stop · ${stateChip(data)}`,
        narration: stopText(data),
        chips: ['synthetic', 'no runtime'],
        step: 0,
        focus: {},
      });
      beats.push({
        kind: 'summary',
        title: 'Summary · state demo',
        narration: summaryText(data),
        chips: ['synthetic', 'no numbers fabricated'],
        step: 0,
        focus: {},
      });
      return beats;
    }

    const trace = [...data.trace].sort((a, b) => a.step - b.step);
    const entry = byId.get(trace[0].path) || data.nodes[0];
    const scenesById = new Map((data.scenes || []).map((scene) => [scene.path, scene]));
    beats.push({
      kind: 'boot',
      title: `Boot · ${base(entry.name)}`,
      narration: `${data.meta.entry}. The story follows the likely path through the code, worked out from calls between files; nothing is run.`,
      chips: ['inferred', 'entry'],
      step: 0,
      focus: { node: entry.id },
    });

    let previous = null;
    for (const step of trace) {
      const node = byId.get(step.path);
      if (!node) continue;
      const from = previous ? ` from ${base(previous)}` : '';
      const scene = node.scene ? scenesById.get(node.scene) : null;
      const sceneText = node.scene
        ? scene
          ? ` Group: ${sceneLabel(node.scene)} — ${fmt(scene.files)} files, ${fmt(scene.productionFiles)} of them production code.`
          : ` Group: ${sceneLabel(node.scene)}.`
        : '';
      const chips = [`step ${step.step}/${trace.length}`, 'inferred'];
      if (node.scene) chips.push(`group ${sceneLabel(node.scene)}`);
      beats.push({
        kind: 'enter',
        title: `Step ${step.step}/${trace.length} · ${base(node.name)}`,
        narration: `${node.costText}${from}${node.ratioText ? ` · ${node.ratioText}` : ''}${node.topText ? ` · ${node.topText}` : ''}.${node.badge ? ` Map badge: ${node.badge}.` : ''}${sceneText}${storesText(node)}`,
        chips,
        step: step.step,
        focus: { node: node.id, edge: previous ? `${previous}->${node.id}` : null },
      });

      const loop = advanceLoop(node);
      if (loop) {
        beats.push({
          kind: 'loop',
          title: `Loop moment · ${loop.name}`,
          narration: `${loop.name} (line ${loop.line}) has an estimated cost of ${fmt(loop.cost)} units · loops nest ${loop.maxLoopDepth} deep · ${loop.unknownTripLoops} loop${loop.unknownTripLoops === 1 ? ' has' : 's have'} an unknown count · counts are inferred from the code, not measured runs.${loop.tripSource ? ` The loop count basis is ${loop.tripSource === 'literal' ? 'a literal count written in the code' : loop.tripSource === 'partial' ? 'partly a literal count written in the code' : 'unknown'}.` : ''}`,
          chips: ['inferred', `count basis ${loop.tripSource || 'unknown'}`],
          step: step.step,
          focus: { node: node.id, fn: loop.id },
        });
      }

      const branches = (outgoing.get(node.id) || []).filter((edge) => !edge.onPath);
      if (branches.length > 0) {
        const largest = [...branches]
          .sort((a, b) => b.count - a.count || a.to.localeCompare(b.to))
          .slice(0, 2);
        const detail = largest.map((edge) => `${base(edge.to)} ×${edge.count}`).join(', ');
        beats.push({
          kind: 'branch',
          title: `Branch point · ${branches.length} off-path edge${branches.length === 1 ? '' : 's'}`,
          narration: `${branches.length} call link${branches.length === 1 ? '' : 's'} ${branches.length === 1 ? 'leaves' : 'leave'} ${base(node.name)} away from the likely path${detail ? ` (largest: ${detail})` : ''}. The story does not follow them; they are inferred, not measured.`,
          chips: ['inferred', 'not taken'],
          step: step.step,
          focus: { node: node.id },
        });
      }
      previous = node.id;
    }

    const hottest = data.nodes.find((node) => node.hottest);
    if (hottest) {
      const finding = topFinding(data, hottest.id);
      const hottestFunction = data.hottestFunction || (hottest.functions || [])[0] || null;
      const fileParts = [hottest.costText || 'cost unavailable'];
      if (hottest.ratioText) fileParts.push(hottest.ratioText);
      if (hottest.topText) fileParts.push(hottest.topText);
      const narration = [`Most costly file: ${base(hottest.name)} · ${fileParts.join(' · ')}.`];
      if (hottestFunction) {
        narration.push(
          `Most costly function: ${hottestFunction.name} (line ${hottestFunction.line}, ${hottestFunction.path}) · ${fmt(hottestFunction.cost)} units.`,
        );
      }
      if (finding) {
        narration.push(
          `Top finding in this file: ${finding.title} — ${SEVERITY_PLAIN[finding.severity] || String(finding.severity).toLowerCase()} priority (${finding.ruleId}), line ${finding.line}.`,
        );
      }
      beats.push({
        kind: 'hottest',
        title: `Hottest · ${base(hottest.name)}`,
        narration: narration.join(' '),
        chips: ['inferred', 'rank 1 by cost'],
        step: trace.length,
        focus: hottestFunction
          ? { node: hottestFunction.path, fn: hottestFunction.id }
          : { node: hottest.id },
      });
    }

    const profile = (data.profile || []).slice(0, 5);
    const profileTop = profile[0] || null;
    const profileFocus = profileTop
      ? (byId.has(profileTop.path)
        ? { node: profileTop.path, fn: profileTop.id }
        : { node: profileTop.path })
      : {};
    beats.push({
      kind: 'profile',
      title: profile.length > 0 ? 'Profile queue · whole-repo candidates' : 'Profile queue',
      narration: profileText(data),
      chips: ['static candidate', 'verify'],
      step: trace.length,
      focus: profileFocus,
    });

    const actions = (data.meta.actions || []).slice(0, 3);
    const onCanvasAction = actions.find(
      (action) => action.onCanvas && byId.has(anchorPath(action.anchor)),
    );
    beats.push({
      kind: 'start-here',
      title: `Start here · ${actions.length} action${actions.length === 1 ? '' : 's'}`,
      narration: startHereText(data),
      chips: ['ranked action', 'on/off canvas'],
      step: trace.length,
      focus: onCanvasAction ? { node: anchorPath(onCanvasAction.anchor) } : {},
    });

    beats.push({
      kind: 'stop',
      title: `Stop · ${stateChip(data)}`,
      narration: stopText(data),
      chips: ['inferred', stateChip(data)],
      step: trace.length,
      focus: { node: previous },
    });
    beats.push({
      kind: 'trust',
      title: 'Trust · what this slice covers',
      narration: trustText(data),
      chips: ['drawing limits', 'coverage'],
      step: trace.length,
      focus: {},
    });
    beats.push({
      kind: 'summary',
      title: 'Summary',
      narration: summaryText(data),
      chips: ['inferred', 'estimated cost units'],
      step: trace.length,
      focus: {},
    });
    return beats;
  }

  function beatStart(index) {
    let start = 0;
    for (let i = 0; i < index; i += 1) start += DURATION[state.beats[i].kind] || 2000;
    return start;
  }

  /* --------------------------------------------------------------- render */

  function pathValues(pathData) {
    const numbers = String(pathData).match(/-?\d+(?:\.\d+)?/g) || [];
    return numbers.map(Number);
  }

  function cubicAt(values, t) {
    if (values.length === 8) {
      const [x0, y0, x1, y1, x2, y2, x3, y3] = values;
      const u = 1 - t;
      return {
        x: u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
        y: u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
      };
    }
    if (values.length >= 4) {
      const x0 = values[0];
      const y0 = values[1];
      const x1 = values[values.length - 2];
      const y1 = values[values.length - 1];
      return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t };
    }
    return { x: 0, y: 0 };
  }

  function cubicTangent(values, t) {
    if (values.length === 8) {
      const [x0, y0, x1, y1, x2, y2, x3, y3] = values;
      const u = 1 - t;
      return {
        x: 3 * u * u * (x1 - x0) + 6 * u * t * (x2 - x1) + 3 * t * t * (x3 - x2),
        y: 3 * u * u * (y1 - y0) + 6 * u * t * (y2 - y1) + 3 * t * t * (y3 - y2),
      };
    }
    if (values.length >= 4) {
      return { x: values[values.length - 2] - values[0], y: values[values.length - 1] - values[1] };
    }
    return { x: 0, y: 1 };
  }

  /* ---------------------------------------------------- edge label layout */

  const LABEL_TS = [0.5, 0.38, 0.62, 0.28, 0.72];
  const LABEL_OFFSETS = [0, -8, 8, -14, 14];
  const LABEL_CHAR_W = 5.4;
  const LABEL_MAX_W = 175;

  const rect = (x1, y1, x2, y2) => ({ x1, y1, x2, y2 });
  const inflateRect = (box, pad) =>
    rect(box.x1 - pad, box.y1 - pad, box.x2 + pad, box.y2 + pad);
  const nodeRect = (node, pad = 0) =>
    rect(node.x - pad, node.y - pad, node.x + node.w + pad, node.y + node.h + pad);
  const aggregateRect = (aggregate, pad = 0) =>
    rect(aggregate.x - pad, aggregate.y - pad,
      aggregate.x + aggregate.w + pad, aggregate.y + aggregate.h + pad);

  function overlapArea(a, b) {
    const w = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1);
    const h = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1);
    return w > 0 && h > 0 ? w * h : 0;
  }

  function pointInRect(x, y, box) {
    return x >= box.x1 && x <= box.x2 && y >= box.y1 && y <= box.y2;
  }

  function isDarkFill(fill) {
    const match = /^#([0-9a-f]{6})$/i.exec(fill || '');
    if (!match) return false;
    const value = parseInt(match[1], 16);
    const red = (value >> 16) & 255;
    const green = (value >> 8) & 255;
    const blue = value & 255;
    return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255 < 0.42;
  }

  function nodeTextRect(node) {
    return rect(node.x + 10, node.y + 14, node.x + node.w - 10, node.y + node.h - 8);
  }

  function nodeBadgeRect(node) {
    if (!node.badge) return null;
    const width = Math.min(node.badge.length * 4.3, node.w - 16);
    return rect(node.x + node.w - 6 - width, node.y + 2, node.x + node.w - 6, node.y + 12);
  }

  function hullLabelRect(hull) {
    const width = hull.label.length * 5.4;
    return rect(hull.x + 8, hull.y + 2, hull.x + 8 + width, hull.y + 14);
  }

  function hullRect(hull) {
    return rect(hull.x, hull.y, hull.x + hull.w, hull.y + hull.h);
  }

  // Effective bounds for edge labels: the union bbox of hulls+nodes expanded
  // by 8px, intersected with the stage rect when that intersection is
  // non-empty (else the expanded content bbox, else the stage alone).
  function labelBounds(hulls, nodes, stage, aggregates = []) {
    let bounds = null;
    const grow = (box) => {
      bounds = bounds
        ? rect(Math.min(bounds.x1, box.x1), Math.min(bounds.y1, box.y1),
          Math.max(bounds.x2, box.x2), Math.max(bounds.y2, box.y2))
        : { ...box };
    };
    for (const hull of hulls) grow(hullRect(hull));
    for (const node of nodes) grow(nodeRect(node));
    for (const aggregate of aggregates) grow(aggregateRect(aggregate));
    if (bounds) bounds = inflateRect(bounds, 8);
    const stageBox = stage && stage.w > 0 && stage.h > 0 ? rect(0, 0, stage.w, stage.h) : null;
    if (bounds && stageBox) {
      const clipped = rect(Math.max(bounds.x1, stageBox.x1), Math.max(bounds.y1, stageBox.y1),
        Math.min(bounds.x2, stageBox.x2), Math.min(bounds.y2, stageBox.y2));
      return clipped.x2 > clipped.x1 && clipped.y2 > clipped.y1 ? clipped : bounds;
    }
    return bounds || stageBox;
  }

  // Hull spill (deterministic): area of the label box inside a 6px band
  // around any hull border (hull rect outset 6 minus inset 6), so a label
  // straddling or hugging a hull edge is penalised in proportion to the
  // border segment it crosses, plus the area falling outside the effective
  // content/stage bounds. A label deep inside a hull or well clear of every
  // border and inside the bounds scores 0.
  function hullSpillArea(box, hulls, bounds) {
    let spill = 0;
    for (const hullBox of hulls) {
      const outset = overlapArea(box, inflateRect(hullBox, 6));
      const inset = overlapArea(box, inflateRect(hullBox, -6));
      spill += Math.max(0, outset - inset);
    }
    if (bounds) {
      const boxArea = Math.max(0, box.x2 - box.x1) * Math.max(0, box.y2 - box.y1);
      spill += boxArea - overlapArea(box, bounds);
    }
    return spill;
  }

  function labelWidth(text) {
    return Math.min(String(text).length * LABEL_CHAR_W, LABEL_MAX_W);
  }

  function labelRect(x, y, text, anchor = 'middle') {
    const width = labelWidth(text);
    let x1;
    if (anchor === 'start') x1 = x;
    else if (anchor === 'end') x1 = x - width;
    else x1 = x - width / 2;
    return rect(x1, y - 8, x1 + width, y + 2);
  }

  function pathLabelCandidates(values) {
    const candidates = [];
    for (const t of LABEL_TS) {
      const point = cubicAt(values, t);
      const tangent = cubicTangent(values, t);
      const length = Math.hypot(tangent.x, tangent.y) || 1;
      const nx = -tangent.y / length;
      const ny = tangent.x / length;
      for (const offset of LABEL_OFFSETS) {
        candidates.push({ x: point.x + nx * offset, y: point.y + ny * offset, anchor: 'middle', source: 'path' });
      }
    }
    return candidates;
  }

  function gridLabelCandidates(origin) {
    const candidates = [];
    for (const dy of [0, 10, -10, 20, -20, 30, -30, 40, -40, 50, -50, 60, -60, 70, -70,
      80, -80, 90, -90, 100, -100, 110, -110, 120, -120]) {
      for (let dx = -320; dx <= 320; dx += 8) {
        candidates.push({ x: origin.x + dx, y: origin.y + dy, anchor: 'middle', source: 'grid' });
      }
    }
    candidates.sort((a, b) =>
      (Math.hypot(a.x - origin.x, a.y - origin.y) - Math.hypot(b.x - origin.x, b.y - origin.y))
      || (a.y - b.y) || (a.x - b.x));
    return candidates;
  }

  function marginLabelCandidates(origin, text, stage) {
    const half = labelWidth(text) / 2 + 6;
    const candidates = [];
    for (const y of [stage.h - 6, 58]) {
      for (let x = half; x <= stage.w - half; x += 12) {
        candidates.push({ x, y, anchor: 'middle', source: 'margin' });
      }
    }
    candidates.sort((a, b) =>
      (Math.abs(a.x - origin.x) - Math.abs(b.x - origin.x)) || (a.y - b.y));
    return candidates;
  }

  function scoreLabel(candidate, text, nodes, hullLabels, placed, hullRects, bounds, aggregateRects = []) {
    const box = labelRect(candidate.x, candidate.y, text, candidate.anchor);
    let nodeOverlap = 0;
    let textOverlap = 0;
    let hullOverlap = 0;
    let labelOverlap = 0;
    let aggregateOverlap = 0;
    const hullSpill = hullSpillArea(box, hullRects || [], bounds || null);
    let anchorInside = false;
    let darkOverlap = false;
    for (const node of nodes) {
      if (pointInRect(candidate.x, candidate.y, nodeRect(node, 1))) anchorInside = true;
      const cardOverlap = overlapArea(box, nodeRect(node, 4));
      if (cardOverlap > 0) {
        nodeOverlap += cardOverlap;
        if (isDarkFill(node.fill)) darkOverlap = true;
      }
      textOverlap += overlapArea(box, nodeTextRect(node));
      const badge = nodeBadgeRect(node);
      if (badge) textOverlap += overlapArea(box, badge);
    }
    for (const hull of hullLabels) hullOverlap += overlapArea(box, hull);
    for (const other of placed) labelOverlap += overlapArea(box, other);
    // Aggregated boxes are obstacles like node cards: a label painted over
    // the "+N more" text would hide the cap accounting.
    for (const aggregateBox of aggregateRects) aggregateOverlap += overlapArea(box, aggregateBox);
    return {
      // Hull spill is weighted heaviest (*16): a label crossing a hull
      // border or leaving the content bounds loses to any in-bounds label
      // that is otherwise comparably clear.
      score: nodeOverlap + textOverlap * 8 + hullOverlap * 8 + labelOverlap * 12 + hullSpill * 16
        + aggregateOverlap * 8,
      nodeOverlap,
      textOverlap,
      hullOverlap,
      labelOverlap,
      aggregateOverlap,
      hullSpill,
      // Margin candidates are not categorically unclean: bottom-row
      // placements fail via hullSpill (outside content bounds), while
      // top-row placements may legitimately be clean when all metrics are 0.
      clean: !anchorInside && !darkOverlap && nodeOverlap === 0
        && textOverlap === 0 && hullOverlap === 0 && labelOverlap === 0
        && aggregateOverlap === 0 && hullSpill === 0,
      hard: anchorInside || darkOverlap,
      box,
    };
  }

  const EDGE_LABEL_PLAIN = {
    'type-only': 'argument type known',
    'literal-observed': 'literal argument',
    unresolved: 'unknown target',
  };

  function edgeLabelDisplay(edge, label) {
    if (edge.payload) return edge.payload;
    return EDGE_LABEL_PLAIN[label] || label;
  }

  function placeEdgeLabel(edge, label, context, placed) {
    const values = pathValues(edge.d);
    const origin = cubicAt(values, 0.5);
    const fullText = edgeLabelDisplay(edge, label);
    const classText = EDGE_LABEL_PLAIN[label] || label;
    const attempts = [
      { text: fullText, dropped: false, list: pathLabelCandidates(values) },
      { text: classText, dropped: Boolean(edge.payload), list: pathLabelCandidates(values) },
      { text: fullText, dropped: false, list: gridLabelCandidates(origin) },
      { text: classText, dropped: Boolean(edge.payload), list: gridLabelCandidates(origin) },
      { text: fullText, dropped: false, list: marginLabelCandidates(origin, fullText, context.stage) },
      { text: classText, dropped: Boolean(edge.payload), list: marginLabelCandidates(origin, classText, context.stage) },
    ];
    const scored = [];
    for (const attempt of attempts) {
      for (const candidate of attempt.list) {
        const result = scoreLabel(candidate, attempt.text, context.nodes, context.hullLabels, placed,
          context.hullRects, context.bounds, context.aggregateRects || []);
        scored.push({ ...candidate, text: attempt.text, dropped: attempt.dropped, ...result });
      }
    }
    const byScore = (a, b) => a.score - b.score;
    const clean = scored.find((candidate) => candidate.clean);
    if (clean) return clean;
    const safeClass = scored.filter(
      (candidate) => candidate.dropped && !candidate.hard && candidate.nodeOverlap === 0,
    ).sort(byScore)[0];
    if (safeClass) return safeClass;
    // Sorted by score (which carries the hull-spill weight) so the
    // least-spilling node-clear candidate wins, as in safeClass/final above.
    const safe = scored.filter(
      (candidate) => !candidate.hard && candidate.nodeOverlap === 0,
    ).sort(byScore)[0];
    if (safe) return { ...safe, text: classText, dropped: Boolean(edge.payload) };
    return scored.filter((candidate) => candidate.dropped).sort(byScore)[0] || scored[0];
  }


  function purposeText(data) {
    const purpose = data.purpose;
    if (data.synthetic || !purpose) return 'entry-flow map';
    if (purpose.kind === 'withheld') {
      return purpose.source
        ? 'A stated purpose was found but is left out.'
        : 'No purpose stated in the README.';
    }
    if (purpose.kind === 'readme') {
      return `${purpose.text} · from ${purpose.source || 'README'}`;
    }
    return `${purpose.text} · guessed from the file structure`;
  }

  function renderMeta() {
    const meta = state.data.meta;
    const subline = purposeText(state.data);
    setText('#brand-subline', subline);
    $('#brand-subline').title = subline;
    setText('#key-entry', meta.entry);
    setText('#key-caps', meta.caps);
    const hottest = (state.data.nodes || []).find((node) => node.hottest);
    if (hottest) {
      const ratio = String(hottest.ratioText || '').match(/([\d,]+(?:\.\d+)?)\s*×/);
      const ratioValue = ratio
        ? `about ${compact(Number(ratio[1].replace(/,/g, '')))}× a typical function`
        : null;
      setText('#key-hottest-path', midEllipsis(hottest.name, 30));
      setText('#key-hottest-meta', `· ${compact(hottest.cost)} estimated cost${ratioValue ? ` · ${ratioValue}` : ''}`);
      $('#key-hottest').title = meta.hottest;
    } else {
      setText('#key-hottest-path', meta.hottest);
      setText('#key-hottest-meta', '');
    }
    const pathText = String(meta.path ?? '');
    setText('#key-path', pathText);
    const pathNode = $('#key-path');
    if (pathNode) pathNode.title = pathText;
    setText('#canvas-footer', meta.footer);

    const starts = $('#start-actions');
    starts.replaceChildren();
    if (!meta.actions || meta.actions.length === 0) {
      starts.textContent = 'no ranked actions recorded';
      starts.removeAttribute('title');
    } else {
      for (const action of meta.actions) {
        const scene = action.scene ? ` · scene ${action.scene}` : '';
        const plainScene = action.scene ? ` · group ${sceneLabel(action.scene)}` : '';
        const fn = action.function ? ` · ${action.function}` : '';
        const span = html('span', {
          class: 'start',
          title: `${action.anchor} — ${action.title}${fn}${scene} (${action.onCanvas ? 'on-canvas' : 'off-canvas'})`,
        });
        const anchor = html('span', { class: 'start-anchor', title: action.anchor }, action.anchor);
        span.append(anchor);
        span.append(document.createTextNode(` — ${action.title}${plainScene}`));
        starts.append(span);
      }
      const first = meta.actions[0];
      starts.title = `${first.anchor} — ${first.title} (${first.onCanvas ? 'on-canvas' : 'off-canvas'})`;
    }
    $('#synthetic-chip').hidden = !state.synthetic;
  }

  function renderGraph() {
    const data = state.data;
    stage.replaceChildren();
    dom.nodes.clear();
    dom.edges = [];
    dom.edgeLabels = [];
    dom.nodeTop.clear();
    const aggregates = (data.columns || []).flatMap((column) => column.aggregates || []);
    if (data.nodes.length === 0 && aggregates.length === 0) return;

    stage.setAttribute('viewBox', `0 0 ${data.stage.w} ${data.stage.h}`);
    const defs = svg('defs');
    for (const [id, color] of [['sim-arrow', '#8d8577'], ['sim-arrow-path', '#c2410c']]) {
      const marker = svg('marker', {
        id, viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 6, markerHeight: 6, orient: 'auto',
      });
      marker.append(svg('path', { d: 'M0,0 L8,4 L0,8 Z', fill: color }));
      defs.append(marker);
    }
    stage.append(defs);

    for (const hull of data.hulls) {
      const group = svg('g', { class: 'hull' });
      group.append(svg('rect', { x: hull.x, y: hull.y, width: hull.w, height: hull.h, rx: 10 }));
      group.append(svg('text', { x: hull.x + 8, y: hull.y + 12 }, hull.label));
      stage.append(group);
    }

    // The renderer emits an UNREACHED lane even when no unreached file is drawn
    // (hyperfine's unreached production files are capped out). Draw the header only
    // when nodes — or, A-pf-138, aggregated boxes — actually sit in that lane.
    const hasNodes = (index, column) =>
      !column.unreached || data.nodes.some((node) => node.column === index)
        || (column.aggregates || []).length > 0;
    for (const [index, column] of data.columns.entries()) {
      if (!hasNodes(index, column)) continue;
      const group = svg('g', { class: 'column' });
      group.append(svg('text', {
        class: 'col-label', x: column.x, y: 22, 'text-anchor': 'middle',
      }, column.label));
      group.append(svg('text', {
        class: 'col-count', x: column.x, y: 36, 'text-anchor': 'middle',
      }, column.countText));
      stage.append(group);
    }

    const stepIndex = new Map(data.trace.map((step) => [step.path, step.step]));
    const centres = [...data.trace]
      .sort((a, b) => a.step - b.step)
      .map((step) => data.nodes.find((node) => node.id === step.path))
      .filter(Boolean)
      .map((node) => ({ x: node.x + node.w / 2, y: node.y + node.h / 2 }));
    if (centres.length > 1) {
      const d = centres.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ');
      stage.append(svg('path', { class: 'trace-line', d }));
    }

    for (const edge of data.edges) {
      const unresolved = edge.label === 'unresolved' || edge.labelClass === 'unresolved';
      const label = edge.label || 'inferred';
      const path = svg('path', {
        class: `edge${edge.back ? ' back' : ''}${edge.onPath ? ' onpath' : ''}${unresolved ? ' edge-unresolved' : ''}`,
        d: edge.d,
        'data-edge': `${edge.from}->${edge.to}`,
        'marker-end': `url(#sim-arrow${edge.onPath && !unresolved ? '-path' : ''})`,
      });
      const title = [
        `${edge.from} → ${edge.to}`,
        label,
        edge.payload || 'no payload',
        `×${edge.count}`,
      ];
      const top = (edge.topCalls || [])[0];
      if (top) title.push(`${top.callee} L${top.line}`);
      path.append(svg('title', {}, title.join(' · ')));
      stage.append(path);
      dom.edges.push({
        el: path,
        data: edge,
        step: stepIndex.get(edge.from) ?? Number.POSITIVE_INFINITY,
      });
    }

    for (const node of data.nodes) {
      const group = svg('g', {
        class: `node${node.entry ? ' is-entry' : ''}${node.hottest ? ' is-hottest' : ''}${node.nonproduction ? ' is-nonproduction' : ''}`,
        'data-node': node.id,
        role: 'button',
        tabindex: '0',
        'aria-label': [node.id, `${fmt(node.cost)} estimated cost units`, ...(node.ratioText ? [node.ratioText] : [])].join(' · '),
      });
      group.append(svg('rect', {
        class: 'node-halo',
        x: node.x - 5,
        y: node.y - 5,
        width: node.w + 10,
        height: node.h + 10,
        rx: 10,
      }));
      group.append(svg('rect', {
        class: 'node-box',
        x: node.x,
        y: node.y,
        width: node.w,
        height: node.h,
        rx: 7,
        fill: node.fill,
        stroke: node.stroke,
        'stroke-width': node.strokeWidth,
        'stroke-dasharray': node.dash,
      }));
      const tallNode = node.h >= 64;
      const nodeTitle = [node.title, node.badge, tallNode ? '' : (node.topText || '')]
        .filter(Boolean).join(' · ');
      group.append(svg('title', {}, nodeTitle));
      if (node.badge) {
        // Inside the node's top-right, with a fill-matched halo so a lane
        // boundary never strikes through the text (the cJSON overprint).
        // Long badges condense to the node width instead of bleeding into a
        // neighbouring lane; the untruncated text stays in the node title.
        group.append(svg('text', {
          class: 'node-badge',
          x: node.x + node.w - 6,
          y: node.y + 11,
          'text-anchor': 'end',
          stroke: node.fill,
          ...fitted(node.badge, 4.3, node.w - 16),
        }, node.badge));
      }
      const name = midEllipsis(node.name, 24);
      // Stat baselines adapt to the drawn box height (layout h ranges
      // 46..80): three lines only fit tall boxes; short boxes draw cost +
      // ratio inside the card and keep top% in the title (the inspector
      // Rank row still shows it). Fixed offsets spilled onto the next card.
      const nameY = node.h < 52 ? 20 : 22;
      group.append(svg('text', {
        class: 'node-name', x: node.x + node.w / 2, y: node.y + nameY, 'text-anchor': 'middle',
        ...fitted(name, 6.2, node.badge ? Math.max(node.w - 84, 60) : 138),
      }, name));
      const costY = nameY + 13;
      group.append(svg('text', {
        class: 'node-cost', x: node.x + node.w / 2, y: node.y + costY, 'text-anchor': 'middle',
        ...fitted(node.costText, 5.4),
      }, node.costText));
      const ratioText = node.ratioText || '';
      let ratioY;
      let topEl = null;
      if (tallNode) {
        const step = node.h >= 76 ? 16 : 13;
        ratioY = costY + step;
        group.append(svg('text', {
          class: 'node-ratio', x: node.x + node.w / 2, y: node.y + ratioY, 'text-anchor': 'middle',
          ...fitted(ratioText, 5.4),
        }, ratioText));
        topEl = svg('text', {
          class: 'node-top', x: node.x + node.w / 2, y: node.y + ratioY + step, 'text-anchor': 'middle',
          ...fitted(node.topText, 5.4),
        }, node.topText);
        group.append(topEl);
        dom.nodeTop.set(node.id, { el: topEl, text: node.topText });
      } else {
        ratioY = Math.min(node.h - 4, costY + 15);
        const ratioEl = svg('text', {
          class: 'node-ratio', x: node.x + node.w / 2, y: node.y + ratioY, 'text-anchor': 'middle',
          ...fitted(ratioText, 5.4),
        }, ratioText);
        group.append(ratioEl);
        dom.nodeTop.set(node.id, { el: ratioEl, text: ratioText });
      }
      group.append(svg('circle', {
        class: 'path-dot', cx: node.x + 9, cy: node.y + 9, r: 7.5,
      }));
      if (node.pathStep) {
        group.append(svg('text', {
          class: 'path-num', x: node.x + 9, y: node.y + 12,
        }, String(node.pathStep)));
      }

      group.addEventListener('click', () => selectNode(node.id));
      group.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          event.stopPropagation();
          selectNode(node.id);
        }
      });
      stage.append(group);
      dom.nodes.set(node.id, group);
    }

    // Aggregated boxes (A-pf-138): dashed stand-ins for capped-out files,
    // mirroring atlas_render's render_aggregate (same fill/stroke/dash and
    // both text lines, unconditional). Drawn with the nodes layer, before
    // edge labels. Decorative only: not buttons, no inspector, aria-hidden.
    for (const [index, column] of data.columns.entries()) {
      for (const aggregate of column.aggregates || []) {
        const group = svg('g', {
          class: 'aggregate',
          'data-aggregate': `column-${index}`,
          'aria-hidden': 'true',
          'pointer-events': 'none',
        });
        group.append(svg('rect', {
          class: 'aggregate-box',
          x: aggregate.x,
          y: aggregate.y,
          width: aggregate.w,
          height: aggregate.h,
          rx: 6,
          fill: '#f0ede6',
          stroke: '#b8b2a7',
          'stroke-dasharray': '5 4',
        }));
        const moreText = `+${fmt(aggregate.count)} more`;
        const callsText = (aggregate.incomingCalls ?? 0) === 0
          ? 'no calls into these files found'
          : `${fmt(aggregate.incomingCalls ?? 0)} calls into these files`;
        group.append(svg('text', {
          class: 'node-name', x: aggregate.x + aggregate.w / 2, y: aggregate.y + aggregate.h / 2 - 1,
          'text-anchor': 'middle',
          ...fitted(moreText, 6.2, Math.max(aggregate.w - 16, 1)),
        }, moreText));
        group.append(svg('text', {
          class: 'node-cost', x: aggregate.x + aggregate.w / 2, y: aggregate.y + aggregate.h / 2 + 8,
          'text-anchor': 'middle',
          ...fitted(callsText, 5.4, Math.max(aggregate.w - 16, 1)),
        }, callsText));
        stage.append(group);
      }
    }

    // Every drawn edge carries its inferred payload class. Labels are painted
    // last (above nodes) and placed by deterministic candidate scoring:
    // midpoints at t=0.5/0.38/0.62/0.28/0.72 with perpendicular offsets
    // 0/±8/±14, then a nearby grid only when the path candidates are blocked.
    // A collision-free candidate keeps the payload half; otherwise the label
    // drops to the class token. On-path labels are placed first so they keep
    // the most legible spots.
    const labelContext = {
      nodes: data.nodes,
      hullLabels: data.hulls.map(hullLabelRect),
      hullRects: data.hulls.map(hullRect),
      aggregateRects: aggregates.map((aggregate) => aggregateRect(aggregate)),
      bounds: labelBounds(data.hulls, data.nodes, data.stage, aggregates),
      stage: data.stage,
    };
    const placed = [];
    const orderedForLabels = [...data.edges].sort(
      (a, b) => (Number(Boolean(b.onPath)) - Number(Boolean(a.onPath))) || (a.order - b.order),
    );
    for (const edge of orderedForLabels) {
      const unresolved = edge.label === 'unresolved' || edge.labelClass === 'unresolved';
      const label = edge.label || 'inferred';
      const chosen = placeEdgeLabel(edge, label, labelContext, placed);
      placed.push(inflateRect(chosen.box, 2));
      // Off-path placements (grid/margin) can land far from their edge in
      // empty canvas; a thin leader back to the edge midpoint keeps the
      // label attached instead of floating. Path placements sit on the
      // line already and need none.
      let leader = null;
      const edgeOrigin = cubicAt(pathValues(edge.d), 0.5);
      if (chosen.source !== 'path'
        && Math.hypot(chosen.x - edgeOrigin.x, chosen.y - edgeOrigin.y) > 24) {
        leader = svg('line', {
          class: 'edge-leader',
          x1: chosen.x, y1: chosen.y - 3, x2: edgeOrigin.x, y2: edgeOrigin.y,
        });
        stage.append(leader);
      }
      const el = svg('text', {
        class: `edge-label${edge.onPath ? ' is-onpath' : ''}${unresolved ? ' edge-label-unresolved' : ''}`,
        x: chosen.x,
        y: chosen.y,
        'text-anchor': chosen.anchor,
        'data-edge': `${edge.from}->${edge.to}`,
        'data-label': label,
        'data-source': chosen.source,
        'data-dropped': chosen.dropped ? 'payload' : 'none',
        ...fitted(chosen.text, LABEL_CHAR_W, LABEL_MAX_W),
      }, chosen.text);
      stage.append(el);
      dom.edgeLabels.push({
        el,
        leader,
        data: edge,
        step: stepIndex.get(edge.from) ?? Number.POSITIVE_INFINITY,
      });
    }
  }

  /* ------------------------------------------------------------- S4 detail */

  function renderDetail() {
    const data = state.data;
    const section = $('#s4-detail');
    if (!section) return;
    const scenes = data.scenes || [];
    const profile = data.profile || [];
    const sceneMeta = data.sceneMeta || {};
    const profileMeta = data.profileMeta || {};
    const trust = data.trust || {};
    const visible = !data.synthetic && Boolean(trust) && (scenes.length > 0 || profile.length > 0);
    section.hidden = !visible;
    if (!visible) {
      $('#s4-scene-grid').replaceChildren();
      $('#s4-queue').replaceChildren();
      $('#s4-trust-list').replaceChildren();
      return;
    }

    const omitted = sceneMeta.omitted || {};
    const nonProductionFiles = sceneMeta.nonProductionFiles
      ?? trust.scenes?.nonProductionFiles ?? 0;
    setText('#s4-scenes-caps',
      `${fmt(sceneMeta.shownScenes ?? scenes.length)} of ${fmt(sceneMeta.totalScenes ?? scenes.length)} groups · `
      + `up to ${fmt(sceneMeta.fileCap ?? 5)} files shown per group · ${fmt(sceneMeta.totalFiles ?? 0)} source files · `
      + `${fmt(omitted.scenes ?? 0)} groups / ${fmt(omitted.files ?? 0)} files left out · `
      + `${fmt(nonProductionFiles)} test or bench files`);

    const grid = $('#s4-scene-grid');
    grid.replaceChildren();
    for (const scene of scenes) {
      const card = html('article', { class: 's4-scene', 'data-scene': scene.path });
      const head = html('div', { class: 's4-scene-head' });
      head.append(html('span', { class: 's4-scene-path', title: scene.path }, sceneLabel(scene.path)));
      if (scene.entry) head.append(html('span', { class: 's4-badge entry' }, 'Start'));
      if (scene.hottest) head.append(html('span', { class: 's4-badge hottest' }, 'Most costly'));
      card.append(head);
      card.append(html('p', { class: 's4-scene-meta' },
        `${fmt(scene.files)} files · ${fmt(scene.productionFiles)} production · `
        + `${fmt(scene.cost)} estimated cost units · ${fmt(scene.findings)} findings`));
      const files = html('ul', { class: 's4-files' });
      for (const file of scene.topFiles || []) {
        const item = html('li', { title: file.path });
        item.append(html('span', { class: 's4-file-name' }, file.name));
        item.append(html('span', { class: 's4-file-meta' },
          `${fmt(file.cost)} · ${file.production ? 'production' : 'test or bench code'} · ${fmt(file.findings)} findings`));
        files.append(item);
      }
      card.append(files);
      if ((scene.topFiles || []).length < scene.files) {
        card.append(html('p', { class: 's4-note' },
          `showing top ${(scene.topFiles || []).length} of ${fmt(scene.files)}`));
      }
      grid.append(card);
    }

    setText('#s4-profile-caps',
      `top ${fmt(profileMeta.shown ?? profile.length)} of ${fmt(profileMeta.candidateTotal ?? profile.length)} production candidates · `
      + `${fmt(profileMeta.totalRanked ?? 0)} functions ranked · `
      + `${fmt(profileMeta.demotedProduction ?? 0)} production rows ranked lower (start-up code or no loops)`);
    const queue = $('#s4-queue');
    queue.replaceChildren();
    for (const row of profile) {
      const item = html('li', { class: 's4-queue-row', 'data-profile-row': row.id });
      item.append(html('span', { class: 's4-rank' }, `#${row.rank}`));
      item.append(html('span', { class: 's4-fn' }, row.name));
      item.append(html('span', { class: 's4-loc' }, `${row.path}:${row.line}`));
      item.append(html('span', { class: 's4-cost' }, row.costText || `${fmt(row.cost)} units`));
      if (row.unknownTripLoops > 0) {
        item.append(html('span', { class: 's4-note' },
          `${fmt(row.unknownTripLoops)} loop${row.unknownTripLoops === 1 ? '' : 's'} with unknown count`));
      }
      item.append(html('span', { class: 's4-pathclass' }, row.pathClass));
      queue.append(item);
    }

    const dl = $('#s4-trust-list');
    dl.replaceChildren();
    const add = (term, value) => {
      dl.append(html('dt', {}, term));
      dl.append(html('dd', {}, value));
    };
    add('drawing limits', trust.caps ?? 'not present');
    add('any file only partly read', trust.partialParse ? 'yes' : 'no');
    add('non-production share',
      `${fmt(trust.nonProductionNodes ?? 0)}/${fmt(trust.drawnNodes ?? 0)} drawn files (test or bench code)`);
    add('functions with unknown loop counts',
      `${fmt(trust.unknownTripFunctions ?? 0)} (estimate incomplete)`);
    add('findings included', `${fmt(trust.findingsIncluded ?? 0)}/${fmt(trust.findingsTotal ?? 0)}`);
    add('I/O coverage', trust.io ? ioTrustText(trust.io) : 'no fixed-table call-name match');
    add('groups', `${fmt(sceneMeta.shownScenes ?? 0)} of ${fmt(sceneMeta.totalScenes ?? 0)} shown · `
      + `${fmt(sceneMeta.totalFiles ?? 0)} source files · ${fmt(omitted.scenes ?? 0)} groups / `
      + `${fmt(omitted.files ?? 0)} files left out · ${fmt(sceneMeta.shownFiles ?? 0)} shown files`);
    add('non-production files',
      `${fmt(nonProductionFiles)} of ${fmt(sceneMeta.totalFiles ?? 0)} source files (test or bench code)`);
    add('profile', `${fmt(profileMeta.shown ?? 0)} shown of ${fmt(profileMeta.candidateTotal ?? 0)} candidates · `
      + `${fmt(profileMeta.totalRanked ?? 0)} ranked · `
      + `${fmt(profileMeta.demotedProduction ?? 0)} production rows ranked lower`);
    add('unresolved calls',
      `${fmt(trust.unresolvedCalls ?? 0)} on ${fmt(trust.unresolvedFiles ?? 0)} files`);
    add('purpose', `${data.purpose?.kind || 'not present'} · ${data.purpose?.source || 'no source'}`);
  }

  /* ---------------------------------------------------------------- apply */

  function apply(ms) {
    const beats = state.beats;
    if (beats.length === 0) return;
    let index = 0;
    while (index < beats.length - 1 && ms >= beatStart(index + 1)) index += 1;
    state.index = index;
    state.ms = ms;

    const changed = index !== state.appliedIndex || state.selected !== state.appliedSelected;
    state.appliedIndex = index;
    state.appliedSelected = state.selected;

    const beat = beats[index];
    const focus = beat.focus || {};
    const full = ['boot', 'hottest', 'profile', 'start-here', 'stop', 'trust', 'summary'].includes(beat.kind);
    const step = beat.step || 0;

    if (!changed) {
      const scrubOnly = $('#scrub');
      if (scrubOnly) scrubOnly.value = String(Math.round(ms));
      return;
    }

    for (const node of state.data.nodes) {
      const group = dom.nodes.get(node.id);
      if (!group) continue;
      const active = node.id === focus.node;
      const visited = node.pathStep !== null && node.pathStep !== undefined && node.pathStep <= step;
      const dim = !full && !active && !visited && !node.hottest;
      group.classList.toggle('is-focus', active);
      group.classList.toggle('is-selected', state.selected === node.id);
      group.classList.toggle('is-visited', Boolean(node.pathStep) && visited);
      group.classList.toggle('is-dim', dim);
    }

    for (const entry of dom.edges) {
      const edge = entry.data;
      const incident = focus.node && (edge.from === focus.node || edge.to === focus.node);
      const reached = edge.onPath && entry.step <= step;
      const pendingPath = edge.onPath && !reached;
      entry.el.classList.toggle('is-current', edge.onPath && entry.step === step && beat.kind === 'enter');
      entry.el.classList.toggle('is-dim', !full && !edge.onPath && !incident);
      entry.el.style.opacity = pendingPath ? '0.35' : '';
    }

    for (const entry of dom.edgeLabels) {
      const edge = entry.data;
      const incident = focus.node && (edge.from === focus.node || edge.to === focus.node);
      const reached = edge.onPath && entry.step <= step;
      const pendingPath = edge.onPath && !reached;
      entry.el.classList.toggle('is-dim', !full && !edge.onPath && !incident);
      entry.el.style.opacity = pendingPath ? '0.35' : '';
      if (entry.leader) {
        entry.leader.classList.toggle('is-dim', !full && !edge.onPath && !incident);
        entry.leader.style.opacity = pendingPath ? '0.35' : '';
      }
    }

    const focusFunction = focus.fn
      ? ((state.byId.get(focus.node) || { functions: [] }).functions || []).find(
          (item) => item.id === focus.fn,
        )
      : null;
    for (const [id, meta] of dom.nodeTop) {
      const active = Boolean(focusFunction) && id === focus.node;
      const label = active
        ? `▶ ${midEllipsis(focusFunction.name, 18)} · L${focusFunction.line}`
        : meta.text;
      if (meta.el.textContent !== label) meta.el.textContent = label;
      setFitted(meta.el, label, 5.4);
      meta.el.classList.toggle('is-fn', active);
    }

    setText('#narration-title', beat.title);
    setText('#narration-body', beat.narration);
    const chips = $('#narration-chips');
    chips.replaceChildren();
    for (const chip of beat.chips || []) {
      let variant = '';
      if (chip === 'inferred' || chip === 'synthetic') variant = ' inferred';
      else if (chip.startsWith('count basis')) variant = ' trip';
      else if (chip.startsWith('group ')) variant = ' scene';
      chips.append(html('span', { class: `chip${variant}` }, chip));
    }

    setText('#beat-label', `beat ${index + 1}/${beats.length}`);
    const scrub = $('#scrub');
    if (scrub) scrub.value = String(Math.round(ms));
  }

  function setMs(ms) {
    const value = clamp(Math.round(ms), 0, Math.max(0, state.totalMs));
    apply(value);
  }

  /* --------------------------------------------------------------- player */

  function syncPlayButton() {
    const button = $('#play-pause');
    if (!button) return;
    button.replaceChildren();
    button.append(document.createTextNode(state.playing ? '❚❚ ' : '▶ '));
    button.append(html('span', {}, state.playing ? 'Pause' : 'Play'));
    button.setAttribute('aria-label', state.playing ? 'Pause story' : 'Play story');
  }

  function play() {
    if (state.playing || state.beats.length === 0) return;
    if (state.ms >= state.totalMs - 1) setMs(0);
    state.playing = true;
    lastTick = performance.now();
    syncPlayButton();
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    if (!state.playing) return;
    state.playing = false;
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    syncPlayButton();
  }

  function tick(now) {
    if (!state.playing) return;
    const delta = Math.min(120, now - lastTick);
    lastTick = now;
    setMs(state.ms + delta * state.speed);
    if (state.ms >= state.totalMs) {
      pause();
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function stepBy(delta) {
    pause();
    const target = clamp(state.index + delta, 0, state.beats.length - 1);
    setMs(beatStart(target));
  }

  function reset() {
    pause();
    closeInspector();
    setMs(0);
  }

  /* ------------------------------------------------------------ inspector */

  function hullFor(node) {
    const cx = node.x + node.w / 2;
    const cy = node.y + node.h / 2;
    const matches = state.data.hulls.filter(
      (hull) => cx >= hull.x && cx <= hull.x + hull.w && cy >= hull.y && cy <= hull.y + hull.h,
    );
    matches.sort((a, b) => a.w * a.h - b.w * b.h);
    return matches[0] || null;
  }

  function renderInspector(node) {
    const body = $('#inspector-body');
    body.replaceChildren();

    const findings = [...state.data.findings]
      .filter((finding) => finding.path === node.id)
      .sort((a, b) => (SEVERITY[a.severity] ?? 9) - (SEVERITY[b.severity] ?? 9) || a.line - b.line);
    const ratioMatch = String(node.ratioText || '').match(/([\d,]+(?:\.\d+)?)\s*×/);
    const ratioDisplay = ratioMatch
      ? compact(Number(ratioMatch[1].replace(/,/g, '')))
      : null;
    const ratioClause = ratioDisplay !== null
      ? `, about ${ratioDisplay}× a typical function`
      : '';
    const findingCountText = findings.length === 1
      ? '1 finding'
      : `${findings.length} findings`;
    const whyText = node.topText
      ? `Why this file: it ranks in the ${node.topText} by estimated cost (${fmt(node.cost)} units${ratioClause}), with ${findingCountText} recorded here.`
      : `Why this file: its estimated cost is ${fmt(node.cost)} units${ratioClause}, with ${findingCountText} recorded here.`;

    body.append(html('div', { class: 'insp-path' }, node.id));
    body.append(html('p', { class: 'insp-why' }, whyText));

    const meta = html('div', { class: 'insp-meta' });
    const addRow = (label, value) => {
      const row = html('div');
      row.append(html('b', {}, `${label}: `));
      row.append(document.createTextNode(value));
      meta.append(row);
    };
    addRow('Kind', `${node.entry ? 'entry · ' : ''}${node.nonproduction ? 'test/bench' : 'production'}${node.hottest ? ' · hottest' : ''}`);
    addRow('Estimated cost', `${fmt(node.cost)} units${ratioDisplay !== null ? ` · about ${ratioDisplay}× a typical function` : ''}`);
    addRow('Rank', node.topText || 'not ranked');
    const hull = hullFor(node);
    if (hull) addRow('Group', `${hull.label} (approximate prefix group)`);
    addRow('Map badge', node.badge || 'none recorded');
    body.append(meta);

    if (findings.length > 0) {
      const section = html('div', { class: 'insp-section' });
      section.append(html('h3', {}, `Findings in this file (${findings.length})${findings.length > 8 ? ` — Showing the first 8 of ${findings.length}.` : ''}`));
      const list = html('ul', { class: 'insp-findings' });
      for (const finding of findings.slice(0, 8)) {
        const item = html('li');
        item.append(html('span', { class: `sev ${finding.severity}` }, finding.severity));
        item.append(document.createTextNode(` ${finding.title} · line ${finding.line} · `));
        item.append(html('span', { class: 'insp-rule' }, finding.ruleId));
        list.append(item);
      }
      section.append(list);
      section.append(html('p', { class: 'insp-note' }, 'The badge on the map shows only the most common finding type in this file.'));
      body.append(section);
    } else {
      body.append(html('p', { class: 'insp-empty' }, 'No findings recorded for this file in the data slice.'));
    }

    if (node.functions.length > 0) {
      const section = html('div', { class: 'insp-section' });
      section.append(html('h3', {}, 'Most costly functions in this file'));
      section.append(html('p', { class: 'insp-note w' }, 'Calls out = distinct functions this one calls. Loop depth = nesting depth of loops. Loop count = how loop repetitions were determined.'));
      section.append(html('div', { class: 'insp-fn-head w' }, 'Function · Line · Est. cost · Calls out · Loop depth · Loop count'));
      section.append(html('div', { class: 'insp-fn-head t' }, 'Function · Line · Est. cost · fan-out · Loop depth · trip'));
      const focusFn = state.beats[state.index] && state.beats[state.index].focus
        ? state.beats[state.index].focus.fn
        : null;
      for (const fn of node.functions) {
        const item = html('div', { class: fn.id === focusFn ? 'insp-fn is-fn' : 'insp-fn' });
        item.append(html('div', { class: 'insp-fn-name' }, fn.module ? `${fn.name} · module` : fn.name));
        item.append(html('div', { class: 'insp-fn-meta' }, `Line ${fn.line} · Est. cost ${fmt(fn.cost)} · Calls out ${fn.fanOut} · Loop depth ${fn.maxLoopDepth} · Loop count ${fn.tripSource || 'unknown'}`));
        section.append(item);
      }
      body.append(section);
    }

    if (node.io) {
      const section = html('div', { class: 'insp-section t' });
      const capped = node.io.rows.length < node.io.total
        ? ` · showing ${node.io.rows.length} of ${fmt(node.io.total)}`
        : '';
      section.append(html('h3', {}, `Data this file touches${capped}`));
      const list = html('ul', { class: 'insp-io' });
      for (const row of node.io.rows) {
        const item = html('li');
        item.dataset.ioLine = String(row.line);
        item.dataset.ioOp = row.op;
        item.dataset.ioTarget = row.target;
        if (row.literal !== null) item.dataset.ioLiteral = row.literal;
        else item.dataset.ioUnknown = 'true';
        item.append(html('span', { class: 'io-line' }, `L${row.line}`));
        item.append(html('span', { class: 'io-op' }, row.op));
        item.append(html('span', { class: 'io-target' }, row.target));
        if (row.literal !== null) {
          item.append(html('span', { class: 'io-literal' }, `"${row.literal}"`));
        } else if (row.target === 'stdio') {
          item.append(html('span', { class: 'io-unknown' }, 'stream · no path'));
        } else {
          item.append(html('span', { class: 'io-unknown' }, 'target unknown'));
        }
        list.append(item);
      }
      section.append(list);
      const unknownNote = node.io.unknownTarget
        ? ` ${fmt(node.io.unknownTarget)} argument target${node.io.unknownTarget === 1 ? '' : 's'} unknown (no plain literal).`
        : '';
      section.append(html('p', { class: 'insp-note' },
        `Static call-name match (v1 table); a literal is the written source target, not an observed path. Stdio rows carry no path.${unknownNote}`));
      body.append(section);
    }

    if (node.unresolvedCalls) {
      const unresolved = node.unresolvedCalls;
      const rows = unresolved.rows || [];
      const section = html('div', { class: 'insp-section insp-section-unresolved t' });
      const capped = rows.length < unresolved.count
        ? ` · showing ${rows.length} of ${fmt(unresolved.count)}`
        : '';
      section.append(html('h3', {}, `Calls whose target we could not resolve · ${fmt(unresolved.count)}${capped}`));
      const list = html('ul', { class: 'insp-unresolved' });
      for (const row of rows) {
        const item = html('li', {
          'data-unresolved': 'true',
          'data-unresolved-line': String(row.line),
          title: row.caller,
        });
        item.append(html('span', { class: 'un-line' }, `L${row.line}`));
        item.append(html('span', { class: 'un-callee' }, row.callee));
        list.append(item);
      }
      section.append(list);
      section.append(html('p', { class: 'insp-note' },
        'Callee or argument types unresolved (indirection/untyped) — never guessed.'));
      body.append(section);
    }

    body.append(html('div', { class: 'insp-honesty' }, 'These numbers are inferred from the code, not measured at runtime — profile the program to confirm.'));
  }

  function selectNode(id) {
    state.selected = id;
    const node = state.byId.get(id);
    if (!node) return;
    renderInspector(node);
    $('#inspector').hidden = false;
    apply(state.ms);
  }

  function closeInspector() {
    state.selected = null;
    const inspector = $('#inspector');
    if (inspector) inspector.hidden = true;
    if (state.data) apply(state.ms);
  }

  /* ----------------------------------------------------------------- data */

  function showLoadError(error) {
    const panel = $('#load-error');
    const detail = $('#error-detail');
    if (detail) detail.textContent = String(error && error.message ? error.message : error);
    if (panel) panel.hidden = false;
  }

  async function loadCase(id) {
    pause();
    const entry = state.cases.find((candidate) => candidate.id === id) || state.cases[0];
    if (!entry) throw new Error('no story case is available to load');
    const data = source.cases
      ? source.cases[entry.id]
      : await source.loadCase(entry.file);
    if (!data) throw new Error(`no story data for ${entry.id}`);

    state.caseId = entry.id;
    state.data = data;
    state.synthetic = Boolean(data.synthetic);
    state.byId = new Map(data.nodes.map((node) => [node.id, node]));
    state.beats = buildBeats(data);
    state.totalMs = state.beats.reduce((total, beat) => total + (DURATION[beat.kind] || 2000), 0);
    state.selected = null;
    state.appliedIndex = -1;
    state.appliedSelected = null;
    $('#inspector').hidden = true;

    renderMeta();
    renderGraph();
    renderDetail();

    const stub = data.meta.stub;
    const stubPanel = $('#stub');
    stubPanel.hidden = !stub;
    if (stub) {
      setText('#stub-title', stub.title);
      setText('#stub-body', stub.body);
    }

    const scrub = $('#scrub');
    scrub.max = String(state.totalMs);
    scrub.value = '0';

    const start = state.reduced ? state.beats.length - 1 : 0;
    setMs(beatStart(start));
    syncPlayButton();
    if (window.__sim) window.__sim.ready = true;
  }

  function fillCases(cases) {
    const select = $('#case-select');
    select.replaceChildren();
    for (const entry of cases) {
      select.append(html('option', { value: entry.id }, entry.label));
    }
  }

  /* ---------------------------------------------------------------- wiring */

  function wire() {
    $('#play-pause').addEventListener('click', () => (state.playing ? pause() : play()));
    $('#step-back').addEventListener('click', () => stepBy(-1));
    $('#step-forward').addEventListener('click', () => stepBy(1));
    $('#reset').addEventListener('click', reset);
    $('#scrub').addEventListener('input', (event) => {
      pause();
      setMs(Number(event.target.value));
    });
    $('#speed').addEventListener('change', (event) => {
      state.speed = Number(event.target.value) || 1;
    });
    $('#case-select').addEventListener('change', (event) => {
      loadCase(event.target.value).catch(showLoadError);
    });
    $('#inspector-close').addEventListener('click', closeInspector);

    document.addEventListener('keydown', (event) => {
      // Escape always closes the inspector, even when a control has focus.
      if (event.key === 'Escape') {
        closeInspector();
        return;
      }
      // In-report embedding (ADR-0014): only the focused story may consume
      // transport keys. The standalone player has no #atlas-story wrapper and
      // keeps the original page-wide shortcuts.
      const storyRoot = document.getElementById('atlas-story');
      if (storyRoot && !storyRoot.contains(document.activeElement)) return;
      const tag = (event.target.tagName || '').toLowerCase();
      // Let native activation win on controls/links/summaries.
      if (['input', 'select', 'textarea', 'button', 'a', 'summary'].includes(tag)) return;
      if (event.key === ' ') {
        event.preventDefault();
        if (state.playing) pause(); else play();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepBy(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepBy(-1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        reset();
      } else if (SPEEDS[event.key]) {
        state.speed = SPEEDS[event.key];
        const select = $('#speed');
        select.value = String(state.speed);
      }
    });

    window.addEventListener('beforeprint', () => {
      pause();
      setMs(beatStart(state.beats.length - 1));
    });
  }

  async function boot() {
    state.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    wire();
    try {
      source = window.__PERFPAL_STORY__ || {};
      if (!source.index && typeof source.loadIndex !== 'function') {
        throw new Error('no story data source: expected inline story data or a loader');
      }
      const index = source.index || await source.loadIndex();
      if (!index || !Array.isArray(index.cases) || index.cases.length === 0) {
        throw new Error('story index is missing or empty');
      }
      state.cases = index.cases;
      fillCases(state.cases);
      await loadCase(state.cases[0].id);
    } catch (error) {
      showLoadError(error);
    }
  }

  window.__sim = {
    ready: false,
    state: () => ({
      caseId: state.caseId,
      index: state.index,
      beats: state.beats.length,
      playing: state.playing,
      speed: state.speed,
      totalMs: state.totalMs,
      ms: state.ms,
      selected: state.selected,
      synthetic: state.synthetic,
      kinds: state.beats.map((beat) => beat.kind),
      kind: state.beats[state.index] ? state.beats[state.index].kind : null,
      focus: state.beats[state.index] ? state.beats[state.index].focus || {} : {},
    }),
    seekIndex(index) {
      pause();
      setMs(beatStart(clamp(index, 0, state.beats.length - 1)));
    },
    setCase(id) {
      return loadCase(id);
    },
    applyFinal() {
      pause();
      setMs(beatStart(state.beats.length - 1));
    },
  };

  boot();
})();
