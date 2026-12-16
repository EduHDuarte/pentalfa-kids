// C-05 Control button: back, hint, undo, start over — `shown`, `hidden` (not drawn at all, so
// nothing visible fails to respond), `swinging`, `emphasised` and `fading`, from its pose. The
// target is the fixed square: it does not swing or grow with the plate (C4-Q9).
import { THEME as T } from '../theme.js';
import { el, group, icon, targetRect } from './art.js';

const EMPHASIS = { scale: 1.06, outline: 6 }; // C-05 emphasised: a little bigger, a white ring
const R = 40; // plate radius
const LIP = 5; // the darker lip under the plate, so it reads as something to press

/** pose: { angle, pivot, emphasised, opacity } (motion.js); undefined: still. */
export function drawControl(parent, name, control, label, pose) {
  const attrs = { role: 'button', 'aria-label': label, 'data-control': name };
  if (pose && pose.opacity < 1) attrs.opacity = pose.opacity;
  if (pose && pose.angle) attrs['data-swinging'] = '';
  if (pose && pose.emphasised) attrs['data-emphasised'] = '';
  const g = el('g', attrs, parent);
  targetRect(g, control.target);
  // swinging like a sign from a hook above it: rotate about the pivot, then place the plate
  const swing = pose && pose.angle
    ? el('g', { transform: `rotate(${pose.angle} ${control.cx} ${control.cy - pose.pivot})` }, g)
    : g;
  const big = pose && pose.emphasised;
  const plate = group(swing, control.cx, control.cy, { scale: big ? EMPHASIS.scale : 1 });
  const fill = T[name];
  const lip = T[name + 'Lip'];
  const ink = T[name + 'Ink'];
  // undo and start over differ in shape, not only colour (R-22): start over is a rounded square
  const shape = (dy, r, attrs) => (control.shape === 'circle'
    ? el('circle', { cx: 0, cy: dy, r, ...attrs }, plate)
    : el('rect', { x: -r, y: dy - r, width: 2 * r, height: 2 * r, rx: r * 0.45, ...attrs }, plate));
  if (big) shape(LIP / 2, R + LIP / 2 + EMPHASIS.outline / 2, { fill: 'none', stroke: T.iconFill, 'stroke-width': EMPHASIS.outline });
  shape(LIP, R, { fill: lip, stroke: ink, 'stroke-width': 3 });
  shape(0, R, { fill, stroke: ink, 'stroke-width': 3 });
  el('path', {
    d: control.shape === 'circle' ? 'M-28 -18 A34 34 0 0 1 18 -32' : 'M-30 -14 Q-30 -32 -12 -32 L14 -32', fill: 'none', stroke: T.iconFill, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.35,
  }, plate);
  icon(plate, name, T.iconFill, ink);
  return g;
}
