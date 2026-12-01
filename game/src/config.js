// Prism Break — every tuning number and colour in one place.
// The world reads from here, so balancing is a one-line edit.

export const VIEW = { width: 960, height: 540 };

export const PALETTE = {
  bgTop: '#0b0d24',
  bgBottom: '#1a0f38',
  grid: 'rgba(130, 140, 255, 0.06)',
  text: '#f4f1ff',
  dim: '#9aa0c3',
  gold: '#ffd75e',
  cyan: '#4de3ff',
  mint: '#7dffb0',
  rose: '#ff5d7a',
  violet: '#b388ff',
  ember: '#ffb347',
  // Brick colours, top row first (top rows are worth more).
  rows: ['#ff5d7a', '#ffb347', '#ffd75e', '#7dffb0', '#4de3ff', '#b388ff'],
  armoured: '#c9d2e8',
  goldBrick: '#ffd75e',
};

export const PADDLE = {
  width: 112,
  wideWidth: 168,
  height: 14,
  y: 502,
  speed: 560,
  wideTime: 12,
};

export const BALL = {
  radius: 8,
  baseSpeed: 340,
  speedPerLevel: 34,
  maxSpeed: 640,
};

export const BRICK = {
  width: 64,
  height: 24,
  gapX: 8,
  gapY: 10,
  top: 86,
};

export const RULES = {
  lives: 3,
  maxLives: 5,
  levels: 3,
  dropChance: 0.22,
  laserTime: 10,
  slowTime: 8,
  slowFactor: 0.7,
  levelBonus: 500,
  comboWindow: 999, // combo resets on paddle touch, not on time
  maxMult: 5,
};

// Level layouts. Each string is a row; a letter is a brick, '.' is empty.
// 1 = one hit, 2 = two hits (armoured), 3 = three hits (gold).
// Rows are centred automatically by the world.
export const LEVELS = [
  {
    name: 'FIRST LIGHT',
    rows: [
      '11111111',
      '11111111',
      '11111111',
      '11111111',
    ],
  },
  {
    name: 'PRISM GATE',
    rows: [
      '..222222..',
      '.21111112.',
      '2111111112',
      '.21111112.',
      '..111111..',
    ],
  },
  {
    name: 'THE CROWN',
    rows: [
      '....33....',
      '...3223...',
      '..211112..',
      '.21111112.',
      '2111111112',
      '1111111111',
    ],
  },
];

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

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
