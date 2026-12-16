// The theme a screen is drawn in (R-32; a second theme since 2026-12-16): the parts every theme
// module draws, by the same names — background, decorate, lines, bed, bud, flower, wilted,
// piece, pieceOpen, reserveTrack — and the page colour behind the svg.
import * as garden from './skin-garden.js';
import * as river from './skin-river.js';

export const THEMES = { garden, river };
let current = garden;

/** Draw in theme `name` from now on ('garden' or 'river'). */
export function useTheme(name) {
  current = THEMES[name] || garden;
}

export function skin() {
  return current;
}
