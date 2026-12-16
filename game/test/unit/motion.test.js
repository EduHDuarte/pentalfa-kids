// motion.js: the pose of every moving thing at time t (architecture.md, *Time and animation*;
// S-02, C-02, C-03; R-07, R-38, R-45).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialModel, step } from '../../src/game.js';
import { layout } from '../../src/layout.js';
import { scene } from '../../src/motion.js';
import { solution } from '../scenarios.mjs';

const T0 = 10000;
function at(lv, touches, { reducedMotion = false, dt = 0 } = {}) {
  let m = step(initialModel({ reducedMotion }), { type: 'touchCard', level: lv, now: T0 }).model;
  for (const t of touches) m = step(m, { type: 'touchPoint', index: t, now: T0 + dt }).model;
  return m;
}
const L = (lv, w = 960, h = 600) => layout({ w, h }, { kind: 'level', level: lv });
const near = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('placing: from the last filled slot, small and shut, to the bed, open-winged, 1.18×, centred in it', () => {
  const m = at(4, [0]);
  const lay = L(4);
  const start = scene(m, lay, T0).flights[0];
  near(start.x, lay.reserve.slots[3].x);
  near(start.y, lay.reserve.slots[3].y);
  near(start.scale, 0.72);
  near(start.wings, 0);
  const end = scene(m, lay, T0 + 299.99).flights[0];
  near(end.x, lay.points[0][0], 0.1);
  near(end.y, lay.points[0][1], 0.1);
  near(end.scale, 1.18, 0.01);
  assert.ok(end.wings > 0.99);
  assert.equal(start.trace, null, 'no trace for a flight to or from the branch (C4-Q4)');
});

test('placing: the arc peaks ≈ 35 px above the higher end', () => {
  const m = at(1, [2]);
  const lay = L(1);
  let top = Infinity;
  for (let t = 0; t <= 300; t += 3) top = Math.min(top, scene(m, lay, T0 + t).flights[0]?.y ?? Infinity);
  const higher = Math.min(lay.reserve.slots[3].y, lay.points[2][1]);
  near(higher - top, 35, 0.5);
});

test('the chosen point shows a bud under the flying ladybug, then the chosen ladybug', () => {
  const m = at(4, [0]);
  assert.equal(scene(m, L(4), T0 + 100).points[0].content, 'bud');
  const later = step(m, { type: 'tick', now: T0 + 400 }).model;
  assert.equal(scene(later, L(4), T0 + 400).points[0].content, 'chosen');
});

test('C-02: the reachable buds open into flowers in ≈ 0.2 s; at once under reduced motion', () => {
  const m = at(1, [2]);
  near(scene(m, L(1), T0 + 100).points[1].bloom, 0.5);
  near(scene(m, L(1), T0 + 250).points[1].bloom, 1);
  near(scene(m, L(1), T0 + 250).points[0].bloom, 0);
  near(scene(at(1, [2], { reducedMotion: true }), L(1), T0).points[3].bloom, 1);
});

test('the flowers close at the move\'s touch; the destination shows a bud until the ladybug lands', () => {
  let m = at(1, [2]);
  m = step(m, { type: 'tick', now: T0 + 500 }).model;
  m = step(m, { type: 'touchPoint', index: 3, now: T0 + 500 }).model;
  const mid = scene(m, L(1), T0 + 600);
  assert.equal(mid.points[3].content, 'bud');
  near(mid.points[1].bloom, 0.5);
  near(mid.points[3].bloom, 0.5, 0.01);
  assert.equal(scene(m, L(1), T0 + 899).points[3].content, 'bud');
  assert.equal(scene(m, L(1), T0 + 900).points[3].content, 'landing', 'held in its bed, landing');
});

test('walking: along the trail, facing the way it goes, footprints behind, ≈ 0.4 s', () => {
  let m = at(1, [2]);
  m = step(m, { type: 'tick', now: T0 + 500 }).model;
  m = step(m, { type: 'touchPoint', index: 3, now: T0 + 500 }).model;
  const lay = L(1);
  const half = scene(m, lay, T0 + 700).flights[0];
  near(half.x, (lay.points[2][0] + lay.points[3][0]) / 2, 0.5);
  near(half.angle, 90, 0.5); // facing right
  assert.ok(half.wings < 0.01, 'closes its wings as it leaves');
  assert.equal(half.trace.type, 'footprints');
  assert.ok(half.trace.dots.length >= 2);
  for (const [x] of half.trace.dots) assert.ok(x < half.x, 'footprints only behind');
  const arrived = scene(m, lay, T0 + 900).flights[0];
  near(arrived.x, lay.points[3][0], 0.5);
});

test('C-03 landing: in ≈ 0.2 s the ladybug folds its wings and turns to face up in its bed; the trace fades', () => {
  let m = at(1, [2]);
  m = step(m, { type: 'tick', now: T0 + 500 }).model;
  m = step(m, { type: 'touchPoint', index: 3, now: T0 + 500 }).model;
  const lay = L(1);
  const a = scene(m, lay, T0 + 900);
  near(a.flights[0].trace.opacity, 1);
  assert.equal(a.flights[0].ladybug, true, 'the flight draws it while it lands');
  assert.equal(a.points[3].content, 'landing');
  const mid = scene(m, lay, T0 + 1000);
  near(mid.flights[0].trace.opacity, 0.5);
  assert.ok(Math.abs(mid.flights[0].angle) > 1 && Math.abs(mid.flights[0].angle) < Math.abs(a.flights[0].angle),
    'turning towards upright');
  const end = scene(m, lay, T0 + 1100);
  assert.equal(end.points[3].content, 'resting');
  assert.ok(end.flights.every((f) => f.kind !== 'walk' || !f.ladybug));
});

test('R-38: the reduced move takes ≈ 0.15 s and its trace stays ≈ 0.5 s after landing', () => {
  let m = at(1, [2], { reducedMotion: true });
  m = step(m, { type: 'touchPoint', index: 3, now: T0 }).model;
  const lay = L(1);
  near(scene(m, lay, T0 + 150).flights[0].x, lay.points[3][0], 0.5);
  const late = scene(m, lay, T0 + 600).flights[0];
  near(late.trace.opacity, 1);
  assert.ok(late.trace.dots.length >= 2, 'where it came from can still be read');
  assert.equal(late.wings, 0, 'no wing movement');
});

test('hopping (level 8): a high arc ≈ 95 px over the line, wings open, shadow on the trail, dotted arc', () => {
  let m = at(8, [0]);
  m = step(m, { type: 'tick', now: T0 + 500 }).model;
  m = step(m, { type: 'touchPoint', index: 6, now: T0 + 500 }).model;
  const lay = L(8);
  const [a, b] = [lay.points[0], lay.points[6]];
  const mid = scene(m, lay, T0 + 750).flights[0];
  near(mid.y, (a[1] + b[1]) / 2 - 95, 1);
  assert.ok(mid.wings > 0.99);
  near(mid.shadow[0], (a[0] + b[0]) / 2, 0.5);
  assert.equal(mid.trace.type, 'arc');
  const low = step(at(8, [0], { reducedMotion: true }), { type: 'touchPoint', index: 6, now: T0 }).model;
  near(scene(low, lay, T0 + 75).flights[0].y, (a[1] + b[1]) / 2 - 30, 1);
});

test('level 6: the walk follows the circle', () => {
  let m = at(6, [0]);
  m = step(m, { type: 'tick', now: T0 + 500 }).model;
  m = step(m, { type: 'touchPoint', index: 1, now: T0 + 500 }).model;
  const lay = L(6);
  const p = scene(m, lay, T0 + 700).flights[0];
  near(Math.hypot(p.x - lay.circle.cx, p.y - lay.circle.cy), lay.circle.r, 0.5);
});

test('cancel mid-placing: the ladybug turns back from where it is', () => {
  const m = at(4, [0]);
  const lay = L(4);
  const there = scene(m, lay, T0 + 150).flights[0];
  const cancelled = step(m, { type: 'touchPoint', index: 0, now: T0 + 150 }).model;
  const back = scene(cancelled, lay, T0 + 150).flights.find((f) => f.kind === 'returning');
  near(back.x, there.x, 0.01);
  near(back.y, there.y, 0.01);
});

test('the reserve shows a returning ladybug only once it is back on the branch', () => {
  let m = at(4, [0]);
  m = step(m, { type: 'tick', now: T0 + 500 }).model;
  m = step(m, { type: 'touchPoint', index: 0, now: T0 + 500 }).model;
  assert.equal(scene(m, L(4), T0 + 600).reserve, 3);
  m = step(m, { type: 'tick', now: T0 + 800 }).model;
  assert.equal(scene(m, L(4), T0 + 800).reserve, 4);
});

test('R-07: a rotation mid-travel keeps the fraction of the path in the new layout', () => {
  let m = at(1, [2]);
  m = step(m, { type: 'tick', now: T0 + 500 }).model;
  m = step(m, { type: 'touchPoint', index: 3, now: T0 + 500 }).model;
  const tall = L(1, 600, 960);
  const p = scene(m, tall, T0 + 600).flights[0];
  near(p.x, tall.points[2][0] + 0.25 * (tall.points[3][0] - tall.points[2][0]), 0.5);
  near(p.y, tall.points[2][1], 0.5);
});

test('not here: three shakes in ≈ 0.4 s with a thick dark rim; reduced motion keeps the rim only', () => {
  const m = step(at(1, [2, 3]), { type: 'touchPoint', index: 3, now: T0 + 1000 }).model;
  const lay = L(1);
  let moved = 0;
  for (let t = 0; t < 400; t += 20) moved = Math.max(moved, Math.abs(scene(m, lay, T0 + 1000 + t).points[3].shake.dx));
  assert.ok(moved > 2 && moved < 10, `a few pixels: ${moved}`);
  assert.equal(scene(m, lay, T0 + 1100).points[3].darkRim, true);
  assert.equal(scene(m, lay, T0 + 1100).points[2].darkRim, false);
  const rm = step(at(1, [2, 3], { reducedMotion: true }), { type: 'touchPoint', index: 3, now: T0 + 1000 }).model;
  assert.equal(scene(rm, lay, T0 + 1100).points[3].shake.dx, 0);
  assert.equal(scene(rm, lay, T0 + 1100).points[3].darkRim, true);
});

test('busy while anything plays; idle once it is over (the loop may rest)', () => {
  const m = at(4, [0]);
  assert.equal(scene(m, L(4), T0 + 10).busy, true);
  const later = step(m, { type: 'tick', now: T0 + 1000 }).model;
  assert.equal(scene(later, L(4), T0 + 1000).busy, false);
});

test('a move touched while the chosen ladybug flies in: it finishes its flight, then walks (C-03)', () => {
  const m = at(1, [2, 3], { dt: 100 }); // chosen at T0+100, destination touched at T0+100
  const lay = L(1);
  const during = scene(m, lay, T0 + 250);
  assert.deepEqual(during.flights.map((f) => f.kind), ['placing'], 'one ladybug in the air, still flying in');
  const walking = scene(m, lay, T0 + 100 + 300 + 200);
  assert.deepEqual(walking.flights.map((f) => f.kind), ['walk']);
  assert.ok(walking.flights[0].x > lay.points[2][0] && walking.flights[0].x < lay.points[3][0]);
});

test('cancel, then choose again at once: the returning ladybug is taken where it is', () => {
  let m = at(4, [0]);
  m = step(m, { type: 'tick', now: T0 + 500 }).model;
  m = step(m, { type: 'touchPoint', index: 0, now: T0 + 500 }).model; // flies back
  const lay = L(4);
  const there = scene(m, lay, T0 + 600).flights[0];
  m = step(m, { type: 'touchPoint', index: 2, now: T0 + 600 }).model;
  const sc = scene(m, lay, T0 + 600);
  assert.deepEqual(sc.flights.map((f) => f.kind), ['placing'], 'one ladybug, not two');
  near(sc.flights[0].x, there.x, 0.01);
  assert.equal(sc.reserve, 3, 'the branch shows what it holds');
});

test('a flower still opening turns back from where it is', () => {
  let m = at(1, [2]); // 1 and 3 opening from T0
  m = step(m, { type: 'touchPoint', index: 2, now: T0 + 50 }).model; // cancel at a quarter open
  near(scene(m, L(1), T0 + 50).points[1].bloom, 0.25);
  near(scene(m, L(1), T0 + 100).points[1].bloom, 0, 0.01);
});

test('R-38: under reduced motion the landed ladybug is in its bed while its trace stays', () => {
  let m = at(1, [2], { reducedMotion: true });
  m = step(m, { type: 'touchPoint', index: 3, now: T0 }).model;
  const sc = scene(m, L(1), T0 + 300);
  assert.equal(sc.points[3].content, 'resting');
  assert.equal(sc.flights[0].ladybug, false);
  assert.equal(sc.flights[0].trace.type, 'footprints');
});

// ---- increment 3: stuck, win, marks ----
function played(lv, list, opts) {
  let m = step(initialModel(opts), { type: 'touchCard', level: lv, now: T0 }).model;
  let t = T0;
  for (const [o, d] of list) {
    m = step(m, { type: 'touchPoint', index: o, now: (t += 10) }).model;
    m = step(m, { type: 'tick', now: (t += 500) }).model;
    m = step(m, { type: 'touchPoint', index: d, now: (t += 10) }).model;
    m = step(m, { type: 'tick', now: (t += 1000) }).model;
  }
  return m;
}
const STUCK_1 = [[1, 2], [1, 0], [4, 3]];

test('C-02 wilted: bends ≈ 0.4 s, hangs, straightens by ≈ 2 s; reduced: at once, 2 s, at once', () => {
  const m = played(1, STUCK_1);
  const t0 = m.stuck.t0;
  const w = (dt, mm = m) => scene(mm, L(1), t0 + dt).points[4].wilt;
  near(w(0), 0);
  near(w(400), 1);
  near(w(1000), 1);
  near(w(1999), 0, 0.01);
  near(w(2100), 0);
  assert.equal(scene(m, L(1), t0 + 1000).points[3].wilt, 0, 'occupied points do not wilt');
  const r = played(1, STUCK_1, { reducedMotion: true });
  near(w(1, r) || scene(r, L(1), r.stuck.t0 + 1).points[4].wilt, 1);
  near(scene(r, L(1), r.stuck.t0 + 2000).points[4].wilt, 0);
});

test('C-05: undo and start over swing ±5° every 2 s while stuck; reduced: emphasised, still', () => {
  const m = played(1, STUCK_1);
  const t0 = m.stuck.t0;
  near(scene(m, L(1), t0 + 500).controls.undo.angle, 5, 0.01);
  near(scene(m, L(1), t0 + 1500).controls.undo.angle, -5, 0.01);
  near(scene(m, L(1), t0 + 600000 + 500).controls.undo.angle, 5, 0.01, 'still swinging after 10 minutes');
  assert.equal(scene(m, L(1), t0 + 500).controls.back.angle, 0);
  assert.equal(scene(m, L(1), t0 + 500).controls.undo.pivot, 60);
  const r = played(1, STUCK_1, { reducedMotion: true });
  const c = scene(r, L(1), r.stuck.t0 + 500).controls;
  assert.equal(c.undo.angle, 0);
  assert.equal(c.undo.emphasised, true);
  assert.equal(c.back.emphasised, false);
});

test('R-27: the controls fade in ≈ 0.15 s at the winning touch; the wave hops 0.2 s apart', () => {
  const sol = solution(2).moves;
  let m = played(2, sol.slice(0, -1));
  const [o, d] = sol[sol.length - 1];
  m = step(m, { type: 'touchPoint', index: o, now: T0 + 50000 }).model;
  m = step(m, { type: 'tick', now: T0 + 50500 }).model;
  m = step(m, { type: 'touchPoint', index: d, now: T0 + 50600 }).model;
  near(scene(m, L(2), T0 + 50675).controls.back.opacity, 0.5);
  assert.deepEqual(scene(m, L(2), T0 + 50760).controls, {});
  m = step(m, { type: 'tick', now: T0 + 51000 }).model; // landed at 51000
  const c = m.celebration;
  assert.equal(c.t0, T0 + 51000);
  assert.equal(c.order[0], d, 'from the winning point');
  const first = scene(m, L(2), c.t0 + 150).points[c.order[0]];
  const second = scene(m, L(2), c.t0 + 150).points[c.order[1]];
  assert.equal(first.content, 'celebrating');
  near(first.hop, 16, 0.01);
  assert.equal(second.content, 'resting', 'its turn comes 0.2 s later');
  assert.equal(scene(m, L(2), c.t0 + 2400).points[c.order[1]].content, 'celebrating', 'stays open-winged');
  const pts = scene(m, L(2), c.t0 + 1000).petals;
  assert.equal(pts.length, 70);
});

test('R-38: reduced celebration — every ladybug opens at once, no hop; petals still, fading at the end', () => {
  const m = played(2, solution(2).moves, { reducedMotion: true });
  const c = m.celebration;
  const sc = scene(m, L(2), c.t0 + 10);
  for (const p of c.order) {
    assert.equal(sc.points[p].content, 'celebrating');
    assert.equal(sc.points[p].hop, 0);
  }
  const a = scene(m, L(2), c.t0 + 500).petals;
  const b = scene(m, L(2), c.t0 + 1500).petals;
  assert.deepEqual(a.map((p) => [p.x, p.y]), b.map((p) => [p.x, p.y]), 'petals do not move');
  assert.ok(scene(m, L(2), c.t0 + 2499).petals[0].opacity < 0.05);
});

test('C-08: the mark grows from nothing with a half turn in ≈ 1 s; replaying shrinks to half and back', () => {
  const m = step(played(1, solution(1).moves), { type: 'tick', now: T0 + 100000 }).model;
  const t0 = m.markAnim.t0;
  near(scene(m, null, t0).mark.scale, 0);
  near(scene(m, null, t0 + 1000).mark.scale, 1);
  near(scene(m, null, t0 + 1000).mark.angle, 180);
  assert.equal(scene(m, null, t0 + 1000).busy, false);
  const again = { ...m, markAnim: { ...m.markAnim, replay: true } };
  near(scene(again, null, t0 + 500).mark.scale, 0.5);
  const rm = { ...m, reducedMotion: true };
  near(scene(rm, null, t0 + 150).mark.opacity, 0.5);
  near(scene(rm, null, t0 + 150).mark.scale, 1, 0, 'no growth');
});

// ---- increment 4: the hint marker (C-06; S-02 hint-move, hint-destination, hint-cancel, hint-undo)

const hinted = (m, now = T0 + 1000) => step(m, { type: 'touchControl', name: 'hint', now }).model;

test('C-06 move: thick rings on both points, 38 px, pulsing ≈ 15 % once every 1.2 s; the hand on the origin', () => {
  const m = hinted(at(1, []));
  const lay = L(1);
  const h = m.hint;
  const a = scene(m, lay, T0 + 1000).hint;
  assert.deepEqual(a.rings.map((r) => r.at), [h.origin, h.dest]);
  for (const r of a.rings) near(r.r, 38);
  near(scene(m, lay, T0 + 1600).hint.rings[0].r, 38 * 1.15);
  near(scene(m, lay, T0 + 2200).hint.rings[0].r, 38);
  near(a.hand.x, lay.points[h.origin][0] + 4);
  near(a.hand.y, lay.points[h.origin][1] + 6);
  assert.ok(scene(m, lay, T0 + 60000).busy, 'the pulse goes on until a touch');
});

test('C-06 move → destination: touching the hinted origin glides the hand ≈ 0.3 s and grows the ring 38 → 42', () => {
  let m = hinted(at(1, []));
  const { origin, dest } = m.hint;
  m = step(m, { type: 'touchPoint', index: origin, now: T0 + 2000 }).model;
  assert.equal(m.hint.kind, 'destination');
  const lay = L(1);
  const s0 = scene(m, lay, T0 + 2000).hint;
  assert.deepEqual(s0.rings.map((r) => r.at), [dest]);
  near(s0.rings[0].r, 38);
  near(s0.hand.x, lay.points[origin][0] + 4);
  const s1 = scene(m, lay, T0 + 2300).hint;
  near(s1.hand.x, lay.points[dest][0] + 4);
  assert.ok(s1.rings[0].r >= 42 * 0.999, 'grown, then pulsing about 42');
  const mid = scene(m, lay, T0 + 2150).hint.hand.x;
  assert.ok(mid > Math.min(lay.points[origin][0], lay.points[dest][0]) && mid < Math.max(lay.points[origin][0], lay.points[dest][0]) + 4);
});

test('C-06 cancel: one ring, 40 px, around the chosen ladybug; destination: 42 px around the flower', () => {
  const lay = L(1);
  const c = scene(hinted(at(1, [0])), lay, T0 + 1000).hint;
  assert.deepEqual(c.rings.map((r) => [r.at, Math.round(r.r)]), [[0, 40]]);
  const d = scene(hinted(at(1, [1])), lay, T0 + 1000).hint;
  assert.deepEqual(d.rings.map((r) => [r.at, Math.round(r.r)]), [[0, 42]]);
  near(d.hand.x, lay.points[0][0] + 4);
});

test('C-06 undo: a 48 px ring at undo\'s resting place, pulsing ≈ 7 %; the hand beside it, off its icon', () => {
  for (const [w, h] of [[960, 600], [600, 960]]) {
    let m = at(1, []);
    for (const [o, d] of [[1, 2], [1, 0], [4, 3]]) {
      m = step(m, { type: 'touchPoint', index: o, now: T0 }).model;
      m = step(m, { type: 'touchPoint', index: d, now: T0 }).model;
      m = step(m, { type: 'tick', now: T0 + 900 }).model;
    }
    m = hinted(m, T0 + 1000);
    assert.equal(m.hint.kind, 'undo');
    const lay = L(1, w, h);
    const u = lay.controls.undo;
    const s = scene(m, lay, T0 + 1000).hint;
    assert.deepEqual([s.rings[0].at, s.rings[0].x, s.rings[0].y, s.rings[0].r], ['undo', u.cx, u.cy, 48]);
    near(scene(m, lay, T0 + 1600).hint.rings[0].r, 48 * 1.07);
    // 56 px from the edge: the ring's outer ink (radius + 4.5 px) stays inside it at the peak
    assert.ok(48 * 1.07 + 4.5 < 56);
    const t = u.target;
    const off = s.hand.x < t.x || s.hand.x > t.x + t.w || s.hand.y < t.y || s.hand.y > t.y + t.h;
    assert.ok(off, `${w}x${h}: the fingertip is outside undo's target`);
  }
});

test('R-38: under reduced motion the rings are still, at their widest, and the hand jumps', () => {
  let m = hinted(at(1, [], { reducedMotion: true }));
  const lay = L(1);
  const r = [1000, 1300, 1600, 1900].map((dt) => scene(m, lay, T0 + dt).hint.rings[0].r);
  assert.ok(r.every((x) => Math.abs(x - 38 * 1.15) < 1e-9), `${r}`);
  assert.equal(scene(m, lay, T0 + 5000).busy, false, 'nothing moves: the page can rest');
  const { origin, dest } = m.hint;
  m = step(m, { type: 'touchPoint', index: origin, now: T0 + 6000 }).model;
  const s = scene(m, lay, T0 + 6000).hint;
  near(s.hand.x, lay.points[dest][0] + 4);
  near(s.rings[0].r, 42 * 1.15);
});

test('no hint, no marker; the next touch ends it', () => {
  const lay = L(1);
  assert.equal(scene(at(1, []), lay, T0).hint, null);
  const m = step(hinted(at(1, [])), { type: 'touchNothing', now: T0 + 1500 }).model;
  assert.equal(scene(m, lay, T0 + 1500).hint, null);
});

test('C-06: a hand on a point near the bottom edge points down from above, its fingertip still on it', () => {
  const lay = L(8);
  const low = lay.points.reduce((b, p, i) => (p[1] > lay.points[b][1] ? i : b), 0);
  let m = at(8, [low]);
  m = step(m, { type: 'touchControl', name: 'hint', now: T0 + 1000 }).model;
  const marker = scene({ ...m, hint: { kind: 'destination', dest: low, t0: T0 + 1000 } }, lay, T0 + 1000).hint;
  assert.equal(marker.hand.angle, 160);
  assert.ok(marker.hand.y < lay.points[low][1] && Math.abs(marker.hand.x - lay.points[low][0]) <= 4);
  for (const p of lay.points) {
    const h = scene({ ...m, hint: { kind: 'destination', dest: lay.points.indexOf(p), t0: T0 } }, lay, T0).hint.hand;
    assert.ok(h.angle === -20 ? h.y + 85 <= lay.h : h.y - 85 >= 0, 'the hand stays on screen');
  }
});

// ---- increment 5: the reset ring (C-09)

test('C-09: the ring fills linearly in 3 s, runs back in ≈ 0.2 s when given up, is full at completion', () => {
  const lay = layout({ w: 960, h: 600 }, { kind: 'choice' });
  let m = step(initialModel(), { type: 'holdStart', now: T0 }).model;
  assert.deepEqual(scene(m, lay, T0).reset, { state: 'holding', fill: 0 });
  near(scene(m, lay, T0 + 1500).reset.fill, 0.5);
  assert.ok(scene(m, lay, T0 + 1500).busy);
  const up = step(m, { type: 'lift', ignored: false, cancelled: false, now: T0 + 1500 }).model;
  assert.equal(scene(up, lay, T0 + 1500).reset.state, 'emptying');
  near(scene(up, lay, T0 + 1600).reset.fill, 0.25);
  assert.equal(scene(up, lay, T0 + 1700).reset.state, 'idle');
  const full = step(m, { type: 'tick', now: T0 + 3000 }).model;
  assert.deepEqual(scene(full, lay, T0 + 3000).reset, { state: 'completing', fill: 1 });
  const reduced = step(initialModel({ reducedMotion: true }), { type: 'holdStart', now: T0 }).model;
  near(scene(reduced, lay, T0 + 1500).reset.fill, 0.5, 1e-9);
});

test('a flight still to start keeps the loop busy: a frame stamped before the touch never ends it', () => {
  // requestAnimationFrame stamps a frame at its start, which can be before the touch handled in it
  // (seen on the emulator as a frozen board); undo's and start over's flights, and a move touched
  // while the ladybug flies in, also start later than the touch
  const lay = L(4);
  const placing = at(4, [0]);
  assert.equal(scene(placing, lay, T0 - 8).busy, true, 'placing, frame stamped 8 ms before the touch');
  const moved = step(step(at(4, [0]), { type: 'tick', now: T0 + 1000 }).model,
    { type: 'touchPoint', index: 1, now: T0 + 1000 }).model;
  const landed = step(moved, { type: 'tick', now: T0 + 3000 }).model;
  const undone = step(landed, { type: 'touchControl', name: 'undo', now: T0 + 3000 }).model;
  assert.equal(scene(undone, lay, T0 + 3000 - 8).busy, true, 'undo, frame stamped before the touch');
});
