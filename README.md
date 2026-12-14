# Moonlit Sakura Fishing 樱月渔港

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/lid633877-byte/moonlit-sakura-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/lid633877-byte/moonlit-sakura-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

An original, complete fishing game that plays **offline in a desktop browser**
from static files — no network requests, no dependencies, no build step.

Open `game/index.html` in Chrome. Add `?demo` for attract mode, where the
harbor girl fishes on her own.

## How to play
- Aim with the mouse across three labelled depth zones — **Shallows 6m**,
  **Deep Water 18m**, **The Abyss 34m**; deeper water holds rarer fish.
  **Hold and release SPACE / mouse** to cast (power meter).
- Choose your bait (**B**): 🌸 Petal Dough (free, shallows bite fast),
  🦐 Lantern Shrimp (🪙12/cast, deep-water rares), ⭐ Star Mochi
  (🪙30/cast, wakes abyss legends). Bait × spot × weather decides what
  bites, and the order strip tells you if this water suits this bait.
- Three **harbor orders** a night — the chef wants a named species, the
  collector a rarity, the festival a heavy one — pay on top of the fish's
  price, so a common fish can be tonight's right fish. The market price
  of the day's catch moves with the weather (star shower ×1.3).
- Press again the instant the **❗** bite appears — within a blink for a
  **PERFECT hook**: combo counter, banner, burst of petals and a coin bonus
  that grows with your streak (a lost fish breaks the combo).
- During the fight, hold to reel and ease off to keep line tension out of
  the red; the big tension bar tells you the percentage and what to do.
  Every fish runs a rhythm you must read: it flashes gold as it gathers,
  then **surges** — reel through a surge and the line takes its whole
  weight, ease off and the surge drags it closer. Bigger, rarer fish
  surge harder and sooner. While you wait, its shadow rises under the
  bobber and the bite ring shows the perfect-hook window.
- Every catch is counted in the bottom log bar with species, weight and
  coin value; the day's worth is always on screen.
- Sell the day's catch; buy rod / lure / silk-line upgrades in the shop bar.
- Fulfil the Harbor Wish, spend your energy, then end the day and sleep.

12 original species from Moon Minnow to the legendary Dragon of the Deep,
a 12-cell catch dex with achievement badges (📖 Dex button / D key),
rotating night weather (sakura breeze = faster bites, star shower = rarer
fish and shooting stars, clear moon), spot and weather cards that name
where you are fishing and what the night does, rare-catch celebration
particles, synthesized sound effects (WebAudio, no audio files), falling
sakura petals, fireflies, a cat companion and day settlement — all drawn
and coded from scratch. The water owns the frame: big fish, big numbers,
no sidebar.

Keyboard: SPACE cast/hook/reel · B bait · D dex · M mute · R end day.

## Layout
- `game/index.html` — page shell and big-number HUD styling
- `game/src/main.js` — fishing session state machine and input
- `game/src/harbor-scene.js` — all canvas drawing (sky, water, pier, fisher, fish)
- `game/src/fishing-hud.js` — spot/weather cards, bottom log-and-shop bar, tension bar
- `game/src/species-data.js` — the twelve species and rarity tiers
- `game/src/fishing-spot.js` — depth zones and cast landing
- `game/src/time-weather.js` — rotating night weather and bite timing
- `game/src/equipment-loadout.js` — rod / lure / silk-line shop gear
- `game/src/tension-controller.js` — line tension and reel judgement
- `game/src/catch-progression.js` — catch value, species luck, harbor wish, badges
- `game/src/bait-and-orders.js` — three baits, three nightly harbor orders, weather market prices
- `game/src/fish-surge-telegraph.js` — the fight's rhythm: calm, gold flash, surge
- `main.ts` — Node 22 entry program: copies `game/` + `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via the vendored kit library
- `vendor/makefun-game.ts` — official make.fun kit library, copied unchanged
- `screenshots/` — 4 real renders of the game, 1280×720 JPEG (first by name is the cover)

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
# then serve game/ with any static server and open it in Chrome (add ?demo for attract mode)
```

MIT licensed. Built for the make.fun "best fishing game" bounty (2026-12-13).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
