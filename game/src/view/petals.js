// The falling petals of the celebration (S-02 play-celebration; architecture.md, *one-off: falling
// petals*). Their poses come from motion.js.
import { THEME as T } from '../theme.js';
import { el } from './art.js';
/** A celebration petal (S-02 play-celebration), one of four soft colours. */
export function petal(parent, { x, y, angle, colour, opacity }) {
  return el('ellipse', {
    cx: 0, cy: 0, rx: 7, ry: 11, transform: `translate(${x} ${y}) rotate(${angle})`,
    fill: T.celebrationPetals[colour], stroke: T.ink, 'stroke-width': 1.5, opacity,
  }, parent);
}

/** Draws every petal of the frame into `parent`. */
export function drawPetals(parent, list) {
  for (const p of list) petal(parent, p);
}
