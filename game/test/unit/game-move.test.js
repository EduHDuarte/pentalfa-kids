// game.js, increment 2: the two-touch move — choosing, cancelling, changing, moving, "not here"
// (F-04; R-09, R-10, R-11, R-12, R-13, R-29, R-43, R-45).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  initialModel, step, shownControls, reserveCount, pointStates, litPoints,
} from '../../src/game.js';
import { level as levelData } from '../../src/levels.js';
import { duration } from '../../src/timing.js';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/rules.json', import.meta.url), 'utf8'));

let clock = 1000;
const ev = (type, extra = {}) => ({ type, now: (clock += 10), ...extra });
const point = (index) => ev('touchPoint', { index });

function open(lv, opts) {
  return step(initialModel(opts), ev('touchCard', { level: lv })).model;
}
function play(m, ...touches) {
  for (const t of touches) m = step(m, point(t)).model;
  return m;
}
const bitsOf = (mask) => [...Array(10).keys()].filter((p) => mask >> p & 1);

test('R-09, R-10: the first touch on a free point with an exit chooses it and changes no point', () => {
  const m0 = open(1);
  const { model, effects } = step(m0, point(2));
  assert.equal(model.state, 0, 'no point is occupied by the first touch');
  assert.equal(model.origin, 2);
  assert.equal(reserveCount(model), 3, 'one ladybug fewer on the branch');
  assert.deepEqual(litPoints(model), [1, 3]);
  assert.deepEqual(effects, [], 'choosing is silent');
  assert.deepEqual(pointStates(model), ['bud', 'flower', 'origin', 'flower', 'bud']);
});

test('R-09: the second touch on a lit destination occupies exactly that point', () => {
  const m = play(open(1), 2, 3);
  assert.equal(m.state, 1 << 3);
  assert.equal(m.origin, null);
  assert.deepEqual(litPoints(m), []);
  assert.equal(reserveCount(m), 3, 'the reserve does not change at the move');
  assert.deepEqual(m.history, [{ from: 2, to: 3 }]);
});

test('R-11: touching the chosen origin cancels: model and reserve as before', () => {
  const before = play(open(4), 0, 1);
  const chosen = play(before, 3);
  const after = play(chosen, 3);
  assert.equal(after.origin, null);
  assert.equal(after.state, before.state);
  assert.equal(reserveCount(after), reserveCount(before));
  assert.deepEqual(after.history, before.history);
});

test('R-12: another free point with an exit, not reachable, becomes the origin; the reserve stays', () => {
  const m = play(open(1), 0);
  const changed = play(m, 3);
  assert.equal(changed.origin, 3);
  assert.equal(changed.state, 0);
  assert.equal(reserveCount(changed), reserveCount(m));
  assert.deepEqual(litPoints(changed), [2, 4]);
});

test('R-13, R-43: a no-exit or occupied point, at either step, is "not here": nothing else changes', () => {
  // level 1 after 0→1: point 0 is free with no exit; point 1 is occupied
  const base = play(open(1), 0, 1);
  for (const [m, p] of [[base, 0], [base, 1], [play(base, 3), 0], [play(base, 3), 1]]) {
    const { model, effects } = step(m, point(p));
    assert.deepEqual(effects, [{ sound: 'notHere' }]);
    assert.equal(model.state, m.state);
    assert.equal(model.origin, m.origin, 'a chosen origin and its flowers stay');
    assert.deepEqual(model.history, m.history);
    assert.equal(model.notHere.point, p);
  }
});

test('R-43: touching nothing does nothing, origin chosen or not', () => {
  for (const m of [open(3), play(open(3), 0)]) {
    const out = step(m, ev('touchNothing'));
    assert.deepEqual(out.model, m);
    assert.deepEqual(out.effects, []);
  }
});

test('R-29, F: on every level and every reachable state, the lit points are the reference reachable set', () => {
  for (const lv of fixture.levels) {
    for (const [key, s] of Object.entries(fixture.states ?? lv.states)) {
      const state = Number(key);
      for (let p = 0; p < lv.n; p++) {
        const m = { ...open(lv.id), state };
        const out = step(m, point(p));
        if (s.exits.includes(p)) {
          assert.equal(out.model.origin, p, `level ${lv.id} state ${state} point ${p}`);
          assert.deepEqual(litPoints(out.model), s.reachable[p]);
          for (const d of s.reachable[p]) {
            assert.equal(step(out.model, point(d)).model.state, state | 1 << d, 'the move occupies d');
          }
        } else {
          assert.deepEqual(out.effects, [{ sound: 'notHere' }], `level ${lv.id} state ${state} point ${p}`);
          assert.equal(out.model.origin, null);
        }
      }
    }
  }
});

test('the empty board never says "not here": every point has an exit (F-04 step 1)', () => {
  for (let lv = 1; lv <= 8; lv++) {
    for (let p = 0; p < levelData(lv).n; p++) assert.equal(step(open(lv), point(p)).model.origin, p);
  }
});

test('the check of R-29: level 8 lights the points two steps away, over one point', () => {
  // tip 0 lies on line 0 (0, 5, 6, 2) and line 3 (3, 8, 9, 0): two steps away are 6 and 8
  assert.deepEqual(litPoints(play(open(8), 0)), [6, 8]);
});

test('undo and start over appear at the touch of the first move, not at its landing (R-45)', () => {
  const chosen = play(open(2), 0);
  assert.deepEqual(shownControls(chosen), ['back', 'hint']);
  assert.deepEqual(shownControls(play(chosen, 1)), ['back', 'hint', 'undo', 'startOver']);
  // a chosen origin after a move keeps them
  assert.deepEqual(shownControls(play(open(4), 0, 1, 3)), ['back', 'hint', 'undo', 'startOver']);
});

test('R-45: a touch made while a ladybug travels acts at once on the state already reached', () => {
  const m = play(open(1), 0, 1); // the ladybug is walking 0 → 1
  assert.ok(m.flights.some((f) => f.kind === 'walk'));
  const next = play(m, 2); // at once, before any tick
  assert.equal(next.origin, 2);
  assert.deepEqual(litPoints(next), [3]);
  assert.equal(next.state, 1 << 1);
});

test('R-45: the state changes at the touch; ticks only end animations, never move a piece', () => {
  let m = play(open(5), 0, 2, 4);
  const state = m.state;
  const origin = m.origin;
  for (let t = 0; t < 3000; t += 7) m = step(m, { type: 'tick', now: clock + t }).model;
  assert.equal(m.state, state);
  assert.equal(m.origin, origin);
  assert.deepEqual(m.flights, [], 'every flight ended');
  assert.equal(m.notHere, null);
});

test('a tick with nothing ending returns the same model (nothing redrawn)', () => {
  const m = open(3);
  assert.equal(step(m, { type: 'tick', now: clock + 5 }).model, m);
});

test('flights: placing from the last filled slot, returning to the first empty one', () => {
  const m = open(4); // 4 on the branch, slots 0–3
  const chosen = play(m, 0);
  assert.deepEqual(chosen.flights.map((f) => [f.kind, f.from, f.to]), [['placing', { slot: 3 }, { point: 0 }]]);
  const cancelled = play(chosen, 0);
  const back = cancelled.flights.at(-1);
  assert.equal(back.kind, 'returning');
  assert.deepEqual(back.to, { slot: 3 });
  assert.equal(back.from.midway.kind, 'placing', 'it turns back from where it is');
});

test('flights: change flies from the old origin; the move walks (slide) or hops (jump)', () => {
  let m = play(open(1), 0);
  m = step(m, { type: 'tick', now: clock + 1000 }).model;
  m = play(m, 3);
  assert.deepEqual(m.flights.map((f) => [f.kind, f.from, f.to]), [['changing', { point: 0 }, { point: 3 }]]);
  m = play(m, 4);
  assert.deepEqual(m.flights.at(-1).kind, 'walk');
  assert.deepEqual([m.flights.at(-1).from, m.flights.at(-1).to], [{ point: 3 }, { point: 4 }]);
  const j = play(open(8), 0, 6);
  assert.equal(j.flights.at(-1).kind, 'hop');
  assert.equal(j.flights.at(-1).over, 5, 'the jumped point');
});

test('R-38: durations follow reduced motion; the reduced move keeps its trace 0.5 s', () => {
  const normal = play(open(1), 0, 1).flights.at(-1);
  const reduced = play(open(1, { reducedMotion: true }), 0, 1).flights.at(-1);
  assert.equal(normal.dur, duration('walk', false));
  assert.equal(normal.after, duration('landing', false));
  assert.equal(reduced.dur, duration('walk', true));
  assert.equal(reduced.after, duration('traceStays', true));
  const m = step(open(1), { type: 'reducedMotion', value: true, now: clock });
  assert.equal(m.model.reducedMotion, true);
});

test('back discards the move, the origin and every flight (R-28)', () => {
  const m = play(open(6), 0, 1, 3);
  const choice = step(m, ev('touchControl', { name: 'back' })).model;
  assert.equal(choice.screen, 'choice');
  const again = step(choice, ev('touchCard', { level: 6 })).model;
  assert.equal(again.state, 0);
  assert.equal(again.origin, null);
  assert.deepEqual(again.history, []);
  assert.deepEqual(again.flights, []);
});

test('the level-1 check of R-09 to R-13 and R-29, played out', () => {
  // R-29's check: level 1, choose 2: 1 and 3 lit; move to 3; choose 4: only... 4 reaches 3 (occupied) → no exit
  let m = play(open(1), 2, 3);
  assert.equal(step(m, point(4)).effects[0].sound, 'notHere');
  m = play(m, 1, 2); // 1 → 2 (1 reaches 0 and 2)
  assert.deepEqual(bitsOf(m.state), [2, 3]);
});
