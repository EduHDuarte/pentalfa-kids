// C-02 Point: a point drawn as a flower bed (a leaf rosette round a cream heart), full (S-02) or
// miniature (S-01). The full point is
// drawn from its pose (motion.js): a bud opening into a flower or closing, a ladybug resting or
// chosen in it (C-03), the "not here" shake and thick dark rim.
import { THEME as T } from '../theme.js';
import { el, group } from './art.js';
import { skin } from './skin.js';

const MINI_RIM = 1.5; // miniature heart rim
const MINI_BUD = 0.48 / 12; // miniature bud scale per px of bed radius (S-01 mockup; docs/adr/0001)
const RIM = 2.5;
const HEART = 2; // the full heart is this much smaller than bedR; its leaves reach ≈ bedR + 11
const NOT_HERE_RIM = 8; // C-02 "not here": the rim drawn 8 px ink

const STATE = { landing: 'holding', resting: 'holding', chosen: 'origin', celebrating: 'holding' };

/** pose: { content: 'bud'|'resting'|'chosen', bloom, shake: { dx, angle }, darkRim } */
export function drawPoint(parent, index, [x, y], { variant, bedR, pose }) {
  if (variant === 'miniature') {
    const g = group(parent, x, y, { attrs: { 'data-point': index, 'data-state': 'bud' } });
    const k = skin();
    k.bed(g, bedR, MINI_RIM);
    k.bud(group(g, 0, 0, { scale: MINI_BUD * bedR }));
    return g;
  }
  const p = pose || { content: 'bud', bloom: 0, shake: { dx: 0, angle: 0 }, darkRim: false };
  const state = STATE[p.content] || (p.wilt > 0 ? 'wilted' : p.bloom >= 0.5 ? 'flower' : 'bud');
  const attrs = { 'data-point': index, 'data-state': state };
  if (p.darkRim) attrs['data-not-here'] = '';
  const g = group(parent, x + p.shake.dx, y, { angle: p.shake.angle, attrs });
  const k = skin();
  const b = k.bed(g, bedR - HEART, RIM);
  if (p.darkRim) {
    b.setAttribute('stroke', T.ink);
    b.setAttribute('stroke-width', NOT_HERE_RIM);
  }
  if (p.content === 'landing') { /* its flight draws the ladybug folding its wings (C-03) */ }
  else if (p.content === 'resting') {
    el('ellipse', { cx: 0, cy: 22, rx: 14, ry: 3.5, fill: T.black, opacity: 0.18 }, g);
    k.piece(g);
  }
  else if (p.content === 'celebrating') {
    // C-03 celebrating: wings open, one small hop, its shadow on the bed
    if (p.hop > 0) el('ellipse', { cx: 0, cy: 22, rx: 14, ry: 4, fill: T.black, opacity: 0.2 }, g);
    k.pieceOpen(group(g, 0, -p.hop, { attrs: { 'data-ladybug': 'celebrating' } }), 1);
  } else if (p.wilt > 0) k.wilted(g, p.wilt);
  else if (p.content === 'chosen') {
    el('circle', { cx: 0, cy: 0, r: bedR - HEART - 1.5, fill: k.CHOSEN_GLOW }, g);
    k.pieceOpen(group(g, 0, 0, { scale: 1.18 }), 1);
  }
  else if (p.bloom >= 1) k.flower(g);
  else if (p.bloom <= 0) k.bud(g);
  else {
    // the bud opening into the flower (or closing), ≈ 0.2 s (C-02)
    k.bud(group(g, 0, 0, { scale: 1 - p.bloom, attrs: { opacity: 1 - p.bloom } }));
    k.flower(group(g, 0, 0, { scale: 0.4 + 0.6 * p.bloom, attrs: { opacity: p.bloom } }));
  }
  return g;
}
