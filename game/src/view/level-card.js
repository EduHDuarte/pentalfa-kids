// C-07 Level card: a rounded card, tinted per level with a white edge and a soft shadow, with the level's board in miniature (C-01). The whole card is
// the target; a marked card shows its sunflower (C-08) in the corner the miniature keeps clear.
import { THEME as T } from '../theme.js';
import { el, group, sunflower } from './art.js';
import { drawBoard } from './board.js';

/** The sunflower on a card: pose { scale, angle, opacity } while it animates, else still. */
export function drawMark(parent, card, pose = { scale: 1, angle: 0, opacity: 1 }) {
  const attrs = { 'data-mark': card.level, 'aria-hidden': 'true' };
  if (pose.opacity < 1) attrs.opacity = pose.opacity;
  const g = group(parent, card.mark.cx, card.mark.cy, { angle: pose.angle, scale: Math.max(pose.scale, 0.001), attrs });
  sunflower(g);
  return g;
}

export function drawCard(parent, card, lv, label, { marked = false, animating = false } = {}) {
  const g = el('g', { role: 'button', 'aria-label': label, 'data-card': card.level }, parent);
  el('rect', { x: card.x, y: card.y + 6, width: card.w, height: card.h, rx: 26, fill: T.black, opacity: 0.13 }, g);
  el('rect', {
    x: card.x, y: card.y, width: card.w, height: card.h, rx: 26,
    fill: T.cardTints[card.level - 1], stroke: T.cardEdge, 'stroke-width': 5, 'data-target': '',
  }, g);
  drawBoard(g, lv, card.mini, { variant: 'miniature' });
  if (marked && !animating) drawMark(g, card);
  return g;
}
