// C-04 Reserve: the theme's track (the twig, the log) and the pieces not yet played, in its slots
// in reading order. Never a number (R-25); not touchable (R-10).
import { el } from './art.js';
import { skin } from './skin.js';
import { drawWaiting } from './ladybug.js';

export function drawReserve(parent, reserve, count, orientation) {
  const g = el('g', { 'data-reserve': count, 'aria-hidden': 'true' }, parent);
  skin().reserveTrack(g, reserve, orientation);
  for (let i = 0; i < count; i++) drawWaiting(g, reserve.slots[i], orientation);
  return g;
}
