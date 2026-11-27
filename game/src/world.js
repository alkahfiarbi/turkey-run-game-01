// Gobble Dash — the World: the scrolling farm. It owns the distance, the
// stage of the escape, and the parallax scenery: sky, sun, clouds, trees,
// barn, fences and the ground. All of it is drawn, nothing is an image.

import {
  CANVAS_HEIGHT, CANVAS_WIDTH, ESCAPE_DISTANCE_M, GROUND_Y, PIXELS_PER_METER, STAGES,
} from './config.js';

export class World {
  constructor(random) {
    this.random = random;
    this.distancePx = 0;
    this.clouds = [];
    for (let i = 0; i < 7; i++) {
      this.clouds.push({
        x: random() * CANVAS_WIDTH,
        y: 40 + random() * 130,
        scale: 0.7 + random() * 0.9,
        speed: 6 + random() * 10,
      });
    }
    this.trees = [];
    for (let i = 0; i < 14; i++) {
      this.trees.push({ x: i * 180 + random() * 90, kind: i % 3 });
    }
    this.fencePosts = [];
    for (let i = 0; i < 30; i++) this.fencePosts.push(i * 96);
  }

  get distanceM() {
    return this.distancePx / PIXELS_PER_METER;
  }

  get stage() {
    const m = this.distanceM;
    for (const stage of STAGES) {
      if (m >= stage.from && m < stage.to) return stage;
    }
    return STAGES[STAGES.length - 1];
  }

  get difficulty() {
    return Math.min(1, this.distanceM / ESCAPE_DISTANCE_M);
  }

  get escaped() {
    return this.distanceM >= ESCAPE_DISTANCE_M;
  }

  reset() {
    this.distancePx = 0;
  }

  update(dt, speed) {
    this.distancePx += speed * dt;
    for (const cloud of this.clouds) {
      cloud.x -= cloud.speed * dt;
      if (cloud.x < -160) {
        cloud.x = CANVAS_WIDTH + 120;
        cloud.y = 40 + this.random() * 130;
      }
    }
  }

  draw(ctx, now) {
    const stage = this.stage;
    const scroll = this.distancePx;

    // Sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y + 4);

    // Low autumn sun, tucked in the top-right corner clear of the HUD.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1210, 66, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(1210, 66, 56, 0, Math.PI * 2);
    ctx.fill();

    // Clouds drift on their own slow clock.
    ctx.fillStyle = 'rgba(255, 244, 214, 0.9)';
    for (const cloud of this.clouds) {
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, 52 * cloud.scale, 18 * cloud.scale, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x + 34 * cloud.scale, cloud.y + 6, 36 * cloud.scale, 14 * cloud.scale, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x - 36 * cloud.scale, cloud.y + 8, 30 * cloud.scale, 12 * cloud.scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant tree line, parallax 0.25.
    const treeOffset = (scroll * 0.25) % 540;
    for (let i = -1; i < 4; i++) {
      const x = i * 540 - treeOffset + 120;
      this.drawTree(ctx, x, GROUND_Y - 6, 1.4, '#7a4a21', '#a35d1e');
      this.drawTree(ctx, x + 220, GROUND_Y - 6, 1.1, '#6e3f1c', '#8f4f18');
    }

    // The red barn, parallax 0.5, sitting far behind the run.
    const barnX = 700 - ((scroll * 0.5) % 1600);
    this.drawBarn(ctx, barnX, GROUND_Y);

    // Near fence posts, parallax 0.8.
    ctx.strokeStyle = '#6e4526';
    ctx.lineWidth = 5;
    const postOffset = (scroll * 0.8) % 96;
    for (let i = -1; i < 15; i++) {
      const x = i * 96 - postOffset;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y - 46);
      ctx.lineTo(x, GROUND_Y);
      ctx.stroke();
    }
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 34);
    ctx.lineTo(CANVAS_WIDTH, GROUND_Y - 34);
    ctx.moveTo(0, GROUND_Y - 18);
    ctx.lineTo(CANVAS_WIDTH, GROUND_Y - 18);
    ctx.stroke();

    // Ground: dirt with grass tufts and fallen leaves.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 10);
    const leafOffset = scroll % 64;
    ctx.fillStyle = '#c96f2e';
    for (let i = -1; i < 21; i++) {
      const x = i * 64 - leafOffset;
      ctx.beginPath();
      ctx.ellipse(x + 20, GROUND_Y + 34 + ((i * 37) % 60), 9, 4, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8a9a3b';
    for (let i = 0; i < 12; i++) {
      const x = ((i * 173 + 40) % CANVAS_WIDTH);
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 2);
      ctx.lineTo(x + 4, GROUND_Y - 8);
      ctx.lineTo(x + 8, GROUND_Y + 2);
      ctx.closePath();
      ctx.fill();
    }

    // The forest gate: the finish line, drawn once the turkey is close.
    if (this.distanceM > ESCAPE_DISTANCE_M - 120) {
      const gateX = CANVAS_WIDTH - (ESCAPE_DISTANCE_M - this.distanceM) * PIXELS_PER_METER;
      this.drawForestGate(ctx, gateX);
    }
  }

  drawTree(ctx, x, y, scale, trunk, leaves) {
    ctx.fillStyle = trunk;
    ctx.fillRect(x - 6 * scale, y - 70 * scale, 12 * scale, 70 * scale);
    ctx.fillStyle = leaves;
    ctx.beginPath();
    ctx.arc(x, y - 92 * scale, 34 * scale, 0, Math.PI * 2);
    ctx.arc(x - 26 * scale, y - 70 * scale, 22 * scale, 0, Math.PI * 2);
    ctx.arc(x + 26 * scale, y - 70 * scale, 22 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d97b2b';
    ctx.beginPath();
    ctx.arc(x - 14 * scale, y - 100 * scale, 7 * scale, 0, Math.PI * 2);
    ctx.arc(x + 18 * scale, y - 84 * scale, 6 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  drawBarn(ctx, x, y) {
    ctx.fillStyle = '#a63a2a';
    ctx.fillRect(x, y - 150, 190, 150);
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 150);
    ctx.lineTo(x + 95, y - 210);
    ctx.lineTo(x + 202, y - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7d2a1e';
    ctx.fillRect(x + 70, y - 90, 50, 90);
    ctx.strokeStyle = '#f0d0a0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 70, y - 90);
    ctx.lineTo(x + 120, y);
    ctx.moveTo(x + 120, y - 90);
    ctx.lineTo(x + 70, y);
    ctx.stroke();
    ctx.fillStyle = '#f0d0a0';
    ctx.fillRect(x + 20, y - 130, 30, 30);
    ctx.fillRect(x + 140, y - 130, 30, 30);
  }

  drawForestGate(ctx, x) {
    ctx.fillStyle = '#2f5d23';
    ctx.fillRect(x - 8, GROUND_Y - 260, 16, 260);
    ctx.fillRect(x + 190, GROUND_Y - 260, 16, 260);
    ctx.fillStyle = '#7ee787';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOREST', x + 100, GROUND_Y - 268);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('FREEDOM!', x + 100, GROUND_Y - 240);
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x, GROUND_Y - 230);
    ctx.lineTo(x + 198, GROUND_Y - 230);
    ctx.lineTo(x + 198, GROUND_Y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}
