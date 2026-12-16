// game.js, increment 3: undo and start over (F-06), stuck (F-07), the win, the celebration and the
// marks (F-08), the landing sounds and the lift (R-16, R-20, R-21, R-23, R-26, R-27, R-28, R-36).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialModel, step, shownControls, reserveCount } from '../../src/game.js';
import { level as levelData, LEVELS, waveOrder } from '../../src/levels.js';
import { bits } from '../../src/rules.js';
import { solution } from '../scenarios.mjs';

let clock = 1000;
const at = (type, extra = {}) => ({ type, now: (clock += 10), ...extra });

function open(lv, m = initialModel()) {
  return step(m, at('touchCard', { level: lv })).model;
}
/** Each move: origin, destination, then time for it to land. Returns { model, sounds }. */
function moves(m, list, { settle = 1000 } = {}) {
  const sounds = [];
  for (const [o, d] of list) {
    m = step(m, at('touchPoint', { index: o })).model;
    m = step(m, at('touchPoint', { index: d })).model;
    clock += settle;
    const t = step(m, { type: 'tick', now: clock });
    m = t.model;
    for (const e of t.effects) sounds.push(e.sound);
  }
  return { model: m, sounds };
}
const control = (m, name) => step(m, at('touchControl', { name }));
const tick = (m, dt) => step(m, { type: 'tick', now: (clock += dt) });

// R-26's check: occupy the middle (1 → 2), an end (1 → 0), then next to the middle (4 → 3)
const STUCK_1 = [[1, 2], [1, 0], [4, 3]];

test('R-20: three moves, three undos: empty board, full reserve, undo hidden', () => {
  let m = moves(open(4), [[0, 1], [3, 2], [0, 4]]).model;
  assert.equal(bits(m.state).length, 3);
  for (let k = 0; k < 3; k++) m = control(m, 'undo').model;
  assert.equal(m.state, 0);
  assert.equal(reserveCount(m), 4);
  assert.deepEqual(shownControls(m), ['back', 'hint']);
  assert.deepEqual(m.history, []);
});

test('R-20: undo takes back the last move: its destination free, the reserve one more', () => {
  const m = moves(open(1), [[1, 2], [1, 0]]).model;
  const u = control(m, 'undo');
  assert.equal(u.model.state, 1 << 2);
  assert.equal(reserveCount(u.model), reserveCount(m) + 1);
  assert.deepEqual(u.effects, [], 'undo is silent');
  const f = u.model.flights[u.model.flights.length - 1];
  assert.equal(f.kind, 'returning');
  assert.deepEqual(f.from, { point: 0, resting: true });
});

test('R-20: undo with an origin chosen only cancels it (R-11)', () => {
  let m = moves(open(4), [[0, 1]]).model;
  m = step(m, at('touchPoint', { index: 3 })).model;
  const u = control(m, 'undo').model;
  assert.equal(u.origin, null);
  assert.equal(u.state, m.state);
  assert.deepEqual(u.history, m.history);
});

test('R-20, R-45: undo while the ladybug travels turns it back from where it is', () => {
  let m = moves(open(1), [[1, 2]]).model;
  m = step(m, at('touchPoint', { index: 3 })).model;
  clock += 400; // placed
  m = tick(m, 0).model;
  m = step(m, at('touchPoint', { index: 4 })).model; // walking 3 → 4
  const u = control(m, 'undo').model;
  assert.equal(u.state, 1 << 2);
  const kinds = u.flights.map((f) => f.kind);
  assert.deepEqual(kinds.filter((k) => k === 'walk'), [], 'the walk and its trace are gone');
  assert.equal(u.flights[u.flights.length - 1].from.midway.kind, 'walk');
});

test('R-21: start over empties the board, clears the origin, fills the reserve; hidden before a move', () => {
  assert.deepEqual(shownControls(open(5)), ['back', 'hint']);
  const empty = open(5);
  assert.equal(control(empty, 'startOver').model, empty, 'not offered: nothing happens');
  let m = moves(open(5), [[0, 2], [4, 1]]).model;
  m = step(m, at('touchPoint', { index: 3 })).model; // an origin chosen too
  const s = control(m, 'startOver').model;
  assert.equal(s.state, 0);
  assert.equal(s.origin, null);
  assert.equal(reserveCount(s), 4);
  assert.deepEqual(shownControls(s), ['back', 'hint']);
  const back = s.flights.filter((f) => f.kind === 'returning');
  assert.equal(back.length, 3, 'two from the board and the chosen one, together');
  assert.deepEqual(back.map((f) => f.to.slot).sort(), [1, 2, 3]);
  assert.ok(back.every((f) => f.dur === 400 && f.t0 === back[0].t0));
});

test('R-23: one sound per landing — move, or stuck or win instead', () => {
  const stuck = moves(open(1), STUCK_1);
  assert.deepEqual(stuck.sounds, ['move', 'move', 'stuck']);
  for (const lv of LEVELS) {
    const won = moves(open(lv.id), solution(lv.id).moves);
    assert.equal(won.sounds.filter((x) => x === 'win').length, 1, `level ${lv.id}`);
    assert.equal(won.sounds[won.sounds.length - 1], 'win');
    assert.ok(won.sounds.slice(0, -1).every((x) => x === 'move'));
  }
});

test('R-23: the landing sound comes at the landing, not at the touch', () => {
  let m = step(open(1), at('touchPoint', { index: 1 })).model;
  m = tick(m, 500).model; // the chosen ladybug has landed on its bed
  const touch = step(m, at('touchPoint', { index: 2 }));
  assert.deepEqual(touch.effects, []);
  assert.deepEqual(tick(touch.model, 100).effects, []);
  assert.deepEqual(tick(touch.model, 400).effects, [{ sound: 'move' }]);
});

test('R-26: stuck on level 1 by the check\'s moves; attention until undo, start over or back', () => {
  const { model } = moves(open(1), STUCK_1);
  assert.ok(model.stuck, 'stuck from the landing');
  let m = model;
  for (let k = 0; k < 300; k++) m = tick(m, 1000).model; // five minutes
  assert.ok(m.stuck, 'waiting changes nothing (R-36)');
  assert.equal(m.state, model.state);
  for (const p of [1, 4, 0]) {
    const out = step(m, at('touchPoint', { index: p }));
    assert.deepEqual(out.effects, [{ sound: 'notHere' }], 'every point is "not here" (F-07)');
  }
  assert.equal(control(m, 'undo').model.stuck, null);
  assert.equal(control(m, 'startOver').model.stuck, null);
  assert.equal(control(m, 'back').model.screen, 'choice');
});

test('R-27: from the winning touch nothing responds — back included; controls go at that touch', () => {
  const sol = solution(2).moves;
  let m = moves(open(2), sol.slice(0, -1)).model;
  const [o, d] = sol[sol.length - 1];
  m = step(m, at('touchPoint', { index: o })).model;
  m = step(m, at('touchPoint', { index: d })).model; // the winning touch
  assert.ok(m.won);
  assert.deepEqual(shownControls(m), []);
  for (const e of [at('touchControl', { name: 'back' }), at('touchControl', { name: 'undo' }),
    at('touchPoint', { index: 0 }), at('touchNothing')]) {
    const out = step(m, e);
    assert.deepEqual(out.model, m, e.type);
    assert.deepEqual(out.effects, []);
  }
});

test('R-27: the celebration lasts 2.5 s from the landing (≤ 3 s), then the choice with the mark', () => {
  const sol = solution(3).moves;
  let m;
  m = moves(open(3), sol.slice(0, -1)).model;
  const [o, d] = sol[sol.length - 1];
  m = step(m, at('touchPoint', { index: o })).model;
  m = tick(m, 500).model;
  m = step(m, at('touchPoint', { index: d })).model;
  const touchedAt = clock;
  m = tick(m, 50).model;
  assert.equal(m.celebration, null, 'not before the landing');
  const landed = tick(m, 1000).model;
  const t0 = landed.celebration.t0;
  assert.equal(t0, touchedAt + 400, 'from the landing');
  assert.equal(step(landed, { type: 'tick', now: t0 + 2499 }).model.screen, 'level');
  const after = step(landed, { type: 'tick', now: t0 + 2500 }).model;
  assert.equal(after.screen, 'choice');
  assert.deepEqual(after.marks, [3]);
  assert.deepEqual(after.markAnim, { level: 3, t0: t0 + 2500, replay: false });
});

test('R-16, R-27: winning a marked level again replays its mark; the level reopens empty', () => {
  const win = (m, lv) => {
    m = moves(open(lv, m), solution(lv).moves).model;
    return tick(m, 3000).model;
  };
  let m = win(initialModel(), 1);
  m = win(m, 1);
  assert.deepEqual(m.marks, [1]);
  assert.equal(m.markAnim.replay, true);
  const again = open(1, m);
  assert.equal(again.state, 0);
  assert.equal(again.markAnim, null);
  assert.deepEqual(open(1, win(m, 6)).history, []);
  assert.deepEqual(win(m, 6).marks, [1, 6]);
});

test('R-36: five minutes of ticks leave the whole model as it was, in every state that waits', () => {
  // let anything timed (a travel, the celebration, the wilt, the mark growing) finish first
  const settled = (m) => tick(tick(tick(m, 3000).model, 3000).model, 3000).model;
  const states = {
    'play-empty': open(4),
    'play-under-way': moves(open(4), [[0, 1]]).model,
    'play-origin': step(open(4), at('touchPoint', { index: 0 })).model,
    'play-stuck': moves(open(1), STUCK_1).model,
    'hint-move': control(open(8), 'hint').model,
    'level-choice': initialModel(),
    'level-choice-marked': moves(open(1), solution(1).moves).model,
  };
  for (const [name, m0] of Object.entries(states)) {
    const start = settled(m0);
    let m = start;
    for (let k = 0; k < 300; k++) {
      const t = tick(m, 1000);
      assert.deepEqual(t.effects, [], `${name}: no effect at ${k} s`);
      m = t.model;
    }
    assert.deepEqual(m, start, name);
  }
});

test('the lift unlocks the sound unless the touch was ignored, and changes nothing else on the board', () => {
  const m = open(2);
  const l = step(m, at('lift', { ignored: false, cancelled: false }));
  assert.deepEqual({ ...l.model, armed: false }, m);
  assert.ok(l.effects.some((e) => e.unlockAudio));
  assert.deepEqual(step(m, at('lift', { ignored: false, cancelled: true })).effects, [{ unlockAudio: true }]);
  assert.deepEqual(step(m, at('lift', { ignored: true, cancelled: false })).effects, []);
});

test('C-01: the wave walks every trail once on 2–8, from the winning point; level 1 from the nearer end', () => {
  for (const lv of LEVELS) {
    const s = lv.stroke.points;
    if (lv.id === 1) {
      assert.deepEqual(s, [0, 1, 2, 3, 4]);
      continue;
    }
    const edges = new Set();
    for (const l of lv.lines) {
      const p = l.points;
      for (let i = 0; i + 1 < p.length; i++) edges.add([p[i], p[i + 1]].sort().join('-'));
      if (l.closed) edges.add([p[p.length - 1], p[0]].sort().join('-'));
    }
    const walked = s.map((a, i) => [a, s[(i + 1) % s.length]].sort().join('-'));
    assert.equal(walked.length, edges.size, `level ${lv.id}: every trail once`);
    assert.deepEqual(new Set(walked), edges);
  }
  const full = (lv, free) => ((1 << levelData(lv).n) - 1) & ~(1 << free);
  assert.deepEqual(waveOrder(levelData(1), 3, full(1, 0)), [4, 3, 2, 1]);
  assert.deepEqual(waveOrder(levelData(1), 1, full(1, 4)), [0, 1, 2, 3]);
  const w8 = waveOrder(levelData(8), 7, full(8, 0));
  assert.equal(w8[0], 7);
  assert.equal(w8.length, 9, 'each ladybug once, the free point skipped');
});
