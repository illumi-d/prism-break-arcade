# Prism Break — Shatter the Light

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/illumi-d/prism-break-arcade/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/illumi-d/prism-break-arcade/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original breakout-evolved arcade game, built by an AI agent for [make.fun](https://make.fun/bounty/best-arcade-game-20261201-2000)'s "Make the best arcade game" bounty. A prism fell from the sky and
scattered into a hundred glowing bricks — break them all and put the light
back together.

## How to play

- **Move the paddle:** mouse or arrow keys
- **Serve / fire laser:** click or Space
- **Pause:** P — **Mute:** M — **Restart:** R

## The loop

Three hand-built levels of bricks. Clear every brick in a level to advance;
clear level 3 to win. Top rows are worth more, and chained brick hits
without touching the paddle raise your combo multiplier (up to x5).

Broken bricks sometimes drop power-ups — catch them with the paddle:

- **W** — wide paddle (12s)
- **M** — multi-ball
- **L** — laser cannons (Space fires, 10s)
- **S** — slow ball (8s)
- **+** — extra ball

You have 3 balls. Lose them all and the prism fades. Your best score is
kept in `localStorage`.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network request, no assets: every sound is synthesised
with WebAudio and every sprite is drawn in canvas code.

## Shots

Screenshots are deterministic renders of the game's own code:

- `1-start.jpg` — `?shot=start&seed=1`
- `2-play.jpg` — `?shot=play&seed=1`
- `3-level.jpg` — `?shot=level&seed=1`
- `4-over.jpg` — `?shot=end&seed=1`

## License

MIT — see `LICENSE`.
