// Gobble Dash — configuration: canvas, physics, stages, palette, tuning.
// One clear job: every number the rest of the game reads lives here.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 300;
export const GRAVITY = 2400;
export const JUMP_VELOCITY = -980;
export const PIXELS_PER_METER = 40;
export const ESCAPE_DISTANCE_M = 1000;
export const START_LIVES = 3;
export const INVULNERABLE_SECONDS = 2.0;
export const FARMER_CATCH_GAP = 26;

// Run speeds in world pixels per second.
export const SPEED_BASE = 270;
export const SPEED_SPRINT = 395;
export const SPEED_SLOW = 165;

// The farmer's chase speed. He is a little slower than a sprinting turkey and a
// little faster than a strolling one, so the player must keep moving.
export const FARMER_SPEED_BASE = 285;
export const FARMER_SPEED_HUNT = 330;

// How far behind the turkey the farmer starts, in pixels.
export const FARMER_START_GAP = 430;

// Points.
export const SCORE_CORN = 10;
export const SCORE_FEATHER = 50;
export const SCORE_PER_METER = 1;

// Stages of the escape, by distance in metres.
export const STAGES = [
  { from: 0, to: 300, name: 'The Farmyard', skyTop: '#f7b267', skyBottom: '#f4845f', ground: '#7a5230', grass: '#8a9a3b' },
  { from: 300, to: 600, name: 'The Farmhouse', skyTop: '#e07a5f', skyBottom: '#b5533c', ground: '#6e4526', grass: '#7d8a33' },
  { from: 600, to: 1000, name: 'The Kitchen', skyTop: '#c96f4a', skyBottom: '#8d3b2f', ground: '#5d3a22', grass: '#6f7d2c' },
];

// Autumn palette used by every drawing file.
export const PALETTE = {
  turkeyBody: '#8b5a2b',
  turkeyBelly: '#c98a4b',
  turkeyWing: '#6f4520',
  turkeyHead: '#a06a35',
  turkeyBeak: '#f4a259',
  turkeyWattle: '#c0392b',
  tailFeather: '#b4762e',
  tailFeatherAlt: '#7d4e1d',
  farmerShirt: '#c0392b',
  farmerOveralls: '#2e5fa3',
  farmerSkin: '#f0c08a',
  farmerHat: '#e8d27a',
  ovenBody: '#3d3d4d',
  ovenDoor: '#ff7b2f',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#5b2d1e',
  cornYellow: '#ffd23f',
  featherGold: '#ffd700',
  hay: '#e0aa3e',
  fenceWood: '#8a5a2b',
  hudPanel: 'rgba(40, 20, 8, 0.72)',
  hudText: '#ffe9b0',
  alertRed: '#ff3b30',
  goodGreen: '#7ee787',
};

// mulberry32: a tiny deterministic RNG so screenshots are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
