// The eight levels as data (specs/5-architecture/architecture.md, *Levels as data*), in the order
// of specs/1-product/levels.md. Lines are numbered as tools/boards.py's CATALOGUE; points are
// unit coordinates with y pointing down on screen, built as the stage-3 mockup builds them.
// `name` is what a player's screen reader would say: pt-BR, verbatim from S-01.

/** Point k at angle start + 360·k/n degrees, counter-clockwise, on the unit circle. */
function ring(n, start) {
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (start + 360 * k / n) * Math.PI / 180;
    pts.push([Math.cos(a), -Math.sin(a)]);
  }
  return pts;
}

/** Straight segments i–(i+step) around n points, as boards.py `_sides`. */
function sides(n, step) {
  const lines = [];
  for (let i = 0; i < n; i++) lines.push({ points: [i, (i + step) % n], closed: false });
  return lines;
}

function intersect([x1, y1], [x2, y2], [x3, y3], [x4, y4]) {
  const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
  const t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
  return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
}

/** Tips T0–T4 are points 0–4; point 5+k is where T_k–T_{k+2} crosses T_{k+4}–T_{k+1}. */
function pentalfa() {
  const tips = ring(5, 90);
  const points = tips.slice();
  for (let k = 0; k < 5; k++) {
    points[5 + k] = intersect(tips[k], tips[(k + 2) % 5], tips[(k + 4) % 5], tips[(k + 1) % 5]);
  }
  const lines = [];
  for (let k = 0; k < 5; k++) {
    lines.push({ points: [k, 5 + k, 5 + (k + 1) % 5, (k + 2) % 5], closed: false });
  }
  return { points, lines };
}

const eight = pentalfa();

export const LEVELS = [
  {
    id: 1, board: 'line5', rule: 'slide',
    points: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
    lines: [{ points: [0, 1, 2, 3, 4], closed: false }],
    name: 'Nível 1, linha',
  },
  { id: 2, board: 'triangle', rule: 'slide', points: ring(3, 90), lines: sides(3, 1), name: 'Nível 2, triângulo' },
  { id: 3, board: 'square', rule: 'slide', points: ring(4, 45), lines: sides(4, 1), name: 'Nível 3, quadrado' },
  { id: 4, board: 'pentagon', rule: 'slide', points: ring(5, 90), lines: sides(5, 1), name: 'Nível 4, pentágono' },
  {
    id: 5, board: 'star5', rule: 'slide', points: ring(5, 90), lines: sides(5, 2),
    name: 'Nível 5, estrela de cinco pontas',
  },
  {
    id: 6, board: 'circle8', rule: 'slide', points: ring(8, 90),
    lines: [{ points: [0, 1, 2, 3, 4, 5, 6, 7], closed: true }],
    circle: { cx: 0, cy: 0, r: 1 },
    name: 'Nível 6, círculo',
  },
  {
    id: 7, board: 'star8', rule: 'slide', points: ring(8, 90), lines: sides(8, 3),
    name: 'Nível 7, estrela de oito pontas',
  },
  { id: 8, board: 'pentalfa', rule: 'jump', points: eight.points, lines: eight.lines, name: 'Nível 8, pentalfa' },
];

/**
 * The order the celebration wave walks the trails (C-01, C4-Q10): on levels 2–8 one closed walk
 * over every trail (an Euler circuit, Hierholzer's, from point 0), on level 1 the line itself.
 * Computed once; the direction is the same at every win.
 */
function strokeOf(lv) {
  const line = lv.lines[0];
  if (lv.lines.length === 1 && !line.closed) return { closed: false, points: line.points.slice() };
  const adj = Array.from({ length: lv.n }, () => []);
  let id = 0;
  for (const l of lv.lines) {
    const pts = l.points;
    const pairs = [];
    for (let i = 0; i + 1 < pts.length; i++) pairs.push([pts[i], pts[i + 1]]);
    if (l.closed) pairs.push([pts[pts.length - 1], pts[0]]);
    for (const [a, b] of pairs) {
      adj[a].push({ to: b, id });
      adj[b].push({ to: a, id });
      id++;
    }
  }
  const used = new Array(id).fill(false);
  const stack = [0];
  const walk = [];
  while (stack.length) {
    const v = stack[stack.length - 1];
    const e = adj[v].find((x) => !used[x.id]);
    if (e) { used[e.id] = true; stack.push(e.to); } else walk.push(stack.pop());
  }
  walk.reverse();
  walk.pop(); // the circuit returns to its start
  return { closed: true, points: walk };
}

for (const lv of LEVELS) {
  lv.n = lv.points.length;
  lv.stroke = strokeOf(lv);
}

/**
 * The occupied points in the order the wave reaches them, from the winning point (C-01): along
 * the closed stroke from its first visit of that point; on level 1 from the nearer end. Each point
 * once (the first time it is reached); the free point skipped.
 */
export function waveOrder(lv, winPoint, state) {
  let seq = lv.stroke.points;
  if (lv.stroke.closed) {
    const k = seq.indexOf(winPoint);
    seq = seq.slice(k).concat(seq.slice(0, k));
  } else if (seq.indexOf(winPoint) > (seq.length - 1) / 2) {
    seq = seq.slice().reverse();
  }
  const out = [];
  for (const p of seq) if (state >> p & 1 && out.indexOf(p) < 0) out.push(p);
  return out;
}

export function level(id) {
  return LEVELS[id - 1];
}
