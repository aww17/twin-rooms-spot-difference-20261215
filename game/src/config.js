// The whole game is laid out in a fixed 1280x800 logical frame, then scaled to the window with
// letterboxing, so every coordinate below is stable whatever the display. Colours, fonts and the
// few tuning numbers live here so the renderer and the rules never disagree.

export const VIEW = { width: 1280, height: 800 };

export const TOPBAR = { height: 70 };
export const BOTTOMBAR = { y: 744, height: 56 };

export const PANEL = {
  width: 592,
  height: 640,
  y: 76,
  leftX: 36,
  rightX: 652,
  header: 32,
  padding: 8,
  artX: 8,
  artY: 38,
  artWidth: 576,
  artHeight: 592,
};

export const SCENE_W = 592;
export const SCENE_H = 608;

export const DIFF_COUNT = 7;
export const HINTS_PER_SCENE = 3;
export const WRONG_PENALTY_SECONDS = 3;
export const WRONG_PENALTY_POINTS = 25;
export const HINT_PENALTY_POINTS = 40;
export const FIND_POINTS = 100;

export const COLORS = {
  ink: '#241a12',
  inkDeep: '#1a120c',
  inkSoft: '#33251a',
  barTop: '#3a2a1d',
  barBottom: '#2a1e14',
  paper: '#f6e8cd',
  paperDeep: '#ecd9b6',
  cream: '#fff8ea',
  muted: '#c6b49a',
  faint: '#8f7d66',
  gold: '#efb84a',
  goldDeep: '#c98d25',
  goldPale: '#f8dfa2',
  green: '#3fc46f',
  greenDeep: '#23864a',
  greenPale: '#c8f2d6',
  red: '#e05a4f',
  redDeep: '#a8342c',
  frame: '#7a4f2c',
  frameLight: '#a06c40',
  frameDark: '#553418',
  teal: '#2f7d78',
};

export const FONT = {
  serif: 'Georgia, "Palatino Linotype", "Book Antiqua", "Times New Roman", serif',
  sans: '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif',
};

export const BEST_PREFIX = 'twinrooms.best.';
export const STARS = { three: 150, two: 260 };
