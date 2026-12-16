// Browser scenarios as data, so the same ones run in desktop Chrome (test/browser, Playwright)
// and in Chromium 74 (test/c1, plain DevTools protocol) — verification.md, B and C1.
//
// A step is one of:
//   { tap: '<css selector>' }   a touch at the centre of the element's [data-target] (or itself)
//   { tapAt: [x, y] }           a touch at a point
//   { resize: [w, h] }          a viewport change (a rotation, the bars)
//   { expect: { ... } }         every key equals the same key of PROBE's result
//   { shot: '<name>' }          a screenshot, saved as <name>_<w>x<h>.png
//   { settle: true }            wait until every animation has played out (no data-busy)
//   { wait: ms }                let that much time pass (for what never settles: the stuck swing)
//   { hold: '<selector>', ms }  a finger held that long at the element's centre, then lifted (C-09)

import { level as levelData, LEVELS } from '../src/levels.js';
import { reachable, hasExit, canWin, isWin, bits } from '../src/rules.js';

/** The increment whose verification folder the screenshots go to. */
export const INCREMENT = 6;

export const VIEWPORTS = [[960, 600], [600, 960], [960, 470], [600, 830]];

// What the page shows, read from the SVG: attributes only, never drawn text.
export const PROBE = `(() => {
  const svg = document.getElementById('game');
  const q = (s) => Array.prototype.slice.call(svg.querySelectorAll(s));
  const reserve = svg.querySelector('[data-reserve]');
  return {
    screen: svg.getAttribute('data-screen'),
    level: svg.hasAttribute('data-level') ? Number(svg.getAttribute('data-level')) : null,
    orientation: svg.getAttribute('data-orientation'),
    width: Number(svg.getAttribute('width')),
    height: Number(svg.getAttribute('height')),
    points: q('[data-board="full"] [data-point]').map((p) => p.getAttribute('data-state')),
    reserve: reserve ? Number(reserve.getAttribute('data-reserve')) : null,
    waiting: q('[data-ladybug="waiting"]').length,
    controls: q('[data-control]').map((c) => c.getAttribute('data-control')),
    cards: q('[data-card]').length,
    reset: q('[data-reset]').length,
    notHere: q('[data-not-here]').map((p) => Number(p.getAttribute('data-point'))),
    air: q('[data-air] [data-ladybug]').map((l) => l.getAttribute('data-ladybug')),
    petals: q('[data-petals] ellipse').length,
    attention: q('[data-swinging], [data-emphasised]').map((c) => c.getAttribute('data-control')),
    marks: q('[data-mark]').map((m) => Number(m.getAttribute('data-mark'))),
    sounds: (svg.getAttribute('data-sounds') || '').split(' ').filter(Boolean),
    audio: svg.getAttribute('data-audio'),
    buttons: q('[role="button"]').map((b) => b.getAttribute('aria-label')),
    hint: (svg.querySelector('[data-hint]') || { getAttribute: () => null }).getAttribute('data-hint'),
    rings: q('[data-ring]').map((r) => r.getAttribute('data-ring')),
  };
})()`;

const N = [5, 3, 4, 5, 5, 8, 8, 10];
const CARD_NAMES = [
  'Nível 1, linha', 'Nível 2, triângulo', 'Nível 3, quadrado', 'Nível 4, pentágono',
  'Nível 5, estrela de cinco pontas', 'Nível 6, círculo', 'Nível 7, estrela de oito pontas',
  'Nível 8, pentalfa',
];
const THEME_NAMES = ['Joaninhas no jardim', 'Sapos no rio']; // the theme picker (2026-12-16)
const RESET_NAME = 'Apagar os girassóis (segure 3 segundos)';

const onChoice = (orientation, marked = []) => ({
  screen: 'choice', level: null, orientation, cards: 8, reset: 1, controls: [], points: [],
  buttons: [...CARD_NAMES.map((n, i) => (marked.indexOf(i + 1) >= 0 ? `${n}, concluído` : n)), ...THEME_NAMES, RESET_NAME],
  marks: marked,
});
const onLevel = (lv, orientation) => ({
  screen: 'level', level: lv, orientation, cards: 0, reset: 0,
  points: Array(N[lv - 1]).fill('bud'), reserve: N[lv - 1] - 1, waiting: N[lv - 1] - 1,
  controls: ['back', 'hint'], buttons: ['Voltar aos níveis', 'Dica'],
});

const ALL = ['back', 'hint', 'undo', 'startOver'];
const ALL_NAMES = ['Voltar aos níveis', 'Dica', 'Desfazer', 'Recomeçar'];
const pts = (n, marks) => Array.from({ length: n }, (_, p) => marks[p] || 'bud');

/** A winning sequence of moves for a level, found with rules.js (canWin keeps every move good). */
export function solution(id) {
  const lv = levelData(id);
  const moves = [];
  let state = 0;
  while (!isWin(lv, state)) {
    let found = null;
    for (let o = 0; o < lv.n && !found; o++) {
      if (state >> o & 1 || !hasExit(lv, state, o)) continue;
      for (const d of bits(reachable(lv, state, o))) {
        if (canWin(lv, state | 1 << d)) { found = [o, d]; break; }
      }
    }
    moves.push(found);
    state |= 1 << found[1];
  }
  return { moves, state };
}

const P = (i) => `[data-board="full"] [data-point="${i}"]`;

const orient = ([w, h]) => (w > h ? 'landscape' : 'portrait');
const rotated = { '960x600': [600, 960], '600x960': [960, 600], '960x470': [600, 830], '600x830': [960, 470] };

export function scenarios() {
  const out = [];
  for (const vp of VIEWPORTS) {
    const o = orient(vp);
    const key = `${vp[0]}x${vp[1]}`;

    // R-14, R-28, R-19, R-32, R-06: every card opens its board, back returns.
    const steps = [{ expect: onChoice(o) }, { shot: 'choice' }];
    for (let lv = 1; lv <= 8; lv++) {
      steps.push(
        { tap: `[data-card="${lv}"]` },
        { expect: onLevel(lv, o) },
        { shot: `play-empty-L${lv}` },
        { tap: '[data-control="back"]' },
        { expect: onChoice(o) },
      );
    }
    out.push({ name: `open-every-card ${key}`, viewport: vp, steps });

    // Touches that do nothing (R-43, R-10): the reset tap, the background, the branch; the hint
    // shows at once and the next touch, on the branch, only ends it (F-05).
    out.push({
      name: `inert-touches ${key}`, viewport: vp, steps: [
        { tap: '[data-reset]' }, { expect: onChoice(o) },
        { tapAt: [4, vp[1] - 4] }, { expect: onChoice(o) },
        { tap: '[data-card="8"]' }, { expect: onLevel(8, o) },
        { tap: '[data-control="hint"]' }, { expect: { ...onLevel(8, o), hint: 'move' } },
        { tap: '[data-reserve]' }, { expect: { ...onLevel(8, o), hint: null, rings: [] } },
        { tap: '[data-control="back"]' }, { expect: onChoice(o) },
      ],
    });

    // F-04 on level 1: choose, the flowers, the move, "not here", cancel, change (R-09–R-13, R-29).
    out.push({
      name: `move-level-1 ${key}`, viewport: vp, steps: [
        { tap: '[data-card="1"]' }, { settle: true },
        { tap: P(2) }, { expect: { air: ['placing'], reserve: 3, controls: ['back', 'hint'] } },
        { settle: true },
        { expect: { points: pts(5, { 1: 'flower', 2: 'origin', 3: 'flower' }), air: [], reserve: 3 } },
        { shot: 'play-origin-L1' },
        { tap: P(3) },
        { expect: { air: ['walking'], controls: ALL, buttons: ALL_NAMES } },
        { settle: true },
        { expect: { points: pts(5, { 3: 'holding' }), air: [], reserve: 3 } },
        { shot: 'play-under-way-L1' },
        { tap: P(4) }, { expect: { notHere: [4], points: pts(5, { 3: 'holding' }) } },
        { settle: true }, { expect: { notHere: [] } },
        { tap: P(3) }, { expect: { notHere: [3] } }, { settle: true },
        { tap: P(1) }, { settle: true },
        { expect: { points: pts(5, { 0: 'flower', 1: 'origin', 2: 'flower', 3: 'holding' }), reserve: 2 } },
        { tap: P(1) }, { expect: { air: ['returning'] } }, { settle: true },
        { expect: { points: pts(5, { 3: 'holding' }), reserve: 3, waiting: 3 } },
        { tap: P(0) }, { settle: true }, { expect: { points: pts(5, { 0: 'origin', 1: 'flower', 3: 'holding' }) } },
        { tap: P(2) }, { expect: { air: ['changing'] } }, { settle: true },
        { expect: { points: pts(5, { 1: 'flower', 2: 'origin', 3: 'holding' }), reserve: 2 } },
        { tap: P(4) }, { expect: { notHere: [4], points: pts(5, { 1: 'flower', 2: 'origin', 3: 'holding' }) } },
        { settle: true },
        { tap: '[data-control="back"]' }, { expect: onChoice(o) },
      ],
    });

    // R-09, R-10, R-29, R-23, R-27, R-16: every level played to a win by taps; the celebration on
    // the board, no control; then the level choice with its mark.
    for (let lv = 1; lv <= 8; lv++) {
      const { moves, state } = solution(lv);
      const n = N[lv - 1];
      const steps = [{ tap: `[data-card="${lv}"]` }];
      for (const [o, d] of moves) steps.push({ tap: P(o) }, { tap: P(d) });
      const marks = {};
      for (const p of bits(state)) marks[p] = 'holding';
      steps.push(
        { tap: '[data-control="back"]' }, { expect: { screen: 'level' } }, // nothing responds
        { wait: 1500 },
        { expect: { screen: 'level', points: pts(n, marks), controls: [], reserve: 0, audio: 'running' } },
        { shot: `celebration-L${lv}` },
        { settle: true },
        { expect: { ...onChoice(o, [lv]) } },
        { shot: `choice-marked-L${lv}` },
        { tap: `[data-card="${lv}"]` }, { expect: onLevel(lv, o) }, // it reopens empty
        { tap: '[data-control="back"]' }, { expect: onChoice(o, [lv]) },
        // R-18: a short hold changes nothing; 3 s clears the mark (C-09)
        { hold: '[data-reset]', ms: 1000 }, { settle: true }, { expect: onChoice(o, [lv]) },
        { hold: '[data-reset]', ms: 3300 }, { settle: true }, { expect: onChoice(o) },
      );
      out.push({ name: `win-L${lv} ${key}`, viewport: vp, steps });
    }

    // R-26, R-20, R-21: stuck on level 1 by the check's moves; undo and start over work.
    out.push({
      name: `stuck-undo-start-over ${key}`, viewport: vp, steps: [
        { tap: '[data-card="1"]' },
        { tap: P(1) }, { tap: P(2) }, { tap: P(1) }, { tap: P(0) }, { tap: P(4) }, { tap: P(3) },
        { wait: 1600 },
        { expect: { points: pts(5, { 0: 'holding', 1: 'wilted', 2: 'holding', 3: 'holding', 4: 'wilted' }),
          attention: ['undo', 'startOver'], controls: ALL } },
        { shot: 'play-stuck-L1' },
        { wait: 2000 },
        { expect: { points: pts(5, { 0: 'holding', 2: 'holding', 3: 'holding' }), attention: ['undo', 'startOver'] } },
        { tap: P(4) }, { expect: { notHere: [4] } },
        { tap: '[data-control="undo"]' }, { expect: { attention: [], air: ['returning'] } }, { settle: true },
        { expect: { points: pts(5, { 0: 'holding', 2: 'holding' }), reserve: 2, controls: ALL } },
        { tap: '[data-control="startOver"]' }, { expect: { air: ['returning', 'returning'], controls: ['back', 'hint'] } },
        { settle: true },
        { expect: onLevel(1, o) },
        { tap: '[data-control="back"]' }, { expect: onChoice(o) },
      ],
    });

    // F-05 on level 1 (R-30, R-31, C-06): each hint from what is on the board, ended by the next
    // touch, which acts. Origin 0 has no good destination (cancel); origin 1 has one, 0.
    out.push({
      name: `hints-level-1 ${key}`, viewport: vp, steps: [
        { tap: '[data-card="1"]' },
        { tap: '[data-control="hint"]' }, { expect: { hint: 'move', controls: ['back', 'hint'] } },
        { shot: 'hint-move-L1' },
        { tap: P(0) }, { expect: { hint: null, rings: [], air: ['placing'] } },
        { settle: true }, { expect: { points: pts(5, { 0: 'origin', 1: 'flower' }) } },
        { tap: '[data-control="hint"]' }, { expect: { hint: 'cancel', rings: ['0'] } },
        { shot: 'hint-cancel-L1' },
        { tap: P(0) }, { expect: { hint: null } }, { settle: true }, { expect: { points: pts(5, {}) } },
        { tap: P(1) }, { settle: true },
        { tap: '[data-control="hint"]' }, { expect: { hint: 'destination', rings: ['0'] } },
        { shot: 'hint-destination-L1' },
        { tap: P(0) }, { expect: { hint: null } }, { settle: true },
        { expect: { points: pts(5, { 0: 'holding' }), controls: ALL } },
        { tap: P(1) }, { tap: P(2) }, { tap: P(4) }, { tap: P(3) }, { wait: 1600 },
        { tap: '[data-control="hint"]' }, { expect: { hint: 'undo', rings: ['undo'], attention: ['undo', 'startOver'] } },
        { shot: 'hint-undo-L1' },
        { tap: '[data-control="undo"]' }, { expect: { hint: null, air: ['returning'] } }, { settle: true },
        { expect: { points: pts(5, { 0: 'holding', 2: 'holding' }) } },
      ],
    });

    // R-07: rotation and the bars change the layout only.
    const other = rotated[key];
    out.push({
      name: `rotate ${key}`, viewport: vp, steps: [
        { resize: other }, { expect: { ...onChoice(orient(other)), width: other[0], height: other[1] } },
        { resize: vp }, { tap: '[data-card="8"]' },
        { resize: other }, { expect: { ...onLevel(8, orient(other)), width: other[0], height: other[1] } },
        { resize: vp }, { expect: { ...onLevel(8, o), width: vp[0], height: vp[1] } },
        { tap: '[data-control="back"]' }, { expect: onChoice(o) },
      ],
    });
  }
  // the bars coming and going: 960×600 ↔ 960×470 (S-01, S-02, *Rotation and bars*)
  out.push({
    name: 'bars 960x600', viewport: [960, 600], steps: [
      { tap: '[data-card="6"]' }, { resize: [960, 470] }, { expect: { ...onLevel(6, 'landscape'), height: 470 } },
      { resize: [960, 600] }, { expect: { ...onLevel(6, 'landscape'), height: 600 } },
    ],
  });
  return out;
}

/** The centre of a selector's touch target, evaluated in the page. */
export const targetCentre = (selector) => `(() => {
  const e = document.querySelector(${JSON.stringify(selector)});
  if (!e) return null;
  const t = e.querySelector('[data-target]') || e;
  const r = t.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
})()`;
