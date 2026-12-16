// The garden theme (R-32, revised 2026-12-16): ladybugs on leaf rosettes joined by brown stems,
// waiting on a twig, on a grass with tufts and daisies. Each theme module draws the same parts
// (see skin.js); this one keeps the drawings of art.js.
import { THEME as T } from '../theme.js';
import { el, group, SHADOW, strokeAll, bed, bud, flower, wiltedBud, ladybugShut, ladybugWings } from './art.js';

export const name = 'garden';
export { bed, bud, flower };
export const wilted = wiltedBud;
export const piece = ladybugShut;
/** A piece in the air or chosen: wings open by `w`. */
export const pieceOpen = ladybugWings;
export const CHOSEN_GLOW = T.glow;
export const PAGE = T.grass;

/** The background: a soft radial grass. */
export function background(g, L) {
  const defs = el('defs', {}, g);
  const rg = el('radialGradient', { id: 'bg', cx: '50%', cy: '45%', r: '70%' }, defs);
  el('stop', { offset: '0', 'stop-color': T.grass }, rg);
  el('stop', { offset: '1', 'stop-color': T.grassEdge }, rg);
  el('rect', { x: 0, y: 0, width: L.w, height: L.h, fill: 'url(#bg)' }, g);
}

/** One decoration at (x, y), `kind` in [0, 1): a grass tuft or a little daisy. */
export function decorate(g, x, y, kind) {
  if (kind < 0.55) {
    el('path', {
      d: 'M-6 6 Q-5 -4 -9 -10 M0 6 Q0 -6 1 -13 M6 6 Q5 -3 10 -8',
      fill: 'none', stroke: T.tuft, 'stroke-width': 3, 'stroke-linecap': 'round', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`,
    }, g);
  } else {
    const gold = kind > 0.8;
    const f = group(g, Math.round(x), Math.round(y), { scale: 1.1 });
    for (let k = 0; k < 5; k++) el('circle', { cx: 0, cy: -5, r: 3.6, fill: gold ? T.daisyGold : T.daisy, transform: `rotate(${k * 72})` }, f);
    el('circle', { cx: 0, cy: 0, r: 2.6, fill: gold ? T.daisyHeartGold : T.daisyHeart }, f);
  }
}

const LEAF_STEP = 34; // px between leaves along a stem (full)
const LEAF_CLEAR = 46; // no leaf this close to a stem's ends, where the beds are

/** A stem leaf, its base at (0, 0), pointing along +x. */
function stemLeaf(parent, x, y, angle) {
  el('path', {
    d: 'M0 0 C6 -6 16 -8 22 -2 C16 4 6 4 0 0 Z',
    fill: T.vineLeaf, stroke: T.leafInk, 'stroke-width': 2,
  }, group(parent, x, y, { angle }));
}

function leaves(parent, s, points) {
  if (s.circle) {
    const { cx, cy, r } = s.circle;
    const n = Math.floor((2 * Math.PI * r) / LEAF_STEP);
    for (let k = 0; k < n; k++) {
      const t = (2 * Math.PI * (k + 0.5)) / n;
      const x = cx + r * Math.cos(t);
      const y = cy + r * Math.sin(t);
      if (points.some((p) => Math.hypot(p[0] - x, p[1] - y) < LEAF_CLEAR)) continue;
      stemLeaf(parent, x, y, (t * 180) / Math.PI + 90 + (k % 2 ? 60 : -60));
    }
    return;
  }
  for (const [a, b] of s.segs) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    let k = 0;
    for (let d = LEAF_CLEAR + 6; d < len - LEAF_CLEAR + 6; d += LEAF_STEP, k++) {
      const t = d / len;
      stemLeaf(parent, a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), angle + (k % 2 ? 60 : -60));
    }
  }
}


/** The lines: brown stems (full: outlined, shaded, with leaves; miniature: plain). */
export function lines(trails, s, geo, variant) {
  const w = geo.trailW;
  if (variant === 'full') {
    const sh = el('g', { opacity: SHADOW.opacity }, trails);
    strokeAll(sh, s, { stroke: SHADOW.fill, 'stroke-width': w + 1 }, 0, SHADOW.dy);
  }
  strokeAll(trails, s, { stroke: T.stemInk, 'stroke-width': variant === 'full' ? w + 1 : w + 2 });
  strokeAll(trails, s, { stroke: T.stem, 'stroke-width': variant === 'full' ? w - 4 : w - 1 });
  if (variant === 'full') {
    strokeAll(trails, s, { stroke: T.stemLight, 'stroke-width': 2.2 }, -1, -1.5);
    leaves(trails, s, geo.points);
  }
}

const AMP = { landscape: 7, portrait: 4 };
const WAVE = { landscape: 120, portrait: 80 }; // px per full wave

/** The twig's path: a sine wave along the branch, sampled every 4 px. */
function twigPath(b, orientation) {
  const vertical = b.x1 === b.x2;
  const len = vertical ? b.y2 - b.y1 : b.x2 - b.x1;
  const pts = [];
  for (let d = 0; d <= len; d += 4) {
    // in portrait the wave crosses the line at every slot (x = 36 + 40 i)
    const phase = vertical ? d : b.x1 + d - 36;
    const o = AMP[orientation] * Math.sin((2 * Math.PI * phase) / WAVE[orientation]);
    pts.push(vertical ? [b.x1 + o, b.y1 + d] : [b.x1 + d, b.y1 + o]);
  }
  return { d: 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L'), pts, vertical };
}

function twigLeaf(parent, x, y, angle) {
  el('path', {
    d: 'M0 0 C6 -8 18 -10 26 -3 C18 5 6 5 0 0 Z', fill: T.vineLeaf, stroke: T.leafInk, 'stroke-width': 2,
  }, group(parent, x, y, { angle }));
}

/** The reserve's track: the twig, with its leaves. */
export function reserveTrack(g, reserve, orientation) {
  const tw = twigPath(reserve.branch, orientation);
  const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  el('path', { d: tw.d, ...line, stroke: SHADOW.fill, opacity: SHADOW.opacity, 'stroke-width': 13, transform: `translate(0 ${SHADOW.dy})` }, g);
  el('path', { d: tw.d, ...line, stroke: T.twigInk, 'stroke-width': 13 }, g);
  el('path', { d: tw.d, ...line, stroke: T.twig, 'stroke-width': 9 }, g);
  el('path', { d: tw.d, ...line, stroke: T.twigLight, 'stroke-width': 2.5, transform: 'translate(-2 -1)' }, g);
  // leaves: in landscape every so often, alternating sides; in portrait, where the ladybugs
  // cover the whole twig, one at its far end
  if (tw.vertical) {
    for (let i = 11, k = 0; i < tw.pts.length - 4; i += 22, k++) {
      const [x, y] = tw.pts[i];
      twigLeaf(g, x, y, k % 2 ? -30 : 210);
    }
  } else {
    const [x, y] = tw.pts[tw.pts.length - 1];
    twigLeaf(g, x - 2, y, -40);
  }
}
