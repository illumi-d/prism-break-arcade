// Prism Break — deterministic screenshot scenes. A shot URL looks like
//   game/index.html?shot=play&seed=1
// The scene is built at a fixed simulated moment, drawn once, and
// window.__shotReady is set so a headless browser knows the frame is final.
// Nothing here runs the live game loop.

import { VIEW, mulberry32 } from './config.js';
import { makeBrick, makeBall, makePowerup, makeShards, makeFloatText } from './entities.js';

// Lay out one level's bricks by hand into the world (same geometry the
// live loader uses, so the shot shows the real level).
function layBricks(world, levelIndex, rows) {
  const BRICK = { width: 64, height: 24, gapX: 8, gapY: 10, top: 86 };
  world.bricks = [];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const rowWidth = row.length * (BRICK.width + BRICK.gapX) - BRICK.gapX;
    const startX = (VIEW.width - rowWidth) / 2;
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.' || ch === '0') continue;
      world.bricks.push(makeBrick(
        c, r, Number(ch),
        startX + c * (BRICK.width + BRICK.gapX),
        BRICK.top + r * (BRICK.height + BRICK.gapY),
      ));
    }
  }
  void levelIndex;
}

export function buildShot(world, name, seed) {
  const rng = mulberry32(seed || 1);
  void rng;
  const p = world.paddle;

  if (name === 'start') {
    world.state = 'title';
    world.best = 3120;
    world.level = 1;
    world.lives = 3;
    layBricks(world, 0, [
      '11111111',
      '11111111',
      '11111111',
      '11111111',
    ]);
    return;
  }

  if (name === 'level') {
    world.state = 'levelclear';
    world.stateTimer = 2.0;
    world.level = 1;
    world.score = 4860;
    world.bricksBroken = 32;
    world.lives = 3;
    world.runTime = 148;
    world.best = 4860;
    world.mult = 3;
    world.bricks = [];
    world.shards.push(...makeShards(480, 180, '#ffd75e', 26));
    world.shards.push(...makeShards(320, 220, '#4de3ff', 18));
    world.shards.push(...makeShards(640, 220, '#ff5d7a', 18));
    return;
  }

  if (name === 'end') {
    world.state = 'over';
    world.level = 2;
    world.score = 2980;
    world.bricksBroken = 47;
    world.runTime = 211;
    world.best = 3120;
    world.mult = 2;
    world.lives = 0;
    world.bricks = [];
    layBricks(world, 1, [
      '..222222..',
      '.21111112.',
      '2111111112',
    ]);
    // A few bricks already gone, mid-level.
    world.bricks = world.bricks.filter((b, i) => i % 4 !== 0);
    return;
  }

  // Default: 'play' — a busy level-2 moment with HUD, combo and power-ups.
  world.state = 'play';
  world.level = 2;
  world.score = 2140;
  world.bricksBroken = 19;
  world.runTime = 96;
  world.best = 3120;
  world.combo = 11;
  world.mult = 3;
  world.lives = 3;
  world.banner = '';
  world.bannerTimer = 0;
  p.x = 470;
  p.y = 502;
  p.width = 168;
  p.wideTimer = 7;
  p.laserTimer = 0;

  layBricks(world, 1, [
    '..222222..',
    '.21111112.',
    '2111111112',
    '.21111112.',
    '..111111..',
  ]);
  // Some bricks already broken for a mid-level feel.
  world.bricks = world.bricks.filter((b) => !(b.row === 2 && (b.col === 4 || b.col === 5)));

  const ball = makeBall(520, 330, -1.1, 374);
  ball.stuck = false;
  const ball2 = makeBall(430, 250, -2.2, 374);
  ball2.stuck = false;
  world.balls = [ball, ball2];
  world.served = true;
  world.powerups = [
    makePowerup(300, 380, 'wide'),
    makePowerup(660, 350, 'laser'),
  ];
  world.shards.push(...makeShards(560, 130, '#ff5d7a', 12));
  world.floats.push(makeFloatText(560, 110, '+150', '#ffd75e'));
  world.floats.push(makeFloatText(300, 360, 'WIDE PADDLE!', '#4de3ff'));
}
