// Raw pointer events → touch events (architecture.md, *Input and the browser*). Pure.
// A touch acts where it lands; while that finger is down no other finger lands (R-40). The end of
// a touch is a `lift`: its finger lifted, or the browser cancelled it; a finger that never landed
// lifts `ignored`; a finger whose landing the game never saw (it landed while the page loaded)
// lifts `unlanded`. The lift is seen on `pointerup` and also on `touchend` (an older Chrome may
// grant user activation only there); the two are merged by the pointer id, so each touch lifts
// once (R-42: full screen asked once per lift).

export function initialFilter() {
  return { active: null, lifted: null };
}

/**
 * raw: { type: 'down' | 'up' | 'cancel', id, x, y, now }, or { type: 'touchend', remaining, cancelled, now }
 * (remaining: the fingers still on the screen; cancelled: it was a touchcancel).
 */
export function filterPointer(filter, raw) {
  if (raw.type === 'down') {
    if (filter.active !== null) return { filter, events: [] };
    return {
      filter: { active: raw.id, lifted: null }, // a new touch: the last one's merge is over
      events: [{ type: 'land', x: raw.x, y: raw.y, now: raw.now }],
    };
  }
  if (raw.type === 'touchend') {
    // the last finger left: the touch that landed lifts here if its pointerup has not come yet
    if (raw.remaining > 0) return { filter, events: [] };
    if (filter.active === null) return { filter: { ...filter, lifted: null }, events: [] }; // its pointerup came first
    return {
      filter: { active: null, lifted: filter.active },
      events: [{ type: 'lift', ignored: false, cancelled: !!raw.cancelled, now: raw.now }],
    };
  }
  if (raw.type === 'up' || raw.type === 'cancel') {
    if (raw.id === filter.lifted) return { filter: { ...filter, lifted: null }, events: [] }; // seen at touchend
    const mine = raw.id === filter.active;
    const lift = { type: 'lift', ignored: !mine, cancelled: raw.type === 'cancel', now: raw.now };
    if (!mine && filter.active === null) lift.unlanded = true; // landed before the game listened
    return { filter: mine ? { active: null, lifted: raw.id } : filter, events: [lift] };
  }
  return { filter, events: [] };
}
