# Moonlit Sakura Fishing 樱月渔港

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/lid633877-byte/moonlit-sakura-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/lid633877-byte/moonlit-sakura-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

An original, complete fishing game that plays **offline in a desktop browser**
from static files — no network requests, no dependencies, no build step.

Open `game/index.html` in Chrome. Add `?demo` for attract mode, where the
harbor girl fishes on her own.

## How to play
- Aim with the mouse; **hold and release SPACE / mouse** to cast (power meter).
- Press again the instant the **❗** bite appears — within a blink for a
  **PERFECT hook**: combo counter, banner, burst of petals and a coin bonus
  that grows with your streak (a lost fish breaks the combo).
- During the fight, hold to reel and ease off to keep line tension out of the red.
- Every catch is counted in the log with species, weight and coin value.
- Sell the day's catch in the harbor shop; buy rod / lure / silk-line upgrades.
- Fulfil the Harbor Wish, spend your energy, then end the day and sleep.

12 original species from Moon Minnow to the legendary Dragon of the Deep,
a 12-cell catch-dex grid and achievement badges in the sidebar, rotating
night weather (sakura breeze = faster bites, star shower = rarer fish and
shooting stars, clear moon), a depth/zone readout under the bobber,
rare-catch celebration particles, a landed-fish arc into the bucket,
synthesized sound effects (WebAudio, no audio files), falling sakura petals,
fireflies, a cat companion and day settlement — all drawn and coded from
scratch in one HTML file. The whole sidebar (catch, dex, badges, log, shop,
wish, how-to-play) fits one 1600×900 screen with nothing cut off.

Keyboard: SPACE cast/hook/reel · M mute · R end day.

## Layout
- `game/index.html` — the whole game (canvas + DOM UI)
- `main.ts` — Node 22 entry program: copies `game/` + `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via the vendored kit library
- `vendor/makefun-game.ts` — official make.fun kit library, copied unchanged
- `screenshots/` — 4 real renders of the game, 1280×720 JPEG (first by name is the cover)

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
# then open game/index.html in Chrome to play (add ?demo for attract mode)
```

MIT licensed. Built for the make.fun "best fishing game" bounty (2026-12-13).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
