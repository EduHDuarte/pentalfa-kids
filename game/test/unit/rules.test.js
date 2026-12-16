// rules.js against tools/boards.py, through the generated fixture (verification.md, F; R-29).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  origins, playable, isWin, isStuck, canWin, isDoomed, reachable, hasExit, bits,
} from '../../src/rules.js';

const fixture = JSON.parse(
  readFileSync(new URL('../fixtures/rules.json', import.meta.url), 'utf8'));

for (const lv of fixture.levels) {
  const board = { n: lv.n, rule: lv.rule, lines: lv.lines };

  test(`level ${lv.id} (${lv.board}): every reachable state equals the Python reference`, () => {
    for (const [key, f] of Object.entries(lv.states)) {
      const s = Number(key);
      assert.deepEqual(bits(playable(board, s)), f.playable, `playable ${key}`);
      assert.equal(isWin(board, s), f.win, `win ${key}`);
      assert.equal(isStuck(board, s), f.stuck, `stuck ${key}`);
      assert.equal(canWin(board, s), f.canWin, `canWin ${key}`);
      assert.equal(isDoomed(board, s), f.doomed, `doomed ${key}`);
      for (const [o, dests] of Object.entries(f.reachable)) {
        assert.deepEqual(bits(reachable(board, s, Number(o))), dests, `reachable ${key} from ${o}`);
      }
      const exits = [];
      for (let p = 0; p < lv.n; p++) if (!(s >> p & 1) && hasExit(board, s, p)) exits.push(p);
      assert.deepEqual(exits, f.exits, `exits ${key}`);
    }
  });

  // The step along a line (1 for slide, 2 for jump) is checked by the fixture comparison above.
  test(`level ${lv.id}: origins are symmetric`, () => {
    for (let p = 0; p < lv.n; p++) {
      for (const o of bits(origins(board, p))) assert.ok(origins(board, o) >> p & 1);
    }
  });
}

test('canWin answers every one of the 2^N states, not only the reachable ones, as a search would', () => {
  // canWin reads a table built once per board (architecture.md, *Rules*), so a hint never
  // searches during a touch; here every entry is checked against a plain recursive search.
  for (const lv of fixture.levels) {
    const board = { n: lv.n, rule: lv.rule, lines: lv.lines };
    const memo = new Map();
    const search = (s) => {
      if (memo.has(s)) return memo.get(s);
      const moves = bits(playable(board, s));
      const r = isWin(board, s) || moves.some((p) => search(s | 1 << p));
      memo.set(s, r);
      return r;
    };
    for (let s = 0; s < 1 << lv.n; s++) assert.equal(canWin(board, s), search(s), `${lv.board} ${s}`);
  }
});
