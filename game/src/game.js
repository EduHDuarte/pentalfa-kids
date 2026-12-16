// The session model: step(model, event) → { model, effects } is the only place state changes
// (architecture.md, *Pure core, thin shell*). Events carry `now` (ms). Effects are data.
// Opening a level, back, the two-touch move (F-04), hints (F-05), undo and start over (F-06),
// stuck (F-07), the win, its celebration and marks (F-08), the system back (F-09, R-48), the reset
// hold (F-10), the page out of sight (F-11), and the lift's effects (R-42, R-48).
// The model also logs what started when (`flights`, `bloom`, `notHere`, `stuck`, `won`,
// `celebration`, `markAnim`), which motion.js reads. A `tick` ends those and plays what waits on
// a landing (its sound, the wilting, the celebration); the board changes only at a touch (R-45),
// and the only thing that happens by waiting is the celebration's return to the choice (R-36).
import { level as levelData, waveOrder } from './levels.js';
import { popcount, reachable, hasExit, bits, isWin, isStuck } from './rules.js';
import { duration } from './timing.js';
import { pickHint, nextRandom } from './hint.js';

export function initialModel({ reducedMotion = false, seed = 1 } = {}) {
  return {
    seed, // the hints' random generator (R-30), seeded at random at start-up, fixed in tests
    screen: 'choice', // 'choice' or 'level'
    level: null, // the level open, 1–8
    state: 0, // occupied points, a bitmask
    marks: [], // levels won this session (R-16)
    theme: 'garden', // the theme drawn: 'garden' (ladybugs) or 'river' (frogs), chosen on the level choice
    markAnim: null, // { level, t0, replay }: the mark animating on the level choice (C-08)
    armed: false, // a history entry made at a lift waits for the system back (R-48)
    away: false, // the page went out of sight (F-11)
    reset: null, // { t0 }: the reset control held since t0 (C-09 holding)
    resetEnd: null, // { t0, from } emptying (from: the fill when the hold ended) or { t0, full: true }
    ...emptyLevel(),
    reducedMotion,
  };
}

function emptyLevel() {
  return {
    origin: null, // the chosen origin, or null
    history: [], // moves made: { from, to }
    flights: [], // ladybugs in the air: { id, kind, from, to, t0, dur, after, over? }
    chosenFlight: null, // id of the flight carrying the chosen ladybug, while it flies
    bloom: [], // per point: when its flower last started opening or closing
    notHere: null, // { point, t0 }
    stuck: null, // { t0 }: when the move that left the state stuck landed (F-07)
    won: null, // { t0 }: the winning touch (F-08); touches do nothing from here on
    celebration: null, // { t0, order }: from the winning landing (S-02 play-celebration)
    hint: null, // { kind: 'move'|'destination'|'cancel'|'undo', origin?, dest?, t0, glide? } (F-05)
    nextId: 1,
  };
}

const same = (model) => ({ model, effects: [] });

/** The ladybugs on the branch (C-04): N − 1, less the occupied points and a chosen one. */
export function reserveCount(model) {
  if (model.screen !== 'level') return 0;
  return levelData(model.level).n - 1 - popcount(model.state) - (model.origin === null ? 0 : 1);
}

function litMask(model) {
  if (model.screen !== 'level' || model.origin === null) return 0;
  return reachable(levelData(model.level), model.state, model.origin);
}

/** The free points the chosen origin reaches, lit as open flowers (R-29). */
export function litPoints(model) {
  return bits(litMask(model));
}

/**
 * Start the bloom of every point whose lit status differs between two models. A flower still
 * opening (or closing) turns back from where it is, so nothing jumps.
 */
function rebloom(before, after, now) {
  const changed = litMask(before) ^ litMask(after);
  if (!changed) return after;
  const len = duration('bloom', after.reducedMotion);
  const bloom = after.bloom.slice();
  for (const p of bits(changed)) {
    const done = bloom[p] === undefined ? len : Math.min(len, now - bloom[p]);
    bloom[p] = now - (len - done);
  }
  return { ...after, bloom };
}

function flight(model, kind, from, to, now, extra = {}, timing = kind) {
  const rm = model.reducedMotion;
  const dur = duration(timing, rm);
  const after = kind === 'walk' || kind === 'hop'
    ? duration(rm ? 'traceStays' : 'landing', rm)
    : 0;
  return { id: model.nextId, kind, from, to, t0: now, dur, after, ...extra };
}

/** Where the chosen ladybug flies from: its bed, or where it is now if still in the air. */
function chosenFrom(model, now) {
  const f = model.chosenFlight && model.flights.find((x) => x.id === model.chosenFlight);
  if (f && now < f.t0 + f.dur) return { midway: f, at: f.dur ? (now - f.t0) / f.dur : 1 };
  return { point: model.origin };
}

/**
 * Add a flight. `replaces`: the id of a flight carrying the same ladybug, which this one
 * continues from where it is (docs/adr/0002).
 */
function launch(model, f, { chosen, replaces = model.chosenFlight }) {
  const flights = model.flights.filter((x) => x.id !== replaces);
  return {
    ...model,
    flights: [...flights, f],
    nextId: model.nextId + 1,
    chosenFlight: chosen ? f.id : model.chosenFlight,
  };
}

/** The point a jump passes over: the one between origin and destination on their line. */
function jumpedPoint(lv, from, to) {
  for (const line of lv.lines) {
    const i = line.points.indexOf(from);
    const j = line.points.indexOf(to);
    if (i >= 0 && j >= 0 && Math.abs(i - j) === 2) return line.points[(i + j) / 2];
  }
  return null;
}

function touchPoint(model, p, now) {
  const lv = levelData(model.level);
  const occupied = model.state >> p & 1;
  const notHere = () => ({
    model: { ...model, notHere: { point: p, t0: now } },
    effects: [{ sound: 'notHere' }],
  });

  if (model.origin === null) {
    if (occupied || !hasExit(lv, model.state, p)) return notHere(); // F-04 step 1; R-13, R-43
    // F-04 step 2: the last ladybug on the branch flies to the point (C-03 placing)
    // a ladybug still flying back to that slot is taken where it is (docs/adr/0002)
    const slot = reserveCount(model) - 1;
    const back = model.flights.find((f) => f.kind === 'returning' && f.to.slot === slot && now < f.t0 + f.dur);
    const from = back ? { midway: back, at: (now - back.t0) / back.dur } : { slot };
    let m = { ...model, origin: p };
    m = launch(m, flight(m, 'placing', from, { point: p }, now), { chosen: true, replaces: back ? back.id : null });
    return { model: rebloom(model, m, now), effects: [] };
  }

  if (p === model.origin) {
    // F-04 step 4, cancel (R-11): back to the first empty slot
    const from = chosenFrom(model, now);
    let m = { ...model, origin: null };
    m = launch(m, flight(m, 'returning', from, { slot: reserveCount(m) - 1 }, now), { chosen: false });
    m = { ...m, chosenFlight: null };
    return { model: rebloom(model, m, now), effects: [] };
  }

  if (litMask(model) >> p & 1) {
    // F-04 step 6, the move (R-09): the destination is occupied at once (R-45)
    const from = model.origin;
    const jump = lv.rule === 'jump';
    let m = {
      ...model,
      state: model.state | 1 << p,
      origin: null,
      history: [...model.history, { from, to: p }],
    };
    if (isWin(lv, m.state)) m.won = { t0: now }; // F-08: the controls fade at this touch
    const extra = { move: m.history.length - 1, landed: false };
    if (jump) extra.over = jumpedPoint(lv, from, p);
    // a chosen ladybug still flying in finishes its flight, then makes the move (C-03, R-45)
    const flying = model.chosenFlight && model.flights.find((x) => x.id === model.chosenFlight);
    const start = flying && now < flying.t0 + flying.dur ? flying.t0 + flying.dur : now;
    m = launch(m, flight(m, jump ? 'hop' : 'walk', { point: from }, { point: p }, start, extra), {
      chosen: false, replaces: null,
    });
    m = { ...m, chosenFlight: null };
    return { model: rebloom(model, m, now), effects: [] };
  }

  if (!occupied && hasExit(lv, model.state, p)) {
    // F-04 step 5, change (R-12): the chosen ladybug flies to the new point
    const from = chosenFrom(model, now);
    let m = { ...model, origin: p };
    m = launch(m, flight(m, 'changing', from, { point: p }, now), { chosen: true });
    return { model: rebloom(model, m, now), effects: [] };
  }

  return notHere(); // F-04 step 3: no exit, or occupied; the origin stays
}

const isMove = (f) => f.kind === 'walk' || f.kind === 'hop';

/** Where a ladybug of the board flies back from: its bed, or where it is on its way there. */
function boardLadybugFrom(model, p, now) {
  const f = model.flights.find((x) => isMove(x) && x.to.point === p && now < x.t0 + x.dur + x.after);
  if (!f) return { from: { point: p, resting: true }, replaces: null };
  if (now >= f.t0 + f.dur) return { from: { point: p, resting: true }, replaces: f.id }; // landing
  if (now < f.t0) return { from: { point: f.from.point }, replaces: f.id }; // not yet left
  return { from: { midway: f, at: (now - f.t0) / f.dur }, replaces: f.id };
}

/** F-06 step 3–4, undo (R-20): cancel a chosen origin, else take back the last move. */
function undo(model, now) {
  if (model.origin !== null) return touchPoint(model, model.origin, now);
  const last = model.history[model.history.length - 1];
  const { from, replaces } = boardLadybugFrom(model, last.to, now);
  let m = {
    ...model,
    state: model.state & ~(1 << last.to),
    history: model.history.slice(0, -1),
    stuck: null, // the state is no longer stuck (F-06 step 4)
  };
  m = launch(m, flight(m, 'returning', from, { slot: reserveCount(m) - 1 }, now), { chosen: false, replaces });
  return { model: m, effects: [] };
}

/** F-06 step 5, start over (R-21): every ladybug back to the branch together. */
function startOver(model, now) {
  const base = reserveCount(model);
  const back = [];
  const gone = [];
  for (const p of bits(model.state)) {
    const { from, replaces } = boardLadybugFrom(model, p, now);
    back.push(from);
    if (replaces) gone.push(replaces);
  }
  if (model.origin !== null) {
    back.push(chosenFrom(model, now));
    if (model.chosenFlight) gone.push(model.chosenFlight);
  }
  let m = {
    ...model,
    state: 0, origin: null, chosenFlight: null, history: [], stuck: null,
    flights: model.flights.filter((f) => gone.indexOf(f.id) < 0 && !(isMove(f) && now >= f.t0 + f.dur)),
  };
  m = rebloom(model, m, now);
  back.forEach((from, k) => {
    m = launch(m, flight(m, 'returning', from, { slot: base + k }, now, {}, 'startOver'), {
      chosen: false, replaces: null,
    });
  });
  return { model: m, effects: [] };
}

/**
 * End what has finished playing, and play what waits on a landing (S-02, *Combinations*): the
 * move, stuck or win sound — one per landing (R-23) — the wilting and the stuck attention (F-07),
 * the celebration (F-08), and at its end the return to the level choice with the mark (R-27).
 */
/** F-08 step 3: the level choice, the won level's mark appearing (or replaying) from `at`. */
function finishWin(model, at) {
  const replay = model.marks.indexOf(model.level) >= 0;
  return {
    model: {
      ...model, screen: 'choice', level: null, state: 0, ...emptyLevel(),
      marks: replay ? model.marks : [...model.marks, model.level],
      markAnim: { level: model.level, t0: at, replay },
    },
    effects: [],
  };
}

/**
 * The end of the touch that landed (architecture.md, *Input and the browser*). An ignored touch
 * (R-40) does nothing. Any other unlocks the sound; and unless the browser cancelled it, or it
 * came from the winning touch to the end of the celebration (R-42, R-48), it arms the system back
 * once (first, R-48) and asks for full screen (the shell asks only when not in full screen). A
 * cancelled touch also ends a reset hold, as a lift does (F-10).
 */
function lift(model, event) {
  // a finger that landed while the page loaded: only the sound (architecture.md, R-42)
  if (event.unlanded) return { model, effects: [{ unlockAudio: true }] };
  if (event.ignored) return same(model);
  let m = model.reset ? endHold(model, event.now).model : model;
  const effects = [];
  if (!event.cancelled && !m.won) {
    if (!m.armed) {
      effects.push({ arm: true });
      m = { ...m, armed: true };
    }
    effects.push({ unlockAudio: true }, { requestFullscreen: true });
  } else {
    effects.push({ unlockAudio: true });
  }
  return { model: m, effects };
}

/** F-10 step 2: a hold that ends before 3 s empties its ring; nothing changes. */
function endHold(model, now) {
  if (!model.reset) return same(model);
  const from = Math.min(1, (now - model.reset.t0) / duration('resetHold', model.reducedMotion));
  return { model: { ...model, reset: null, resetEnd: { t0: now, from } }, effects: [] };
}

/**
 * The system back reaching the game (R-48): the history entry is used up. In a level, outside the
 * celebration, it does what the back control does (R-28); during the celebration and on the
 * level choice it has no effect.
 */
function systemBack(model) {
  // unarmed, the entry is not the game's: one left by a reload (architecture.md: ignored at start-up)
  if (!model.armed) return same(model);
  const m = { ...model, armed: false };
  if (m.screen === 'level' && !m.won) {
    return { model: { ...m, screen: 'choice', level: null, state: 0, ...emptyLevel() }, effects: [] };
  }
  return { model: m, effects: [] };
}

function tick(model, now) {
  const rm = model.reducedMotion;
  if (model.celebration && now >= model.celebration.t0 + duration('celebration', rm)) {
    return finishWin(model, model.celebration.t0 + duration('celebration', rm));
  }
  let m = model;
  // first what was already ending, so the full ring gets at least one frame of its own (C-09)
  if (m.resetEnd && m.resetEnd.full && now >= m.resetEnd.t0 + duration('resetFull', rm)) {
    m = { ...m, resetEnd: null, marks: [], markAnim: null };
  } else if (m.resetEnd && !m.resetEnd.full && now >= m.resetEnd.t0 + duration('resetEmpty', rm)) {
    m = { ...m, resetEnd: null };
  }
  if (m.reset && now >= m.reset.t0 + duration('resetHold', rm)) {
    // F-10 step 3: the ring is full for an instant, then every mark goes (R-17, R-18)
    m = { ...m, reset: null, resetEnd: { t0: m.reset.t0 + duration('resetHold', rm), full: true } };
  }
  const effects = [];
  if (m.markAnim && now >= m.markAnim.t0 + duration(m.markAnim.replay ? 'markReplay' : 'markAppear', rm)) {
    m = { ...m, markAnim: null };
  }
  if (m.screen === 'level') {
    const lv = levelData(m.level);
    let flights = m.flights;
    for (const f of m.flights) {
      if (!isMove(f) || f.landed || now < f.t0 + f.dur) continue;
      const landedAt = f.t0 + f.dur;
      flights = flights.map((x) => (x.id === f.id ? { ...x, landed: true } : x));
      const latest = f.move === m.history.length - 1;
      if (latest && isWin(lv, m.state)) {
        m = { ...m, celebration: { t0: landedAt, order: waveOrder(lv, f.to.point, m.state) } };
        effects.push({ sound: 'win' });
      } else if (latest && isStuck(lv, m.state)) {
        m = { ...m, stuck: { t0: landedAt } };
        effects.push({ sound: 'stuck' });
      } else {
        effects.push({ sound: 'move' });
      }
    }
    if (flights !== m.flights) m = { ...m, flights };
  }
  const flights = m.flights.filter((f) => now < f.t0 + f.dur + f.after);
  const shakeOver = m.notHere && now >= m.notHere.t0 + duration('notHere', rm);
  if (flights.length !== m.flights.length || shakeOver) {
    const live = flights.some((f) => f.id === m.chosenFlight);
    m = {
      ...m,
      flights,
      chosenFlight: live ? m.chosenFlight : null,
      notHere: shakeOver ? null : m.notHere,
    };
  }
  return { model: m, effects };
}

const TOUCHES = ['touchPoint', 'touchControl', 'touchCard', 'touchNothing', 'holdStart', 'touchTheme'];
export const THEMES = ['garden', 'river'];

/** F-05: show a hint at once (C-06), from the state and a chosen origin. */
function askHint(model, now) {
  const [r, seed] = nextRandom(model.seed);
  const h = pickHint(levelData(model.level), model.state, model.origin, () => r);
  return { model: { ...model, seed, hint: { ...h, t0: now } }, effects: [] };
}

export function step(model, event) {
  if (model.hint && TOUCHES.indexOf(event.type) >= 0) {
    // F-05: the hint ends at the next touch, which then acts as it normally would — except that
    // touching the hinted origin keeps the hinted destination pulsing (R-30 as amended)
    const h = model.hint;
    const out = act({ ...model, hint: null }, event);
    if (h.kind === 'move' && event.type === 'touchPoint' && event.index === h.origin && out.model.origin === h.origin) {
      out.model = { ...out.model, hint: { kind: 'destination', dest: h.dest, t0: event.now, glide: h.origin } };
    }
    return out;
  }
  return act(model, event);
}

function act(model, event) {
  if (event.type === 'reducedMotion') {
    return { model: { ...model, reducedMotion: !!event.value }, effects: [] };
  }
  if (event.type === 'tick') return tick(model, event.now);
  if (event.type === 'lift') return lift(model, event);
  if (event.type === 'holdEnd') return endHold(model, event.now);
  if (event.type === 'hidden') {
    const out = endHold(model, event.now);
    return { model: { ...out.model, away: true }, effects: [] };
  }
  if (event.type === 'shown') {
    // F-11 step 4: back from out of sight, a win under way is over (only after `hidden`)
    if (!model.away) return same(model);
    const back = { ...model, away: false };
    return back.won ? finishWin(back, event.now) : { model: back, effects: [] };
  }
  if (event.type === 'systemBack') return systemBack(model);
  if (model.screen === 'choice') {
    if (event.type === 'holdStart' && !(model.resetEnd && model.resetEnd.full)) {
      // F-10: the hold starts at the landing; the ring fills for 3 s (C-09)
      return { model: { ...model, reset: { t0: event.now }, resetEnd: null }, effects: [] };
    }
    if (event.type === 'touchTheme') {
      // the theme picker: draw everything in the theme touched (2026-12-16)
      if (THEMES.indexOf(event.theme) < 0 || event.theme === model.theme) return same(model);
      return { model: { ...model, theme: event.theme }, effects: [] };
    }
    if (event.type === 'touchCard') {
      // F-03: the card opens its level, empty (R-14); a mark animating goes on being still
      return {
        model: { ...model, screen: 'level', level: event.level, state: 0, markAnim: null, ...emptyLevel() },
        effects: [],
      };
    }
    return same(model);
  }
  // F-08: from the winning touch to the end of the celebration, touches do nothing (R-27)
  if (model.won) return same(model);
  if (event.type === 'touchControl' && event.name === 'back') {
    // F-09: back to the level choice; the level's moves are discarded (R-28)
    return { model: { ...model, screen: 'choice', level: null, state: 0, ...emptyLevel() }, effects: [] };
  }
  if (event.type === 'touchPoint') return touchPoint(model, event.index, event.now);
  if (event.type === 'touchControl' && event.name === 'hint') return askHint(model, event.now);
  if (event.type === 'touchControl' && model.history.length) {
    if (event.name === 'undo') return undo(model, event.now);
    if (event.name === 'startOver') return startOver(model, event.now);
  }
  return same(model);
}

/** The in-level controls drawn now (C-05): undo and start over once a move is made (R-45). */
export function shownControls(model) {
  if (model.screen !== 'level' || model.won) return []; // none from the winning touch (R-27)
  return model.history.length ? ['back', 'hint', 'undo', 'startOver'] : ['back', 'hint'];
}

/** What each point is in the model (C-02): holding, origin, flower (lit) or bud. */
export function pointStates(model) {
  const n = levelData(model.level).n;
  const lit = litMask(model);
  return Array.from({ length: n }, (_, p) => {
    if (model.state >> p & 1) return 'holding';
    if (p === model.origin) return 'origin';
    return lit >> p & 1 ? 'flower' : 'bud';
  });
}
