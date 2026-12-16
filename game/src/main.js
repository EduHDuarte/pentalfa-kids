// Boot and the animation loop (architecture.md, *Time and animation*): one requestAnimationFrame
// loop sends `tick` to game.step and draws the poses of motion.js; touches go through the
// pointer filter and hitTest to game.step at once (R-44). The loop rests when nothing plays.
import { THEME } from './theme.js';
import { initialModel, step, shownControls } from './game.js';
import { layout, hitTest } from './layout.js';
import { initialFilter, filterPointer } from './pointer-filter.js';
import {
  listenPointers, viewport, onViewportChange, watchReducedMotion, now, arm, requestFullscreen, onSystemBack, onVisibility,
} from './platform.js';
import { render, frame } from './view/screens.js';
import * as audio from './audio.js';

const svg = document.getElementById('game');
document.body.style.background = THEME.grass;

let model = initialModel({
  seed: Math.floor(Math.random() * 4294967296), // hints vary between sessions (R-30)
  reducedMotion: watchReducedMotion((value) => apply({ type: 'reducedMotion', value, now: now() })),
});
let filter = initialFilter();
let current = null;
let handle = null;
let looping = false;

function screenOf(m) {
  return m.screen === 'choice' ? { kind: 'choice' } : { kind: 'level', level: m.level };
}

function draw(t) {
  current = layout(viewport(), screenOf(model));
  handle = render(svg, model, current, t);
  wake();
}

function apply(event) {
  const next = step(model, event);
  if (next.model !== model) {
    model = next.model;
    draw(event.now);
  }
  // in the order step gives them (architecture.md): arm, unlock the sound, then full screen
  for (const e of next.effects) {
    if (e.sound) audio.play(e.sound);
    if (e.arm) arm();
    if (e.unlockAudio) audio.unlock();
    if (e.requestFullscreen) requestFullscreen();
  }
  if (next.effects.length) {
    // for the browser tests (R-23): what was played, and whether the sound is unlocked
    svg.setAttribute('data-sounds', audio.log().join(' '));
    svg.setAttribute('data-audio', audio.state());
  }
  return next.effects;
}

let lastFrame = 0;
let pending = 0; // the frame callback asked for, so that the loop never runs twice per frame
function loop(t) {
  pending = 0;
  lastFrame = now();
  const before = model;
  let busy = true; // if anything below throws, the loop still goes on: a stuck frame never stays
  try {
    apply({ type: 'tick', now: t });
    busy = (handle ? frame(handle, t) : false) || model !== before;
  } finally {
    if (busy) pending = requestAnimationFrame(loop);
    else {
      looping = false;
      svg.removeAttribute('data-busy'); // for tests: every animation has played out
    }
  }
}

function wake() {
  if (!looping && handle) {
    looping = true;
    lastFrame = now();
    svg.setAttribute('data-busy', '');
    pending = requestAnimationFrame(loop);
  }
}

// Frame callbacks the browser stops delivering (seen on the emulator, after a system back during
// the celebration, until the next touch) must not freeze the game: while the loop should run and
// no frame has come for half a second with the page in sight, a timer runs it instead.
setInterval(() => {
  if (looping && document.visibilityState === 'visible' && now() - lastFrame > 500) {
    if (pending) cancelAnimationFrame(pending);
    loop(now());
  }
}, 250);
// for the device runs: the last page error, where DevTools can read it
window.addEventListener('error', (e) => svg.setAttribute('data-error', String(e.message)));

function eventFor(hit, t) {
  switch (hit.kind) {
    case 'card': return { type: 'touchCard', level: hit.level, now: t };
    case 'control': return { type: 'touchControl', name: hit.name, now: t };
    case 'point': return { type: 'touchPoint', index: hit.index, now: t };
    case 'reset': return { type: 'holdStart', now: t };
    case 'theme': return { type: 'touchTheme', theme: hit.theme, now: t };
    default: return { type: 'touchNothing', now: t };
  }
}

listenPointers((raw) => {
  const out = filterPointer(filter, raw);
  filter = out.filter;
  for (const touch of out.events) {
    if (touch.type === 'lift') {
      apply(touch);
      continue;
    }
    const hit = hitTest(current, touch.x, touch.y, shownControls(model));
    apply(eventFor(hit, touch.now));
  }
});
onViewportChange(() => draw(now()));
onSystemBack(() => {
  apply({ type: 'systemBack', now: now() });
  wake();
});
onVisibility((hidden) => {
  apply({ type: hidden ? 'hidden' : 'shown', now: now() });
  if (!hidden) draw(now()); // back in sight: draw what is, at once
});
draw(now());
