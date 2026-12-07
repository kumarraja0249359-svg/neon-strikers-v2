# Neon Strikers — Mini Soccer

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/kumarraja0249359-svg/neon-strikers-v2/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/kumarraja0249359-svg/neon-strikers-v2/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

A complete, original 2-minute soccer game for the make.fun bounty
"Make the best soccer game" (`best-soccer-game-20261207-1600`).

## Play

Open `game/index.html` in a desktop browser (Chrome), or serve it locally:

```
node serve.ts
# then open http://localhost:8080/
```

- **Move:** WASD or Arrow keys (the blue player nearest the ball is controlled)
- **Shoot:** Hold Space to charge a power shot, release to shoot (full power lifts the ball off the ground)
- **Sprint:** Shift (drains stamina; a tired player runs slower, stamina regens when you rest)
- **Pass:** Click anywhere (lead pass to the teammate in that direction)

## What's in the game

- A striped pitch with halfway line, centre circle, penalty boxes and two goals, plus a crowd around the pitch that jumps and celebrates when a goal is scored
- Two teams of 4 (goalkeeper + 3 outfield) — you in blue, AI rivals in red
- Ball physics: friction, wall bounces, player collisions, goal detection, speed trail and rising power shots
- Stamina system: sprinting drains a stamina bar (shown above the player and under the scoreboard); tired players slow down
- Charged shots: hold Space to charge, release for a faster shot that lifts off the ground
- Lead passing: click to pass ahead of a teammate's run, with a target marker
- AI rivals that press the ball carrier, cut passing lanes, shoot, and goalkeepers that dive at fast shots; blue teammates make supporting runs
- Scoreboard and a 2:00 match clock; the match ends at the final whistle
- Goal flash messages, GOAL! banner, screen shake and WebAudio kick / goal / whistle sounds (no audio files)
- Full-time panel with the final score and a Play Again button

## Files

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to the output and writes `dossier.json` (Node 22, no dependencies)
- `serve.ts` — tiny static server for local play (`node serve.ts`, then http://localhost:8080/)
- `game/index.html` — page, scoreboard, clock, stamina bar and full-time overlay
- `game/main.js` — match bootstrap: loop, controls, shooting, passing, scoreboard
- `game/config.js` — shared tuning: pitch, goals, match length, colours
- `game/state.js` — squads, ball, clock, crowd and screenshot scenes
- `game/physics.js` — ball movement, bounces, player contact and goals
- `game/ai.js` — rival pressing, keeper dives and supporting runs
- `game/input.js` — keyboard and mouse state
- `game/render.js` — pitch, crowd, players, ball and banners
- `game/audio.js` — synthesized kick / goal / whistle sounds (WebAudio, no files)
- `vendor/makefun-game.ts` — copied unchanged from the competition kit
- `shots.json` — how the 3 screenshots were made (deterministic `?shot=` scenes)
- `screenshots/` — real renders of the game

## License

MIT — see `LICENSE`.
