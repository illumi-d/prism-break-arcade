// Prism Break — everything the player sees. Canvas 2D only, no images:
// the art is drawn shapes, gradients and glow, so the game has no assets
// to load and its screenshots are renders of this file's code.

import { VIEW, PALETTE, PADDLE, BRICK } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const POWERUP_STYLE = {
  wide: { label: 'W', color: '#4de3ff' },
  multi: { label: 'M', color: '#ffd75e' },
  laser: { label: 'L', color: '#ff5d7a' },
  slow: { label: 'S', color: '#7dffb0' },
  life: { label: '+', color: '#ff8fb0' },
};

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  draw(world) {
    const ctx = this.ctx;
    ctx.save();
    if (world.shake > 0.5) {
      ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
    }
    this.drawBackground(world);
    this.drawBricks(world);
    this.drawPowerups(world);
    this.drawBolts(world);
    this.drawPaddle(world);
    this.drawBalls(world);
    this.drawShards(world);
    this.drawFloats(world);
    ctx.restore();

    if (world.state === 'play' || world.state === 'pause' || world.state === 'levelclear') this.drawHud(world);
    if (world.bannerTimer > 0 && world.state === 'play') this.drawBanner(world);
    if (world.state === 'title') this.drawTitle(world);
    if (world.state === 'pause') this.drawPause();
    if (world.state === 'levelclear') this.drawLevelClear(world);
    if (world.state === 'victory') this.drawEnd(world, true);
    if (world.state === 'over') this.drawEnd(world, false);
  }

  drawBackground(world) {
    const ctx = this.ctx;
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    g.addColorStop(0, PALETTE.bgTop);
    g.addColorStop(1, PALETTE.bgBottom);
    ctx.fillStyle = g;
    ctx.fillRect(-20, -20, VIEW.width + 40, VIEW.height + 40);

    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= VIEW.width; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, VIEW.height); ctx.stroke();
    }
    for (let y = 0; y <= VIEW.height; y += 48) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke();
    }
    for (const s of world.stars) {
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(s.tw));
      ctx.fillStyle = '#cfd6ff';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // A soft prism arc at the top, the game's namesake.
    const arc = ctx.createRadialGradient(VIEW.width / 2, -140, 40, VIEW.width / 2, -140, 420);
    arc.addColorStop(0, 'rgba(179, 136, 255, 0.28)');
    arc.addColorStop(1, 'rgba(179, 136, 255, 0)');
    ctx.fillStyle = arc;
    ctx.fillRect(0, 0, VIEW.width, 300);
  }

  drawBricks(world) {
    const ctx = this.ctx;
    for (const br of world.bricks) {
      ctx.save();
      if (br.flash > 0) ctx.globalAlpha = 0.6 + 0.4 * br.flash;
      const grad = ctx.createLinearGradient(br.x, br.y, br.x, br.y + br.height);
      grad.addColorStop(0, br.color);
      grad.addColorStop(1, '#0b0d24');
      ctx.fillStyle = grad;
      ctx.shadowColor = br.color;
      ctx.shadowBlur = 8;
      roundRect(ctx, br.x, br.y, br.width, br.height, 5);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Hits left, as pips on armoured and gold bricks.
      if (br.maxHp > 1) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        for (let i = 0; i < br.hp; i++) {
          ctx.beginPath();
          ctx.arc(br.x + br.width / 2 - (br.hp - 1) * 7 + i * 14, br.y + br.height / 2, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  drawPaddle(world) {
    const ctx = this.ctx;
    const p = world.paddle;
    const grad = ctx.createLinearGradient(p.x - p.width / 2, 0, p.x + p.width / 2, 0);
    grad.addColorStop(0, '#4de3ff');
    grad.addColorStop(0.5, '#e8fbff');
    grad.addColorStop(1, '#b388ff');
    ctx.fillStyle = grad;
    ctx.shadowColor = '#4de3ff';
    ctx.shadowBlur = 14;
    roundRect(ctx, p.x - p.width / 2, p.y - p.height / 2, p.width, p.height, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
    if (p.laserTimer > 0) {
      ctx.fillStyle = '#ff5d7a';
      ctx.fillRect(p.x - p.width / 4 - 2, p.y - p.height / 2 - 8, 4, 8);
      ctx.fillRect(p.x + p.width / 4 - 2, p.y - p.height / 2 - 8, 4, 8);
    }
  }

  drawBalls(world) {
    const ctx = this.ctx;
    for (const b of world.balls) {
      const glow = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, 18);
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      glow.addColorStop(0.4, 'rgba(255, 215, 94, 0.55)');
      glow.addColorStop(1, 'rgba(255, 215, 94, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(b.x, b.y, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff8e0';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(b.x, b.y, b.radius * 0.55, 0, Math.PI * 2); ctx.fill();
    }
    // "Click to serve" hint under a stuck ball.
    if (world.state === 'play' && world.balls.some((b) => b.stuck)) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText('CLICK OR PRESS SPACE TO SERVE', VIEW.width / 2, 440);
    }
  }

  drawPowerups(world) {
    const ctx = this.ctx;
    for (const pu of world.powerups) {
      const st = POWERUP_STYLE[pu.type];
      const bobY = pu.y + Math.sin(pu.bob) * 2;
      ctx.fillStyle = 'rgba(7, 8, 22, 0.85)';
      ctx.strokeStyle = st.color;
      ctx.lineWidth = 2;
      ctx.shadowColor = st.color;
      ctx.shadowBlur = 10;
      roundRect(ctx, pu.x - pu.width / 2, bobY - pu.height / 2, pu.width, pu.height, 8);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = st.color;
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(st.label, pu.x, bobY + 5);
    }
  }

  drawBolts(world) {
    const ctx = this.ctx;
    ctx.fillStyle = '#ff8fa3';
    ctx.shadowColor = '#ff5d7a';
    ctx.shadowBlur = 10;
    for (const bolt of world.bolts) {
      roundRect(ctx, bolt.x - bolt.width / 2, bolt.y, bolt.width, bolt.height, 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  drawShards(world) {
    const ctx = this.ctx;
    for (const s of world.shards) {
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    }
    ctx.globalAlpha = 1;
  }

  drawFloats(world) {
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    for (const f of world.floats) {
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  drawHud(world) {
    const ctx = this.ctx;
    const p = world.paddle;
    ctx.textAlign = 'left';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(`SCORE ${world.score}`, 18, 34);
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(`LEVEL ${world.level} / 3  •  BEST ${world.best}`, 18, 58);

    // Balls left, as glowing dots top right.
    for (let i = 0; i < world.lives; i++) {
      ctx.fillStyle = '#ffd75e';
      ctx.shadowColor = '#ffb347';
      ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(VIEW.width - 28 - i * 26, 26, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;

    ctx.textAlign = 'right';
    if (world.mult > 1) {
      ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(`COMBO x${world.mult}`, VIEW.width - 18, 62);
    }
    let line = 84;
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    if (p.laserTimer > 0) {
      ctx.fillStyle = '#ff5d7a';
      ctx.fillText(`LASER ${Math.ceil(p.laserTimer)}s`, VIEW.width - 18, line);
      line += 20;
    }
    if (p.wideTimer > 0) {
      ctx.fillStyle = PALETTE.cyan;
      ctx.fillText(`WIDE ${Math.ceil(p.wideTimer)}s`, VIEW.width - 18, line);
      line += 20;
    }
    if (world.slowTimer > 0) {
      ctx.fillStyle = PALETTE.mint;
      ctx.fillText(`SLOW ${Math.ceil(world.slowTimer)}s`, VIEW.width - 18, line);
    }
    // Bricks left, bottom right.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.dim;
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText(`BRICKS LEFT: ${world.bricks.length}`, VIEW.width - 18, VIEW.height - 16);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('Move: mouse / arrows  •  Space: serve + laser  •  P pause  •  M mute', 18, VIEW.height - 16);
  }

  drawBanner(world) {
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    ctx.font = 'bold 32px "Trebuchet MS", sans-serif';
    ctx.globalAlpha = Math.min(1, world.bannerTimer);
    ctx.fillStyle = PALETTE.gold;
    ctx.shadowColor = '#b388ff';
    ctx.shadowBlur = 16;
    ctx.fillText(world.banner, VIEW.width / 2, 330);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  panel(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(7, 8, 22, 0.84)';
    ctx.strokeStyle = 'rgba(77, 227, 255, 0.55)';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();
  }

  drawTitle(world) {
    const ctx = this.ctx;
    this.panel(ctx, 180, 72, 600, 396);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4de3ff';
    ctx.shadowColor = '#4de3ff';
    ctx.shadowBlur = 20;
    ctx.font = 'bold 54px "Trebuchet MS", sans-serif';
    ctx.fillText('PRISM BREAK', VIEW.width / 2, 152);
    ctx.shadowBlur = 0;
    ctx.font = '17px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('Shatter the Light', VIEW.width / 2, 184);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.fillText('A prism fell from the sky and scattered into a hundred', VIEW.width / 2, 220);
    ctx.fillText('glowing bricks. Break them all — three levels, no mercy —', VIEW.width / 2, 242);
    ctx.fillText('and put the light back together.', VIEW.width / 2, 264);
    ctx.fillStyle = PALETTE.cyan;
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.fillText('W — wide paddle   M — multi-ball   L — laser   S — slow   + — extra ball', VIEW.width / 2, 302);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.fillText('Mouse or arrows move  •  Space serves and fires the laser', VIEW.width / 2, 332);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillText('CLICK OR PRESS ENTER TO PLAY', VIEW.width / 2, 384);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '14px "Trebuchet MS", sans-serif';
    ctx.fillText(world.best > 0 ? `Best score: ${world.best}` : 'No best score yet — set the first one.', VIEW.width / 2, 420);
  }

  drawPause() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(7, 8, 22, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 40px "Trebuchet MS", sans-serif';
    ctx.fillText('PAUSED', VIEW.width / 2, 260);
    ctx.font = '16px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('Press P to resume  •  R to restart', VIEW.width / 2, 296);
  }

  drawLevelClear(world) {
    const ctx = this.ctx;
    this.panel(ctx, 230, 150, 500, 240);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.shadowColor = PALETTE.gold;
    ctx.shadowBlur = 16;
    ctx.font = 'bold 38px "Trebuchet MS", sans-serif';
    ctx.fillText(`LEVEL ${world.level} CLEAR!`, VIEW.width / 2, 232);
    ctx.shadowBlur = 0;
    ctx.font = '18px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(`Score: ${world.score}   •   Balls left: ${world.lives}`, VIEW.width / 2, 276);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '15px "Trebuchet MS", sans-serif';
    ctx.fillText('Next level coming up…', VIEW.width / 2, 312);
  }

  drawEnd(world, won) {
    const ctx = this.ctx;
    this.panel(ctx, 210, 92, 540, 356);
    ctx.textAlign = 'center';
    if (won) {
      ctx.fillStyle = PALETTE.gold;
      ctx.shadowColor = '#b388ff';
      ctx.shadowBlur = 18;
      ctx.font = 'bold 38px "Trebuchet MS", sans-serif';
      ctx.fillText('THE LIGHT IS WHOLE!', VIEW.width / 2, 168);
      ctx.shadowBlur = 0;
      ctx.font = '18px "Trebuchet MS", sans-serif';
      ctx.fillStyle = PALETTE.text;
      ctx.fillText('Every brick shattered. The prism shines again.', VIEW.width / 2, 202);
    } else {
      ctx.fillStyle = PALETTE.rose;
      ctx.shadowColor = PALETTE.rose;
      ctx.shadowBlur = 18;
      ctx.font = 'bold 38px "Trebuchet MS", sans-serif';
      ctx.fillText('THE PRISM FADES', VIEW.width / 2, 168);
      ctx.shadowBlur = 0;
      ctx.font = '18px "Trebuchet MS", sans-serif';
      ctx.fillStyle = PALETTE.text;
      ctx.fillText(`The last ball fell on level ${world.level}.`, VIEW.width / 2, 202);
    }
    const mins = Math.floor(world.runTime / 60);
    const secs = Math.floor(world.runTime % 60).toString().padStart(2, '0');
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(`SCORE  ${world.score}`, VIEW.width / 2, 252);
    ctx.font = '16px "Trebuchet MS", sans-serif';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(`Bricks broken: ${world.bricksBroken}   •   Levels cleared: ${won ? 3 : Math.max(0, world.level - 1)}`, VIEW.width / 2, 284);
    ctx.fillText(`Time: ${mins}:${secs}   •   Best combo: x${world.mult}   •   Best score: ${world.best}`, VIEW.width / 2, 310);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 19px "Trebuchet MS", sans-serif';
    ctx.fillText(won ? 'PRESS R TO PLAY AGAIN' : 'PRESS R TO TRY AGAIN', VIEW.width / 2, 366);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '14px "Trebuchet MS", sans-serif';
    ctx.fillText('Enter also restarts.', VIEW.width / 2, 396);
  }
}
