// layout.js and hitTest: S-01 and S-02 *Layout* and *Touch targets*, C-01, C-04, C-05, C-07, C-09;
// R-06 (everything inside the four viewports), R-19, R-33 (as measure.py did on the mockups).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { layout, hitTest, POINT_CAP } from '../../src/layout.js';
import { LEVELS } from '../../src/levels.js';

const VIEWPORTS = [[960, 600], [960, 470], [600, 960], [600, 830]];
const CONTROLS = ['back', 'hint', 'undo', 'startOver'];

const inside = (r, w, h) => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h;
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const rectDist = ([px, py], r) => Math.hypot(
  Math.max(r.x - px, 0, px - (r.x + r.w)), Math.max(r.y - py, 0, py - (r.y + r.h)));
const minPair = (pts) => {
  let m = Infinity;
  pts.forEach((a, i) => pts.slice(i + 1).forEach((b) => { m = Math.min(m, Math.hypot(a[0] - b[0], a[1] - b[1])); }));
  return m;
};
const round1 = (x) => Math.round(x * 10) / 10;

test('orientation: landscape whenever wider than tall', () => {
  assert.equal(layout({ w: 960, h: 600 }, { kind: 'choice' }).orientation, 'landscape');
  assert.equal(layout({ w: 600, h: 960 }, { kind: 'choice' }).orientation, 'portrait');
  assert.equal(layout({ w: 700, h: 700 }, { kind: 'choice' }).orientation, 'portrait');
});

test('S-01: card sizes as measured on the mockup', () => {
  const want = { '960x600': [196, 276], '960x470': [196, 211], '600x960': [276, 198], '600x830': [276, 166] };
  for (const [w, h] of VIEWPORTS) {
    const L = layout({ w, h }, { kind: 'choice' });
    assert.equal(L.cards.length, 8);
    for (const c of L.cards) assert.deepEqual([Math.round(c.w), Math.round(c.h)], want[`${w}x${h}`]);
  }
});

test('S-01: grid in reading order, inside its area; reset 52 px from top and right, 80×80', () => {
  for (const [w, h] of VIEWPORTS) {
    const L = layout({ w, h }, { kind: 'choice' });
    const land = w > h;
    const cols = land ? 4 : 2;
    L.cards.forEach((c, i) => {
      assert.equal(c.level, i + 1);
      const a = L.cards[0];
      assert.ok(Math.abs(c.x - (a.x + (i % cols) * (c.w + 16))) < 1e-9);
      assert.ok(Math.abs(c.y - (a.y + Math.floor(i / cols) * (c.h + 16))) < 1e-9);
    });
    const first = L.cards[0];
    const last = L.cards[7];
    assert.equal(first.x, 16);
    assert.equal(first.y, land ? 16 : 104);
    assert.ok(Math.abs(last.x + last.w - (land ? w - 112 : w - 16)) < 1e-9);
    assert.ok(Math.abs(last.y + last.h - (h - 16)) < 1e-9);
    assert.deepEqual([L.reset.cx, L.reset.cy], [w - 52, 52]);
    assert.deepEqual(L.reset.target, { x: w - 92, y: 12, w: 80, h: 80 });
    const all = [...L.cards, L.reset.target];
    all.forEach((r, i) => {
      assert.ok(inside(r, w, h), 'inside viewport (R-06)');
      assert.ok(r.w >= 80 && r.h >= 80, 'R-33');
      all.slice(i + 1).forEach((s) => assert.ok(!overlap(r, s), 'no overlap'));
    });
  }
});

test('C-01 miniature: fitted in the card minus the mark corner, beds ≤ 12 px, trails 3–6 px', () => {
  for (const [w, h] of VIEWPORTS) {
    const L = layout({ w, h }, { kind: 'choice' });
    for (const c of L.cards) {
      const m = c.mini;
      const wide = c.w > 1.25 * c.h;
      const box = wide ? { x: c.x, y: c.y, w: c.w - 56, h: c.h } : { x: c.x, y: c.y + 50, w: c.w, h: c.h - 50 };
      assert.ok(m.bedR <= 12 && m.bedR > 0);
      assert.ok(Math.abs(m.bedR - Math.min(12, 0.3 * minPair(m.points))) < 1e-9);
      assert.ok(m.trailW >= 3 && m.trailW <= 6);
      for (const [x, y] of m.points) {
        assert.ok(x - m.bedR >= box.x && x + m.bedR <= box.x + box.w, `card ${c.level} x`);
        assert.ok(y - m.bedR >= box.y && y + m.bedR <= box.y + box.h, `card ${c.level} y`);
      }
      // proportions kept: one scale for x and y
      const lv = LEVELS[c.level - 1];
      const [p0, p1] = [lv.points[0], lv.points[1]];
      const unit = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const px = Math.hypot(m.points[1][0] - m.points[0][0], m.points[1][1] - m.points[0][1]);
      assert.ok(Math.abs(px / unit - m.scale) < 1e-9);
    }
  }
});

test('S-02: board area, every point centre ≥ 48 px from its edge, as large as fits, centred', () => {
  for (const [w, h] of VIEWPORTS) {
    for (const lv of LEVELS) {
      const L = layout({ w, h }, { kind: 'level', level: lv.id });
      const land = w > h;
      assert.deepEqual(L.area, land ? { x: 112, y: 0, w: w - 224, h } : { x: 0, y: 112, w, h: h - 224 });
      const xs = L.points.map((p) => p[0]);
      const ys = L.points.map((p) => p[1]);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const e = 1e-9;
      assert.ok(x0 >= L.area.x + 48 - e && x1 <= L.area.x + L.area.w - 48 + e);
      assert.ok(y0 >= L.area.y + 48 - e && y1 <= L.area.y + L.area.h - 48 + e);
      const fillsX = Math.abs(x0 - (L.area.x + 48)) < 1e-6;
      const fillsY = Math.abs(y0 - (L.area.y + 48)) < 1e-6;
      assert.ok(fillsX || fillsY, 'as large as fits');
      assert.ok(Math.abs((x0 + x1) / 2 - (L.area.x + L.area.w / 2)) < 1e-6, 'centred x');
      assert.ok(Math.abs((y0 + y1) / 2 - (L.area.y + L.area.h / 2)) < 1e-6, 'centred y');
      assert.equal(L.bedR, 30);
      assert.equal(L.trailW, 12);
      assert.equal(L.reset, undefined, 'R-19: no reset control in a level');
    }
  }
});

test('S-02 / C-05: controls 88×88, 12 px from the edges, undo and start over 24 px apart', () => {
  for (const [w, h] of VIEWPORTS) {
    const L = layout({ w, h }, { kind: 'level', level: 1 });
    const c = L.controls;
    const sq = (cx, cy) => ({ x: cx - 44, y: cy - 44, w: 88, h: 88 });
    assert.deepEqual(c.back.target, sq(56, 56));
    assert.deepEqual(c.hint.target, sq(w - 56, 56));
    assert.deepEqual(c.startOver.target, sq(w - 56, h - 56));
    assert.deepEqual(c.undo.target, w > h ? sq(w - 56, h - 168) : sq(w - 168, h - 56));
    assert.deepEqual(CONTROLS.map((k) => c[k].shape), ['circle', 'circle', 'circle', 'square']);
  }
});

test('C-04: the twig and its nine slots, filled in reading order', () => {
  const L = layout({ w: 960, h: 600 }, { kind: 'level', level: 8 });
  assert.deepEqual(L.reserve.branch, { x1: 56, y1: 118, x2: 56, y2: 584 });
  assert.equal(L.reserve.slots.length, 9);
  L.reserve.slots.forEach((s, i) => {
    assert.deepEqual([s.x, s.y], [i % 2 ? 76 : 36, 146 + Math.floor(i / 2) * 46]);
    assert.equal(s.angle, i % 2 ? 30 : -30, 'perched either side of the twig, tilted outward');
  });
  const P = layout({ w: 600, h: 960 }, { kind: 'level', level: 8 });
  assert.deepEqual(P.reserve.branch, { x1: 16, y1: 904, x2: 368, y2: 904 });
  P.reserve.slots.forEach((s, i) => {
    assert.deepEqual([s.x, s.y, s.angle], [36 + 40 * i, 904, i % 2 ? -20 : 20]);
  });
  // the ninth slot (C-04, *To check in the build*): x 356, before the branch's end at x 368
  assert.ok(P.reserve.slots[8].x > 340 && P.reserve.slots[8].x < 368);
});

test('R-33: targets on every level at the four viewports; the figures measured on the mockup', () => {
  // S-02, *Touch targets*: closest two points, and closest point to a control as the mockup
  // measured it — all four controls only on its level 1 and 8 states, back and hint on the
  // other boards (it drew those empty only). `allFour` is every level with all four controls:
  // a state the mockup never drew (level 2 after a move at 960×600, 89.0 px), still above the cap.
  const want = {
    '960x600': [125.1, 106.5, 89.0], '960x470': [92.8, 64.3, 64.3],
    '600x960': [119.0, 128.0, 128.0], '600x830': [119.0, 63.0, 63.0],
  };
  for (const [w, h] of VIEWPORTS) {
    let closest = Infinity;
    let asMockup = Infinity;
    let allFour = Infinity;
    for (const lv of LEVELS) {
      const L = layout({ w, h }, { kind: 'level', level: lv.id });
      const targets = CONTROLS.map((k) => L.controls[k].target);
      targets.forEach((r, i) => {
        assert.ok(r.w >= 80 && r.h >= 80 && inside(r, w, h));
        targets.slice(i + 1).forEach((s) => assert.ok(!overlap(r, s)));
      });
      closest = Math.min(closest, minPair(L.points));
      const drawn = lv.id === 1 || lv.id === 8 ? targets : targets.slice(0, 2);
      for (const p of L.points) {
        assert.ok(p[0] >= 40 && p[1] >= 40 && p[0] <= w - 40 && p[1] <= h - 40, '80 px circle on screen');
        for (const r of targets) {
          allFour = Math.min(allFour, rectDist(p, r));
          assert.ok(rectDist(p, r) > POINT_CAP, 'no point target reaches a control');
        }
        for (const r of drawn) asMockup = Math.min(asMockup, rectDist(p, r));
      }
    }
    assert.ok(closest >= 80);
    assert.deepEqual([round1(closest), round1(asMockup), round1(allFour)], want[`${w}x${h}`], `${w}x${h}`);
  }
  assert.equal(POINT_CAP, 56);
});

test('hitTest on S-02: controls first, then the nearest point within 56 px, else nothing', () => {
  const L = layout({ w: 960, h: 470 }, { kind: 'level', level: 8 });
  const all = CONTROLS;
  assert.deepEqual(hitTest(L, 56, 56, all), { kind: 'control', name: 'back' });
  assert.deepEqual(hitTest(L, 960 - 56, 470 - 168, all), { kind: 'control', name: 'undo' });
  // a hidden control has no target (C-05)
  assert.deepEqual(hitTest(L, 960 - 56, 470 - 168, ['back', 'hint']), { kind: 'nothing' });
  L.points.forEach(([x, y], i) => {
    assert.deepEqual(hitTest(L, x, y, all), { kind: 'point', index: i });
    // anywhere on its 80 px circle
    for (let a = 0; a < 360; a += 30) {
      const t = a * Math.PI / 180;
      assert.deepEqual(hitTest(L, x + 40 * Math.cos(t), y + 40 * Math.sin(t), all), { kind: 'point', index: i });
    }
  });
  // between two points: the nearer one
  let pair = [0, 1];
  L.points.forEach((a, i) => L.points.forEach((b, j) => {
    const d = (u, v) => Math.hypot(L.points[u][0] - L.points[v][0], L.points[u][1] - L.points[v][1]);
    if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < d(...pair)) pair = [i, j];
  }));
  const [a, b] = pair.map((i) => L.points[i]);
  const m = [a[0] * 0.52 + b[0] * 0.48, a[1] * 0.52 + b[1] * 0.48];
  assert.deepEqual(hitTest(L, m[0], m[1], all), { kind: 'point', index: pair[0] });
  // beyond 56 px from every point: nothing (the grass, the branch)
  assert.deepEqual(hitTest(L, 56, 300, all), { kind: 'nothing' });
  // the middle of the star, inside the five intersections (≈ 79 px from each)
  const inner = L.points.slice(5);
  const mid = [0, 1].map((k) => inner.reduce((t, p) => t + p[k], 0) / 5);
  assert.deepEqual(hitTest(L, mid[0], mid[1], all), { kind: 'nothing' });
});

test('hitTest on S-01: the card, the reset control, or nothing', () => {
  for (const [w, h] of VIEWPORTS) {
    const L = layout({ w, h }, { kind: 'choice' });
    for (const c of L.cards) {
      assert.deepEqual(hitTest(L, c.x + 1, c.y + 1), { kind: 'card', level: c.level });
      assert.deepEqual(hitTest(L, c.x + c.w - 1, c.y + c.h - 1), { kind: 'card', level: c.level });
    }
    assert.deepEqual(hitTest(L, w - 52, 52), { kind: 'reset' });
    assert.deepEqual(hitTest(L, w - 91, 13), { kind: 'reset' });
    assert.deepEqual(hitTest(L, 8, 8), { kind: 'nothing' });
  }
});

test('the theme picker: two 88 px targets clear of the cards and the reset, hit before the cards', () => {
  for (const [w, h] of [[960, 600], [600, 960], [960, 470], [600, 830]]) {
    const L = layout({ w, h }, { kind: 'choice' });
    assert.deepEqual(Object.keys(L.themes), ['garden', 'river']);
    const meets = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    for (const t of Object.values(L.themes)) {
      assert.equal(t.target.w, 88);
      assert.ok(t.target.x >= 0 && t.target.y >= 0 && t.target.x + 88 <= w && t.target.y + 88 <= h);
      assert.ok(!meets(t.target, L.reset.target), 'clear of the reset');
      for (const c of L.cards) assert.ok(!meets(t.target, c), `clear of card ${c.level}`);
    }
    assert.ok(!meets(L.themes.garden.target, L.themes.river.target));
    for (const name of ['garden', 'river']) {
      const t = L.themes[name];
      assert.deepEqual(hitTest(L, t.cx, t.cy), { kind: 'theme', theme: name });
    }
  }
});
