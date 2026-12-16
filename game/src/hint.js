// Which hint to show (F-05; R-30, R-31). Pure; uses only rules.js. `rand` is a function returning
// a number in [0, 1), from the generator the model holds (architecture.md, *Pure core*).
import { canWin, reachable, hasExit, bits } from './rules.js';

/** The moves from `state` that keep a win reachable: [[origin, destination], …]. */
export function goodMoves(board, state) {
  const out = [];
  for (let o = 0; o < board.n; o++) {
    if (state >> o & 1 || !hasExit(board, state, o)) continue;
    for (const d of bits(reachable(board, state, o))) if (canWin(board, state | 1 << d)) out.push([o, d]);
  }
  return out;
}

/**
 * { kind: 'undo' } when the state cannot be won (doomed or stuck, with or without an origin);
 * { kind: 'move', origin, dest } with no origin chosen; { kind: 'destination', dest } when the
 * chosen origin has a good destination; { kind: 'cancel' } when it has none.
 */
export function pickHint(board, state, origin, rand) {
  if (!canWin(board, state)) return { kind: 'undo' };
  const pick = (list) => list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
  if (origin === null) {
    const [o, d] = pick(goodMoves(board, state));
    return { kind: 'move', origin: o, dest: d };
  }
  const dests = bits(reachable(board, state, origin)).filter((d) => canWin(board, state | 1 << d));
  return dests.length ? { kind: 'destination', dest: pick(dests) } : { kind: 'cancel' };
}

/** A small seeded generator (mulberry32): next(seed) → [value in [0, 1), next seed]. */
export function nextRandom(seed) {
  let t = (seed + 0x6D2B79F5) | 0;
  let r = Math.imul(t ^ (t >>> 15), 1 | t);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  return [((r ^ (r >>> 14)) >>> 0) / 4294967296, t];
}
