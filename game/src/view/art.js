// Shared SVG drawing helpers: the shapes of specs/3-screens/index.md and C-01–C-09, in theme
// tokens. Each shape is drawn centred on (0, 0) inside a group the caller places.
import { THEME as T } from '../theme.js';

const NS = 'http://www.w3.org/2000/svg';

export function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

/** A group translated to (x, y), then rotated (degrees) and scaled. */
export function group(parent, x, y, { angle = 0, scale = 1, attrs = {} } = {}) {
  let t = `translate(${x} ${y})`;
  if (angle) t += ` rotate(${angle})`;
  if (scale !== 1) t += ` scale(${scale})`;
  return el('g', { transform: t, ...attrs }, parent);
}

/** A cheap drop shadow: the caller draws the same shape again in this, under the real one. */
export const SHADOW = { fill: '#1F3A10', opacity: 0.22, dy: 3 };

/**
 * Flower bed (C-02): a rosette of eight leaves round a cream heart, with a soft shadow.
 * `r` is the heart's radius; the leaves reach ≈ r + 13. Returns the heart (its rim is the
 * "not here" rim).
 */
export function bed(parent, r, rim = 2.5) {
  const leafR = r; // leaf centres on the heart's rim
  const lx = r * 0.36;
  const ly = r * 0.46;
  const sh = el('g', { transform: `translate(0 ${SHADOW.dy})`, fill: SHADOW.fill, opacity: SHADOW.opacity }, parent);
  for (let k = 0; k < 8; k++) el('ellipse', { cx: 0, cy: -leafR, rx: lx, ry: ly, transform: `rotate(${k * 45 + 22})` }, sh);
  for (let k = 0; k < 8; k++) {
    el('ellipse', {
      cx: 0, cy: -leafR, rx: lx, ry: ly, transform: `rotate(${k * 45 + 22})`,
      fill: k % 2 ? T.rosetteA : T.rosetteB, stroke: T.leafInk, 'stroke-width': rim * 0.8,
    }, parent);
  }
  return el('circle', { cx: 0, cy: 0, r, fill: T.heart, stroke: T.heartRim, 'stroke-width': rim }, parent);
}

/** Closed bud (C-02 `bud`): a pink teardrop with a shine on a short stem between two leaves, ≈ 34 px tall. */
export function bud(parent) {
  el('path', { d: 'M0 18 L0 8', stroke: T.leaf, 'stroke-width': 4, 'stroke-linecap': 'round' }, parent);
  el('path', {
    d: 'M0 15 C-8 15 -12 11 -13 6 C-7 6 -2 9 0 15 Z M0 15 C8 15 12 11 13 6 C7 6 2 9 0 15 Z',
    fill: T.sepal, stroke: T.sepalInk, 'stroke-width': 1.5,
  }, parent);
  el('path', { d: 'M0 -15 C10 -9 12 1 6 8 L-6 8 C-12 1 -10 -9 0 -15 Z', fill: T.bud, stroke: T.budInk, 'stroke-width': 2 }, parent);
  el('path', { d: 'M0 -15 C3 -8 3 2 0 8', fill: 'none', stroke: T.budInk, 'stroke-width': 1.5, opacity: 0.6 }, parent);
  el('ellipse', { cx: -4, cy: -4, rx: 2, ry: 4, fill: T.petal, opacity: 0.5 }, parent);
}

function ladybugHead(parent) {
  el('path', {
    d: 'M-3 -18 C-5 -24 -8 -26 -10 -26 M3 -18 C5 -24 8 -26 10 -26',
    fill: 'none', stroke: T.black, 'stroke-width': 2, 'stroke-linecap': 'round',
  }, parent);
  el('circle', { cx: -10, cy: -26, r: 2, fill: T.black }, parent);
  el('circle', { cx: 10, cy: -26, r: 2, fill: T.black }, parent);
  el('circle', { cx: 0, cy: -13, r: 8.5, fill: T.black }, parent);
  el('circle', { cx: -3.6, cy: -15, r: 2.6, fill: T.petal }, parent);
  el('circle', { cx: 3.6, cy: -15, r: 2.6, fill: T.petal }, parent);
  el('circle', { cx: -3.2, cy: -14.6, r: 1.2, fill: T.black }, parent);
  el('circle', { cx: 4, cy: -14.6, r: 1.2, fill: T.black }, parent);
}

const SPOTS = [[-7, -2], [-9, 9], [-4, 15]];

/**
 * Ladybug with wings shut (C-03), facing up, ≈ 42 px: head and body together are centred on
 * (0, 0), so a ladybug in a bed sits in the middle of it.
 */
export function ladybugShut(parent) {
  for (const y of [-6, 4, 13]) {
    el('path', { d: `M-12 ${y} L-19 ${y + 3} M12 ${y} L19 ${y + 3}`, stroke: T.black, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, parent);
  }
  ladybugHead(parent);
  el('ellipse', { cx: 0, cy: 4, rx: 15.5, ry: 16.5, fill: T.red, stroke: T.black, 'stroke-width': 2.2 }, parent);
  el('path', { d: 'M0 -11 L0 20.5', stroke: T.black, 'stroke-width': 2.2 }, parent);
  for (const [x, y] of SPOTS) {
    el('circle', { cx: x, cy: y, r: 3.2, fill: T.black }, parent);
    el('circle', { cx: -x, cy: y, r: 3.2, fill: T.black }, parent);
  }
  el('ellipse', { cx: -8, cy: -4, rx: 4, ry: 2.2, fill: T.petal, opacity: 0.45, transform: 'rotate(-35 -8 -4)' }, parent);
}

/** Open flower (C-02 `flower`): six pink petals round a yellow centre, ≈ 56 px across, inside the heart. */
export function flower(parent) {
  for (let k = 0; k < 6; k++) {
    el('ellipse', {
      cx: 0, cy: -15, rx: 9, ry: 13, transform: `rotate(${k * 60})`,
      fill: T.flowerPetal, stroke: T.flowerInk, 'stroke-width': 2,
    }, parent);
  }
  el('circle', { cx: 0, cy: 0, r: 9, fill: T.center, stroke: T.flowerInk, 'stroke-width': 2 }, parent);
}

/**
 * Ladybug (C-03) with its wings `w` open, 0 (shut, as ladybugShut) to 1 (spread, the chosen
 * origin): the wing cases swing out from the head and the pale inner wings show.
 */
export function ladybugWings(parent, w) {
  if (w <= 0) return ladybugShut(parent);
  for (const s of [-1, 1]) {
    el('ellipse', {
      cx: 14 * s, cy: 7, rx: 7, ry: 15, transform: `rotate(${28 * s} ${14 * s} 7)`,
      fill: T.wing, stroke: T.ink, 'stroke-width': 1.5, opacity: Math.min(1, w * 1.5) * 0.95,
    }, parent);
  }
  el('ellipse', { cx: 0, cy: 5, rx: 7, ry: 12, fill: T.black }, parent);
  ladybugHead(parent);
  for (const s of [-1, 1]) {
    // a wing case: the half of the shut body, turned out about the head
    const g = el('g', { transform: `rotate(${s * 32 * w} 0 -10)` }, parent);
    el('path', {
      d: `M0 -11 C${-9 * s} -12 ${-15.5 * s} -5 ${-15.5 * s} 4 C${-15.5 * s} 14 ${-8 * s} 20.5 0 20.5 Z`,
      fill: T.red, stroke: T.black, 'stroke-width': 2.2,
    }, g);
    for (const [x, y] of SPOTS) el('circle', { cx: x * s, cy: y, r: 3.2, fill: T.black }, g);
  }
}

/**
 * Wilted bud (C-02 `wilted`), `w` from 0 (the plain bud) to 1: the stem bent over and the bud
 * hanging head-down in `wilt`, as the S-02 mockup draws it; in between the plain bud tips over
 * about its stem's foot as the wilted one fades in.
 */
export function wiltedBud(parent, w) {
  if (w < 1) {
    const g = el('g', { transform: `rotate(${50 * w} 0 16)`, opacity: 1 - w }, parent);
    bud(g);
  }
  const q = el('g', { opacity: w }, parent);
  el('path', { d: 'M-4 18 C-4 4 0 -10 12 -12', fill: 'none', stroke: T.wiltStem, 'stroke-width': 4, 'stroke-linecap': 'round' }, q);
  el('path', { d: 'M-4 12 C-12 10 -16 14 -18 20', fill: 'none', stroke: T.wiltStem, 'stroke-width': 3, 'stroke-linecap': 'round' }, q);
  const h = el('g', { transform: 'translate(12 -12) rotate(160) translate(0 -7)' }, q);
  el('path', { d: 'M0 -16 C9 -10 11 0 6 7 L-6 7 C-11 0 -9 -10 0 -16 Z', fill: T.wilt, stroke: T.ink, 'stroke-width': 2 }, h);
  el('path', { d: 'M-7 6 C-9 12 -4 14 0 10 C4 14 9 12 7 6 Z', fill: T.wiltStem, stroke: T.ink, 'stroke-width': 1.5 }, h);
}

/** The sunflower win mark (C-08): twelve petals, a brown centre with two lighter seeds, ≈ 50 px. */
export function sunflower(parent) {
  for (let k = 0; k < 12; k++) {
    el('ellipse', {
      cx: 0, cy: -19, rx: 6.5, ry: 12, transform: `rotate(${k * 30})`,
      fill: T.sun, stroke: T.sunInk, 'stroke-width': 2,
    }, parent);
  }
  el('circle', { cx: 0, cy: 0, r: 11, fill: T.sunInk, stroke: T.sunInk, 'stroke-width': 2 }, parent);
  el('circle', { cx: -3, cy: -3, r: 2, fill: T.sunSeed }, parent);
  el('circle', { cx: 4, cy: 2, r: 2, fill: T.sunSeed }, parent);
}


/** Footprints (C-03 trace, slide): small white dots with dark rims. */
export function footprintDots(parent, dots, opacity) {
  const g = el('g', { opacity, 'data-trace': 'footprints' }, parent);
  for (const [x, y] of dots) el('circle', { cx: x, cy: y, r: 5, fill: T.petal, stroke: T.ink, 'stroke-width': 2.5 }, g);
  return g;
}

/** The dotted arc (C-03 trace, jump): white dots with dark rims along the hop. */
export function dottedArc(parent, { a, c, b }, opacity) {
  const g = el('g', { opacity, 'data-trace': 'arc' }, parent);
  const d = `M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`;
  const dots = { fill: 'none', d, 'stroke-dasharray': '2 13', 'stroke-linecap': 'round' };
  el('path', { ...dots, stroke: T.ink, 'stroke-width': 8 }, g);
  el('path', { ...dots, stroke: T.petal, 'stroke-width': 4 }, g);
  return g;
}

/** The pointing hand, index finger up; fingertip at (0, 0). */
export function hand(parent) {
  el('path', {
    d: 'M-6 2 C-6 -2 6 -2 6 2 L6 26 C10 22 18 22 20 28 C24 26 30 28 31 34 C35 33 40 36 40 42 '
      + 'L40 58 C40 70 30 78 18 78 L6 78 C-6 78 -14 70 -18 60 L-26 42 C-28 36 -22 32 -16 36 L-6 46 Z',
    fill: T.petal, stroke: T.handInk, 'stroke-width': 3.5, 'stroke-linejoin': 'round',
  }, parent);
  el('path', {
    d: 'M20 28 L20 40 M31 34 L31 44', stroke: T.handInk, 'stroke-width': 2.5, 'stroke-linecap': 'round',
  }, parent);
}

// Control icons (C-05): filled, rounded silhouettes in `f` with an outline `k`, as drawn. FIT
// centres each one's box on the button centre and brings its largest side to ≈ 50 px.
const RAW_ICONS = {
  back(p, f, k) {
    el('path', {
      d: 'M0 -22 L24 -1 L17 -1 L17 20 Q17 23 14 23 L5 23 L5 9 L-5 9 L-5 23 L-14 23 Q-17 23 -17 20 L-17 -1 L-24 -1 Z',
      fill: f, stroke: k, 'stroke-width': 3, 'stroke-linejoin': 'round',
    }, p);
    el('rect', { x: 9, y: -19, width: 6, height: 11, rx: 1.5, fill: f, stroke: k, 'stroke-width': 3 }, p);
  },
  hint(p, f, k) {
    const g = group(p, 2, 2, { angle: -12, scale: 0.95 });
    el('path', {
      d: 'M-9 -20 C-9 -27 1 -27 1 -20 L1 -6 C3 -9 10 -9 11 -4 C13 -7 19 -6 20 -1 C23 -3 27 -1 27 4 '
        + 'L27 12 C27 22 19 28 9 28 L1 28 C-8 28 -13 22 -16 15 L-22 3 C-24 -2 -18 -6 -14 -2 L-9 3 Z',
      fill: f, stroke: k, 'stroke-width': 3, 'stroke-linejoin': 'round',
    }, g);
    el('path', {
      d: 'M1 -6 L1 6 M11 -4 L11 7 M20 -1 L20 8', stroke: k, 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: 0.55,
    }, g);
  },
  // undo: one bold arrow straight back — a different silhouette from start over's loop (R-22)
  undo(p, f, k) {
    el('path', {
      d: 'M-25 0 L-3 -21 L-3 -9 L21 -9 Q26 -9 26 -4 L26 4 Q26 9 21 9 L-3 9 L-3 21 Z',
      fill: f, stroke: k, 'stroke-width': 3, 'stroke-linejoin': 'round',
    }, p);
  },
  // start over: a circular arrow round a bud ("everything back to a bud")
  startOver(p, f, k) {
    const arc = 'M0 -24 A24 24 0 1 1 -22 10';
    el('path', { d: arc, fill: 'none', stroke: k, 'stroke-width': 13, 'stroke-linecap': 'round' }, p);
    el('path', { d: arc, fill: 'none', stroke: f, 'stroke-width': 7, 'stroke-linecap': 'round' }, p);
    el('path', { d: 'M-12 -24 L4 -36 L5 -12 Z', fill: f, stroke: k, 'stroke-width': 3, 'stroke-linejoin': 'round' }, p);
    el('path', { d: 'M0 -9 C6 -5 7 1 4 5 L-4 5 C-7 1 -6 -5 0 -9 Z', fill: f, stroke: k, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, p);
    el('path', { d: 'M0 5 L0 12', stroke: k, 'stroke-width': 3, 'stroke-linecap': 'round' }, p);
  },
};
// [box centre x, y, width, height], measured in the browser (getBBox) on the drawings above
const FIT = { back: [0, 0.5, 48, 45], hint: [4.4, 2.8, 56, 59], undo: [0.5, 0, 51, 42], startOver: [0, -1.5, 46, 64] };

/** Draws control `name`'s icon centred on (0, 0), in fill `f` and outline `k`. */
export function icon(parent, name, f, k) {
  const [cx, cy, w, h] = FIT[name];
  const s = Math.min(1, 50 / Math.max(w, h));
  RAW_ICONS[name](group(parent, -cx * s, -cy * s, { scale: s }), f, k);
}

/** The reset control's eraser (C-09), about 40 px across, tilted. */
export function resetArrow(parent) {
  const g = group(parent, 0, 0, { angle: -30 });
  el('rect', { x: -18, y: -9, width: 36, height: 18, rx: 4, fill: T.eraser, stroke: T.reset, 'stroke-width': 3.5 }, g);
  el('rect', { x: -18, y: -9, width: 14, height: 18, rx: 4, fill: T.eraserTip, stroke: T.reset, 'stroke-width': 3.5 }, g);
  el('path', { d: 'M-4 -9 L-4 9', stroke: T.reset, 'stroke-width': 3.5 }, g);
}

/** Strokes every line of a board: segments [[a, b], …] or one circle (level 6), shifted by (dx, dy). */
export function strokeAll(parent, st, attrs, dx = 0, dy = 0) {
  if (st.circle) {
    el('circle', { cx: st.circle.cx + dx, cy: st.circle.cy + dy, r: st.circle.r, fill: 'none', ...attrs }, parent);
    return;
  }
  for (const [a, b] of st.segs) {
    el('line', { x1: a[0] + dx, y1: a[1] + dy, x2: b[0] + dx, y2: b[1] + dy, 'stroke-linecap': 'round', ...attrs }, parent);
  }
}

/** An invisible rectangle marking a touch target, so tests can read it from the page. */
export function targetRect(parent, r) {
  return el('rect', {
    x: r.x, y: r.y, width: r.w, height: r.h, fill: 'none', stroke: 'none', 'data-target': '',
  }, parent);
}
