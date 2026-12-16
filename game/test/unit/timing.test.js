// timing.js: every duration of stages 3–4 used so far, normal and reduced (R-38).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TIMING, duration } from '../../src/timing.js';

test('the increment-2 durations, as S-02, C-02 and C-03 set them', () => {
  const want = {
    placing: [300, 0], returning: [300, 0], changing: [300, 0], bloom: [200, 0],
    walk: [400, 150], hop: [500, 150], landing: [200, 0], traceStays: [0, 500], notHere: [400, 400],
  };
  for (const [name, [normal, reduced]] of Object.entries(want)) {
    assert.equal(duration(name, false), normal, name);
    assert.equal(duration(name, true), reduced, name);
    assert.ok(TIMING[name].source, `${name} cites where it was set`);
  }
});

test('R-38: under reduced motion a move still shows where it came from for 0.5 s', () => {
  assert.equal(duration('walk', true) + duration('traceStays', true), 650);
  assert.ok(duration('walk', true) > 0, 'the same path, faster, not at once');
});

test('an unknown duration is an error, never a silent 0', () => {
  assert.throws(() => duration('nope', false));
});

test('the increment-3 durations, as S-01, S-02, C-02, C-03, C-05 and C-08 set them', () => {
  const want = {
    startOver: [400, 0], wilt: [2000, 2000], wiltBend: [400, 0], swing: [2000, 2000], controlFade: [150, 0],
    celebration: [2500, 2500], waveGap: [200, 0], celebrationHop: [300, 0], markAppear: [1000, 300],
    markReplay: [1000, 600],
  };
  for (const [name, [normal, reduced]] of Object.entries(want)) {
    assert.equal(duration(name, false), normal, name);
    assert.equal(duration(name, true), reduced, name);
    assert.ok(TIMING[name].source, `${name} cites where it was set`);
  }
  assert.ok(duration('celebration', false) <= 3000, 'R-27: ≤ 3 s');
});

test('the increment-4 durations, as S-02 and C-06 set them', () => {
  const want = { hintPulse: [1200, 0], hintGlide: [300, 0], hintGrow: [200, 0] };
  for (const [name, [normal, reduced]] of Object.entries(want)) {
    assert.equal(duration(name, false), normal, name);
    assert.equal(duration(name, true), reduced, name);
    assert.ok(TIMING[name].source, `${name} cites where it was set`);
  }
});
