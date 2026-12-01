// Prism Break — the game itself: states, levels, ball physics, brick
// collisions, power-ups, scoring and combos. Rendering lives in render.js;
// this file only moves numbers around.

import { VIEW, PADDLE, BALL, BRICK, RULES, LEVELS, clamp } from './config.js';
import { makePaddle, makeBall, makeBrick, makePowerup, rollPowerup, makeBolt, makeShards, makeFloatText } from './entities.js';

export const BEST_KEY = 'prism-break-best';

export function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    if (score > loadBest()) window.localStorage.setItem(BEST_KEY, String(score));
  } catch { /* best score just does not persist */ }
}

export class World {
  constructor(sound) {
    this.sound = sound;
    this.state = 'title'; // title | play | pause | levelclear | victory | over
    this.best = loadBest();
    this.time = 0;
    this.shake = 0;
    this.stateTimer = 0;
    this.resetRun();
    this.stars = [];
    for (let i = 0; i < 70; i++) {
      this.stars.push({
        x: Math.random() * VIEW.width,
        y: Math.random() * VIEW.height,
        r: 0.5 + Math.random() * 1.3,
        tw: Math.random() * Math.PI * 2,
      });
    }
  }

  resetRun() {
    this.paddle = makePaddle();
    this.balls = [];
    this.bricks = [];
    this.powerups = [];
    this.bolts = [];
    this.shards = [];
    this.floats = [];
    this.score = 0;
    this.bricksBroken = 0;
    this.level = 1;
    this.lives = RULES.lives;
    this.combo = 0;
    this.mult = 1;
    this.runTime = 0;
    this.slowTimer = 0;
    this.served = false;
    this.banner = '';
    this.bannerTimer = 0;
  }

  ballSpeed() {
    const base = BALL.baseSpeed + BALL.speedPerLevel * (this.level - 1);
    const slowed = this.slowTimer > 0 ? RULES.slowFactor : 1;
    return Math.min(BALL.maxSpeed, base * slowed);
  }

  loadLevel(n) {
    const def = LEVELS[n - 1];
    this.level = n;
    this.bricks = [];
    this.powerups = [];
    this.bolts = [];
    this.balls = [];
    this.combo = 0;
    this.mult = 1;
    this.slowTimer = 0;
    for (let r = 0; r < def.rows.length; r++) {
      const row = def.rows[r];
      const rowWidth = row.length * (BRICK.width + BRICK.gapX) - BRICK.gapX;
      const startX = (VIEW.width - rowWidth) / 2;
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || ch === '0') continue;
        const hits = Number(ch);
        this.bricks.push(makeBrick(
          c, r, hits,
          startX + c * (BRICK.width + BRICK.gapX),
          BRICK.top + r * (BRICK.height + BRICK.gapY),
        ));
      }
    }
    this.serveBall();
    this.banner = `LEVEL ${n} — ${def.name}`;
    this.bannerTimer = 2.2;
  }

  serveBall() {
    const speed = this.ballSpeed();
    const b = makeBall(this.paddle.x, this.paddle.y - BALL.radius - 2, -Math.PI / 2 - 0.25, speed);
    b.stuck = true;
    this.balls.push(b);
    this.served = false;
  }

  launchBall() {
    for (const b of this.balls) {
      if (b.stuck) {
        b.stuck = false;
        // A little sideways english so no serve is ever perfectly vertical.
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 0.7;
        const sp = this.ballSpeed();
        b.vx = Math.cos(ang) * sp;
        b.vy = Math.sin(ang) * sp;
        b.speed = sp;
      }
    }
    this.served = true;
  }

  startGame() {
    this.resetRun();
    this.state = 'play';
    this.loadLevel(1);
    this.sound.level();
  }

  addScore(base, x, y) {
    const gained = base * this.mult;
    this.score += gained;
    this.floats.push(makeFloatText(x, y, `+${gained}`, this.mult > 1 ? '#ffd75e' : '#f4f1ff'));
  }

  bumpCombo() {
    this.combo += 1;
    this.mult = Math.min(RULES.maxMult, 1 + Math.floor(this.combo / 5));
  }

  resetCombo() {
    this.combo = 0;
    this.mult = 1;
  }

  breakBrick(brick, index) {
    brick.hp -= 1;
    brick.flash = 1;
    if (brick.hp > 0) {
      this.sound.crack();
      this.shards.push(...makeShards(brick.x + brick.width / 2, brick.y + brick.height / 2, '#c9d2e8', 5));
      return;
    }
    this.bricks.splice(index, 1);
    this.bricksBroken += 1;
    this.bumpCombo();
    this.addScore(brick.value, brick.x + brick.width / 2, brick.y);
    this.shards.push(...makeShards(brick.x + brick.width / 2, brick.y + brick.height / 2, brick.color, 14));
    this.sound.brick(this.combo);
    if (Math.random() < RULES.dropChance) {
      const drop = rollPowerup(brick.x + brick.width / 2, brick.y + brick.height);
      this.powerups.push(drop);
    }
    if (this.bricks.length === 0) this.clearLevel();
  }

  clearLevel() {
    const bonus = RULES.levelBonus * this.level + this.lives * 100;
    this.score += bonus;
    this.floats.push(makeFloatText(VIEW.width / 2, 260, `LEVEL BONUS +${bonus}`, '#ffd75e'));
    this.sound.level();
    if (this.level >= RULES.levels) {
      this.state = 'victory';
      saveBest(this.score);
      this.best = Math.max(this.best, this.score);
      this.sound.victory();
    } else {
      this.state = 'levelclear';
      this.stateTimer = 2.4;
    }
  }

  loseBall() {
    this.lives -= 1;
    this.shake = 12;
    this.sound.lose();
    this.resetCombo();
    if (this.lives <= 0) {
      this.state = 'over';
      saveBest(this.score);
      this.best = Math.max(this.best, this.score);
      this.sound.gameOver();
      return;
    }
    this.serveBall();
  }

  applyPowerup(type) {
    const p = this.paddle;
    if (type === 'wide') {
      p.wideTimer = PADDLE.wideTime;
      p.width = PADDLE.wideWidth;
      this.floats.push(makeFloatText(p.x, p.y - 30, 'WIDE PADDLE!', '#4de3ff'));
    } else if (type === 'multi') {
      const src = this.balls.find((b) => !b.stuck) || this.balls[0];
      if (src) {
        for (const off of [-0.5, 0.5]) {
          const nb = makeBall(src.x, src.y, Math.atan2(src.vy, src.vx) + off, this.ballSpeed());
          nb.stuck = false;
          this.balls.push(nb);
        }
      }
      this.floats.push(makeFloatText(p.x, p.y - 30, 'MULTI-BALL!', '#ffd75e'));
    } else if (type === 'laser') {
      p.laserTimer = RULES.laserTime;
      this.floats.push(makeFloatText(p.x, p.y - 30, 'LASER ARMED!', '#ff5d7a'));
    } else if (type === 'slow') {
      this.slowTimer = RULES.slowTime;
      this.floats.push(makeFloatText(p.x, p.y - 30, 'SLOW BALL', '#7dffb0'));
    } else if (type === 'life') {
      this.lives = Math.min(RULES.maxLives, this.lives + 1);
      this.floats.push(makeFloatText(p.x, p.y - 30, '+1 BALL', '#7dffb0'));
    }
    this.sound.power();
  }

  update(dt, input) {
    this.time += dt;
    for (const s of this.stars) s.tw += dt * 2;
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 32);
    this.updateShards(dt);

    if (this.state === 'title') return;
    if (this.state === 'levelclear') {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        this.state = 'play';
        this.loadLevel(this.level + 1);
      }
      return;
    }
    if (this.state !== 'play') return;

    this.runTime += dt;
    if (this.slowTimer > 0) this.slowTimer -= dt;
    const p = this.paddle;
    if (p.wideTimer > 0) {
      p.wideTimer -= dt;
      if (p.wideTimer <= 0) p.width = PADDLE.width;
    }
    if (p.laserTimer > 0) p.laserTimer -= dt;
    if (p.laserCooldown > 0) p.laserCooldown -= dt;

    // --- paddle: mouse leads, arrows nudge ---
    if (input.mouseSeen) {
      p.targetX = input.mouseX;
      p.x += (p.targetX - p.x) * Math.min(1, dt * 22);
    }
    p.x += input.keyDirection() * PADDLE.speed * dt;
    p.x = clamp(p.x, p.width / 2 + 6, VIEW.width - p.width / 2 - 6);

    // --- laser fire ---
    if (p.laserTimer > 0 && (input.wasPressed(' ') || input.mouseDown) && p.laserCooldown <= 0) {
      p.laserCooldown = 0.28;
      this.bolts.push(makeBolt(p.x - p.width / 4, p.y - 10));
      this.bolts.push(makeBolt(p.x + p.width / 4, p.y - 10));
      this.sound.laser();
    }

    // --- serve ---
    if (!this.served && (input.wasPressed(' ') || input.wasPressed('enter') || input.mouseDown)) {
      this.launchBall();
    }

    this.updateBalls(dt);
    this.updateBolts(dt);
    this.updatePowerups(dt);
  }

  updateBalls(dt) {
    const p = this.paddle;
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      if (b.stuck) {
        b.x = p.x;
        b.y = p.y - b.radius - 2;
        continue;
      }
      // Keep the speed honest even after slow expires.
      const want = this.ballSpeed();
      const cur = Math.hypot(b.vx, b.vy) || 1;
      b.vx = (b.vx / cur) * want;
      b.vy = (b.vy / cur) * want;

      // Sub-step so a fast ball never tunnels through a brick.
      const steps = Math.ceil((want * dt) / 6);
      for (let s = 0; s < steps; s++) {
        b.x += (b.vx * dt) / steps;
        b.y += (b.vy * dt) / steps;
        this.collideBall(b);
        if (b.dead) break;
      }
      if (b.dead) { this.balls.splice(i, 1); continue; }

      if (b.x - b.radius < 0) { b.x = b.radius; b.vx = Math.abs(b.vx); this.sound.wall(); }
      if (b.x + b.radius > VIEW.width) { b.x = VIEW.width - b.radius; b.vx = -Math.abs(b.vx); this.sound.wall(); }
      if (b.y - b.radius < 0) { b.y = b.radius; b.vy = Math.abs(b.vy); this.sound.wall(); }

      // Paddle bounce: angle depends on where the ball lands on the paddle.
      if (b.vy > 0 && b.y + b.radius >= p.y - p.height / 2 && b.y - b.radius <= p.y + p.height / 2
        && b.x >= p.x - p.width / 2 - b.radius && b.x <= p.x + p.width / 2 + b.radius) {
        const rel = clamp((b.x - p.x) / (p.width / 2), -1, 1);
        const ang = -Math.PI / 2 + rel * 1.05;
        const sp = this.ballSpeed();
        b.vx = Math.cos(ang) * sp;
        b.vy = Math.sin(ang) * sp;
        b.y = p.y - p.height / 2 - b.radius;
        this.resetCombo();
        this.sound.paddle();
      }

      // Fell past the paddle.
      if (b.y - b.radius > VIEW.height + 10) {
        this.balls.splice(i, 1);
        if (this.balls.length === 0) this.loseBall();
      }
    }
  }

  collideBall(b) {
    // Bricks: resolve the shallowest penetration axis so the bounce reads.
    for (let j = this.bricks.length - 1; j >= 0; j--) {
      const br = this.bricks[j];
      const nx = clamp(b.x, br.x, br.x + br.width);
      const ny = clamp(b.y, br.y, br.y + br.height);
      const dx = b.x - nx;
      const dy = b.y - ny;
      if (dx * dx + dy * dy > b.radius * b.radius) continue;
      const overlapX = b.radius - Math.abs(dx);
      const overlapY = b.radius - Math.abs(dy);
      if (overlapX < overlapY) {
        b.vx = dx >= 0 ? Math.abs(b.vx) : -Math.abs(b.vx);
        b.x += dx >= 0 ? overlapX : -overlapX;
      } else {
        b.vy = dy >= 0 ? Math.abs(b.vy) : -Math.abs(b.vy);
        b.y += dy >= 0 ? overlapY : -overlapY;
      }
      this.breakBrick(br, j);
      return; // one brick per sub-step keeps the bounce fair
    }
  }

  updateBolts(dt) {
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const bolt = this.bolts[i];
      bolt.y += bolt.vy * dt;
      bolt.life -= dt;
      if (bolt.life <= 0 || bolt.y < 0) { this.bolts.splice(i, 1); continue; }
      for (let j = this.bricks.length - 1; j >= 0; j--) {
        const br = this.bricks[j];
        if (bolt.x >= br.x - 3 && bolt.x <= br.x + br.width + 3 && bolt.y >= br.y && bolt.y <= br.y + br.height) {
          this.bolts.splice(i, 1);
          this.breakBrick(br, j);
          break;
        }
      }
    }
  }

  updatePowerups(dt) {
    const p = this.paddle;
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pu = this.powerups[i];
      pu.y += pu.vy * dt;
      pu.bob += dt * 5;
      pu.life -= dt;
      if (pu.life <= 0 || pu.y > VIEW.height + 20) { this.powerups.splice(i, 1); continue; }
      if (pu.y + pu.height / 2 >= p.y - p.height / 2 && pu.y - pu.height / 2 <= p.y + p.height / 2
        && pu.x >= p.x - p.width / 2 - pu.width / 2 && pu.x <= p.x + p.width / 2 + pu.width / 2) {
        this.powerups.splice(i, 1);
        this.applyPowerup(pu.type);
      }
    }
  }

  updateShards(dt) {
    for (let i = this.shards.length - 1; i >= 0; i--) {
      const s = this.shards[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 320 * dt;
      s.life -= dt;
      if (s.life <= 0) this.shards.splice(i, 1);
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.y -= 32 * dt;
      f.life -= dt;
      if (f.life <= 0) this.floats.splice(i, 1);
    }
    for (const br of this.bricks) {
      if (br.flash > 0) br.flash = Math.max(0, br.flash - dt * 5);
    }
  }
}
