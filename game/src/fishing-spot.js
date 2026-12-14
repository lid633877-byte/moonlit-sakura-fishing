// fishing-spot.js — where the bobber lands decides what can bite.
// Three named zones with real depths: cast farther, fish deeper, risk more.

export const FISHING_SPOTS = [
  { id: "shallows", label: "SHALLOWS", depthM: 6, xFrom: 470, xTo: 700, luck: 0, note: "small fish, fast bites" },
  { id: "deep", label: "DEEP WATER", depthM: 18, xFrom: 700, xTo: 960, luck: 0.35, note: "rare fish live here" },
  { id: "abyss", label: "THE ABYSS", depthM: 34, xFrom: 960, xTo: 1210, luck: 0.8, note: "legends only" },
];

export function spotForX(x) {
  return FISHING_SPOTS.find((s) => x >= s.xFrom && x < s.xTo) || FISHING_SPOTS[FISHING_SPOTS.length - 1];
}

export function depthAtX(x) {
  const t = Math.min(1, Math.max(0, (x - 470) / 740));
  return Math.round(4 + t * 32);
}

export function castLandingX(power, rodLevel) {
  const dist = 0.18 + power * 0.72 + rodLevel * 0.03;
  return 470 + Math.min(1, dist) * 720;
}

export function aimLandingX(aim) {
  return 470 + aim * 720;
}
