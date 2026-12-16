// The theme picker's button (2026-12-16): a round plate with the theme's piece on it — a
// ladybug for the garden, a frog for the river. The chosen one is a little bigger and ringed.
// The target is the fixed 88 px square.
import { THEME as T } from '../theme.js';
import { el, group, targetRect } from './art.js';
import { THEMES } from './skin.js';

export function drawThemeButton(parent, name, b, label, chosen) {
  const g = el('g', {
    role: 'button', 'aria-label': label, 'aria-pressed': chosen ? 'true' : 'false', 'data-theme-button': name,
  }, parent);
  targetRect(g, b.target);
  const plate = group(g, b.cx, b.cy, { scale: chosen ? 1.08 : 1 });
  if (chosen) el('circle', { cx: 0, cy: 0, r: 43, fill: 'none', stroke: T.pickerRing, 'stroke-width': 7 }, plate);
  el('circle', { cx: 0, cy: 4, r: 38, fill: T.pickerInk, opacity: 0.25 }, plate);
  el('circle', { cx: 0, cy: 0, r: 38, fill: THEMES[name].PAGE, stroke: T.pickerInk, 'stroke-width': 3 }, plate);
  THEMES[name].piece(group(plate, 0, 0, { scale: 1.15 }));
  return g;
}
