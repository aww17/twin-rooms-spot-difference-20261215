// The rules, with no canvas and no browser in it: which differences are found, the clock, score,
// mistakes, hints, stars, best times and which room comes next. main.js feeds it clicks, keys and
// elapsed time; render.js only reads it.
import {
  BEST_PREFIX,
  DIFF_COUNT,
  FIND_POINTS,
  HINT_PENALTY_POINTS,
  HINTS_PER_SCENE,
  SCENE_H,
  SCENE_W,
  STARS,
  WRONG_PENALTY_POINTS,
  WRONG_PENALTY_SECONDS,
} from './config.js';
import { SCENES } from './scenes.js';

function readBest(id) {
  try {
    const raw = window.localStorage.getItem(BEST_PREFIX + id);
    const value = raw === null ? Number.NaN : Number.parseFloat(raw);
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

function writeBest(id, seconds) {
  try {
    window.localStorage.setItem(BEST_PREFIX + id, seconds.toFixed(1));
  } catch {
    // Private windows refuse storage: the best time then lasts this visit only.
  }
}

export function createGame() {
  const best = {};
  for (const scene of SCENES) best[scene.id] = readBest(scene.id);
  return {
    screen: 'title',
    selected: 0,
    scene: 0,
    clock: 0,
    seed: 1,
    shotMode: false,
    found: new Set(),
    mistakes: 0,
    hintsUsed: 0,
    elapsed: 0,
    score: 0,
    best,
    cursor: { x: 0.5, y: 0.55 },
    pointer: null,
    hintTarget: null,
    hintUntil: 0,
    wrongs: [],
    shakeUntil: 0,
    winAt: 0,
    stars: 0,
    wasBest: false,
    completed: new Set(),
    finalScores: [null, null, null],
    totalScore: 0,
    helpFrom: 'title',
    muted: false,
  };
}

export function sceneOf(game) {
  return SCENES[game.scene];
}

export function remaining(game) {
  return DIFF_COUNT - game.found.size;
}

export function beginScene(game, index) {
  const safe = Math.max(0, Math.min(SCENES.length - 1, index));
  game.scene = safe;
  game.selected = safe;
  game.found = new Set();
  game.mistakes = 0;
  game.hintsUsed = 0;
  game.elapsed = 0;
  game.score = 0;
  game.cursor = { x: 0.5, y: 0.55 };
  game.pointer = null;
  game.hintTarget = null;
  game.hintUntil = 0;
  game.wrongs = [];
  game.shakeUntil = 0;
  game.winAt = 0;
  game.stars = 0;
  game.wasBest = false;
  game.screen = 'play';
}

export function starsFor(game) {
  if (game.mistakes <= 1 && game.hintsUsed <= 1 && game.elapsed <= STARS.three) return 3;
  if (game.mistakes <= 3 && game.elapsed <= STARS.two) return 2;
  return 1;
}

/** The unfound difference nearest to a point, or null; `within` limits it to its hit radius. */
function diffAt(game, nx, ny, within) {
  const scene = SCENES[game.scene];
  let best = null;
  let bestDistance = Infinity;
  for (const diff of scene.diffs) {
    if (game.found.has(diff.id)) continue;
    const dx = nx - diff.x;
    const dy = (ny - diff.y) * (SCENE_H / SCENE_W);
    const distance = Math.hypot(dx, dy);
    if (distance <= (within ? diff.r : Infinity) && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * Mark a point, in normalized panel coordinates, on either picture. Returns 'found', 'wrong',
 * 'win' or 'none'. The right and left panels share coordinates, so one handler serves both.
 */
export function markAt(game, nx, ny, side = 'both') {
  if (game.screen !== 'play') return 'none';
  if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return 'none';
  const scene = SCENES[game.scene];
  for (const diff of scene.diffs) {
    if (!game.found.has(diff.id)) continue;
    const dx = nx - diff.x;
    const dy = (ny - diff.y) * (SCENE_H / SCENE_W);
    if (Math.hypot(dx, dy) <= diff.r) return 'already';
  }
  const hit = diffAt(game, nx, ny, true);
  if (hit === null) {
    game.mistakes += 1;
    game.elapsed += WRONG_PENALTY_SECONDS;
    game.score = Math.max(0, game.score - WRONG_PENALTY_POINTS);
    game.wrongs.push({ x: nx, y: ny, at: game.clock, side });
    if (game.wrongs.length > 10) game.wrongs.shift();
    game.shakeUntil = game.clock + 0.38;
    return 'wrong';
  }
  game.found.add(hit.id);
  game.score += FIND_POINTS;
  if (game.hintTarget === hit.id) game.hintTarget = null;
  if (game.found.size === SCENES[game.scene].diffs.length) {
    const timeBonus = Math.max(0, 300 - Math.floor(game.elapsed) * 2);
    game.score += timeBonus;
    game.stars = starsFor(game);
    game.winAt = game.clock;
    game.completed.add(game.scene);
    game.finalScores[game.scene] = game.score;
    game.totalScore += game.score;
    const scene = SCENES[game.scene];
    const previous = game.best[scene.id];
    if (previous === null || game.elapsed < previous) {
      game.best[scene.id] = game.elapsed;
      writeBest(scene.id, game.elapsed);
      game.wasBest = true;
    }
    game.screen = 'win';
    return 'win';
  }
  return 'found';
}

/** Spend one of the three hints; returns true when a ring was lit. */
export function useHint(game) {
  if (game.screen !== 'play') return false;
  if (game.hintsUsed >= HINTS_PER_SCENE) return false;
  if (remaining(game) <= 0) return false;
  const scene = SCENES[game.scene];
  const unfound = scene.diffs.filter((diff) => !game.found.has(diff.id));
  if (unfound.length === 0) return false;
  const index = game.hintsUsed % unfound.length;
  game.hintTarget = unfound[index].id;
  game.hintUntil = game.clock + 2.6;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - HINT_PENALTY_POINTS);
  return true;
}

export function hintDiff(game) {
  if (!game.hintTarget || game.clock > game.hintUntil) return null;
  const scene = SCENES[game.scene];
  return scene.diffs.find((diff) => diff.id === game.hintTarget) ?? null;
}

export function tick(game, dt) {
  game.clock += dt;
  if (game.screen === 'play') game.elapsed += dt;
  if (game.wrongs.length > 0 && game.clock > game.wrongs[0].at + 0.75) {
    game.wrongs = game.wrongs.filter((wrong) => game.clock <= wrong.at + 0.75);
  }
}

export function nextSceneIndex(game) {
  for (let step = 1; step <= SCENES.length; step += 1) {
    const index = (game.scene + step) % SCENES.length;
    if (!game.completed.has(index)) return index;
  }
  return -1;
}

/** Move from the win screen: the next unvisited room, else the champion screen. */
export function advance(game) {
  if (game.completed.size >= SCENES.length) {
    game.screen = 'champion';
    game.celebrateAt = game.clock;
    return 'champion';
  }
  const next = nextSceneIndex(game);
  if (next === -1) {
    game.screen = 'champion';
    game.celebrateAt = game.clock;
    return 'champion';
  }
  beginScene(game, next);
  return 'play';
}

export function progressDots(game) {
  return game.found.size;
}

export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

export function formatScore(score) {
  return Math.max(0, Math.round(score)).toLocaleString('en-US');
}
