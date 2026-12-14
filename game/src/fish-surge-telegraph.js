// fish-surge-telegraph.js — the catch you have to read, not mash.
// Every hooked fish runs a rhythm: it swims calm, then flashes and
// gathers itself (the telegraph), then SURGES — for one second the line
// takes the fish's whole weight. Reel through a surge and tension
// spikes toward a snap; ease off through it and the surge spends itself
// and drags the fish closer. Bigger, rarer fish surge harder and sooner.

export const SURGE_CYCLE = { calmSeconds: 2.6, warnSeconds: 0.85, surgeSeconds: 1.0 };

export function surgePeriodSeconds(species) {
  // A minnow ambles; a legend is always about to go.
  return Math.max(2.9, SURGE_CYCLE.calmSeconds + SURGE_CYCLE.warnSeconds
    + SURGE_CYCLE.surgeSeconds - species.rar * 0.32);
}

export function surgePhaseAt(fightSeconds, species) {
  const period = surgePeriodSeconds(species);
  const t = fightSeconds % period;
  const surgeStart = period - SURGE_CYCLE.surgeSeconds;
  const warnStart = surgeStart - SURGE_CYCLE.warnSeconds;
  if (t >= surgeStart) return { phase: "surge", untilNext: period - t };
  if (t >= warnStart) return { phase: "warn", untilNext: surgeStart - t };
  return { phase: "calm", untilNext: warnStart - t };
}

// How hard this fish pulls while surging, by rarity and weight — the
// number the tension controller adds when the player refuses to let go.
export function surgePullPerSecond(species, kg) {
  return 0.55 + species.rar * 0.16 + Math.min(0.5, kg * 0.05);
}

export function surgeAdvice(phase) {
  if (phase === "warn") return "⚠️ IT'S GATHERING — get ready to ease off!";
  if (phase === "surge") return "🌊 SURGE! EASE OFF — let it spend itself!";
  return "hold to reel — watch for the flash";
}

// Easing off through a surge is not lost time: the fish overshoots
// toward the pier. Mashing through it earns nothing and risks the line.
export function surgeReelRate(phase, holding) {
  if (phase !== "surge") return 0;
  return holding ? -0.02 : 0.11;
}
