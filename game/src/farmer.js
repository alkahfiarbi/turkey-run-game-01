// Gobble Dash — Farmer Gus: the chaser. He runs after the turkey, speeds up
// when he is close, and when the turkey hides in the hay he stops, scratches
// his head and searches the last place he saw it. Three states: chase,
// search, and giveUp (a breather that lets the gap grow again).

import { FARMER_SPEED_BASE, FARMER_SPEED_HUNT, FARMER_START_GAP, GROUND_Y, PALETTE } from './config.js';

export class FarmerGus {
  constructor() {
    this.gap = FARMER_START_GAP;
    this.state = 'chase';
    this.stateTimer = 0;
    this.runPhase = 0;
    this.lastSeenGap = FARMER_START_GAP;
    this.spotted = false;
  }

  get x() {
    return 300 - this.gap;
  }

  reset() {
    this.gap = FARMER_START_GAP;
    this.state = 'chase';
    this.stateTimer = 0;
    this.runPhase = 0;
    this.spotted = false;
  }

  // turkeyHidden: the turkey is ducked behind a hay bale right now.
  // turkeySpeed: how fast the world scrolls (the turkey's run speed).
  // difficulty: 0..1, grows with distance.
  update(dt, turkeyHidden, turkeySpeed, difficulty) {
    this.stateTimer += dt;
    this.runPhase += dt * 11;

    if (this.state === 'search') {
      // Gus stands still, looking. The turkey can slip away.
      this.gap += turkeySpeed * dt * 0.9;
      if (this.stateTimer > 2.4) {
        this.state = 'giveUp';
        this.stateTimer = 0;
      }
      return;
    }
    if (this.state === 'giveUp') {
      this.gap += turkeySpeed * dt * 0.5;
      if (this.stateTimer > 1.2) {
        this.state = 'chase';
        this.stateTimer = 0;
      }
      return;
    }

    // Chase: Gus runs at the turkey. He is quicker when the gap is small
    // (he smells dinner) and slower when the turkey sprints away.
    if (turkeyHidden) {
      this.state = 'search';
      this.stateTimer = 0;
      this.lastSeenGap = this.gap;
      return;
    }
    const huntBoost = this.gap < 220 ? FARMER_SPEED_HUNT : FARMER_SPEED_BASE;
    const farmerSpeed = huntBoost + difficulty * 40;
    this.gap += (turkeySpeed - farmerSpeed) * dt;
    this.gap = Math.max(8, Math.min(900, this.gap));
    this.spotted = this.gap < 180;
  }

  // The turkey burst away after being caught: Gus is thrown far back.
  thrownBack() {
    this.gap = 460;
    this.state = 'giveUp';
    this.stateTimer = 0;
  }

  draw(ctx, now) {
    const x = this.x;
    if (x < -140) return; // off the left edge: nothing to draw.
    const y = GROUND_Y;
    const bob = this.state === 'chase' ? Math.abs(Math.sin(this.runPhase)) * 4 : 0;

    ctx.save();
    ctx.translate(x, y - bob);

    // Legs: blue overalls, pumping.
    const swing = this.state === 'chase' ? Math.sin(this.runPhase) * 16 : 0;
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -52);
    ctx.lineTo(-10 + swing, 0);
    ctx.moveTo(10, -52);
    ctx.lineTo(10 - swing, 0);
    ctx.stroke();

    // Body: red shirt and overall straps.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.beginPath();
    ctx.ellipse(0, -78, 30, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-22, -100, 10, 26);
    ctx.fillRect(12, -100, 10, 26);
    ctx.fillRect(-24, -82, 48, 12);

    // Arms: one pumping, one waving a carving fork at the turkey.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 8;
    const armSwing = this.state === 'chase' ? Math.sin(this.runPhase) * 12 : 4;
    ctx.beginPath();
    ctx.moveTo(-24, -92);
    ctx.lineTo(-38, -70 + armSwing);
    ctx.moveTo(24, -92);
    ctx.lineTo(40, -108);
    ctx.stroke();
    // Carving fork in the raised hand.
    ctx.strokeStyle = '#c9d4e0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(40, -108);
    ctx.lineTo(52, -128);
    ctx.moveTo(46, -118);
    ctx.lineTo(56, -136);
    ctx.moveTo(52, -120);
    ctx.lineTo(60, -134);
    ctx.stroke();

    // Head: skin, moustache, angry brows, straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, -122, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.ellipse(0, -112, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Angry eyebrows.
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, -130);
    ctx.lineTo(-3, -126);
    ctx.moveTo(12, -130);
    ctx.lineTo(3, -126);
    ctx.stroke();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(-7, -122, 2.4, 0, Math.PI * 2);
    ctx.arc(7, -122, 2.4, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(0, -138, 30, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -142, 17, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b5533c';
    ctx.fillRect(-17, -144, 34, 5);

    ctx.restore();

    // Speech: "!" when he is closing in, "?" while searching.
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    if (this.state === 'search') {
      ctx.fillStyle = '#ffe9b0';
      ctx.fillText('?', x, y - 185);
    } else if (this.spotted) {
      ctx.fillStyle = '#ff3b30';
      ctx.fillText('!', x + 34, y - 180);
    }
  }
}
