// C-03 Ladybug: `waiting` on a slot of the branch, and every ladybug in the air (placing,
// returning, changing, walking, hopping) drawn from its pose, with its trace and shadow.
// A ladybug resting or chosen in a bed is drawn with its Point (point.js).
import { THEME as T } from '../theme.js';
import { el, group, footprintDots, dottedArc } from './art.js';
import { skin } from './skin.js';

// ≈ 30 px on the branch: 0.72 of the 40 px ladybug in landscape, 0.70 in portrait (S-02 mockup;
// docs/adr/0001).
const WAITING = { landscape: 0.72, portrait: 0.7 };

export function drawWaiting(parent, slot, orientation) {
  const g = group(parent, slot.x, slot.y, {
    angle: slot.angle, scale: WAITING[orientation], attrs: { 'data-ladybug': 'waiting' },
  });
  skin().piece(g);
  return g;
}

const STATE = { placing: 'placing', returning: 'returning', changing: 'changing', walk: 'walking', hop: 'hopping' };

/** A ladybug in the air: { kind, x, y, angle, scale, wings, shadow, trace }. */
export function drawFlight(parent, f) {
  if (f.trace) {
    if (f.trace.type === 'footprints') footprintDots(parent, f.trace.dots, f.trace.opacity);
    else dottedArc(parent, f.trace, f.trace.opacity);
  }
  if (f.shadow) {
    el('ellipse', { cx: f.shadow[0], cy: f.shadow[1], rx: 16, ry: 5, fill: T.black, opacity: 0.25 }, parent);
  }
  if (f.ladybug === false) return null; // landed: it is drawn in its bed, the trace stays
  const g = group(parent, f.x, f.y, {
    angle: f.angle, scale: f.scale, attrs: { 'data-ladybug': STATE[f.kind] },
  });
  skin().pieceOpen(g, f.wings, f.kind);
  return g;
}
