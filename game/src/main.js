// Gobble Dash — the Game: the loop, the states and the wiring.
// States: title → play → caught | escaped. One update per animation frame,
// one draw per frame, and a fixed shot mode (?shot=…) that freezes a scene
// for screenshots.

import {
  CANVAS_HEIGHT, CANVAS_WIDTH, ESCAPE_DISTANCE_M, GROUND_Y, INVULNERABLE_SECONDS,
  SCORE_CORN, SCORE_FEATHER, SCORE_PER_METER, SPEED_BASE, SPEED_SLOW, SPEED_SPRINT,
  START_LIVES, mulberry32,
} from './config.js';
import { SoundBank } from './audio.js';
import { KeyboardMouse } from './input.js';
import { Turkey } from './turkey.js';
import { FarmerGus } from './farmer.js';
import { Hazards } from './hazards.js';
import { World } from './world.js';
import { Renderer, RESTART_BUTTON, START_BUTTON } from './render.js';
import { applyShot } from './shots.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new KeyboardMouse(canvas);
    this.sounds = new SoundBank();
    this.random = mulberry32(20261127);
    this.world = new World(this.random);
    this.turkey = new Turkey();
    this.farmer = new FarmerGus();
    this.hazards = new Hazards(this.random);
    this.renderer = new Renderer();

    this.state = 'title';
    this.score = 0;    this.lives = START_LIVES;
    this.cornEaten = 0;
    this.bestScore = 0;
    this.speed = SPEED_BASE;
    this.shotMode = false;
    this.lastTime = 0;
    this.distanceScore = 0;

    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) {
      this.shotMode = applyShot(this, shot);
    }

    window.addEventListener('keydown', (event) => {
      if (event.code === 'KeyM') {
        const muted = this.sounds.toggleMute();
        this.mutedNote = muted ? 'Sound off (M to turn on)' : '';
        this.mutedUntil = performance.now() + 1500;
      }
    });
  }

  // How far behind the turkey Farmer Gus is, in pixels (the HUD reads it).
  get farmerGap() {
    return this.farmer.gap;
  }

  startRun() {
    this.world.reset();
    this.turkey.reset();
    this.farmer.reset();
    this.hazards.reset();
    this.score = 0;
    this.lives = START_LIVES;
    this.cornEaten = 0;
    this.distanceScore = 0;
    this.speed = SPEED_BASE;
    this.state = 'play';
    this.sounds.ensureContext();
    this.sounds.gobble();
  }

  loseLife(reason) {
    if (this.turkey.invulnerable || this.state !== 'play') return;
    this.lives -= 1;
    this.sounds.squawk();
    this.turkey.grantInvulnerability(INVULNERABLE_SECONDS);
    if (reason === 'caught') {
      // Gus grabs the turkey, then Pip bursts free and sprints ahead.
      this.farmer.thrownBack();
      this.speed = SPEED_SPRINT;
    }
    if (this.lives <= 0) {
      this.state = 'caught';
      this.bestScore = Math.max(this.bestScore, this.score);
      this.sounds.caughtSting();
    }
  }

  update(dt, now) {
    if (this.state !== 'play') return;

    // Speed: sprint with →, stroll with ←, steady otherwise.
    if (this.input.moveRight) this.speed = SPEED_SPRINT;
    else if (this.input.moveLeft) this.speed = SPEED_SLOW;
    else this.speed = SPEED_BASE;

    // Jump: keyboard or a click anywhere on the play field.
    if (this.input.jumpPressed || this.input.jumpClicked) {
      if (this.turkey.jump(now)) this.sounds.jump();
      this.input.consumeClick();
    }
    this.turkey.ducking = this.input.duck && this.turkey.onGround;

    this.turkey.update(dt, now, this.speed);
    this.world.update(dt, this.speed);
    this.hazards.update(dt, this.world.distanceM, this.speed, this.world.difficulty);

    // Distance score: one point per metre, banked as the turkey runs.
    const wholeMeters = Math.floor(this.world.distanceM);
    if (wholeMeters > this.distanceScore) {
      this.score += (wholeMeters - this.distanceScore) * SCORE_PER_METER;
      this.distanceScore = wholeMeters;
    }

    // Collisions.
    const turkeyBox = {
      left: this.turkey.x - this.turkey.bodyWidth / 2,
      right: this.turkey.x + this.turkey.bodyWidth / 2,
      top: this.turkey.y - this.turkey.bodyHeight - 16,
      bottom: this.turkey.y,
    };
    const { events, hayCover } = this.hazards.checkCollisions(turkeyBox, this.turkey.ducking);
    this.turkey.hidden = hayCover;
    for (const event of events) {
      if (event.kind === 'corn') {
        this.score += SCORE_CORN;
        this.cornEaten += 1;
        this.sounds.pickup();
      } else if (event.kind === 'feather') {
        this.score += SCORE_FEATHER;
        this.sounds.feather();
      } else if (event.kind === 'oven') {
        this.loseLife('oven');
      } else if (event.kind === 'knife') {
        this.loseLife('knife');
      } else if (event.kind === 'fence') {
        // Tripping on a fence: no life lost, but Gus gains on the turkey.
        if (!this.turkey.invulnerable) {
          this.farmer.gap = Math.max(30, this.farmer.gap - 130);
          this.turkey.grantInvulnerability(0.8);
          this.sounds.squawk();
        }
      }
      if (event.kind === 'oven' || event.kind === 'knife' || event.kind === 'fence') {
        // A hit obstacle is spent so it cannot hit twice in one pass.
        event.item.collected = true;
      }
    }

    // The farmer chases, searches when the turkey hides, and catches.
    const wasSpotted = this.farmer.spotted;
    this.farmer.update(dt, this.turkey.hidden, this.speed, this.world.difficulty);
    if (this.farmer.spotted && !wasSpotted) this.sounds.spotted();
    if (this.farmer.gap <= 30 && this.state === 'play') {
      this.loseLife('caught');
    }

    // The forest gate: 1000 metres and Pip is free.
    if (this.world.escaped) {
      this.state = 'escaped';
      this.bestScore = Math.max(this.bestScore, this.score);
      this.sounds.escapeFanfare();
    }
  }

  handleMenus() {
    const click = this.input.click && !this.input.clickConsumed ? this.input.click : null;
    if (this.state === 'title') {
      if (this.input.wasPressed('Enter', 'Space') || (click && KeyboardMouse.pointInRect(click, START_BUTTON))) {
        this.sounds.click();
        this.startRun();
        this.input.consumeClick();
      } else if (click) {
        // A click anywhere else on the title screen also starts the run.
        this.sounds.click();
        this.startRun();
        this.input.consumeClick();
      }
    } else if (this.state === 'caught' || this.state === 'escaped') {
      if (this.input.wasPressed('KeyR', 'Enter', 'Space') || (click && KeyboardMouse.pointInRect(click, RESTART_BUTTON))) {
        this.sounds.click();
        this.startRun();
        this.input.consumeClick();
      }
    }
  }

  draw(now) {
    const ctx = this.ctx;
    this.world.draw(ctx, now);
    this.hazards.draw(ctx, now);
    this.farmer.draw(ctx, now);
    this.turkey.draw(ctx, now);

    if (this.state === 'play') {
      this.renderer.drawHUD(ctx, this);
    } else if (this.state === 'title') {
      this.renderer.drawTitle(ctx, now);
    } else {
      this.renderer.drawEnd(ctx, this);
    }

    if (this.mutedUntil && performance.now() < this.mutedUntil) {
      ctx.fillStyle = '#ffe9b0';
      ctx.font = '18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.mutedNote, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 90);
    }
  }

  frame = (time) => {
    const now = time / 1000;
    const dt = Math.min(0.05, this.lastTime ? (time - this.lastTime) / 1000 : 0.016);
    this.lastTime = time;
    if (!this.shotMode) {
      this.handleMenus();
      this.update(dt, now);
    }
    this.draw(now);
    this.input.endFrame();
    if (!this.shotMode) requestAnimationFrame(this.frame);
  };

  run() {
    if (this.shotMode) {
      // A frozen scene: one draw, no loop, so the screenshot is stable.
      this.draw(1.5);
      return;
    }
    requestAnimationFrame(this.frame);
  }
}

const canvas = document.getElementById('game');
const game = new Game(canvas);
// A handle for play-testing: the page's own state, readable from the console.
window.__game = game;
game.run();
