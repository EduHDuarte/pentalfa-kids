// game.js: opening a level and going back (R-14, R-19, R-28, R-07).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialModel, step, shownControls, reserveCount } from '../../src/game.js';

const at = (type, extra = {}) => ({ type, now: 1000, ...extra });

test('a fresh start is the level choice, nothing open, no marks (R-17)', () => {
  const m = initialModel();
  assert.equal(m.screen, 'choice');
  assert.equal(m.level, null);
  assert.deepEqual(m.marks, []);
});

test('R-14: from a fresh start every card opens its level, empty', () => {
  for (let lv = 1; lv <= 8; lv++) {
    const { model, effects } = step(initialModel(), at('touchCard', { level: lv }));
    assert.equal(model.screen, 'level');
    assert.equal(model.level, lv);
    assert.equal(model.state, 0);
    assert.deepEqual(effects, []);
  }
});

test('play-empty: back and hint shown, undo and start over not; the reserve full', () => {
  const { model } = step(initialModel(), at('touchCard', { level: 8 }));
  assert.deepEqual(shownControls(model), ['back', 'hint']);
  assert.equal(reserveCount(model), 9);
  assert.equal(reserveCount(step(initialModel(), at('touchCard', { level: 1 })).model), 4);
});

test('R-28: back returns to the level choice; the level reopens empty', () => {
  let m = step(initialModel(), at('touchCard', { level: 3 })).model;
  m = step(m, at('touchControl', { name: 'back' })).model;
  assert.equal(m.screen, 'choice');
  assert.equal(m.level, null);
  m = step(m, at('touchCard', { level: 3 })).model;
  assert.equal(m.state, 0);
});

// R-19 proper: layout.test.js (no reset in a level's layout) and the browser test (no reset node).
test('the choice has no in-level controls; holding where the reset would be does nothing in a level', () => {
  assert.deepEqual(shownControls(initialModel()), []);
  const lv = step(initialModel(), at('touchCard', { level: 2 })).model;
  const after = step(lv, at('holdStart'));
  assert.deepEqual(after.model, lv);
});

test('touches that are not moves or back change nothing and ask for nothing', () => {
  const choice = initialModel();
  const lv = step(choice, at('touchCard', { level: 5 })).model;
  const cases = [
    [choice, at('touchNothing')], [choice, at('touchControl', { name: 'back' })],
    [lv, at('touchControl', { name: 'undo' })], [lv, at('touchNothing')], [lv, at('touchCard', { level: 1 })],
    [lv, at('tick')],
  ];
  for (const [m, e] of cases) {
    const out = step(m, e);
    assert.deepEqual(out.model, m, e.type);
    assert.deepEqual(out.effects, [], e.type);
  }
});

test('step never mutates the model it is given', () => {
  const m = initialModel();
  const frozen = JSON.stringify(m);
  step(m, at('touchCard', { level: 4 }));
  assert.equal(JSON.stringify(m), frozen);
});

// R-07: game.step takes no viewport event, so a rotation cannot reach the model; the rotation
// itself is checked by the `rotate` and `bars` browser scenarios (test/scenarios.mjs).

test('the theme picker: garden at start; a touch picks a theme, kept through a level and back', () => {
  let m = initialModel();
  assert.equal(m.theme, 'garden');
  m = step(m, { type: 'touchTheme', theme: 'river', now: 0 }).model;
  assert.equal(m.theme, 'river');
  assert.equal(m.screen, 'choice', 'picking a theme opens nothing');
  const same = step(m, { type: 'touchTheme', theme: 'river', now: 1 });
  assert.equal(same.model, m, 'the theme already drawn: nothing changes');
  assert.equal(step(m, { type: 'touchTheme', theme: 'moon', now: 1 }).model, m, 'no unknown theme');
  m = step(m, { type: 'touchCard', level: 3, now: 2 }).model;
  assert.equal(m.theme, 'river');
  assert.equal(step(m, { type: 'touchTheme', theme: 'garden', now: 3 }).model, m, 'no picking inside a level');
  m = step(m, { type: 'touchControl', name: 'back', now: 4 }).model;
  assert.equal(m.theme, 'river');
  m = step(m, { type: 'touchTheme', theme: 'garden', now: 5 }).model;
  assert.equal(m.theme, 'garden');
});
