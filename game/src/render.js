// Gobble Dash — the Renderer: everything the player sees that is not the
// world itself. The HUD (score, distance, lives, stage, farmer meter), the
// title screen, and the caught / escaped end screens with restart buttons.
// Buttons are plain rectangles so the mouse and the keyboard agree on them.

import { CANVAS_HEIGHT, CANVAS_WIDTH, ESCAPE_DISTANCE_M, PALETTE } from './config.js';

export const START_BUTTON = { x: 490, y: 470, width: 300, height: 64 };
export const RESTART_BUTTON = { x: 490, y: 520, width: 300, height: 64 };

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 20, size / 20);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-12, -6, -6, -14, 0, -6);
  ctx.bezierCurveTo(6, -14, 12, -6, 0, 6);
  ctx.closePath();
  ctx.fillStyle = filled ? '#ff3b30' : 'rgba(255,255,255,0.25)';
  ctx.fill();
  ctx.restore();
}

function drawButton(ctx, rect, label) {
  ctx.fillStyle = '#c96f2e';
  roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffe9b0';
  ctx.lineWidth = 3;
  roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 12);
  ctx.stroke();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.width / 2, rect.y + rect.height / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

export class Renderer {
  drawHUD(ctx, game) {
    const { score, lives, farmerGap, speed } = game;
    const distanceM = Math.floor(game.world.distanceM);
    const stage = game.world.stage;

    // Top bar.
    ctx.fillStyle = PALETTE.hudPanel;
    roundRect(ctx, 16, 14, 560, 86, 12);
    ctx.fill();

    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${score}`, 34, 48);
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(`DISTANCE ${distanceM} m / ${ESCAPE_DISTANCE_M} m`, 34, 78);

    // Distance progress: a little turkey marker runs toward a forest.
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    roundRect(ctx, 600, 30, 340, 16, 8);
    ctx.fill();
    const progress = Math.min(1, game.world.distanceM / ESCAPE_DISTANCE_M);
    ctx.fillStyle = '#7ee787';
    roundRect(ctx, 600, 30, 340 * progress, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(600 + 340 * progress, 38, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudPanel;
    roundRect(ctx, 912, 62, 76, 26, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOREST', 950, 80);

    // Lives as hearts, top right.
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('LIVES', 1000, 46);
    for (let i = 0; i < 3; i++) {
      drawHeart(ctx, 1078 + i * 34, 40, 26, i < lives);
    }

    // Stage name and farmer meter, bottom left.
    ctx.fillStyle = PALETTE.hudPanel;
    roundRect(ctx, 16, CANVAS_HEIGHT - 64, 430, 48, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(stage.name, 34, CANVAS_HEIGHT - 34);
    const farmerM = Math.max(0, Math.round(farmerGap / 40));
    ctx.fillStyle = farmerGap < 180 ? PALETTE.alertRed : PALETTE.hudText;
    ctx.fillText(`FARMER ${farmerM} m BEHIND`, 200, CANVAS_HEIGHT - 34);

    // Speed hint, bottom right.
    ctx.fillStyle = PALETTE.hudPanel;
    roundRect(ctx, CANVAS_WIDTH - 330, CANVAS_HEIGHT - 64, 314, 48, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '18px Georgia, serif';
    ctx.textAlign = 'center';
    const speedLabel = speed > 340 ? 'SPRINTING!' : speed < 220 ? 'strolling…' : 'running';
    ctx.fillText(`Hold → to sprint   •   ${speedLabel}`, CANVAS_WIDTH - 173, CANVAS_HEIGHT - 34);

    // SPOTTED! flash when the farmer is right behind the turkey.
    if (farmerGap < 180 && game.state === 'play') {
      const pulse = 0.6 + Math.sin(performance.now() / 120) * 0.4;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = PALETTE.alertRed;
      ctx.font = 'bold 44px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('SPOTTED! RUN!', CANVAS_WIDTH / 2, 170);
      ctx.globalAlpha = 1;
    }
  }

  drawTitle(ctx, now) {
    ctx.fillStyle = 'rgba(40, 20, 8, 0.45)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 84px Georgia, serif';
    ctx.fillText('GOBBLE DASH', CANVAS_WIDTH / 2, 150);
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText("A Turkey's Great Escape", CANVAS_WIDTH / 2, 200);

    ctx.fillStyle = '#fff8e6';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('Thanksgiving is coming, and Farmer Gus has picked YOU for dinner.', CANVAS_WIDTH / 2, 258);
    ctx.fillText('Run from the farmyard to the forest — 1000 metres to freedom!', CANVAS_WIDTH / 2, 292);

    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText('← →  run  •  SPACE / click  jump  •  ↓  duck behind hay to hide', CANVAS_WIDTH / 2, 348);
    ctx.fillText('Jump the ovens and fences — duck the flying carving knives — eat the corn!', CANVAS_WIDTH / 2, 380);
    ctx.fillText('If Gus catches you 3 times, you are dinner. Reach the forest to escape!', CANVAS_WIDTH / 2, 412);

    const bob = Math.sin(now * 2) * 6;
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('Press ENTER or click START to run!', CANVAS_WIDTH / 2, 448 + bob);

    drawButton(ctx, START_BUTTON, 'START THE ESCAPE');
  }

  drawEnd(ctx, game) {
    const escaped = game.state === 'escaped';
    ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.55)' : 'rgba(60, 10, 10, 0.55)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? '#7ee787' : '#ff6b5e';
    ctx.font = 'bold 76px Georgia, serif';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', CANVAS_WIDTH / 2, 180);

    ctx.fillStyle = '#fff8e6';
    ctx.font = '26px Georgia, serif';
    if (escaped) {
      ctx.fillText('Pip the turkey made it to the forest — no Thanksgiving dinner today!', CANVAS_WIDTH / 2, 240);
      ctx.fillText('Free at last, with feathers intact and corn in the pocket.', CANVAS_WIDTH / 2, 276);
    } else {
      ctx.fillText('Farmer Gus got you… and the oven was already warm.', CANVAS_WIDTH / 2, 240);
      ctx.fillText('The turkey tried. The turkey will try again.', CANVAS_WIDTH / 2, 276);
    }

    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(`SCORE ${game.score}    •    DISTANCE ${Math.floor(game.world.distanceM)} m`, CANVAS_WIDTH / 2, 350);
    ctx.font = '22px Georgia, serif';
    ctx.fillText(`Best score: ${game.bestScore}    •    Corn eaten: ${game.cornEaten}`, CANVAS_WIDTH / 2, 392);
    ctx.fillText(game.state === 'escaped' ? 'You reached: The Forest — freedom!' : `You reached: ${game.world.stage.name}`, CANVAS_WIDTH / 2, 424);

    ctx.fillStyle = '#fff8e6';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Press R or click RESTART to run again', CANVAS_WIDTH / 2, 478);

    drawButton(ctx, RESTART_BUTTON, 'RUN AGAIN');
  }
}
