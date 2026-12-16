// The browser side (architecture.md, *Input and the browser*). Translates only; decides nothing:
// pointers and the touchend that may carry the lift, the history entry and the system back
// (R-48), full screen (R-42), viewport changes, reduced motion, visibility, the clock.

/**
 * Raw pointer events to `onPointer({ type: 'down'|'up'|'cancel', id, x, y, now })`, and each
 * `touchend` as `{ type: 'touchend', remaining, now }`, so the lift can be handled inside whichever
 * of the two the browser counts as user activation.
 */
export function listenPointers(onPointer) {
  const forward = (type) => (e) => {
    onPointer({ type, id: e.pointerId, x: e.clientX, y: e.clientY, now: now() });
  };
  window.addEventListener('pointerdown', forward('down'));
  window.addEventListener('pointerup', forward('up'));
  window.addEventListener('pointercancel', forward('cancel'));
  const touchEnd = (cancelled) => (e) => onPointer({ type: 'touchend', remaining: e.touches.length, cancelled, now: now() });
  window.addEventListener('touchend', touchEnd(false));
  window.addEventListener('touchcancel', touchEnd(true));
  // R-41: no long-press menu (the CSS removes selection, callout, zoom and pull-to-refresh)
  window.addEventListener('contextmenu', (e) => e.preventDefault());
}

/** R-48: one history entry for the system back to use up; made at a lift, while it is the user's. */
export function arm() {
  history.pushState({ pentalfa: true }, '');
}

/** The system back reaching the game (R-48). The game decides; unarmed, it ignores it (game.js). */
export function onSystemBack(cb) {
  window.addEventListener('popstate', () => cb());
}

let fullscreenPending = false;
/** R-42: ask for full screen, unless in it or already asking (once per lift). Refusal is silent. */
export function requestFullscreen() {
  const el = document.documentElement;
  if (document.fullscreenElement || fullscreenPending || !el.requestFullscreen) return;
  fullscreenPending = true;
  let p;
  try {
    p = el.requestFullscreen();
  } catch (e) {
    fullscreenPending = false;
    return;
  }
  const done = () => { fullscreenPending = false; };
  if (p && p.then) p.then(done, done);
  else done();
}

/** F-11: the page going out of sight and coming back. */
export function onVisibility(cb) {
  document.addEventListener('visibilitychange', () => cb(document.visibilityState === 'hidden'));
}

/** The one clock (ms): the same as requestAnimationFrame's timestamps, and faked in tests. */
export function now() {
  return performance.now();
}

export function viewport() {
  return { w: window.innerWidth, h: window.innerHeight };
}

/** A rotation or the bars coming or going: the layout is recomputed at once (R-07, F-11). */
export function onViewportChange(cb) {
  window.addEventListener('resize', cb);
  window.addEventListener('orientationchange', cb);
}

/** prefers-reduced-motion, read at start and on change (R-38). Returns the current value. */
export function watchReducedMotion(cb) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const changed = () => cb(mq.matches);
  if (mq.addEventListener) mq.addEventListener('change', changed);
  else mq.addListener(changed);
  return mq.matches;
}
