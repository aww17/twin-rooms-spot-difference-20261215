// All fixed numbers, colours and layout boxes for The Twin Rooms.
// The whole game is drawn in a 1280 x 800 logical canvas and scaled to the window, so every
// coordinate below is independent of the display size.

export const VIEW = { width: 1280, height: 800 };

export const TOP_H = 64;
export const BOTTOM_H = 56;
export const BOTTOM_Y = VIEW.height - BOTTOM_H;

export const PANEL = {
  w: 590,
  h: 644,
  y: 76,
  x1: 40,
  x2: 650,
  inset: 12,
  header: 34,
  radius: 18,
  artRadius: 11,
};

export const ART = {
  w: PANEL.w - PANEL.inset * 2,
  h: PANEL.h - PANEL.header - PANEL.inset,
};

// The painters draw in their own fixed storybook space; render.js maps that onto each panel.
export const SCENE_W = 1000;
export const SCENE_H = 1090;

export const TOTAL_DIFFS = 7;
export const HINTS_PER_SCENE = 3;
export const SCORE_PER_FIND = 100;
export const WRONG_PENALTY = 25;
export const HINT_PENALTY = 40;
export const WRONG_TIME_PENALTY = 3;

export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", "Helvetica Neue", sans-serif';
export const STORY_FONT = 'Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua", serif';

export const COLORS = {
  night: '#1b130f',
  night2: '#2a1c15',
  bark: '#3a2418',
  bark2: '#57351f',
  wood: '#7a4a2c',
  woodLight: '#a86a3f',
  frame: '#5b3a24',
  frameLight: '#8a5a37',
  cream: '#f7e8c8',
  cream2: '#efd9ae',
  cream3: '#e4c894',
  ink: '#3a2418',
  inkSoft: '#6b4a32',
  muted: '#c8b191',
  gold: '#ffd166',
  gold2: '#f0a93c',
  gold3: '#b9781f',
  green: '#5ee08a',
  green2: '#1f9d55',
  greenDark: '#0e5c33',
  red: '#ff6b6b',
  red2: '#c93a3a',
  blue: '#6fc3e8',
  paper: '#f6e7c6',
};

export const BEST_KEY = 'twin-rooms.best-times.v1';
