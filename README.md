# Lullock: the bedtime puzzle that dims you to sleep

A calm wind-down game for desktop Chrome. One slow rotating ring puzzle: turn
each shard gently toward its home notch (mouse drag or arrow keys) while the
scene gradually dims, the ambient sound gradually quiets, and the session ends
on a short breathing cue (breathe in — breathe out, 4 s each, three cycles).
No score, no timer, no fail state, no fast action. Everything is drawn in code
on a canvas and every sound is a WebAudio oscillator: no external assets, no
network requests.

## Play

Serve `game/` with any static HTTP server and open `index.html`, e.g.:

    python3 -m http.server 8080 --directory game
    # open http://localhost:8080

## Structure

- `game/src/config.js` — session pacing and the soft low-contrast palette
- `game/src/world.js` — the rotating puzzle's state and the session phases
- `game/src/input.js` — slow mouse drags and gentle arrow-key nudges
- `game/src/render.js` — all graphics drawn in code, light-to-dark palette
- `game/src/audio.js` — WebAudio ambient drone that fades down
- `game/src/random.js` — deterministic PRNG (`?seed=N`)
- `game/src/main.js` — boot and the one slow loop
- `main.ts` — hands the app in: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library

## License

MIT

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Sipalingtesnet/lullock-bedtime/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Sipalingtesnet/lullock-bedtime/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

