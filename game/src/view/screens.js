// S-01 Level choice and S-02 Level: the grass, the layouts, and which components show.
// The pt-BR accessible names of the controls live here (architecture.md, *Structure*).
import { THEME as T } from '../theme.js';
import { level as levelData } from '../levels.js';
import { scene } from '../motion.js';
import { el } from './art.js';
import { skin, useTheme } from './skin.js';
import { drawPetals } from './petals.js';
import { drawBoard } from './board.js';
import { drawPoint } from './point.js';
import { drawReserve } from './reserve.js';
import { drawFlight } from './ladybug.js';
import { drawHint } from './hint-marker.js';
import { drawControl } from './control.js';
import { drawCard, drawMark } from './level-card.js';
import { drawReset, drawResetRing } from './reset.js';
import { drawThemeButton } from './theme-button.js';

const NAMES = {
  back: 'Voltar aos níveis',
  hint: 'Dica',
  undo: 'Desfazer',
  startOver: 'Recomeçar',
  reset: 'Apagar os girassóis (segure 3 segundos)',
  garden: 'Joaninhas no jardim',
  river: 'Sapos no rio',
  done: ', concluído',
};

/** Distance from (x, y) to the segment a–b. */
function toSegment(x, y, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}

/** Where a garden decoration may go: clear of the board, the controls, the reserve, the cards. */
function clearOf(L, lv) {
  const within = (r, x, y, m) => x > r.x - m && x < r.x + r.w + m && y > r.y - m && y < r.y + r.h + m;
  if (L.screen === 'choice') {
    return (x, y) => L.cards.every((c) => !within(c, x, y, 14)) && !within(L.reset.target, x, y, 10)
      && Object.values(L.themes).every((t) => !within(t.target, x, y, 10));
  }
  const segs = L.circle ? [] : lv.lines.map((l) => [L.points[l.points[0]], L.points[l.points[l.points.length - 1]]]);
  const land = L.orientation === 'landscape';
  return (x, y) => {
    if (land ? x < 120 : y > L.h - 120) return false; // the reserve's side
    if (L.circle && Math.abs(Math.hypot(x - L.circle.cx, y - L.circle.cy) - L.circle.r) < 44) return false;
    if (segs.some(([a, b]) => toSegment(x, y, a, b) < 40)) return false;
    if (L.points.some((p) => Math.hypot(x - p[0], y - p[1]) < 58)) return false;
    return Object.values(L.controls).every((c) => !within(c.target, x, y, 14));
  };
}

/** The background (R-32): the theme's ground, with decorations where nothing plays. */
function garden(svg, L, lv) {
  const g = el('g', { 'aria-hidden': 'true' }, svg);
  const k = skin();
  k.background(g, L);
  let seed = (L.w * 31 + L.h * 17 + (L.level || 0) * 7919) % 2147483647 || 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ok = clearOf(L, lv);
  const want = Math.round((L.w * L.h) / 22000);
  for (let n = 0, tries = 0; n < want && tries < 2000; tries++) {
    const x = 16 + rnd() * (L.w - 32);
    const y = 16 + rnd() * (L.h - 32);
    const kind = rnd();
    if (!ok(x, y)) continue;
    n++;
    k.decorate(g, x, y, kind);
  }
}

function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

/**
 * Draw the screen the model is on, in layout L, into the page's one <svg>: everything that does
 * not move. Returns the handle `frame` uses to draw what depends on time.
 */
export function render(svg, model, L, now) {
  clear(svg);
  svg.setAttribute('width', L.w);
  svg.setAttribute('height', L.h);
  svg.setAttribute('viewBox', `0 0 ${L.w} ${L.h}`);
  svg.setAttribute('data-screen', model.screen);
  svg.setAttribute('data-orientation', L.orientation);
  svg.setAttribute('data-reduced-motion', model.reducedMotion ? 'reduce' : 'no-preference');
  if (model.screen === 'level') svg.setAttribute('data-level', model.level);
  else svg.removeAttribute('data-level');

  useTheme(model.theme);
  svg.setAttribute('data-theme', skin().name);
  document.body.style.background = skin().PAGE;
  garden(svg, L, model.screen === 'level' ? levelData(model.level) : null);

  if (model.screen === 'choice') {
    for (const card of L.cards) {
      const lv = levelData(card.level);
      const marked = model.marks.indexOf(card.level) >= 0;
      const animating = !!(model.markAnim && model.markAnim.level === card.level);
      drawCard(svg, card, lv, marked ? lv.name + NAMES.done : lv.name, { marked, animating });
    }
    for (const t in L.themes) drawThemeButton(svg, t, L.themes[t], NAMES[t], model.theme === t);
    const reset = drawReset(svg, L.reset, NAMES.reset);
    const mark = el('g', { 'aria-hidden': 'true' }, svg);
    const handle = { model, L, mark, key: null, reset };
    frame(handle, now);
    return handle;
  }

  const lv = levelData(model.level);
  const reserve = el('g', { 'aria-hidden': 'true' }, svg);
  const board = drawBoard(svg, lv, L, { variant: 'full' });
  const air = el('g', { 'data-air': '', 'aria-hidden': 'true' }, svg);
  const petals = el('g', { 'data-petals': '', 'aria-hidden': 'true' }, svg);
  const controls = el('g', {}, svg);
  const hint = el('g', {}, svg);
  const handle = {
    model, L, reserve, reserveShown: -1, board, nodes: [], keys: [], air, petals, controls, controlsKey: null, hint,
  };
  frame(handle, now);
  return handle;
}

/** Draw what depends on time (motion.js): the points, the branch's count, the ladybugs in the air. */
export function frame(handle, now) {
  const { model, L } = handle;
  const sc = scene(model, L, now);
  if (model.screen === 'choice') {
    const key = JSON.stringify(sc.mark);
    if (key !== handle.key) {
      clear(handle.mark);
      if (sc.mark) drawMark(handle.mark, L.cards[sc.mark.level - 1], sc.mark);
      handle.key = key;
    }
    drawResetRing(handle.reset, sc.reset);
    return sc.busy;
  }
  if (sc.reserve !== handle.reserveShown) {
    clear(handle.reserve);
    drawReserve(handle.reserve, L.reserve, sc.reserve, L.orientation);
    handle.reserveShown = sc.reserve;
  }
  sc.points.forEach((pose, i) => {
    const key = JSON.stringify(pose);
    if (handle.keys[i] === key) return;
    const node = drawPoint(handle.board.points, i, L.points[i], { variant: 'full', bedR: L.bedR, pose });
    if (handle.nodes[i]) handle.board.points.replaceChild(node, handle.nodes[i]);
    handle.nodes[i] = node;
    handle.keys[i] = key;
  });
  clear(handle.air);
  for (const f of sc.flights) drawFlight(handle.air, f);
  clear(handle.petals);
  drawPetals(handle.petals, sc.petals);
  const ckey = JSON.stringify(sc.controls);
  if (ckey !== handle.controlsKey) {
    clear(handle.controls);
    for (const name of ['back', 'hint', 'undo', 'startOver']) {
      const pose = sc.controls[name];
      if (pose) drawControl(handle.controls, name, L.controls[name], NAMES[name], pose);
    }
    handle.controlsKey = ckey;
  }
  clear(handle.hint);
  if (sc.hint) drawHint(handle.hint, sc.hint, model.hint.kind, model.hint.origin);
  return sc.busy;
}
