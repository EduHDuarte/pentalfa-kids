// theme.js: the tokens of specs/3-screens/index.md, *The theme*, and R-34's ratios (*Contrast*),
// recomputed with the WCAG 2.2 formula used by docs/research/screens-measurements/contrast.py.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEME } from '../../src/theme.js';

const TOKENS = {
  // the garden: a soft radial grass, tufts and little flowers at the margins
  grass: '#CFEAA6',
  grassEdge: '#9FCB72',
  tuft: '#6FA94A',
  daisy: '#FFFFFF',
  daisyGold: '#FFE07A',
  daisyHeart: '#F2B705',
  daisyHeartGold: '#E67E22',
  // the board: brown stems (lines) with leaves, leaf rosettes round a cream heart (points)
  stem: '#9A6634',
  stemInk: '#4E2F14',
  stemLight: '#C99A5E',
  vineLeaf: '#78B347',
  leafInk: '#3C6E22',
  rosetteA: '#8CC45A',
  rosetteB: '#6FAE42',
  heart: '#FFF8E2',
  heartRim: '#C9B98A',
  glow: '#FFF59D',
  // the bud and the open flower
  bud: '#E0306E',
  budInk: '#5A1030',
  leaf: '#3F7A2E',
  sepal: '#5FA03A',
  sepalInk: '#2E5A20',
  ink: '#3A0F22',
  petal: '#FFFFFF',
  flowerPetal: '#FFD1DC',
  flowerInk: '#7A2E48',
  center: '#F2B705',
  // the ladybug
  red: '#E0262F',
  black: '#1B1B1B',
  wing: '#E9EEF2',
  // the stuck state
  wilt: '#7A5A60',
  wiltStem: '#6E5A52',
  // the twig reserve
  twig: '#9A6634',
  twigInk: '#5E3A1A',
  twigLight: '#C08A50',
  // the hint hand
  handInk: '#2B1B0E',
  // the candy controls, one colour each: the plate, the darker lip under it, and the ink that
  // outlines the plate and the white icon
  back: '#43A84F',
  backLip: '#2A7535',
  backInk: '#1E5A28',
  hint: '#FFB81C',
  hintLip: '#C27F00',
  hintInk: '#7A4300',
  undo: '#3F8EE6',
  undoLip: '#2860A6',
  undoInk: '#1D4B85',
  startOver: '#F2694B',
  startOverLip: '#B4452D',
  startOverInk: '#8E3320',
  iconFill: '#FFFFFF',
  // the level choice: tinted cards with a white edge
  cardEdge: '#FFFFFF',
  cardTints: ['#FFF6D8', '#FFE9EE', '#E6F3FF', '#F0E9FF', '#FFF0DE', '#E9F8E4', '#FFF6D8', '#FFE9EE'],
  sun: '#FFC21A',
  sunInk: '#6B3A12',
  sunSeed: '#A0662A',
  // the reset control: an eraser, and its ring while held
  reset: '#46523F',
  eraser: '#F7F2E6',
  eraserTip: '#F49AB0',
  ringTrack: '#E8F3D8',
  ringInk: '#4A2F12',
  celebrationPetals: ['#F48FB1', '#FFD54F', '#FFFFFF', '#CE93D8'],
  // the theme picker on the level choice: two plates, the chosen one ringed
  pickerPlate: '#FFF8E2',
  pickerInk: '#4A2F12',
  pickerRing: '#FFC21A',
  // the second theme (2026-12-16): frogs on the giant water lilies of a river
  river: {
    water: '#6CC6D8',
    waterEdge: '#5BB5CB',
    current: '#BFF0F5',
    ripple: '#FFFFFF',
    fish: '#155F78',
    shadow: '#0B3B4A',
    // the giant water lily (vitória-régia): green leaf, upturned red rim
    rim: '#C2493A',
    rimIn: '#2E6A1E',
    leaf: '#5DAE3A',
    vein: '#2E6A1E',
    centre: '#EAF8C8',
    padInk: '#2A1410',
    // its bud and its open flower
    bud: '#FFE3EC',
    budInk: '#7A2E48',
    budLine: '#E89AB4',
    sepal: '#5C9A35',
    sepalInk: '#2E5A20',
    petal: '#FFFFFF',
    petalInner: '#FFC2D4',
    flowerInk: '#7A2E48',
    flowerCentre: '#F2B705',
    wilt: '#B9A3AC',
    wiltInk: '#4A3040',
    wiltLine: '#8E7884',
    wiltSepal: '#8A8A5A',
    lane: '#A8E2EC',
    // the frog, seen from above
    skin: '#7DD24F',
    leg: '#5DB83A',
    stripe: '#C8F08A',
    spot: '#3F8A26',
    frogInk: '#143A0A',
    eye: '#FFFFFF',
    pupil: '#111111',
    // the log where the frogs wait
    log: '#9A6634',
    logInk: '#4E2F14',
    logGrain: '#6B4220',
    logEnd: '#D9A86A',
  },
};

function luminance(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test('every token of the theme, by name, with its hex', () => {
  assert.deepEqual(THEME, TOKENS);
});

test('R-34: the contrast table of specs/3-screens/index.md', () => {
  const T = THEME;
  // ≥ 3:1 for free point, piece, line, background and controls against what they sit on
  const table = [
    ['stem outline (line)', T.stemInk, T.grass, 9.18],
    ['stem outline at the edge of the grass', T.stemInk, T.grassEdge, 6.47],
    ['rosette outline (point) on grass', T.leafInk, T.grass, 4.64],
    ['rosette outline at the edge of the grass', T.leafInk, T.grassEdge, 3.27],
    ['bud on heart', T.bud, T.heart, 4.11],
    ['ladybug red on heart', T.red, T.heart, 4.41],
    ['ladybug red on grass (reserve)', T.red, T.grass, 3.56],
    ['ladybug outline at the edge of the grass', T.black, T.grassEdge, 9.24],
    ['ladybug black on red', T.black, T.red, 3.68],
    ['twig outline on grass', T.twigInk, T.grass, 7.62],
    ['open-flower ink on heart', T.flowerInk, T.heart, 8.55],
    ['open-flower ink on petal', T.flowerInk, T.flowerPetal, 6.66],
    ['wilted bud on heart', T.wilt, T.heart, 5.72],
    ['hint hand on heart', T.handInk, T.heart, 15.62],
    ['hint hand on grass', T.handInk, T.grass, 12.62],
    ['ink ring on heart', T.ink, T.heart, 15.56],
    ['ink ring on grass', T.ink, T.grass, 12.56],
    ['back: plate outline on grass', T.backInk, T.grass, 6.27],
    ['hint: plate outline on grass', T.hintInk, T.grass, 6.07],
    ['undo: plate outline on grass', T.undoInk, T.grass, 6.66],
    ['start over: plate outline on grass', T.startOverInk, T.grass, 6.04],
    ['back: icon on its outline', T.iconFill, T.backInk, 8.24],
    ['hint: icon on its outline', T.iconFill, T.hintInk, 7.98],
    ['undo: icon on its outline', T.iconFill, T.undoInk, 8.76],
    ['start over: icon on its outline', T.iconFill, T.startOverInk, 7.94],
    ['hint: icon outline on plate', T.hintInk, T.hint, 4.61],
    ['sunflower outline on grass', T.sunInk, T.grass, 7.13],
    ['reset icon on grass', T.reset, T.grass, 6.29],
    ['reset ring on its track', T.ringInk, T.ringTrack, 10.69],
    ...T.cardTints.map((c, i) => [`sunflower outline on card ${i + 1}`, T.sunInk, c, ratio(T.sunInk, c)]),
    ['theme picker outline on grass', T.pickerInk, T.grass, ratio(T.pickerInk, T.grass)],
  ];
  for (const [what, a, b, want] of table) {
    const got = ratio(a, b);
    assert.ok(Math.abs(got - want) < 0.006, `${what}: ${got.toFixed(2)} != ${want}`);
    assert.ok(got >= 3, `${what} below 3:1`);
  }
});

test('R-34 in the river theme: what sits on the water, on a pad, on the log', () => {
  const T = THEME;
  const R = THEME.river;
  const table = [];
  for (const water of [R.water, R.waterEdge]) {
    table.push(['pad and small-pad outline (point, line) on water', R.padInk, water]);
    table.push(['log outline (reserve) on water', R.logInk, water]);
    table.push(['hint hand on water', T.handInk, water]);
    table.push(['sunflower outline on water', T.sunInk, water]);
    table.push(['reset icon on water', T.reset, water]);
    table.push(['theme picker outline on water', T.pickerInk, water]);
    for (const n of ['back', 'hint', 'undo', 'startOver']) table.push([`${n}: plate outline on water`, T[n + 'Ink'], water]);
  }
  table.push(['frog outline (piece) on the pad', R.frogInk, R.leaf]);
  table.push(['frog outline on the pad centre', R.frogInk, R.centre]);
  table.push(['bud outline (free point) on the pad centre', R.budInk, R.centre]);
  table.push(['open-flower ink on petal', R.flowerInk, R.petal]);
  table.push(['wilted bud outline on the pad centre', R.wiltInk, R.centre]);
  for (const [what, a, b] of table) assert.ok(ratio(a, b) >= 3, `${what}: ${ratio(a, b).toFixed(2)} below 3:1`);
});
