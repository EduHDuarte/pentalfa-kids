// C-01 Board: a level's lines, drawn by the theme (skin.js), then its points. `full` (S-02) or `miniature`
// (S-01, in C-07). Stems first, then the Points; crossings are drawn as nothing — the stems
// simply overlap. The full board's points are redrawn each frame from their poses (drawPoints).
import { el } from './art.js';
import { skin } from './skin.js';
import { drawPoint } from './point.js';

/** The stems of a level: segments [a, b], or one circle (level 6). */
function stems(lv, geo) {
  if (geo.circle) return { circle: geo.circle, segs: [] };
  return {
    segs: lv.lines.map((line) => [geo.points[line.points[0]], geo.points[line.points[line.points.length - 1]]]),
  };
}

/** geo: { points, circle, trailW, bedR } from layout.js; lv: the level from levels.js. */
export function drawBoard(parent, lv, geo, { variant }) {
  const g = el('g', { 'data-board': variant, 'aria-hidden': 'true' }, parent);
  const trails = el('g', {}, g);
  const s = stems(lv, geo);
  skin().lines(trails, s, geo, variant);
  const points = el('g', { 'data-points': '' }, g);
  if (variant === 'miniature') drawPoints(points, geo, { variant });
  return { group: g, points };
}

export function drawPoints(points, geo, { variant, poses }) {
  geo.points.forEach((p, i) => {
    drawPoint(points, i, p, { variant, bedR: geo.bedR, pose: poses && poses[i] });
  });
}
