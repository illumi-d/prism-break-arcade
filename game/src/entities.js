// Prism Break — the things on the table: paddle, balls, bricks, falling
// power-ups, laser bolts and shard particles. Factories only; the rules
// that move them live in world.js.

import { VIEW, PADDLE, BALL, BRICK, PALETTE } from './config.js';

export function makePaddle() {
  return {
    kind: 'paddle',
    x: VIEW.width / 2,
    y: PADDLE.y,
    width: PADDLE.width,
    height: PADDLE.height,
    wideTimer: 0,
    laserTimer: 0,
    laserCooldown: 0,
    targetX: VIEW.width / 2,
  };
}

export function makeBall(x, y, angle, speed) {
  return {
    kind: 'ball',
    x, y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: BALL.radius,
    speed,
    stuck: true, // rides the paddle until the player serves
  };
}

export function makeBrick(col, row, hits, x, y) {
  const topBonus = Math.max(0, 5 - row);
  return {
    kind: 'brick',
    col, row,
    x, y,
    width: BRICK.width,
    height: BRICK.height,
    hp: hits,
    maxHp: hits,
    // Top rows pay more: 50, then +25 a row upward.
    value: 50 + topBonus * 25,
    color: hits >= 3 ? PALETTE.goldBrick : hits === 2 ? PALETTE.armoured : PALETTE.rows[row % PALETTE.rows.length],
    flash: 0,
  };
}

export function makePowerup(x, y, type) {
  return {
    kind: 'powerup',
    type, // 'wide' | 'multi' | 'laser' | 'slow' | 'life'
    x, y,
    vy: 140,
    width: 30,
    height: 16,
    life: 14,
    bob: Math.random() * Math.PI * 2,
  };
}

export function rollPowerup(x, y) {
  const r = Math.random();
  if (r < 0.3) return makePowerup(x, y, 'wide');
  if (r < 0.55) return makePowerup(x, y, 'multi');
  if (r < 0.75) return makePowerup(x, y, 'laser');
  if (r < 0.9) return makePowerup(x, y, 'slow');
  return makePowerup(x, y, 'life');
}

export function makeBolt(x, y) {
  return { kind: 'bolt', x, y, vy: -560, width: 5, height: 16, life: 1.2 };
}

export function makeShards(x, y, color, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 60 + Math.random() * 200;
    out.push({
      kind: 'shard',
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 60,
      size: 2 + Math.random() * 4,
      color,
      life: 0.5 + Math.random() * 0.4,
      maxLife: 0.9,
    });
  }
  return out;
}

export function makeFloatText(x, y, text, color) {
  return { kind: 'float', x, y, text, color, life: 0.9, maxLife: 0.9 };
}
