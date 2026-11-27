// Gobble Dash — the Turkey: the player. A plump brown bird called Pip who
// runs, jumps and ducks through the farm. Physics live here; the drawing is
// all canvas shapes, no image files.

import { CANVAS_HEIGHT, GROUND_Y, GRAVITY, JUMP_VELOCITY, PALETTE, TURKEY_X } from './config.js';

export class Turkey {
  constructor() {
    this.x = TURKEY_X;
    // y is the turkey's feet. GROUND_Y is the ground line.
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.hidden = false;
    this.runPhase = 0;
    this.invulnerableUntil = 0;
    this.squash = 0;
  }

  get bodyWidth() {
    return this.ducking ? 92 : 78;
  }

  get bodyHeight() {
    return this.ducking ? 46 : 72;
  }

  get headY() {
    return this.y - this.bodyHeight - 16;
  }

  reset() {
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.hidden = false;
    this.runPhase = 0;
    this.invulnerableUntil = 0;
  }

  jump(now) {
    if (!this.onGround) return false;
    this.vy = JUMP_VELOCITY;
    this.onGround = false;
    this.ducking = false;
    this.hidden = false;
    return true;
  }

  update(dt, now, speed) {
    if (!this.onGround) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
        this.squash = 1;
      }
    }
    this.squash = Math.max(0, this.squash - dt * 5);
    // Legs pump faster the faster the world scrolls.
    this.runPhase += dt * (6 + speed / 55);
  }

  get invulnerable() {
    return performance.now() / 1000 < this.invulnerableUntil;
  }

  grantInvulnerability(seconds) {
    this.invulnerableUntil = performance.now() / 1000 + seconds;
  }

  draw(ctx, now) {
    const blink = this.invulnerable && Math.floor(now * 12) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;

    const squashY = 1 - this.squash * 0.18;
    const squashX = 1 + this.squash * 0.12;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(squashX, squashY);

    const bodyW = this.bodyWidth;
    const bodyH = this.bodyHeight;
    const bodyTop = -bodyH;

    // Tail feathers: a fan of five ovals behind the body.
    for (let i = 0; i < 5; i++) {
      const angle = -0.9 + i * 0.45;
      ctx.save();
      ctx.translate(-bodyW / 2 + 4, bodyTop + 14);
      ctx.rotate(angle);
      ctx.fillStyle = i % 2 === 0 ? PALETTE.tailFeather : PALETTE.tailFeatherAlt;
      ctx.beginPath();
      ctx.ellipse(-16, 0, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8c07a';
      ctx.beginPath();
      ctx.ellipse(-34, 0, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body: a plump ellipse, lighter belly.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, bodyTop + bodyH / 2, bodyW / 2, bodyH / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBelly;
    ctx.beginPath();
    ctx.ellipse(6, bodyTop + bodyH / 2 + 8, bodyW / 3, bodyH / 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing, flapping gently with the run.
    const flap = this.onGround ? Math.sin(this.runPhase * 2) * 4 : -10;
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.beginPath();
    ctx.ellipse(-4, bodyTop + bodyH / 2 + flap, 22, 13, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Legs: two orange sticks pumping while running, tucked while jumping.
    ctx.strokeStyle = '#f4a259';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    if (this.onGround) {
      const swing = Math.sin(this.runPhase) * 12;
      ctx.beginPath();
      ctx.moveTo(-8, -2);
      ctx.lineTo(-8 + swing, 0);
      ctx.moveTo(8, -2);
      ctx.lineTo(8 - swing, 0);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-8, -2);
      ctx.lineTo(-4, 6);
      ctx.moveTo(8, -2);
      ctx.lineTo(12, 6);
      ctx.stroke();
    }

    // Neck and head.
    const headX = bodyW / 2 - 6;
    const headY = bodyTop - 12;
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.ellipse(headX - 6, headY + 10, 8, 14, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(headX, headY, 15, 0, Math.PI * 2);
    ctx.fill();

    // Beak, wattle and eye.
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(headX + 10, headY - 2);
    ctx.lineTo(headX + 26, headY + 3);
    ctx.lineTo(headX + 10, headY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(headX + 8, headY + 12, 4, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(headX + 5, headY - 4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(headX + 6, headY - 5, 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.globalAlpha = 1;

    // Hidden hint: a little "shhh" puff when tucked behind hay.
    if (this.hidden) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('shhh…', this.x + 60, this.y - 110);
    }
  }
}
