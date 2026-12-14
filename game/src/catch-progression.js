// catch-progression.js — what bites, what it is worth, and the harbor wish.
// Luck stacks from cast power, spot depth, rod level and weather, so where
// and when you fish genuinely changes the catch.

import { SPECIES } from "./species-data.js";

export function catchValueCoins(species, kg) {
  return Math.round(species.val * (0.7 + kg));
}

export function pickSpeciesForCast(luck) {
  const pool = [];
  for (const sp of SPECIES) {
    const weight = Math.max(0.2, (6 - sp.rar) * 10 * (sp.rar >= 3 ? Math.max(0.15, luck) : 1));
    for (let i = 0; i < weight; i++) pool.push(sp);
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

export function todaysWorthCoins(catches) {
  return catches.reduce((sum, c) => sum + c.v, 0);
}

export function bestCatch(catches) {
  return [...catches].sort((a, b) => b.v - a.v)[0] || null;
}

export const HARBOR_WISH = { targetFish: 3, rewardCoins: 60 };

export function perfectHookBonusCoins(combo) {
  return 15 * combo;
}

export function achievementBadges(state) {
  return [
    ["🎣 First catch", state.dex.size > 0],
    ["🔥 Combo ×3", state.bestCombo >= 3],
    ["💎 Rare hunter", [...state.dex].some((n) => SPECIES.find((sp) => sp.name === n && sp.rar >= 3))],
    ["📖 Dex 6+", state.dex.size >= 6],
    ["✨ Wish keeper", state.questDone],
    ["👑 Legend?", state.dex.has("Dragon of the Deep")],
  ];
}
