// Viewport → positions and touch targets (architecture.md, *Layout and touch*). Pure.
// Every figure is from S-01, S-02 and C-01–C-09; CSS pixels, y down.
import { level as levelData } from './levels.js';

/** A point's target reaches at most this far from its centre (S-02, *Touch targets*; R-33). */
export const POINT_CAP = 56;

const CONTROL = 88; // C-05 target
const EDGE = 12; // controls from the screen edges
const BOARD_PAD = 48; // point centre to board-area edge (S-02, C-01 `full`)
const MINI_PAD = 22; // point centre to card edge in a miniature (S-01 mockup; docs/adr/0001)

/**
 * Fit unit points into a rectangle, proportions kept, `pad` from its edges, centred.
 * Returns the scale and the mapped points; `map` maps any unit coordinate the same way.
 */
function fit(points, x, y, w, h, pad) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minx = Math.min(...xs);
  const maxx = Math.max(...xs);
  const miny = Math.min(...ys);
  const maxy = Math.max(...ys);
  const bw = maxx - minx;
  const bh = maxy - miny;
  const s = bh > 0 ? Math.min((w - 2 * pad) / bw, (h - 2 * pad) / bh) : (w - 2 * pad) / bw;
  const ox = x + (w - bw * s) / 2 - minx * s;
  const oy = y + (h - bh * s) / 2 - miny * s;
  const map = ([px, py]) => [ox + px * s, oy + py * s];
  return { scale: s, points: points.map(map), map };
}

function circleOf(lv, f) {
  if (!lv.circle) return undefined;
  const [cx, cy] = f.map([lv.circle.cx, lv.circle.cy]);
  return { cx, cy, r: lv.circle.r * f.scale };
}

function minDistance(points) {
  let m = Infinity;
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      m = Math.min(m, Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]));
    }
  }
  return m;
}

function square(cx, cy, size) {
  return { x: cx - size / 2, y: cy - size / 2, w: size, h: size };
}

function choiceLayout(w, h, land) {
  // S-01, *Layout*
  const cols = land ? 4 : 2;
  const rows = land ? 2 : 4;
  const gap = 16;
  const gx = 16;
  const gy = land ? 16 : 104;
  const gw = land ? w - 16 - 112 : w - 32;
  const gh = land ? h - 32 : h - 104 - 16;
  const cw = (gw - gap * (cols - 1)) / cols;
  const ch = (gh - gap * (rows - 1)) / rows;
  const cards = [];
  for (let id = 1; id <= 8; id++) {
    const i = id - 1;
    const x = gx + (i % cols) * (cw + gap);
    const y = gy + Math.floor(i / cols) * (ch + gap);
    const lv = levelData(id);
    // the miniature keeps clear of the mark's corner (C-01 `miniature`, C-07)
    const wide = cw > 1.25 * ch;
    const f = wide
      ? fit(lv.points, x, y, cw - 56, ch, MINI_PAD)
      : fit(lv.points, x, y + 50, cw, ch - 50, MINI_PAD);
    const bedR = Math.min(12, 0.3 * minDistance(f.points));
    cards.push({
      level: id, x, y, w: cw, h: ch,
      mark: { cx: x + cw - 32, cy: y + 32 },
      mini: {
        scale: f.scale, points: f.points, bedR,
        trailW: Math.max(3, Math.min(6, bedR / 2)),
        circle: circleOf(lv, f),
      },
    });
  }
  const reset = { cx: w - 52, cy: 52, target: square(w - 52, 52, 80) };
  // the theme picker (2026-12-16): two 88 px targets, in the right column in landscape, at the
  // top left in portrait — clear of the cards and of the reset control
  const pick = (cx, cy) => ({ cx, cy, target: square(cx, cy, CONTROL) });
  const themes = land
    ? { garden: pick(w - 56, h / 2 - 50), river: pick(w - 56, h / 2 + 50) }
    : { garden: pick(56, 52), river: pick(160, 52) };
  return { cards, reset, themes };
}

function levelLayout(w, h, land, id) {
  const lv = levelData(id);
  // S-02, *Layout*
  const area = land ? { x: 112, y: 0, w: w - 224, h } : { x: 0, y: 112, w, h: h - 224 };
  const f = fit(lv.points, area.x, area.y, area.w, area.h, BOARD_PAD);
  const c = EDGE + CONTROL / 2;
  const at = (cx, cy, shape) => ({ cx, cy, shape, target: square(cx, cy, CONTROL) });
  const controls = {
    back: at(c, c, 'circle'),
    hint: at(w - c, c, 'circle'),
    undo: land ? at(w - c, h - c - CONTROL - 24, 'circle') : at(w - c - CONTROL - 24, h - c, 'circle'),
    startOver: at(w - c, h - c, 'square'),
  };
  // C-04, *Anatomy*
  const slots = [];
  for (let i = 0; i < 9; i++) {
    slots.push(land
      ? { x: i % 2 ? 76 : 36, y: 146 + Math.floor(i / 2) * 46, angle: i % 2 ? 30 : -30 }
      : { x: 36 + 40 * i, y: h - 56, angle: i % 2 ? -20 : 20 });
  }
  const branch = land
    ? { x1: 56, y1: 118, x2: 56, y2: h - 16 }
    : { x1: 16, y1: h - 56, x2: w - 232, y2: h - 56 };
  return {
    area, scale: f.scale, points: f.points, circle: circleOf(lv, f),
    bedR: 30, trailW: 12, controls, reserve: { branch, slots },
  };
}

/**
 * layout({ w, h }, screen) where screen is { kind: 'choice' } or { kind: 'level', level: id }.
 */
export function layout(viewport, screen) {
  const { w, h } = viewport;
  const land = w > h;
  const base = { w, h, orientation: land ? 'landscape' : 'portrait', screen: screen.kind };
  if (screen.kind === 'choice') return { ...base, ...choiceLayout(w, h, land) };
  return { ...base, level: screen.level, ...levelLayout(w, h, land, screen.level) };
}

const within = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

/**
 * What a touch at (x, y) lands on. On a level, `shown` names the controls that are drawn (a
 * hidden control has no target, C-05); controls are tested before points.
 */
export function hitTest(L, x, y, shown = []) {
  if (L.screen === 'choice') {
    if (within(L.reset.target, x, y)) return { kind: 'reset' };
    for (const t in L.themes) if (within(L.themes[t].target, x, y)) return { kind: 'theme', theme: t };
    for (const c of L.cards) if (within(c, x, y)) return { kind: 'card', level: c.level };
    return { kind: 'nothing' };
  }
  for (const name of shown) {
    if (within(L.controls[name].target, x, y)) return { kind: 'control', name };
  }
  let best = -1;
  let bestD = Infinity;
  L.points.forEach(([px, py], i) => {
    const d = Math.hypot(x - px, y - py);
    if (d < bestD) { bestD = d; best = i; }
  });
  return bestD <= POINT_CAP ? { kind: 'point', index: best } : { kind: 'nothing' };
}
