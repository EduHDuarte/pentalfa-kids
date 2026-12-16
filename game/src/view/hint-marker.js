// C-06 Hint marker: the thick pulsing rings and the pointing hand. Not touchable: touches pass
// through to the point or control under it (S-02, *Touch targets*).
import { THEME as T } from '../theme.js';
import { el, group, hand } from './art.js';

/** marker: { rings: [{ at (a point or 'undo'), x, y, r }], hand: { x, y, angle, scale } } from motion.js. */
export function drawHint(parent, marker, kind, origin) {
  const attrs = { 'data-hint': kind, 'aria-hidden': 'true', 'pointer-events': 'none' };
  if (origin !== undefined) attrs['data-hint-origin'] = origin; // for the tests: which ring is the origin
  const g = el('g', attrs, parent);
  for (const r of marker.rings) {
    el('circle', { cx: r.x, cy: r.y, r: r.r, fill: 'none', stroke: T.ink, 'stroke-width': 9, 'data-ring': r.at }, g);
    el('circle', { cx: r.x, cy: r.y, r: r.r, fill: 'none', stroke: T.petal, 'stroke-width': 4 }, g);
  }
  const h = marker.hand;
  hand(group(g, h.x, h.y, { angle: h.angle, scale: h.scale, attrs: { 'data-hand': '' } }));
  return g;
}
