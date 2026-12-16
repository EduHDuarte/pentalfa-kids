// The pose of every moving thing at time `now` (architecture.md, *Time and animation*), from the
// model's log of what started when, the current layout and reduced motion. Pure.
// Paths are measured in the layout given, so a rotation mid-travel keeps the travel's fraction
// (C-03, R-07). Shapes and figures: S-02 (*States*, *Overlays*), C-02, C-03.
import { level as levelData } from './levels.js';
import { reserveCount, litPoints, shownControls } from './game.js';
import { duration } from './timing.js';

const CHOSEN_SCALE = 1.18; // C-03 chosen
const LIFT = 0; // C-03 chosen: centred in its bed (was lifted 6 px; revised 2026-12-16)
const WAITING = { landscape: 0.72, portrait: 0.7 }; // C-04 on the branch (docs/adr/0001)
const FLIGHT_PEAK = 35; // a flight to or from the branch peaks ≈ 35 px above its higher end (C-03)
const HOP_RISE = { normal: 190, reduced: 60 }; // control point: peaks ≈ 95 px, reduced ≈ 30 px (C-03)
const FOOTSTEP = 14; // px between footprints
const BED_CLEAR = 30; // footprints start outside the bed (C-02: radius 30 px)
const LEAVE = 0.25; // the part of a move in which the wings close and the lift goes (C-03)
const HOP_HEIGHT = 16; // C-03 celebrating: ≈ 16 px up and back
const SWING = 5; // C-05 swinging: ±5°
const PIVOT = 60; // C-05 swinging: about a pivot 60 px above the plate's centre
const PETALS = 70; // S-02 play-celebration: ≈ 70 petals
const RING = { bud: 38, flower: 42, chosen: 40, undo: 48 }; // C-06 ring radii at rest
const PULSE = { point: 0.15, undo: 0.07 }; // C-06: the pulse grows the ring ≈ 15 % (undo ≈ 7 %, to stay inside the screen edge)
const HAND_ON = { dx: 4, dy: 6, angle: -20, scale: 0.95 }; // the hand's fingertip on a point (S-02 mockup)
const HAND_REACH = 85; // how far the drawn hand reaches below its fingertip, turned and scaled as above

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

/** The control height that makes a quadratic from y0 to y2 peak exactly at `peak` (y down). */
function controlFor(y0, y2, peak) {
  return peak - Math.sqrt((peak - y0) * (peak - y2));
}

function quad(a, c, b, t) {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
}

/** A resting pose at a place: a slot of the branch, or a bed with the chosen ladybug. */
function placePose(place, L) {
  if (place.slot !== undefined) {
    const s = L.reserve.slots[place.slot];
    return { x: s.x, y: s.y, angle: s.angle, scale: WAITING[L.orientation], wings: 0 };
  }
  const [x, y] = L.points[place.point];
  if (place.resting) return { x, y, angle: 0, scale: 1, wings: 0 }; // a ladybug in its bed
  return { x, y: y - LIFT, angle: 0, scale: CHOSEN_SCALE, wings: 1 };
}

function startPose(from, L, lv) {
  if (from.midway) return flightPose(from.midway, clamp01(from.at), 0, L, lv).pose;
  return placePose(from, L);
}

/** A walk's path: straight along the trail, or along the circle on level 6. */
function trailPath(lv, L, a, b) {
  const A = L.points[a];
  const B = L.points[b];
  if (!L.circle) {
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const heading = Math.atan2(B[1] - A[1], B[0] - A[0]);
    return { len, point: (t) => [lerp(A[0], B[0], t), lerp(A[1], B[1], t)], heading: () => heading };
  }
  const { cx, cy, r } = L.circle;
  const a0 = Math.atan2(A[1] - cy, A[0] - cx);
  let d = Math.atan2(B[1] - cy, B[0] - cx) - a0;
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return {
    len: Math.abs(d) * r,
    point: (t) => [cx + r * Math.cos(a0 + d * t), cy + r * Math.sin(a0 + d * t)],
    heading: (t) => a0 + d * t + (d > 0 ? Math.PI / 2 : -Math.PI / 2),
  };
}

const deg = (rad) => rad * 180 / Math.PI;

/** Footprints behind the walker: small dots along the path, alternating either side. */
function footprints(path, upto) {
  const dots = [];
  const n = Math.floor(path.len * upto / FOOTSTEP);
  for (let k = 0; k <= n; k++) {
    const t = (k * FOOTSTEP) / path.len;
    // on the trail between the beds, never on a bud (docs/adr/0002)
    if (t * path.len < BED_CLEAR || (1 - t) * path.len < BED_CLEAR) continue;
    const [x, y] = path.point(t);
    const h = path.heading(t);
    const side = k % 2 ? 4 : -4;
    dots.push([x - Math.sin(h) * side, y + Math.cos(h) * side]);
  }
  return dots;
}

/**
 * The pose of flight `f` at fraction `t` of its travel, `g` of its landing (0–1).
 * Returns { pose: { x, y, angle, scale, wings }, shadow, trace }.
 */
function flightPose(f, t, g, L, lv, rm = false) {
  const e = ease(t);
  if (f.kind === 'placing' || f.kind === 'returning') {
    const A = startPose(f.from, L, lv);
    const B = placePose(f.to, L);
    const c = [(A.x + B.x) / 2, controlFor(A.y, B.y, Math.min(A.y, B.y) - FLIGHT_PEAK)];
    const [x, y] = quad([A.x, A.y], c, [B.x, B.y], e);
    const wings = f.kind === 'placing' ? lerp(A.wings, 1, e) : A.wings * (1 - clamp01(t / 0.3));
    return {
      pose: { x, y, angle: lerp(A.angle, B.angle, e), scale: lerp(A.scale, B.scale, e), wings },
      shadow: null, trace: null,
    };
  }
  if (f.kind === 'changing') {
    const A = startPose(f.from, L, lv);
    const B = placePose(f.to, L);
    return {
      pose: {
        x: lerp(A.x, B.x, e), y: lerp(A.y, B.y, e), angle: lerp(A.angle, 0, e),
        scale: lerp(A.scale, CHOSEN_SCALE, e), wings: lerp(A.wings, 1, e),
      },
      shadow: null, trace: null,
    };
  }
  const fade = rm ? 1 : 1 - g;
  if (f.kind === 'walk') {
    const path = trailPath(lv, L, f.from.point, f.to.point);
    const [x, y0] = path.point(t);
    const leave = clamp01(t / LEAVE);
    const heading = deg(path.heading(t)) + 90;
    const angle = t < 1 ? heading : rm ? 0 : lerp(heading, 0, ease(g));
    return {
      pose: {
        x, y: y0 - LIFT * (1 - leave), angle,
        scale: lerp(CHOSEN_SCALE, 1, leave), wings: rm ? 0 : 1 - leave,
      },
      shadow: null,
      trace: { type: 'footprints', dots: footprints(path, Math.max(0, t - 0.12)), opacity: fade },
    };
  }
  // hop (level 8)
  const A = L.points[f.from.point];
  const B = L.points[f.to.point];
  const rise = HOP_RISE[rm ? 'reduced' : 'normal'];
  const c = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - rise];
  const [x, y] = quad(A, c, B, t);
  // facing the way it flies, as a walker does (docs/adr/0002); upright again as it lands
  const u = 1 - t;
  const dx = 2 * u * (c[0] - A[0]) + 2 * t * (B[0] - c[0]);
  const dy = 2 * u * (c[1] - A[1]) + 2 * t * (B[1] - c[1]);
  const heading = deg(Math.atan2(dy, dx)) + 90;
  const angle = t < 1 ? heading : rm ? 0 : lerp(heading, 0, ease(g));
  return {
    pose: {
      x, y, angle, scale: lerp(CHOSEN_SCALE, 1, t),
      wings: t < 1 ? 1 : rm ? 0 : 1 - g,
    },
    shadow: t < 1 ? [lerp(A[0], B[0], t), lerp(A[1], B[1], t) + 4] : null,
    trace: { type: 'arc', a: A, c, b: B, opacity: fade },
  };
}

function shake(model, p, now) {
  const nh = model.notHere;
  const len = duration('notHere', model.reducedMotion);
  if (!nh || nh.point !== p || now >= nh.t0 + len) return { shake: { dx: 0, angle: 0 }, darkRim: false };
  if (model.reducedMotion) return { shake: { dx: 0, angle: 0 }, darkRim: true };
  const f = (now - nh.t0) / len;
  const s = Math.sin(6 * Math.PI * f) * (1 - f * 0.5);
  return { shake: { dx: 5 * s, angle: 8 * s }, darkRim: true };
}

const alive = (f, now) => now >= f.t0 && now < f.t0 + f.dur + f.after; // started, not over
const inAir = (f, now) => now < f.t0 + f.dur;

/** C-02 wilted: 0 (plain bud) to 1 (hanging head-down), for ≈ 2 s from the stuck landing. */
function wiltOf(model, now) {
  const rm = model.reducedMotion;
  if (!model.stuck) return 0;
  const t = now - model.stuck.t0;
  const len = duration('wilt', rm);
  if (t < 0 || t >= len) return 0;
  const bend = duration('wiltBend', rm);
  if (!bend) return 1;
  return ease(Math.min(1, t / bend, (len - t) / bend));
}

/** Deterministic 0–1 numbers for the petals (S5-Q1: "seeded petal paths"). */
function seeded(n) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** S-02 play-celebration: ≈ 70 petals in four colours drifting down over the board area. */
function petals(model, L, now) {
  const c = model.celebration;
  const len = duration('celebration', model.reducedMotion);
  const t = clamp01((now - c.t0) / len);
  const a = L.area;
  const out = [];
  for (let i = 0; i < PETALS; i++) {
    const r1 = seeded(i + 1);
    const r2 = seeded(i + 101);
    const r3 = seeded(i + 201);
    if (model.reducedMotion) {
      // still, scattered over the board, fading out with the end (R-38)
      out.push({
        x: a.x + 20 + r1 * (a.w - 40), y: a.y + 10 + r2 * (a.h - 20), angle: r3 * 180,
        colour: i % 4, opacity: 0.85 * Math.min(1, (1 - t) / 0.12),
      });
      continue;
    }
    // each starts somewhere above or on the board and falls about 60 % of its height, swaying
    const y0 = a.y - 0.35 * a.h + r2 * 0.95 * a.h;
    const y = y0 + 0.6 * a.h * t;
    const sway = 18 * Math.sin(2 * Math.PI * (t * (0.6 + r3 * 0.5) + r1));
    // they enter at the board's top edge and leave at its bottom: the petals stay on the board
    const fadeIn = Math.min(clamp01((y - (a.y - 10)) / 40), clamp01((a.y + a.h + 10 - y) / 40));
    out.push({
      x: a.x + 20 + r1 * (a.w - 40) + sway, y, angle: r3 * 180 + 120 * t * (r1 - 0.5),
      colour: i % 4, opacity: fadeIn,
    });
  }
  return out;
}

/** A ladybug's turn in the wave: wings open from its turn on, one small hop (C-03 celebrating). */
function celebrating(model, p, now) {
  const c = model.celebration;
  const rm = model.reducedMotion;
  const k = c.order.indexOf(p);
  const start = c.t0 + k * duration('waveGap', rm);
  if (k < 0 || now < start) return { open: false, hop: 0 };
  const len = duration('celebrationHop', rm);
  const u = len ? (now - start) / len : 1;
  return { open: true, hop: u < 1 ? HOP_HEIGHT * Math.sin(Math.PI * u) : 0 };
}

/** C-05 poses: still, swinging or emphasised (stuck), fading (the winning touch). */
function controls(model, now) {
  const rm = model.reducedMotion;
  const out = {};
  if (model.won) {
    const fade = duration('controlFade', rm);
    const o = fade ? 1 - clamp01((now - model.won.t0) / fade) : 0;
    if (o > 0) for (const n of ['back', 'hint', 'undo', 'startOver']) out[n] = { angle: 0, emphasised: false, opacity: o };
    return out;
  }
  for (const n of shownControls(model)) {
    const attention = model.stuck && (n === 'undo' || n === 'startOver');
    const phase = attention ? (now - model.stuck.t0) / duration('swing', rm) : 0;
    out[n] = {
      angle: attention && !rm ? SWING * Math.sin(2 * Math.PI * phase) * (n === 'undo' ? 1 : -1) : 0,
      pivot: PIVOT,
      emphasised: !!(attention && rm),
      opacity: 1,
    };
  }
  return out;
}

/**
 * C-06 Hint marker: rings { x, y, r } and the hand { x, y, angle, scale } (fingertip at x, y), or
 * null. The pulse is one smooth beat every ≈ 1.2 s; under reduced motion the rings are still, at
 * their widest, and the hand jumps (R-38).
 */
function hintMarker(model, L, now) {
  const h = model.hint;
  if (!h) return null;
  const rm = model.reducedMotion;
  const len = duration('hintPulse', rm);
  const beat = (g) => (len ? 1 + g * (1 - Math.cos(2 * Math.PI * (now - h.t0) / len)) / 2 : 1 + g);
  const at = (p, dy = HAND_ON.dy) => {
    const [x, y] = L.points[p];
    // the hand hangs ≈ 85 px below its fingertip; where that would leave the screen, it points
    // down at the point from above instead, the fingertip still on it (ADR 0003)
    if (y + dy + HAND_REACH > L.h) return { x: x - HAND_ON.dx, y: y - dy, angle: HAND_ON.angle + 180, scale: HAND_ON.scale };
    return { x: x + HAND_ON.dx, y: y + dy, angle: HAND_ON.angle, scale: HAND_ON.scale };
  };
  const ring = (p, r) => ({ at: p, x: L.points[p][0], y: L.points[p][1], r: r * beat(PULSE.point) });
  if (h.kind === 'move') return { rings: [ring(h.origin, RING.bud), ring(h.dest, RING.bud)], hand: at(h.origin) };
  if (h.kind === 'cancel') return { rings: [ring(model.origin, RING.chosen)], hand: at(model.origin, 2) };
  if (h.kind === 'destination') {
    let r = RING.flower;
    let hand = at(h.dest);
    if (h.glide !== undefined) {
      const grow = duration('hintGrow', rm);
      const glide = duration('hintGlide', rm);
      r = grow ? lerp(RING.bud, RING.flower, clamp01((now - h.t0) / grow)) : RING.flower;
      const g = glide ? ease(clamp01((now - h.t0) / glide)) : 1;
      const from = at(h.glide);
      hand = { ...hand, x: lerp(from.x, hand.x, g), y: lerp(from.y, hand.y, g) };
    }
    return { rings: [ring(h.dest, r)], hand };
  }
  // undo: the ring around undo's resting place; the hand beside it, never on its icon
  const u = L.controls.undo;
  const hand = L.orientation === 'landscape'
    ? { x: u.cx - 50, y: u.cy, angle: 90, scale: 0.8 }
    : { x: u.cx, y: u.cy - 50, angle: 180, scale: 0.8 };
  return { rings: [{ at: 'undo', x: u.cx, y: u.cy, r: RING.undo * beat(PULSE.undo) }], hand };
}

/**
 * Everything the level screen draws that depends on time:
 * points: [{ content: 'bud'|'landing'|'resting'|'chosen'|'celebrating', bloom (0–1 flower openness), wilt
 * (0–1), hop (px), shake, darkRim }], flights: [{ kind, x, y, angle, scale, wings, shadow, trace }],
 * controls: { name: { angle, pivot, emphasised, opacity } }, petals, reserve (ladybugs shown on
 * the branch), busy (anything still playing).
 */
export function scene(model, L, now) {
  if (model.screen !== 'level') return choiceScene(model, now);
  const lv = levelData(model.level);
  const rm = model.reducedMotion;
  const live = model.flights.filter((f) => alive(f, now));
  const bloomLen = duration('bloom', rm);
  const lit = litPoints(model).reduce((m, p) => m | 1 << p, 0);
  const wilt = wiltOf(model, now);
  // a flight still to start counts: a frame can be stamped before the touch that made it
  let busy = model.flights.some((f) => now < f.t0 + f.dur + f.after) || (model.notHere !== null && now < model.notHere.t0 + duration('notHere', rm))
    || model.flights.some((f) => (f.kind === 'walk' || f.kind === 'hop') && !f.landed)
    || wilt > 0 || (model.stuck !== null && now < model.stuck.t0 + duration('wilt', rm))
    || (model.stuck !== null && !rm) || model.celebration !== null
    || (model.won !== null && now < model.won.t0 + duration('controlFade', rm))
    || (model.hint !== null && (!rm || now < model.hint.t0 + duration('hintGlide', false)));

  const points = L.points.map((_, p) => {
    let content = 'bud';
    let hop = 0;
    if (model.state >> p & 1) {
      // the destination keeps its bud until the ladybug lands (C-02); from the landing the
      // ladybug is in its bed, while its trace fades (or, reduced, stays)
      const into = model.flights.filter((f) => (f.kind === 'walk' || f.kind === 'hop') && f.to.point === p);
      const coming = into.some((f) => now < f.t0 + f.dur);
      // C-03 landing: for ≈ 0.2 s the arriving ladybug folds its wings and turns to face up in
      // its bed, drawn by its flight; the bed holds it (at once under reduced motion)
      const landing = !rm && into.some((f) => now >= f.t0 + f.dur && now < f.t0 + f.dur + f.after);
      content = coming ? 'bud' : landing ? 'landing' : 'resting';
      if (!coming && model.celebration) {
        const c = celebrating(model, p, now);
        if (c.open) content = 'celebrating';
        hop = c.hop;
      }
    } else if (p === model.origin) {
      const flying = live.some((f) => f.id === model.chosenFlight && inAir(f, now));
      content = flying ? 'bud' : 'chosen';
    }
    const since = model.bloom[p];
    const k = since === undefined ? 1 : bloomLen ? clamp01((now - since) / bloomLen) : 1;
    if (since !== undefined && k < 1) busy = true;
    const isLit = lit >> p & 1;
    const bloom = content === 'bud' ? (isLit ? k : since === undefined ? 0 : 1 - k) : 0;
    const w = content === 'bud' && !(model.state >> p & 1) ? wilt : 0;
    return { content, bloom, wilt: w, hop, ...shake(model, p, now) };
  });

  const flights = live.map((f) => {
    const t = f.dur ? clamp01((now - f.t0) / f.dur) : 1;
    const g = f.after ? clamp01((now - f.t0 - f.dur) / f.after) : 1;
    const { pose, shadow, trace } = flightPose(f, t, g, L, lv, rm);
    const moving = f.kind === 'walk' || f.kind === 'hop';
    const ladybug = !moving || t < 1 || points[f.to.point].content === 'landing';
    return { kind: f.kind, ...pose, shadow: ladybug ? shadow : null, trace, ladybug };
  });

  const returning = live.filter((f) => f.kind === 'returning').length;
  return {
    points, flights, controls: controls(model, now), hint: hintMarker(model, L, now),
    petals: model.celebration ? petals(model, L, now) : [],
    reserve: reserveCount(model) - returning, busy,
  };
}

/** S-01: the mark of the level just won, appearing or replaying (C-08). */
/**
 * C-09: the reset's ring — { state: 'idle'|'holding'|'emptying'|'completing', fill (0–1) }. It fills
 * clockwise, linearly, in 3 s; a hold given up runs back in ≈ 0.2 s; at 3 s it is full for an
 * instant. The same under reduced motion: the ring is information, not decoration (S-01).
 */
function resetRing(model, now) {
  if (model.reset) {
    return { state: 'holding', fill: clamp01((now - model.reset.t0) / duration('resetHold', false)) };
  }
  const e = model.resetEnd;
  if (e && e.full) return { state: 'completing', fill: 1 };
  if (e) {
    const t = clamp01((now - e.t0) / duration('resetEmpty', false));
    if (t < 1) return { state: 'emptying', fill: e.from * (1 - t) };
  }
  return { state: 'idle', fill: 0 };
}

function choiceScene(model, now) {
  const reset = resetRing(model, now);
  const resetBusy = model.reset !== null || model.resetEnd !== null;
  const a = model.markAnim;
  if (!a) return { mark: null, reset, busy: resetBusy };
  const rm = model.reducedMotion;
  const len = duration(a.replay ? 'markReplay' : 'markAppear', rm);
  const t = clamp01((now - a.t0) / len);
  let pose;
  if (rm) {
    // fades in; or to half opacity and back (C-08, reduced motion)
    pose = { scale: 1, angle: 0, opacity: a.replay ? 1 - 0.5 * Math.sin(Math.PI * t) : t };
  } else {
    const turn = 180 * ease(t);
    pose = a.replay
      ? { scale: 1 - 0.5 * Math.sin(Math.PI * t), angle: turn, opacity: 1 }
      : { scale: ease(t), angle: turn, opacity: 1 };
  }
  return { mark: { level: a.level, ...pose }, reset, busy: t < 1 || resetBusy };
}
