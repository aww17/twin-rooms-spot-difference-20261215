// The four screenshot states behind ?shot=1..4. Each is a real game state — the same renderer,
// the same scene painters — built from fixed numbers, with the animation clock frozen at a good
// pose, so a screenshot is identical every run and needs no random numbers.
import { SCENES } from './scenes.js';

const FREEZE = 6.4;

function stage(game, sceneIndex, foundIds, elapsed, mistakes, hintsUsed, score, cursor) {
  game.shotMode = true;
  game.clock = FREEZE;
  game.scene = sceneIndex;
  game.selected = sceneIndex;
  game.screen = 'play';
  game.found = new Set(foundIds);
  game.elapsed = elapsed;
  game.mistakes = mistakes;
  game.hintsUsed = hintsUsed;
  game.score = score;
  game.cursor = { ...cursor };
  game.pointer = null;
  game.hintTarget = null;
  game.hintUntil = 0;
  game.wrongs = [];
  game.shakeUntil = 0;
  game.winAt = 0;
  game.stars = 0;
  game.wasBest = false;
}

export function stageShot(name, game) {
  game.shotMode = true;
  game.seed = 1;

  if (name === '2' || name === 'garden') {
    stage(game, 1, ['bird', 'sunflower', 'can', 'cloud'], 95, 2, 1, 860, { x: 0.66, y: 0.55 });
    return { screen: 'play' };
  }

  if (name === '3' || name === 'harbor') {
    stage(game, 2, ['stripe', 'flag'], 118, 2, 2, 640, { x: 0.47, y: 0.73 });
    game.hintTarget = 'buoy';
    game.hintUntil = game.clock + 1.7;
    return { screen: 'play' };
  }

  if (name === '4' || name === 'win') {
    stage(game, 0, SCENES[0].diffs.map((diff) => diff.id), 132, 1, 0, 736, { x: 0.5, y: 0.5 });
    game.screen = 'win';
    game.stars = 3;
    game.winAt = game.clock - 5;
    game.completed = new Set([0]);
    game.finalScores = [736, null, null];
    game.totalScore = 736;
    game.best = { ...game.best, reading: 140.6 };
    game.wasBest = true;
    return { screen: 'win' };
  }

  // Shot 1 and any unknown shot: The Reading Room, three found, four still waiting.
  stage(game, 0, ['sun', 'clock', 'book'], 72, 1, 1, 780, { x: 0.62, y: 0.52 });
  return { screen: 'play' };
}
