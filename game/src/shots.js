// Gobble Dash — screenshot staging: ?shot=title | play | caught | escaped
// puts the game into a fixed, deterministic scene for its screenshots.
// The scenes are built from the game's own state and rendered by the same
// loop, so every screenshot is a real render of the game itself.

import { GROUND_Y } from './config.js';

export function applyShot(game, shot) {
  if (shot === 'title') {
    game.state = 'title';
    return true;
  }
  if (shot === 'play') {
    game.state = 'play';
    game.world.distancePx = 412 * 40;
    game.score = 1280;
    game.lives = 3;
    game.cornEaten = 6;
    game.turkey.y = GROUND_Y - 120;
    game.turkey.vy = -320;
    game.turkey.onGround = false;
    game.farmer.gap = 140;
    game.farmer.state = 'chase';
    game.farmer.spotted = true;
    game.hazards.items = [];
    game.hazards.spawn('oven', 640);
    game.hazards.spawn('fence', 900);
    game.hazards.spawn('knife', 1080);
    game.hazards.spawn('corn', 520);
    game.hazards.spawn('corn', 590);
    game.hazards.spawn('hay', 1150);
    return true;
  }
  if (shot === 'caught') {
    game.state = 'caught';
    game.world.distancePx = 638 * 40;
    game.score = 2140;
    game.lives = 0;
    game.cornEaten = 11;
    game.bestScore = 2140;
    game.farmer.gap = 30;
    game.farmer.state = 'chase';
    game.turkey.y = GROUND_Y;
    game.turkey.onGround = true;
    return true;
  }
  if (shot === 'escaped') {
    game.state = 'escaped';
    game.world.distancePx = 1000 * 40;
    game.score = 4860;
    game.lives = 2;
    game.cornEaten = 23;
    game.bestScore = 4860;
    game.turkey.y = GROUND_Y;
    game.turkey.onGround = true;
    return true;
  }
  return false;
}
