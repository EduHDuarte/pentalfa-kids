// levels.js: the eight levels as data (architecture.md, *Levels as data*; levels.md; S-01 names).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEVELS, level } from '../../src/levels.js';

const fixture = JSON.parse(
  readFileSync(new URL('../fixtures/rules.json', import.meta.url), 'utf8'));

const NAMES = [
  'Nível 1, linha', 'Nível 2, triângulo', 'Nível 3, quadrado', 'Nível 4, pentágono',
  'Nível 5, estrela de cinco pontas', 'Nível 6, círculo', 'Nível 7, estrela de oito pontas',
  'Nível 8, pentalfa',
];

const close = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const ring = (n, start) => Array.from({ length: n }, (_, k) => {
  const a = (start + 360 * k / n) * Math.PI / 180;
  return [Math.cos(a), -Math.sin(a)];
});

test('eight levels, ids 1-8, in the order of levels.md', () => {
  assert.equal(LEVELS.length, 8);
  assert.deepEqual(LEVELS.map((l) => l.id), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(LEVELS.map((l) => l.board), fixture.levels.map((l) => l.board));
  assert.equal(level(8).board, 'pentalfa');
});

test('rule, N and lines are those of tools/boards.py (CATALOGUE numbering)', () => {
  for (const [i, lv] of LEVELS.entries()) {
    const f = fixture.levels[i];
    assert.equal(lv.rule, f.rule);
    assert.equal(lv.n, f.n);
    assert.equal(lv.points.length, f.n);
    assert.deepEqual(lv.lines, f.lines);
  }
});

test('card names, pt-BR, verbatim from S-01', () => {
  assert.deepEqual(LEVELS.map((l) => l.name), NAMES);
});

test('geometry: the construction of architecture.md, y pointing down on screen', () => {
  assert.deepEqual(level(1).points, [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]]);
  const rings = { 2: [3, 90], 3: [4, 45], 4: [5, 90], 5: [5, 90], 6: [8, 90], 7: [8, 90] };
  for (const [id, [n, start]] of Object.entries(rings)) {
    const want = ring(n, start);
    level(Number(id)).points.forEach((p, k) => {
      assert.ok(close(p[0], want[k][0]) && close(p[1], want[k][1]), `level ${id} point ${k}`);
    });
  }
  // point 0 at the top (screen y smallest) on the triangle; the square's sides level
  const tri = level(2).points;
  assert.ok(tri[0][1] < tri[1][1] && tri[0][1] < tri[2][1]);
  const sq = level(3).points;
  assert.ok(close(sq[0][1], sq[1][1]) && close(sq[1][0], sq[2][0]));
});

test('level 8: tips on ring(5, 90°), each intersection on its two lines, lines straight', () => {
  const pts = level(8).points;
  const tips = ring(5, 90);
  for (let k = 0; k < 5; k++) assert.ok(close(pts[k][0], tips[k][0]) && close(pts[k][1], tips[k][1]));
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (const line of level(8).lines) {
    const [a, b, c, d] = line.points.map((p) => pts[p]);
    assert.ok(close(cross(a, d, b), 0) && close(cross(a, d, c), 0), 'collinear');
    // in order along the line: T_k, I_k, I_{k+1}, T_{k+2}
    const t = (p) => ((p[0] - a[0]) * (d[0] - a[0]) + (p[1] - a[1]) * (d[1] - a[1]));
    assert.ok(t(a) < t(b) && t(b) < t(c) && t(c) < t(d));
  }
});

test('level 6 is one closed line drawn as a circle through its points', () => {
  const lv = level(6);
  assert.equal(lv.lines.length, 1);
  assert.equal(lv.lines[0].closed, true);
  assert.deepEqual(lv.circle, { cx: 0, cy: 0, r: 1 });
  for (const p of lv.points) assert.ok(close(Math.hypot(p[0], p[1]), 1));
  for (const id of [1, 2, 3, 4, 5, 7, 8]) assert.equal(level(id).circle, undefined);
});

test('crossings are not points: the stars have 5 and 8 points', () => {
  assert.equal(level(5).points.length, 5);
  assert.equal(level(7).points.length, 8);
});
