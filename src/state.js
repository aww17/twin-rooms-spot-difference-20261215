import {
  BEST_KEY,
  HINT_PENALTY,
  HINTS_PER_SCENE,
  SCORE_PER_FIND,
  TOTAL_DIFFS,
  WRONG_PENALTY,
  WRONG_TIME_PENALTY,
} from './config.js';
import { DIFFS, SCENES } from './scenes.js';

export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

export function starsFor(time, mistakes, hints) {
  if (time <= 95 && mistakes <= 1 && hints === 0) return 3;
  if (time <= 165 && mistakes <= 3 && hints <= 1) return 2;
  return 1;
}

export function loadBestTimes() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    if (!raw) return [null, null, null];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [null, null, null];
    return SCENES.map((_, index) => {
      const value = parsed[index];
      return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
    });
  } catch {
    return [null, null, null];
  }
}

export function saveBestTimes(times) {
  try {
    window.localStorage.setItem(BEST_KEY, JSON.stringify(times));
  } catch {
    // Storage may be disabled; best times then last for this visit only.
  }
}

function emptyFound() {
  return new Array(TOTAL_DIFFS).fill(false);
}

export function createGame(seed) {
  return {
    seed,
    clock: 0,
    screen: 'title',
    selected: 0,
    sceneIndex: 0,
    elapsed: 0,
    found: emptyFound(),
    mistakes: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintsUsed: 0,
    score: 0,
    message: '',
    hint: null,
    effects: [],
    shake: null,
    cursor: { x: 0.5, y: 0.5 },
    cursorMoved: false,
    bestTimes: loadBestTimes(),
    bestStars: [0, 0, 0],
    sessionScores: [0, 0, 0],
    completed: [false, false, false],
    win: null,
    overlayReturn: 'title',
    pointer: { x: -1, y: -1, inside: false },
    audioOn: true,
  };
}

export function remaining(game) {
  let count = 0;
  for (let i = 0; i < game.found.length; i += 1) if (!game.found[i]) count += 1;
  return count;
}

export function foundCount(game) {
  return TOTAL_DIFFS - remaining(game);
}

export function startScene(game, index) {
  game.sceneIndex = index;
  game.selected = index;
  game.screen = 'play';
  game.elapsed = 0;
  game.found = emptyFound();
  game.mistakes = 0;
  game.hintsLeft = HINTS_PER_SCENE;
  game.hintsUsed = 0;
  game.score = 0;
  game.hint = null;
  game.effects = [];
  game.shake = null;
  game.win = null;
  game.cursor = { x: 0.5, y: 0.5 };
  game.cursorMoved = false;
  game.message = 'Find all 7 differences. Click either picture, or move the gold ring with arrows.';
}

export function beginAdventure(game, index) {
  game.completed = [false, false, false];
  game.sessionScores = [0, 0, 0];
  game.bestStars = [0, 0, 0];
  startScene(game, index);
}

export function restartScene(game) {
  if (game.screen === 'play' || game.screen === 'paused' || game.screen === 'win') startScene(game, game.sceneIndex);
}

export function goTitle(game) {
  game.screen = 'title';
  game.win = null;
  game.hint = null;
  game.effects = [];
  game.shake = null;
  game.selected = game.sceneIndex;
}

export function togglePause(game) {
  if (game.screen === 'play') {
    game.screen = 'paused';
    return true;
  }
  if (game.screen === 'paused') {
    game.screen = 'play';
    return true;
  }
  return false;
}

export function openHowTo(game) {
  if (game.screen === 'title' || game.screen === 'paused') {
    game.overlayReturn = game.screen;
    game.screen = 'howto';
  }
}

export function closeHowTo(game) {
  if (game.screen === 'howto') game.screen = game.overlayReturn;
}

function hitDifference(game, nx, ny) {
  const list = DIFFS[game.sceneIndex];
  let bestIndex = -1;
  let bestDistance = Infinity;
  for (let i = 0; i < list.length; i += 1) {
    const diff = list[i];
    const dx = (nx - diff.x) * 1000;
    const dy = (ny - diff.y) * 1090;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance <= diff.r * 1000 && distance < bestDistance) {
      bestDistance = distance;
      bestIndex = i;
    }
  }
  return bestIndex;
}

export function markAt(game, nx, ny, panel) {
  if (game.screen !== 'play') return { type: 'none' };
  const index = hitDifference(game, nx, ny);
  if (index === -1) {
    game.mistakes += 1;
    game.score = Math.max(0, game.score - WRONG_PENALTY);
    game.elapsed += WRONG_TIME_PENALTY;
    game.shake = { panel, start: game.clock, until: game.clock + 0.5 };
    game.effects.push({ kind: 'wrong', x: nx, y: ny, panel, start: game.clock, until: game.clock + 0.9 });
    game.effects.push({ kind: 'penalty', x: nx, y: ny, panel, start: game.clock, until: game.clock + 1.1 });
    game.message = `Not quite — +${WRONG_TIME_PENALTY}s and -${WRONG_PENALTY} points.`;
    return { type: 'wrong', x: nx, y: ny, panel };
  }
  if (game.found[index]) {
    game.message = 'That one is already circled. Keep looking!';
    return { type: 'already', index };
  }

  game.found[index] = true;
  game.score += SCORE_PER_FIND;
  const diff = DIFFS[game.sceneIndex][index];
  game.effects.push({ kind: 'spark', x: diff.x, y: diff.y, panel, start: game.clock, until: game.clock + 0.8 });
  game.hint = null;
  const left = remaining(game);
  if (left === 0) {
    finishScene(game);
    game.message = 'All seven found!';
  } else {
    game.message = `Found: ${diff.name}. ${left} left.`;
  }
  return { type: 'found', index, remaining: left };
}

export function useHint(game) {
  if (game.screen !== 'play') return { type: 'none' };
  if (game.hintsLeft <= 0) {
    game.message = 'No hints left in this room. You can do it!';
    return { type: 'empty' };
  }
  let index = -1;
  for (let i = 0; i < game.found.length; i += 1) {
    if (!game.found[i]) {
      index = i;
      break;
    }
  }
  if (index === -1) return { type: 'none' };
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - HINT_PENALTY);
  game.hint = { index, start: game.clock, until: game.clock + 3.4 };
  game.effects.push({ kind: 'hint', index, start: game.clock, until: game.clock + 3.4 });
  game.message = `A golden ring is sparkling around one difference. ${game.hintsLeft} hint${game.hintsLeft === 1 ? '' : 's'} left.`;
  return { type: 'hint', index };
}

function finishScene(game) {
  const time = game.elapsed;
  const timeBonus = Math.max(0, Math.round(400 - time * 4));
  game.score += timeBonus;
  const stars = starsFor(time, game.mistakes, game.hintsUsed);
  const index = game.sceneIndex;
  game.completed[index] = true;
  game.sessionScores[index] = Math.max(game.sessionScores[index], game.score);
  game.bestStars[index] = Math.max(game.bestStars[index], stars);
  let newBest = false;
  if (game.bestTimes[index] === null || time < game.bestTimes[index]) {
    game.bestTimes[index] = time;
    newBest = true;
    saveBestTimes(game.bestTimes);
  }
  game.win = {
    scene: index,
    time,
    stars,
    score: game.score,
    timeBonus,
    mistakes: game.mistakes,
    hintsUsed: game.hintsUsed,
    newBest,
  };
  game.screen = 'win';
}

export function nextFromWin(game) {
  if (game.completed.every(Boolean)) {
    game.screen = 'champion';
    game.message = 'All three rooms solved!';
    return;
  }
  for (let step = 1; step <= SCENES.length; step += 1) {
    const index = (game.sceneIndex + step) % SCENES.length;
    if (!game.completed[index]) {
      startScene(game, index);
      return;
    }
  }
  game.screen = 'champion';
}

export function totalScore(game) {
  return game.sessionScores.reduce((sum, value) => sum + value, 0);
}

export function expireEffects(game) {
  if (game.hint && game.clock >= game.hint.until) game.hint = null;
  if (game.shake && game.clock >= game.shake.until) game.shake = null;
  if (game.effects.length === 0) return;
  game.effects = game.effects.filter((effect) => game.clock < effect.until);
}

export function moveCursor(game, dx, dy, dt) {
  if (game.screen !== 'play') return;
  const speed = 0.46;
  game.cursor.x = Math.min(0.97, Math.max(0.03, game.cursor.x + dx * speed * dt));
  game.cursor.y = Math.min(0.97, Math.max(0.03, game.cursor.y + dy * speed * dt));
  if (dx !== 0 || dy !== 0) game.cursorMoved = true;
}

export function allCompleted(game) {
  return game.completed.every(Boolean);
}
