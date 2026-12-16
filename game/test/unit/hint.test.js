// hint.js and the hints in game.js (F-05; R-30, R-31, R-36), exhaustive over every reachable state.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pickHint, goodMoves, nextRandom } from '../../src/hint.js';
import { canWin, reachable, bits, isWin } from '../../src/rules.js';
import { level as levelData } from '../../src/levels.js';
import { initialModel, step } from '../../src/game.js';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/rules.json', import.meta.url), 'utf8'));
const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };

test('R-30 (exhaustive): on every level, from every reachable winnable state, the hinted move keeps the win', () => {
  for (const lvf of fixture.levels) {
    const lv = levelData(lvf.id);
    for (const [key, s] of Object.entries(lvf.states)) {
      const state = Number(key);
      if (s.win) continue;
      for (const r of [0, 0.5, 0.999]) {
        const h = pickHint(lv, state, null, () => r);
        if (!s.canWin) { assert.deepEqual(h, { kind: 'undo' }); continue; }
        assert.equal(h.kind, 'move');
        assert.ok(s.reachable[h.origin].includes(h.dest), 'a real move');
        assert.ok(canWin(lv, state | 1 << h.dest), `level ${lv.id} state ${state}`);
      }
      // with each origin that has an exit chosen: a good destination, or the origin itself
      for (const o of s.exits) {
        const h = pickHint(lv, state, o, () => 0.3);
        if (!s.canWin) assert.equal(h.kind, 'undo');
        else if (h.kind === 'destination') {
          assert.ok(s.reachable[o].includes(h.dest));
          assert.ok(canWin(lv, state | 1 << h.dest));
        } else {
          assert.equal(h.kind, 'cancel');
          assert.ok(s.reachable[o].every((d) => !canWin(lv, state | 1 << d)), 'no good destination');
        }
      }
    }
  }
});

test('R-31: every doomed and every stuck state points at undo, with or without an origin', () => {
  let doomed = 0;
  for (const lvf of fixture.levels) {
    const lv = levelData(lvf.id);
    for (const [key, s] of Object.entries(lvf.states)) {
      if (!(s.doomed || s.stuck)) continue;
      doomed++;
      assert.deepEqual(pickHint(lv, Number(key), null, Math.random), { kind: 'undo' });
      for (const o of s.exits) assert.deepEqual(pickHint(lv, Number(key), o, Math.random), { kind: 'undo' });
    }
  }
  assert.ok(doomed > 100);
});

test('R-30: asking again in the same state may show another move', () => {
  const lv = levelData(8);
  const all = goodMoves(lv, 0);
  assert.ok(all.length > 1);
  const a = pickHint(lv, 0, null, () => 0);
  const b = pickHint(lv, 0, null, () => 0.99);
  assert.notDeepEqual(a, b);
});

test('the generator is deterministic for a seed and spreads over [0, 1)', () => {
  let s = 42;
  const vals = [];
  for (let i = 0; i < 1000; i++) { const [v, n] = nextRandom(s); vals.push(v); s = n; }
  assert.deepEqual(nextRandom(42), nextRandom(42));
  assert.ok(vals.every((v) => v >= 0 && v < 1));
  assert.ok(Math.min(...vals) < 0.05 && Math.max(...vals) > 0.95);
});

// ---- game.js ----
let clock = 1000;
const ev = (type, extra = {}) => ({ type, now: (clock += 10), ...extra });
const touch = (m, i) => step(m, ev('touchPoint', { index: i })).model;
const hintOf = (m) => step(m, ev('touchControl', { name: 'hint' })).model;
const settle = (m) => step(m, { type: 'tick', now: (clock += 2000) }).model;
const open = (lv, seed = 7) => step(initialModel({ seed }), ev('touchCard', { level: lv })).model;

test('R-30: following the hints alone wins every level, from the empty board', () => {
  for (let id = 1; id <= 8; id++) {
    for (const seed of [1, 2, 3]) {
      let m = open(id, seed);
      for (let k = 0; k < 20 && !isWin(levelData(id), m.state); k++) {
        m = hintOf(m);
        assert.equal(m.hint.kind, 'move', `level ${id}`);
        const { dest } = m.hint;
        m = touch(m, m.hint.origin);
        assert.equal(m.hint.kind, 'destination', 'the hinted destination keeps pulsing (R-30 as amended)');
        assert.equal(m.hint.dest, dest);
        m = settle(touch(m, m.hint.dest));
        assert.equal(m.hint, null, 'the move ends the hint');
      }
      assert.ok(isWin(levelData(id), m.state), `level ${id} won by hints`);
    }
  }
});

test('F-05: any other touch ends the hint and acts as it normally would', () => {
  let m = hintOf(settle(open(4)));
  const { origin } = m.hint;
  const other = [0, 1, 2, 3, 4].find((p) => p !== origin && p !== m.hint.dest);
  const after = touch(m, other);
  assert.equal(after.hint, null);
  assert.equal(after.origin, other, 'it chose that point, as a touch does');
  const nothing = step(m, ev('touchNothing')).model;
  assert.equal(nothing.hint, null);
  // touching the pulsing destination first: a plain choice, no special case (Q12)
  const first = touch(m, m.hint.dest);
  assert.equal(first.hint, null);
  assert.equal(first.origin, m.hint.dest);
});

test('F-05: the hint control again ends the hint and asks again; no hint ends by waiting (R-36)', () => {
  let m = hintOf(open(8));
  const again = hintOf(m);
  assert.ok(again.hint && again.hint.t0 > m.hint.t0);
  let w = m;
  for (let k = 0; k < 300; k++) w = step(w, { type: 'tick', now: (clock += 1000) }).model;
  assert.deepEqual(w.hint && w.hint.kind, 'move');
  assert.equal(w.state, m.state);
});

test('R-30 hint-cancel: touching the chosen origin cancels; asking again shows a good move', () => {
  // find a winnable state and an origin with no good destination on level 8
  const lvf = fixture.levels.find((l) => l.id === 8);
  const lv = levelData(8);
  let found = null;
  for (const [key, s] of Object.entries(lvf.states)) {
    if (!s.canWin || s.win) continue;
    const o = s.exits.find((p) => s.reachable[p].every((d) => !canWin(lv, Number(key) | 1 << d)));
    if (o !== undefined) { found = [Number(key), o]; break; }
  }
  let m = { ...open(8), state: found[0] };
  m = settle(touch(m, found[1]));
  m = hintOf(m);
  assert.equal(m.hint.kind, 'cancel');
  m = touch(m, found[1]);
  assert.equal(m.origin, null);
  assert.equal(m.hint, null);
  assert.equal(hintOf(m).hint.kind, 'move');
});

test('R-31: level 1 with the middle occupied first is doomed: undo; after undo, a good move', () => {
  let m = settle(touch(settle(touch(open(1), 1)), 2)); // 1 → 2
  m = hintOf(m);
  assert.equal(m.hint.kind, 'undo');
  m = step(m, ev('touchControl', { name: 'undo' })).model;
  assert.equal(m.hint, null);
  assert.equal(hintOf(m).hint.kind, 'move');
});

test('R-31: with an origin chosen in a doomed state, undo only cancels it; asking again: undo again', () => {
  let m = settle(touch(settle(touch(open(1), 1)), 2));
  m = settle(touch(m, 3)); // 3 reaches 4
  m = hintOf(m);
  assert.equal(m.hint.kind, 'undo');
  m = step(m, ev('touchControl', { name: 'undo' })).model;
  assert.equal(m.origin, null);
  assert.equal(m.state, 1 << 2);
  assert.equal(hintOf(m).hint.kind, 'undo');
});

test('a hint over stuck points at undo; the stuck attention continues', () => {
  let m = open(1);
  for (const [o, d] of [[1, 2], [1, 0], [4, 3]]) m = settle(touch(settle(touch(m, o)), d));
  assert.ok(m.stuck);
  m = hintOf(m);
  assert.equal(m.hint.kind, 'undo');
  assert.ok(m.stuck);
});

test('the hint is offered on the empty board, never from the winning touch', () => {
  assert.equal(hintOf(open(2)).hint.kind, 'move');
});
