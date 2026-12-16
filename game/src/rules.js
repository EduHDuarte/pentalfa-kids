// The puzzle (specs/1-product/rules.md), mirroring tools/boards.py function by function.
// A board is { n, rule: 'slide' | 'jump', lines: [{ points, closed }] }. A state is a bitmask of
// occupied points (N <= 10). Pure: no browser API.

const cache = new WeakMap();

function compiled(board) {
  let c = cache.get(board);
  if (!c) {
    const step = board.rule === 'slide' ? 1 : 2;
    const nbr = new Array(board.n).fill(0);
    for (const line of board.lines) {
      const pts = line.points;
      const size = pts.length;
      pts.forEach((p, i) => {
        for (const j of [i - step, i + step]) {
          if (line.closed) nbr[p] |= 1 << pts[((j % size) + size) % size];
          else if (j >= 0 && j < size) nbr[p] |= 1 << pts[j];
        }
      });
    }
    c = { nbr, full: (1 << board.n) - 1, win: null };
    cache.set(board, c);
  }
  return c;
}

/** The points a piece can arrive at `point` from: a bitmask. */
export function origins(board, point) {
  return compiled(board).nbr[point];
}

/** Free points with at least one free origin: a bitmask. */
export function playable(board, state) {
  const { nbr } = compiled(board);
  let out = 0;
  for (let p = 0; p < board.n; p++) {
    if (!(state >> p & 1) && (nbr[p] & ~state)) out |= 1 << p;
  }
  return out;
}

function popcount(x) {
  let k = 0;
  for (; x; x &= x - 1) k++;
  return k;
}

export function isWin(board, state) {
  return popcount(state) === board.n - 1;
}

export function isStuck(board, state) {
  return !isWin(board, state) && playable(board, state) === 0;
}

function winTable(board) {
  const c = compiled(board);
  if (!c.win) {
    // A move only adds a point, so states with more points are decided first.
    const size = 1 << board.n;
    const win = new Uint8Array(size);
    const order = Array.from({ length: size }, (_, s) => s)
      .sort((a, b) => popcount(b) - popcount(a));
    for (const s of order) {
      if (isWin(board, s)) { win[s] = 1; continue; }
      const moves = playable(board, s);
      for (let p = 0; p < board.n; p++) {
        if (moves >> p & 1 && win[s | 1 << p]) { win[s] = 1; break; }
      }
    }
    c.win = win;
  }
  return c.win;
}

/** Whether some sequence of moves from `state` reaches a win (a table of 2^N, built once). */
export function canWin(board, state) {
  return winTable(board)[state] === 1;
}

export function isDoomed(board, state) {
  return playable(board, state) !== 0 && !canWin(board, state);
}

/** The free points a piece chosen at the free point `origin` can move to (R-10, R-29). */
export function reachable(board, state, origin) {
  return compiled(board).nbr[origin] & ~state & ~(1 << origin);
}

/** A free point has an exit when it reaches at least one free point (R-13). */
export function hasExit(board, state, point) {
  return reachable(board, state, point) !== 0;
}

/** The points of a bitmask, ascending. */
export function bits(mask) {
  const out = [];
  for (let p = 0; mask >> p; p++) if (mask >> p & 1) out.push(p);
  return out;
}

export { popcount };
