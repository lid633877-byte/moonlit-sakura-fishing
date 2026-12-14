// tension-controller.js — the fight is a reading game, not a mashing game.
// Hold to reel and tension climbs; ease off and it falls. Land the fish by
// keeping tension inside the glowing zone until the reel progress fills.

export const TENSION_ZONE = { low: 0.35, high: 0.88 };

export function updateTension(tension, holding, timeSeconds, dt, surgePullPerSecond = 0) {
  const pull = holding ? 0.55 : -0.42;
  const struggle = Math.sin(timeSeconds * 2.4) * 0.11;
  // Reeling against a surge loads the line with the fish's whole weight;
  // easing off lets the same surge pull tension out of the line instead.
  const surge = holding ? surgePullPerSecond : -surgePullPerSecond * 0.55;
  return Math.max(0, Math.min(1.05, tension + (pull + struggle + surge) * dt));
}

export function judgeLineState(tension, safeZoneTop) {
  if (tension >= 1) return "snapped";
  if (tension > safeZoneTop) return "danger-ease-off";
  if (tension >= TENSION_ZONE.low) return "reeling";
  return "too-slack";
}

export function reelProgressRate(tension, safeZoneTop, reelSpeed) {
  if (tension >= TENSION_ZONE.low && tension <= safeZoneTop) return reelSpeed;
  if (tension < TENSION_ZONE.low) return -0.05;
  return 0;
}

export function tensionPercent(tension) {
  return Math.round(Math.min(1, tension) * 100);
}
