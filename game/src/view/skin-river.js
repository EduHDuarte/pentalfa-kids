// The river theme (2026-12-16): frogs, seen from above, on the giant water lilies (vitórias-
// régias) of a river; the lines are trails of small lily pads; the frogs wait on a floating
// log. It draws the same parts as skin-garden.js, by the same names (see skin.js).
import { THEME } from '../theme.js';
import { el, group, strokeAll } from './art.js';

const T = THEME.river;
export const name = 'river';
export const CHOSEN_GLOW = THEME.glow;
export const PAGE = T.water;
const SHADOW_OPACITY = 0.25;

/** The background: a radial river with gentle current lines across it. */
export function background(g, L) {
  const defs = el('defs', {}, g);
  const rg = el('radialGradient', { id: 'bg', cx: '50%', cy: '45%', r: '75%' }, defs);
  el('stop', { offset: '0', 'stop-color': T.water }, rg);
  el('stop', { offset: '1', 'stop-color': T.waterEdge }, rg);
  el('rect', { x: 0, y: 0, width: L.w, height: L.h, fill: 'url(#bg)' }, g);
  const waves = el('g', { fill: 'none', stroke: T.current, 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.35 }, g);
  for (let i = 0, y = 22; y < L.h; i++, y += 44) {
    let d = `M${-((i * 53) % 120)} ${y}`;
    for (let x = 0; x < L.w + 240; x += 120) d += ' q 60 -10 120 0';
    el('path', { d }, waves);
  }
}

/** One decoration at (x, y), `kind` in [0, 1): a ripple, a fish's shadow or bubbles (never a pad,
 * which would read as part of a trail). */
export function decorate(g, x, y, kind) {
  const at = group(g, Math.round(x), Math.round(y), { angle: Math.round(kind * 900) % 360 });
  if (kind < 0.4) {
    at.setAttribute('transform', `translate(${Math.round(x)} ${Math.round(y)})`);
    el('path', {
      d: 'M-12 0 Q0 -6 12 0 M-7 6 Q0 2 7 6', fill: 'none', stroke: T.ripple, 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: 0.55,
    }, at);
  } else if (kind < 0.75) {
    el('path', { d: 'M-12 0 C-6 -6 6 -6 10 0 C6 6 -6 6 -12 0 Z M10 0 L17 -5 L17 5 Z', fill: T.fish, opacity: 0.45 }, at);
  } else {
    el('circle', { cx: 0, cy: 0, r: 3, fill: 'none', stroke: T.ripple, 'stroke-width': 1.5, opacity: 0.6 }, at);
    el('circle', { cx: 6, cy: -5, r: 2, fill: 'none', stroke: T.ripple, 'stroke-width': 1.2, opacity: 0.6 }, at);
  }
}

/** A small lily pad with its notch, radius r, centred on (0, 0). */
function miniPad(parent, r) {
  el('circle', { cx: 0, cy: r * 0.18, r: r + 0.5, fill: T.shadow, opacity: SHADOW_OPACITY }, parent);
  el('circle', { cx: 0, cy: 0, r, fill: T.leaf, stroke: T.padInk, 'stroke-width': 2 }, parent);
  el('path', { d: `M0 0 L${r} ${-r * 0.36} L${r} ${r * 0.36} Z`, fill: T.padInk }, parent);
}

const PAD_STEP = 27; // px between the small pads of a full trail
const PAD_CLEAR = 35; // no small pad this close to a point

/** The lines: trails of small lily pads (full); a dotted line of tiny ones (miniature). */
export function lines(trails, s, geo, variant) {
  if (variant !== 'full') {
    const w = geo.trailW + 2;
    const dots = { 'stroke-dasharray': `0 ${w * 2}`, 'stroke-linecap': 'round', fill: 'none' };
    strokeAll(trails, s, { stroke: T.padInk, 'stroke-width': w + 2, ...dots });
    strokeAll(trails, s, { stroke: T.leaf, 'stroke-width': w, ...dots });
    return;
  }
  // a lane of calmer, lighter water under the pads, so the trail reads as one path
  strokeAll(trails, s, { stroke: T.lane, 'stroke-width': 26, opacity: 0.55, fill: 'none' });
  let k = 0;
  const pad = (x, y) => miniPad(group(trails, x, y, { angle: (k++ * 70) % 360 }), 10);
  if (s.circle) {
    const { cx, cy, r } = s.circle;
    const n = Math.floor((2 * Math.PI * r) / PAD_STEP);
    for (let i = 0; i < n; i++) {
      const t = (2 * Math.PI * i) / n;
      const x = cx + r * Math.cos(t);
      const y = cy + r * Math.sin(t);
      if (geo.points.some((p) => Math.hypot(p[0] - x, p[1] - y) < PAD_CLEAR)) continue;
      pad(x, y);
    }
    return;
  }
  for (const [a, b] of s.segs) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round((len - 2 * PAD_CLEAR) / PAD_STEP));
    for (let i = 0; i <= n; i++) {
      const t = (PAD_CLEAR + (i * (len - 2 * PAD_CLEAR)) / n) / len;
      pad(a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]));
    }
  }
}

/**
 * The point: a giant water lily, its upturned red rim, veins and a pale centre. `r` is the size
 * the garden's heart has (28 in a level); the pad reaches ≈ 1.18 r. Returns the rim (its stroke
 * is the "not here" rim).
 */
export function bed(parent, r, rim = 2) {
  const f = r / 28;
  el('ellipse', { cx: 0, cy: 3 * f, rx: 35 * f, ry: 35 * f, fill: T.shadow, opacity: SHADOW_OPACITY }, parent);
  const outer = el('circle', { cx: 0, cy: 0, r: 33 * f, fill: T.rim, stroke: T.padInk, 'stroke-width': rim }, parent);
  el('circle', { cx: 0, cy: 0, r: 28 * f, fill: T.leaf, stroke: T.rimIn, 'stroke-width': rim * 0.8 }, parent);
  if (f > 0.6) {
    const veins = el('g', { stroke: T.vein, 'stroke-width': 1.3, opacity: 0.7 }, parent);
    for (let k = 0; k < 12; k++) {
      const t = (k * Math.PI) / 6;
      el('line', { x1: 0, y1: 0, x2: 26 * f * Math.cos(t), y2: 26 * f * Math.sin(t) }, veins);
    }
  }
  el('circle', { cx: 0, cy: 0, r: 19 * f, fill: T.centre }, parent);
  return outer;
}

function budShape(p, fill, ink, line) {
  el('path', { d: 'M0 -16 C9 -10 11 2 6 9 L-6 9 C-11 2 -9 -10 0 -16 Z', fill, stroke: ink, 'stroke-width': 2 }, p);
  if (line) el('path', { d: 'M0 -16 C-2 -6 -2 2 0 9 M0 -16 C4 -6 4 2 3 9', fill: 'none', stroke: line, 'stroke-width': 1.6 }, p);
}

/** The free point: the water lily's plump cream-pink bud between spiky sepals. */
export function bud(p) {
  budShape(p, T.bud, T.budInk, T.budLine);
  el('path', {
    d: 'M-9 4 C-12 9 -8 14 0 13 C8 14 12 9 9 4 C6 8 3 9 0 9 C-3 9 -6 8 -9 4 Z',
    fill: T.sepal, stroke: T.sepalInk, 'stroke-width': 1.5,
  }, p);
  el('ellipse', { cx: -3.5, cy: -5, rx: 1.8, ry: 3.6, fill: T.petal, opacity: 0.7 }, p);
}

/** A reachable destination: the open water lily, white petals round pink ones. */
export function flower(p) {
  for (let k = 0; k < 10; k++) {
    el('ellipse', { cx: 0, cy: -16, rx: 6, ry: 11, transform: `rotate(${k * 36 + 18})`, fill: T.petal, stroke: T.flowerInk, 'stroke-width': 1.6 }, p);
  }
  for (let k = 0; k < 8; k++) {
    el('ellipse', { cx: 0, cy: -10, rx: 4.5, ry: 8, transform: `rotate(${k * 45})`, fill: T.petalInner, stroke: T.flowerInk, 'stroke-width': 1.4 }, p);
  }
  el('circle', { cx: 0, cy: 0, r: 6, fill: T.flowerCentre, stroke: T.flowerInk, 'stroke-width': 1.6 }, p);
}

/** Stuck (C-02 `wilted`), `w` 0 to 1: as the garden's, the stalk bends over and the bud hangs, greyed. */
export function wilted(p, w) {
  if (w < 1) bud(group(p, 0, 0, { angle: 50 * w, attrs: { opacity: 1 - w } }));
  const q = group(p, 0, 0, { attrs: { opacity: w } });
  el('path', { d: 'M-4 18 C-4 4 0 -10 12 -12', fill: 'none', stroke: T.wiltSepal, 'stroke-width': 4, 'stroke-linecap': 'round' }, q);
  const h = group(q, 12, -12, { angle: 160 });
  const b2 = group(h, 0, -7);
  budShape(b2, T.wilt, T.wiltInk, T.wiltLine);
  el('path', { d: 'M-9 4 C-12 9 -8 14 0 13 C8 14 12 9 9 4 C6 8 3 9 0 9 C-3 9 -6 8 -9 4 Z', fill: T.wiltSepal, stroke: T.wiltInk, 'stroke-width': 1.5 }, b2);
}

function limb(p, d, w) {
  const at = { d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  el('path', { ...at, stroke: T.frogInk, 'stroke-width': w + 3.6 }, p);
  el('path', { ...at, stroke: T.leg, 'stroke-width': w }, p);
}

function toes(p, pts, r) {
  for (const [x, y] of pts) el('circle', { cx: x, cy: y, r, fill: T.leg, stroke: T.frogInk, 'stroke-width': 1.4 }, p);
}

/** The frog seen from above, snout up, head and body centred on (0, 0); legs folded or `spread`. */
function frog(p, spread) {
  for (const k of [-1, 1]) {
    if (!spread) {
      // hind leg folded in a Z beside the body, front leg out and forward
      limb(p, `M${7 * k} 11 L${18 * k} 4 L${15 * k} 19 L${21 * k} 25`, 5.5);
      toes(p, [[24 * k, 28], [20 * k, 29.5], [25 * k, 24]], 2.4);
      limb(p, `M${9 * k} -5 L${17 * k} -3 L${19 * k} -12`, 4);
      toes(p, [[18 * k, -15.5], [21.5 * k, -14], [16 * k, -14]], 2);
    } else {
      // ready to leap, or leaping: hind legs stretched back, front legs reaching forward
      limb(p, `M${7 * k} 12 L${13 * k} 22 L${15 * k} 33`, 5.5);
      toes(p, [[13 * k, 37], [17 * k, 36.5], [19 * k, 33.5]], 2.4);
      limb(p, `M${9 * k} -6 L${15 * k} -14 L${16 * k} -23`, 4);
      toes(p, [[14 * k, -26], [17.5 * k, -26.5], [19 * k, -23.5]], 2);
    }
  }
  el('path', {
    d: 'M0 -23 C7 -23 12 -17 13 -10 C15 -2 15 8 12 14 C9 19 4 21 0 21 C-4 21 -9 19 -12 14 C-15 8 -15 -2 -13 -10 C-12 -17 -7 -23 0 -23 Z',
    fill: T.skin, stroke: T.frogInk, 'stroke-width': 2.2,
  }, p);
  el('path', { d: 'M0 -8 C4 -2 4 10 0 16 C-4 10 -4 -2 0 -8 Z', fill: T.stripe, opacity: 0.9 }, p);
  for (const [x, y, r] of [[-7, 4, 2.6], [7, 6, 2.2], [-5, 12, 1.8], [6, 13, 2]]) el('circle', { cx: x, cy: y, r, fill: T.spot }, p);
  // white eyes on top of the head, big round pupils looking forward, a shine
  for (const k of [-1, 1]) {
    el('circle', { cx: 8.5 * k, cy: -14, r: 6.6, fill: T.skin, stroke: T.frogInk, 'stroke-width': 2.2 }, p);
    el('circle', { cx: 8.5 * k, cy: -14.5, r: 5, fill: T.eye }, p);
    el('circle', { cx: 8 * k, cy: -15.5, r: 3.3, fill: T.pupil }, p);
    el('circle', { cx: 8 * k - 1.2, cy: -16.8, r: 1.3, fill: T.eye }, p);
    el('circle', { cx: 8 * k + 1.1, cy: -14.4, r: 0.6, fill: T.eye }, p);
  }
  el('circle', { cx: -2.2, cy: -20, r: 0.9, fill: T.frogInk }, p);
  el('circle', { cx: 2.2, cy: -20, r: 0.9, fill: T.frogInk }, p);
  el('ellipse', { cx: -6, cy: -4, rx: 3.2, ry: 1.8, fill: T.eye, opacity: 0.35, transform: 'rotate(-60 -6 -4)' }, p);
}

/** A piece at rest: legs folded. */
export function piece(p) {
  frog(p, false);
}

/** A piece chosen or in the air (`w` > 0, the garden's wings): legs stretched, leaping. */
export function pieceOpen(p, w) {
  frog(p, w > 0);
}

/** The reserve's track: a log floating along the branch, bark grain and a cut end. */
export function reserveTrack(g, reserve) {
  const b = reserve.branch;
  const vertical = b.x1 === b.x2;
  const W = vertical ? 72 : 50; // wide enough for both columns of frogs in landscape
  const x = vertical ? b.x1 - W / 2 : b.x1;
  const y = vertical ? b.y1 : b.y1 - W / 2;
  const w = vertical ? W : b.x2 - b.x1;
  const h = vertical ? b.y2 - b.y1 : W;
  el('rect', { x, y: y + 5, width: w, height: h, rx: W / 2 - 2, fill: T.shadow, opacity: SHADOW_OPACITY }, g);
  el('rect', { x, y, width: w, height: h, rx: W / 2 - 2, fill: T.log, stroke: T.logInk, 'stroke-width': 3.5 }, g);
  const grain = el('g', { fill: 'none', stroke: T.logGrain, 'stroke-width': 2, opacity: 0.7 }, g);
  if (vertical) {
    for (let yy = y + 26; yy < y + h - 14; yy += 26) el('path', { d: `M${x + 8} ${yy} q 9 6 19 0 t 19 0`, transform: '' }, grain);
    el('ellipse', { cx: b.x1, cy: y + 10, rx: W / 2 - 5, ry: 9, fill: T.logEnd, stroke: T.logInk, 'stroke-width': 2.5 }, g);
    el('ellipse', { cx: b.x1, cy: y + 10, rx: W / 2 - 15, ry: 4.5, fill: 'none', stroke: T.log, 'stroke-width': 1.6 }, g);
  } else {
    for (let xx = x + 26; xx < x + w - 14; xx += 26) el('path', { d: `M${xx} ${y + 8} q 6 8 0 17 t 0 17` }, grain);
    el('ellipse', { cx: x + w - 10, cy: b.y1, rx: 9, ry: W / 2 - 5, fill: T.logEnd, stroke: T.logInk, 'stroke-width': 2.5 }, g);
    el('ellipse', { cx: x + w - 10, cy: b.y1, rx: 4.5, ry: W / 2 - 15, fill: 'none', stroke: T.log, 'stroke-width': 1.6 }, g);
  }
}
