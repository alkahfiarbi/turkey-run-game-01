// Gobble Dash — hazards and pickups: the oven, the carving knife, the fence,
// the hay bale to hide in, corn to eat and the golden feather. Spawning,
// movement, collision and drawing all live here.

import {
  CANVAS_WIDTH, GROUND_Y, PALETTE, SCORE_CORN, SCORE_FEATHER,
} from './config.js';

function overlaps(aLeft, aRight, aTop, aBottom, bLeft, bRight, bTop, bBottom) {
  return aLeft < bRight && aRight > bLeft && aTop < bBottom && aBottom > bTop;
}

export class Hazards {
  constructor(random) {
    this.random = random;
    this.items = [];
    this.spawnIn = 500;
    this.spawnGap = 620;
  }

  reset() {
    this.items = [];
    this.spawnIn = 500;
  }

  // Every item carries: kind, x (world px from the turkey), y, width, height,
  // and kind-specific fields (vy for a flying knife, bob phase for corn).
  spawn(kind, x) {
    const base = { kind, x, collected: false, phase: this.random() * Math.PI * 2 };
    if (kind === 'fence') Object.assign(base, { width: 26, height: 74, y: GROUND_Y });
    if (kind === 'oven') Object.assign(base, { width: 96, height: 118, y: GROUND_Y });
    if (kind === 'knife') {
      // A carving knife sails across: low ones you jump, high ones you duck.
      const high = this.random() < 0.45;
      Object.assign(base, {
        width: 84, height: 16, high,
        y: high ? GROUND_Y - 128 : GROUND_Y - 26,
        vx: 520,
      });
    }
    if (kind === 'hay') Object.assign(base, { width: 110, height: 84, y: GROUND_Y });
    if (kind === 'corn') Object.assign(base, { width: 30, height: 44, y: GROUND_Y - 130 });
    if (kind === 'feather') Object.assign(base, { width: 34, height: 46, y: GROUND_Y - 170 });
    this.items.push(base);
  }

  // distanceM: how far the turkey has run; difficulty 0..1 grows with it.
  // speed: world scroll speed, so spawns keep their spacing.
  update(dt, distanceM, speed, difficulty) {
    this.spawnIn -= speed * dt;
    if (this.spawnIn <= 0) {
      this.spawnIn = this.spawnGap + this.random() * 260 - difficulty * 160;
      this.spawnGap = Math.max(430, 620 - difficulty * 180);
      const roll = this.random();
      const x = CANVAS_WIDTH + 80;
      if (roll < 0.2) this.spawn('fence', x);
      else if (roll < 0.36) this.spawn('oven', x);
      else if (roll < 0.56) this.spawn('knife', x);
      else if (roll < 0.7) this.spawn('hay', x);
      else if (roll < 0.92) {
        this.spawn('corn', x);
        if (this.random() < 0.5) this.spawn('corn', x + 70);
        if (this.random() < 0.3) this.spawn('corn', x + 140);
      } else this.spawn('feather', x);
      // A hay bale is often followed by a fence, so hiding has a cost.
      if (roll >= 0.56 && roll < 0.7 && this.random() < 0.6) this.spawn('fence', x + 190);
    }

    for (const item of this.items) {
      item.x -= speed * dt;
      if (item.kind === 'knife') item.x -= item.vx * dt;
      if (item.kind === 'corn' || item.kind === 'feather') item.phase += dt * 3;
    }
    this.items = this.items.filter((item) => item.x + item.width > -160);
  }

  // Returns 'hit' events for the main loop: { kind, item }.
  // turkeyBox: { left, right, top, bottom } in screen space; ducking shrinks it.
  // hayCover: set true when the turkey is ducked inside a hay bale.
  checkCollisions(turkeyBox, ducking) {
    const events = [];
    let hayCover = false;
    for (const item of this.items) {
      if (item.collected) continue;
      const left = item.x;
      const right = item.x + item.width;
      const top = item.y - item.height;
      const bottom = item.y;
      if (item.kind === 'hay') {
        if (ducking && overlaps(turkeyBox.left, turkeyBox.right, turkeyBox.top, turkeyBox.bottom, left + 8, right - 8, top, bottom)) {
          hayCover = true;
        }
        continue;
      }
      if (item.kind === 'corn' || item.kind === 'feather') {
        if (overlaps(turkeyBox.left, turkeyBox.right, turkeyBox.top, turkeyBox.bottom, left, right, top, bottom)) {
          item.collected = true;
          events.push({ kind: item.kind === 'corn' ? 'corn' : 'feather', item });
        }
        continue;
      }
      // Solid hazards: oven and fence sit on the ground, knives fly.
      // A knife only hurts if the turkey's body is in its band.
      const hit = overlaps(turkeyBox.left + 8, turkeyBox.right - 8, turkeyBox.top + 6, turkeyBox.bottom, left + 4, right - 4, top, bottom);
      if (hit) events.push({ kind: item.kind, item });
    }
    return { events, hayCover };
  }

  draw(ctx, now) {
    for (const item of this.items) {
      if (item.collected) continue;
      const x = item.x;
      const top = item.y - item.height;
      if (item.kind === 'fence') {
        ctx.fillStyle = PALETTE.fenceWood;
        ctx.fillRect(x, top, 8, item.height);
        ctx.fillRect(x + item.width - 8, top, 8, item.height);
        ctx.fillRect(x - 6, top + 12, item.width + 12, 10);
        ctx.fillRect(x - 6, top + 40, item.width + 12, 10);
      } else if (item.kind === 'oven') {
        // A squat kitchen oven, door glowing, heat shimmering above it.
        ctx.fillStyle = PALETTE.ovenBody;
        ctx.fillRect(x, top, item.width, item.height);
        ctx.fillStyle = '#2b2b38';
        ctx.fillRect(x + 6, top + 6, item.width - 12, 18);
        ctx.fillStyle = PALETTE.ovenDoor;
        const flicker = 0.75 + Math.sin(now * 9 + item.phase) * 0.25;
        ctx.globalAlpha = flicker;
        ctx.fillRect(x + 12, top + 34, item.width - 24, 52);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffd23f';
        ctx.fillRect(x + 12, top + 34, item.width - 24, 6);
        ctx.strokeStyle = '#dfe6ee';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + 14, top + 60);
        ctx.lineTo(x + item.width - 14, top + 60);
        ctx.stroke();
        ctx.fillStyle = '#ff7b2f';
        ctx.font = 'bold 13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('HOT!', x + item.width / 2, top - 8);
        // Heat wobble lines.
        ctx.strokeStyle = 'rgba(255, 123, 47, 0.6)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const hx = x + 20 + i * 28;
          ctx.beginPath();
          ctx.moveTo(hx, top - 2);
          ctx.quadraticCurveTo(hx + 6, top - 14, hx, top - 24);
          ctx.stroke();
        }
      } else if (item.kind === 'knife') {
        // A carving knife, blade first, spinning slowly as it flies.
        ctx.save();
        ctx.translate(x + item.width / 2, item.y - item.height / 2);
        ctx.rotate(Math.sin(item.phase) * 0.25);
        ctx.fillStyle = PALETTE.knifeBlade;
        ctx.beginPath();
        ctx.moveTo(-item.width / 2, -6);
        ctx.lineTo(item.width / 2 - 18, -8);
        ctx.lineTo(item.width / 2, 0);
        ctx.lineTo(item.width / 2 - 18, 8);
        ctx.lineTo(-item.width / 2, 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = PALETTE.knifeHandle;
        ctx.fillRect(-item.width / 2 - 22, -7, 24, 14);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-item.width / 2 + 4, -4, 10, 2);
        ctx.restore();
      } else if (item.kind === 'hay') {
        ctx.fillStyle = PALETTE.hay;
        ctx.beginPath();
        ctx.ellipse(x + item.width / 2, item.y - item.height / 2, item.width / 2, item.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b57f1f';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.moveTo(x + 12 + i * 18, item.y - item.height + 10);
          ctx.quadraticCurveTo(x + 16 + i * 18, item.y - item.height / 2, x + 10 + i * 18, item.y - 8);
          ctx.stroke();
        }
        ctx.fillStyle = '#7a5230';
        ctx.font = 'bold 13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('HIDE!', x + item.width / 2, top - 8);
      } else if (item.kind === 'corn') {
        const bob = Math.sin(item.phase) * 5;
        ctx.save();
        ctx.translate(x + item.width / 2, item.y - item.height / 2 + bob);
        ctx.fillStyle = PALETTE.cornYellow;
        ctx.beginPath();
        ctx.ellipse(0, 0, 13, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e0a800';
        for (let r = -1; r <= 1; r++) {
          ctx.fillRect(r * 6 - 1, -14, 2, 28);
        }
        ctx.fillStyle = '#7d8a33';
        ctx.beginPath();
        ctx.moveTo(-10, 14);
        ctx.lineTo(-16, 26);
        ctx.lineTo(-4, 20);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(10, 14);
        ctx.lineTo(16, 26);
        ctx.lineTo(4, 20);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (item.kind === 'feather') {
        const bob = Math.sin(item.phase) * 6;
        ctx.save();
        ctx.translate(x + item.width / 2, item.y - item.height / 2 + bob);
        ctx.rotate(Math.sin(item.phase * 0.7) * 0.2);
        ctx.fillStyle = PALETTE.featherGold;
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b8860b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(0, 22);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}
