// pointer-filter.js: a touch acts where it lands; while that finger is down, other fingers do not
// land (R-40); every lift is an event, marked ignored or cancelled (increment 3).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialFilter, filterPointer } from '../../src/pointer-filter.js';

const ev = (type, id, x = 10, y = 20, now = 5) => ({ type, id, x, y, now });

test('the first finger down lands, at its position and time', () => {
  const { filter, events } = filterPointer(initialFilter(), ev('down', 1, 100, 200, 42));
  assert.deepEqual(events, [{ type: 'land', x: 100, y: 200, now: 42 }]);
  assert.equal(filter.active, 1);
});

test('another finger while one is down does not land', () => {
  let f = filterPointer(initialFilter(), ev('down', 1)).filter;
  const second = filterPointer(f, ev('down', 2));
  assert.deepEqual(second.events, []);
  f = filterPointer(second.filter, ev('up', 2)).filter;
  assert.equal(f.active, 1);
});

test('after the finger lifts or is cancelled, the next one lands', () => {
  for (const end of ['up', 'cancel']) {
    let f = filterPointer(initialFilter(), ev('down', 1)).filter;
    f = filterPointer(f, ev(end, 1)).filter;
    assert.equal(f.active, null);
    assert.deepEqual(filterPointer(f, ev('down', 3, 1, 2, 9)).events, [{ type: 'land', x: 1, y: 2, now: 9 }]);
  }
});

test('moves are ignored', () => {
  const f = filterPointer(initialFilter(), ev('down', 1)).filter;
  assert.deepEqual(filterPointer(f, ev('move', 1)).events, []);
});

test('the lift of the finger that landed is a lift; a cancel is a cancelled lift', () => {
  const f = filterPointer(initialFilter(), ev('down', 1)).filter;
  assert.deepEqual(filterPointer(f, ev('up', 1, 0, 0, 7)).events, [{ type: 'lift', ignored: false, cancelled: false, now: 7 }]);
  assert.deepEqual(filterPointer(f, ev('cancel', 1, 0, 0, 8)).events, [{ type: 'lift', ignored: false, cancelled: true, now: 8 }]);
});

test('the lift of a finger that never landed is ignored', () => {
  let f = filterPointer(initialFilter(), ev('down', 1)).filter;
  f = filterPointer(f, ev('down', 2)).filter;
  assert.deepEqual(filterPointer(f, ev('up', 2, 0, 0, 9)).events, [{ type: 'lift', ignored: true, cancelled: false, now: 9 }]);
});

// ---- increment 5: pointerup and touchend merged into one lift (R-42; architecture.md)

const touchend = (remaining, now = 7) => ({ type: 'touchend', remaining, now });

test('R-42: pointerup then touchend: one lift', () => {
  let f = filterPointer(initialFilter(), ev('down', 1)).filter;
  const up = filterPointer(f, ev('up', 1));
  assert.equal(up.events.length, 1);
  assert.equal(up.events[0].type, 'lift');
  const end = filterPointer(up.filter, touchend(0));
  assert.deepEqual(end.events, []);
});

test('R-42: touchend then pointerup: one lift, at the touchend', () => {
  let f = filterPointer(initialFilter(), ev('down', 1)).filter;
  const end = filterPointer(f, touchend(0, 11));
  assert.deepEqual(end.events, [{ type: 'lift', ignored: false, cancelled: false, now: 11 }]);
  assert.equal(end.filter.active, null);
  const up = filterPointer(end.filter, ev('up', 1));
  assert.deepEqual(up.events, [], 'its pointerup is the same lift');
  assert.deepEqual(filterPointer(up.filter, ev('down', 2)).events.map((e) => e.type), ['land']);
});

test('R-40: a palm resting while the finger lifts: the finger lifts at its pointerup, the palm stays ignored', () => {
  let f = filterPointer(initialFilter(), ev('down', 1)).filter;
  f = filterPointer(f, ev('down', 2)).filter; // a palm lands: ignored
  const end = filterPointer(f, touchend(1));
  assert.deepEqual(end.events, [], 'a finger is still down: touchend says nothing');
  const up = filterPointer(end.filter, ev('up', 1));
  assert.deepEqual(up.events.map((e) => e.ignored), [false]);
  const palm = filterPointer(up.filter, ev('up', 2));
  assert.deepEqual(palm.events.map((e) => e.ignored), [true]);
  assert.deepEqual(filterPointer(palm.filter, touchend(0)).events, []);
});

test('R-40: once a resting second finger lifts, taps land again', () => {
  let f = filterPointer(initialFilter(), ev('down', 1)).filter;
  f = filterPointer(f, ev('down', 2)).filter;
  f = filterPointer(f, ev('up', 1)).filter; // the first finger lifts; the second is still resting
  const tap = filterPointer(f, ev('down', 3));
  assert.deepEqual(tap.events.map((e) => e.type), ['land'], 'the resting finger never landed, so it blocks nothing');
});

test('a pointer that reuses its id with no touchend (a mouse, a pen) lifts every time', () => {
  let f = initialFilter();
  for (let k = 0; k < 4; k++) {
    const d = filterPointer(f, ev('down', 1));
    assert.deepEqual(d.events.map((e) => e.type), ['land'], `touch ${k}`);
    const u = filterPointer(d.filter, ev('up', 1));
    assert.deepEqual(u.events.map((e) => [e.type, e.ignored]), [['lift', false]], `touch ${k}`);
    f = u.filter;
  }
});

test('touch ids reused with pointerup before touchend: each lift at its pointerup', () => {
  let f = initialFilter();
  for (let k = 0; k < 3; k++) {
    f = filterPointer(f, ev('down', 7)).filter;
    const u = filterPointer(f, ev('up', 7));
    assert.equal(u.events.length, 1);
    const t = filterPointer(u.filter, touchend(0));
    assert.deepEqual(t.events, []);
    f = t.filter;
    assert.deepEqual(f, initialFilter());
  }
});

test('R-42: a touchcancel that comes first lifts cancelled', () => {
  const f = filterPointer(initialFilter(), ev('down', 1)).filter;
  const c = filterPointer(f, { type: 'touchend', remaining: 0, cancelled: true, now: 3 });
  assert.deepEqual(c.events, [{ type: 'lift', ignored: false, cancelled: true, now: 3 }]);
  assert.deepEqual(filterPointer(c.filter, ev('cancel', 1)).events, []);
});

test('a finger that landed before the game listened lifts unlanded', () => {
  const u = filterPointer(initialFilter(), ev('up', 4));
  assert.equal(u.events[0].unlanded, true);
});
