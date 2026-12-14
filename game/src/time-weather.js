// time-weather.js — the night changes what the harbor gives you.
// Weather rotates every day; the phase of night follows your energy.

export const WEATHER_NIGHTS = [
  { id: "breeze", label: "🌸 Sakura breeze", effect: "fish bite sooner", luck: 0.08, biteSpeed: 0.7 },
  { id: "stars", label: "🌠 Star shower", effect: "rare fish rise", luck: 0.28, biteSpeed: 0 },
  { id: "moon", label: "🌕 Clear moon", effect: "calm water", luck: 0, biteSpeed: 0 },
];

export function weatherForDay(day) {
  return WEATHER_NIGHTS[(day - 1) % WEATHER_NIGHTS.length];
}

export function nightPhaseForEnergy(energy) {
  if (energy > 4) return "Dusk";
  if (energy > 1) return "Moonrise";
  return "Late night";
}

export function biteWaitSeconds(lureLevel, weather) {
  return Math.max(1.1, 2.5 + Math.random() * 3.5 - lureLevel * 0.5 - weather.biteSpeed);
}
