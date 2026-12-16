// C-09 Reset control: the eraser with no plate, its 80×80 target, and while it is held the ring
// (8 px wide, radius 34) — a pale track and over it a `ring ink` arc from the top, clockwise.
import { THEME as T } from '../theme.js';
import { el, group, resetArrow, targetRect } from './art.js';

const RING_R = 34;

export function drawReset(parent, reset, label) {
  const g = el('g', { role: 'button', 'aria-label': label, 'data-reset': 'idle' }, parent);
  targetRect(g, reset.target);
  resetArrow(group(g, reset.cx, reset.cy));
  const ring = el('g', { 'aria-hidden': 'true' }, g);
  return { g, ring, reset, key: null };
}

/** ring: { state, fill } from motion.js. */
export function drawResetRing(handle, ring) {
  const key = `${ring.state}:${ring.fill.toFixed(4)}`;
  if (key === handle.key) return;
  handle.key = key;
  handle.g.setAttribute('data-reset', ring.state);
  while (handle.ring.firstChild) handle.ring.removeChild(handle.ring.firstChild);
  if (ring.state === 'idle') return;
  const { cx, cy } = handle.reset;
  el('circle', { cx, cy, r: RING_R, fill: 'none', stroke: T.ringTrack, 'stroke-width': 8 }, handle.ring);
  if (ring.fill <= 0) return;
  const len = 2 * Math.PI * RING_R;
  el('circle', {
    cx, cy, r: RING_R, fill: 'none', stroke: T.ringInk, 'stroke-width': 8,
    'stroke-dasharray': `${len * ring.fill} ${len}`, transform: `rotate(-90 ${cx} ${cy})`,
    'data-reset-fill': ring.fill.toFixed(3),
  }, handle.ring);
}
