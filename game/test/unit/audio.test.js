// audio.js: R-24 — sound never stops the game. A context that throws on every call leaves it silent.
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('R-24: a sound that fails to play is silent, and the next one is still tried', async () => {
  let tried = 0;
  globalThis.window = {
    AudioContext: class {
      constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; }
      resume() {}
      createOscillator() { tried += 1; throw new Error('closed'); }
      createBiquadFilter() { tried += 1; throw new Error('closed'); }
    },
  };
  const audio = await import('../../src/audio.js');
  audio.unlock();
  assert.equal(audio.state(), 'running');
  assert.doesNotThrow(() => audio.play('move'));
  assert.doesNotThrow(() => audio.play('win'));
  assert.equal(tried, 2);
  assert.deepEqual(audio.log().slice(-2), ['move', 'win']);
});

test('R-24: no AudioContext at all: unlock and play do nothing', async () => {
  const audio = await import('../../src/audio.js?none');
  globalThis.window = {};
  assert.doesNotThrow(() => audio.unlock());
  assert.equal(audio.state(), 'none');
  assert.doesNotThrow(() => audio.play('stuck'));
});
