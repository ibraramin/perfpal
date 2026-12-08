/* Perfpal launch film — timeline.
 *
 * The whole film state is a pure function of one number: t, seconds since 0.
 * No Date, no Math.random, no CSS animation, no transition, no requestAnimationFrame.
 * capture.py calls renderFrame(frame / 30) once per frame and screenshots.
 */

const FPS = 30;
const DURATION = 24.0;
const XFADE = 0.25; // seconds

const SCENES = [
  { id: 1, t0: 0.0, t1: 3.2 },   // cold open
  { id: 2, t0: 3.2, t1: 7.2 },   // three outputs
  { id: 3, t0: 7.2, t1: 14.8 },  // the Atlas answer
  { id: 4, t0: 14.8, t1: 19.8 }, // the machine layer
  { id: 5, t0: 19.8, t1: 24.0 }, // end card
];

const T_PUSH_A = 7.2;   // slow push start / end
const T_PUSH_B = 14.8;
const PUSH = 0.05;

const T_HL_REPORT = 9.2;  // answer-strip highlight in
const T_HL_BENCH = 11.8;  // story-START highlight in
const T_HL_RAMP = 0.30;

const T_PANEL = [null, 14.8, 15.15, 15.45]; // panel A/B/C reveal

const clamp01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v);
const ramp = (t, t0, d) => clamp01((t - t0) / d);

let DATA = null;

/* ------------------------------------------------------------------ helpers */

function fillText(el, text, emphasis) {
  el.textContent = "";
  if (emphasis && text.includes(emphasis)) {
    const i = text.indexOf(emphasis);
    el.append(text.slice(0, i));
    const s = document.createElement("strong");
    s.textContent = emphasis;
    el.append(s, text.slice(i + emphasis.length));
  } else {
    el.textContent = text;
  }
  if (el.textContent !== text) throw new Error("text mutation: " + text);
}

function setCode(el, lines) {
  el.textContent = lines.join("\n");
}

/* --------------------------------------------------------------- assemble */

function assemble() {
  // S1 — real stdout from the shipped binary, verbatim.
  fillText(document.getElementById("term-cmd"), DATA.scan.cmd, "hyperfine");
  fillText(document.getElementById("term-scan"), DATA.scan.scan, DATA.scan.emphasis);
  fillText(document.getElementById("term-report"), DATA.scan.report, null);

  // S3 — the real report band; the shipped report.html paper is the same #f4f1ea.
  const img = document.getElementById("atlas-band");
  img.src = DATA.atlas.src;

  // S4 — verbatim excerpts of the real artifacts.
  setCode(document.getElementById("code-actions"), DATA.excerpts.actions);
  setCode(document.getElementById("code-report"), DATA.excerpts.report);
  setCode(document.getElementById("code-metrics"), DATA.excerpts.metrics);

  document.documentElement.style.setProperty("--paper", "#f4f1ea");
}

function placeHighlights() {
  const img = document.getElementById("atlas-band");
  const s = img.offsetWidth / DATA.atlas.css_w;
  const ox = img.offsetLeft;
  const oy = img.offsetTop;
  for (const hl of DATA.atlas.hl) {
    const el = document.getElementById("hl-" + hl.id);
    el.style.left = (ox + hl.x * s).toFixed(2) + "px";
    el.style.top = (oy + hl.y * s).toFixed(2) + "px";
    el.style.width = (hl.w * s).toFixed(2) + "px";
    el.style.height = (hl.h * s).toFixed(2) + "px";
  }
}

/* ---------------------------------------------------------------- render */

function renderFrame(t) {
  if (!DATA) throw new Error("renderFrame before data load");

  const frameEl = document.getElementById("frame");
  const shot = document.getElementById("shot");

  for (const s of SCENES) {
    const el = document.getElementById("scene-" + s.id);
    const op = s.t0 === 0 ? 1 : ramp(t, s.t0, XFADE);
    el.style.opacity = op.toFixed(4);
    el.style.visibility = op > 0 ? "visible" : "hidden";
    el.style.zIndex = String(s.id * 10);
  }

  // S3 slow push 1.00 -> 1.05 over the scene.
  const p = clamp01((t - T_PUSH_A) / (T_PUSH_B - T_PUSH_A));
  const delta = window.__pushDelta === undefined ? PUSH : window.__pushDelta;
  const sc = 1 + delta * p;
  frameEl.style.transform = "scale(" + sc.toFixed(5) + ")";
  shot.style.visibility = t >= SCENES[2].t0 ? "visible" : "hidden";

  // S3 highlights (reveal only, no motion).
  document.getElementById("hl-report").style.opacity = ramp(t, T_HL_REPORT, T_HL_RAMP).toFixed(4);
  document.getElementById("hl-bench").style.opacity = ramp(t, T_HL_BENCH, T_HL_RAMP).toFixed(4);

  // S4 panels reveal in reading order.
  for (const [i, el] of [["a", 1], ["b", 2], ["c", 3]]) {
    const op = ramp(t, T_PANEL[el], 0.30);
    document.getElementById("panel-" + i).style.opacity = op.toFixed(4);
  }

  document.getElementById("stage").dataset.frame = String(Math.round(t * FPS));
}

/* --------------------------------------------------------------- bootstrap */

async function boot() {
  const res = await fetch("assets/data.json", { cache: "no-store" });
  DATA = await res.json();
  assemble();
  await document.fonts.ready;
  const img = document.getElementById("atlas-band");
  await img.decode();
  placeHighlights();
  renderFrame(0);
  window.__READY = true;
}

window.renderFrame = renderFrame;
window.__FPS = FPS;
window.__DURATION = DURATION;
boot();
