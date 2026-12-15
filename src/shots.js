import { startScene } from './state.js';

function resetBests(game) {
  game.bestTimes = [null, null, null];
  game.bestStars = [0, 0, 0];
  game.sessionScores = [0, 0, 0];
}

function foundFrom(game, indices, score) {
  game.found = game.found.map((_, index) => indices.includes(index));
  game.score = score;
}

export function stageShot(game, name) {
  const id = String(name);
  resetBests(game);
  game.audioOn = true;
  game.effects = [];
  game.shake = null;
  game.hint = null;
  game.win = null;
  game.completed = [false, false, false];

  if (id === '2' || id === 'garden') {
    startScene(game, 1);
    foundFrom(game, [0, 1, 3, 6], 400);
    game.elapsed = 54;
    game.mistakes = 1;
    game.hintsLeft = 3;
    game.hintsUsed = 0;
    game.clock = 2.1;
    game.cursor = { x: 0.58, y: 0.41 };
    game.message = 'Four found. Three differences still hiding in the garden.';
    game.screen = 'play';
    return;
  }

  if (id === '3' || id === 'harbor') {
    startScene(game, 2);
    foundFrom(game, [0, 5], 160);
    game.elapsed = 88;
    game.mistakes = 2;
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    game.clock = 4;
    game.cursor = { x: 0.6, y: 0.55 };
    game.hint = { index: 6, start: 3.45, until: 6.85 };
    game.message = 'A hint ring is sparkling around one unfound difference.';
    game.screen = 'play';
    return;
  }

  if (id === '4' || id === 'win') {
    startScene(game, 0);
    foundFrom(game, [0, 1, 2, 3, 4, 5, 6], 739);
    game.elapsed = 84;
    game.mistakes = 1;
    game.hintsLeft = 3;
    game.hintsUsed = 0;
    game.clock = 2.2;
    game.completed = [true, false, false];
    game.sessionScores = [739, 0, 0];
    game.bestStars = [3, 0, 0];
    game.bestTimes = [84, null, null];
    game.win = {
      scene: 0,
      time: 84,
      stars: 3,
      score: 739,
      timeBonus: 64,
      mistakes: 1,
      hintsUsed: 0,
      newBest: true,
    };
    game.message = 'All seven found!';
    game.screen = 'win';
    return;
  }

  startScene(game, 0);
  foundFrom(game, [0, 4, 6], 300);
  game.elapsed = 72;
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.hintsUsed = 0;
  game.clock = 1.6;
  game.cursor = { x: 0.52, y: 0.42 };
  game.message = 'Three found. Can you spot the four that remain?';
  game.screen = 'play';
}
