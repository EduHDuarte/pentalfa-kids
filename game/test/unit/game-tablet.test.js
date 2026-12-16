// game.js, increment 5: the reset hold (F-10, R-18), the lift's effects (R-42, R-48), the system
// back (R-48), the page out of sight (F-11).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialModel, step } from '../../src/game.js';
import { solution } from '../scenarios.mjs';

let clock = 1000;
const ev = (type, extra = {}) => ({ type, now: (clock += 10), ...extra });
const tick = (m, dt) => step(m, { type: 'tick', now: (clock += dt) }).model;
const lift = (m, extra = {}) => step(m, ev('lift', { ignored: false, cancelled: false, ...extra }));

/** Plays a level to the win and lets the celebration end: the choice with that level marked. */
function won(m, lv) {
  m = step(m, ev('touchCard', { level: lv })).model;
  for (const [o, d] of solution(lv).moves) {
    m = step(m, ev('touchPoint', { index: o })).model;
    m = step(m, ev('touchPoint', { index: d })).model;
    m = tick(m, 1000);
  }
  return tick(tick(m, 3000), 2000);
}

test('R-18: a 3 s hold clears every mark; the ring is full for an instant first', () => {
  let m = won(won(initialModel(), 1), 3);
  assert.deepEqual(m.marks, [1, 3]);
  m = step(m, ev('holdStart')).model;
  const t0 = m.reset.t0;
  m = step(m, { type: 'tick', now: t0 + 2999 }).model;
  assert.deepEqual(m.marks, [1, 3], 'not before 3 s');
  m = step(m, { type: 'tick', now: t0 + 3000 }).model;
  assert.equal(m.reset, null);
  assert.deepEqual(m.resetEnd, { t0: t0 + 3000, full: true });
  assert.deepEqual(m.marks, [1, 3], 'completing: the ring full, the marks still there');
  m = step(m, { type: 'tick', now: t0 + 3060 }).model;
  assert.deepEqual(m.marks, []);
  assert.equal(m.resetEnd, null);
  assert.equal(m.screen, 'choice');
});

test('R-18: a 2 s hold, a tap, a cancelled touch or the page hidden change nothing; the ring empties', () => {
  const base = won(initialModel(), 2);
  for (const end of [
    (m) => lift(m).model,
    (m) => lift(m, { cancelled: true }).model,
    (m) => step(m, ev('hidden')).model,
    (m) => step(m, ev('holdEnd')).model,
  ]) {
    for (const held of [2000, 0]) {
      let m = step(base, ev('holdStart')).model;
      m = tick(m, held);
      m = end(m);
      assert.equal(m.reset, null);
      assert.ok(m.resetEnd && !m.resetEnd.full);
      assert.ok(Math.abs(m.resetEnd.from - (held + 10) / 3000) < 0.01, 'empties from where it was');
      m = tick(tick(m, 300), 5000);
      assert.deepEqual(m.marks, [2]);
      assert.equal(m.resetEnd, null);
    }
  }
});

test('R-18: with no marks a full hold changes nothing visible', () => {
  let m = step(initialModel(), ev('holdStart')).model;
  m = tick(tick(m, 3100), 100);
  assert.deepEqual(m.marks, []);
  assert.equal(m.reset, null);
});

test('R-42, R-48: a lift arms the system back once, unlocks the sound, then asks for full screen — in that order', () => {
  const m0 = initialModel();
  assert.equal(m0.armed, false);
  const a = lift(m0);
  assert.deepEqual(a.effects, [{ arm: true }, { unlockAudio: true }, { requestFullscreen: true }]);
  assert.equal(a.model.armed, true);
  const b = lift(a.model);
  assert.deepEqual(b.effects, [{ unlockAudio: true }, { requestFullscreen: true }], 'armed: no second entry');
});

test('R-40, R-42: an ignored lift does nothing; a cancelled one only unlocks the sound', () => {
  const m0 = initialModel();
  assert.deepEqual(lift(m0, { ignored: true }), { model: m0, effects: [] });
  const c = lift(m0, { cancelled: true });
  assert.deepEqual(c.effects, [{ unlockAudio: true }]);
  assert.equal(c.model.armed, false, 'a cancelled lift does not arm');
});

test('R-42, R-48: from the winning touch to the end of the celebration a lift neither arms nor asks', () => {
  const sol = solution(2).moves;
  let m = step(initialModel(), ev('touchCard', { level: 2 })).model;
  for (const [o, d] of sol) {
    m = step(m, ev('touchPoint', { index: o })).model;
    m = step(m, ev('touchPoint', { index: d })).model;
    if (!m.won) m = tick(m, 1000);
  }
  assert.ok(m.won);
  assert.deepEqual(lift(m).effects, [{ unlockAudio: true }], 'the winning touch\'s own lift');
  m = tick(m, 1000);
  assert.ok(m.celebration);
  assert.deepEqual(lift(m).effects, [{ unlockAudio: true }]);
  m = tick(m, 3000);
  assert.equal(m.screen, 'choice');
  assert.deepEqual(lift(m).effects.map((e) => Object.keys(e)[0]), ['arm', 'unlockAudio', 'requestFullscreen']);
});

test('R-48: the system back in a level returns to the choice and discards the moves; it uses up the entry', () => {
  let m = lift(initialModel()).model;
  m = step(m, ev('touchCard', { level: 4 })).model;
  m = step(m, ev('touchPoint', { index: 0 })).model;
  m = step(m, ev('touchPoint', { index: 1 })).model;
  const b = step(m, ev('systemBack'));
  assert.equal(b.model.screen, 'choice');
  assert.equal(b.model.armed, false);
  assert.deepEqual(b.effects, []);
  const again = step(b.model, ev('touchCard', { level: 4 })).model;
  assert.equal(again.state, 0);
  assert.deepEqual(again.history, []);
});

test('R-48: the system back on the choice and during the celebration has no effect', () => {
  const choice = lift(won(initialModel(), 1)).model;
  const b = step(choice, ev('systemBack')).model;
  assert.deepEqual({ ...b, armed: true }, choice);
  assert.equal(b.armed, false);
  let m = step(choice, ev('touchCard', { level: 1 })).model;
  for (const [o, d] of solution(1).moves) {
    m = step(m, ev('touchPoint', { index: o })).model;
    m = step(m, ev('touchPoint', { index: d })).model;
    if (!m.won) m = tick(m, 1000);
  }
  m = tick(m, 1000);
  const during = step(m, ev('systemBack')).model;
  assert.equal(during.screen, 'level');
  assert.deepEqual(during.celebration, m.celebration);
  assert.equal(tick(during, 3000).screen, 'choice', 'the celebration ends normally');
});

test('R-48: during a reset hold the system back has no effect; the hold goes on', () => {
  let m = step(lift(initialModel()).model, ev('holdStart')).model;
  m = step(m, ev('systemBack')).model;
  assert.ok(m.reset);
});

test('F-11: shown after a celebration ran out of sight: the choice, the mark animating from then', () => {
  let m = step(initialModel(), ev('touchCard', { level: 3 })).model;
  for (const [o, d] of solution(3).moves) {
    m = step(m, ev('touchPoint', { index: o })).model;
    m = step(m, ev('touchPoint', { index: d })).model;
    if (!m.won) m = tick(m, 1000);
  }
  m = tick(m, 600);
  m = step(m, ev('hidden')).model;
  assert.equal(m.screen, 'level', 'hidden changes nothing by itself');
  const shown = step(m, ev('shown'));
  assert.equal(shown.model.screen, 'choice');
  assert.deepEqual(shown.model.marks, [3]);
  assert.deepEqual(shown.model.markAnim, { level: 3, t0: clock, replay: false });
  const mid = step(initialModel(), ev('touchCard', { level: 3 })).model;
  assert.equal(step(mid, ev('shown')).model, mid, 'shown with nothing to finish changes nothing');
});

test('architecture.md: a lift whose landing the game never saw only unlocks the sound', () => {
  const m = initialModel();
  assert.deepEqual(lift(m, { unlanded: true, ignored: true }), { model: m, effects: [{ unlockAudio: true }] });
});

test('R-48: an unarmed system back (an entry left by a reload) has no effect', () => {
  const m = step(initialModel(), ev('touchCard', { level: 2 })).model;
  assert.equal(m.armed, false);
  assert.equal(step(m, ev('systemBack')).model, m);
});

test('F-11: shown without hidden changes nothing; a celebration seen through goes on', () => {
  let m = step(initialModel(), ev('touchCard', { level: 2 })).model;
  for (const [o, d] of solution(2).moves) {
    m = step(m, ev('touchPoint', { index: o })).model;
    m = step(m, ev('touchPoint', { index: d })).model;
    if (!m.won) m = tick(m, 1000);
  }
  m = tick(m, 1000);
  assert.equal(step(m, ev('shown')).model, m);
});

test('C-09: after a long frame the full ring still gets a frame of its own; a hold then does not cancel the clear', () => {
  let m = won(initialModel(), 1);
  m = step(m, ev('holdStart')).model;
  const t0 = m.reset.t0;
  m = step(m, { type: 'tick', now: t0 + 3500 }).model; // one late frame
  assert.ok(m.resetEnd && m.resetEnd.full, 'completing is drawn');
  assert.deepEqual(m.marks, [1]);
  m = step(m, { type: 'holdStart', now: t0 + 3501 }).model;
  m = step(m, { type: 'tick', now: t0 + 3520 }).model;
  assert.deepEqual(m.marks, []);
});
