// equipment-loadout.js — rod, lure and silk line, bought in the harbor shop.
// Each level visibly changes the cast: farther, faster bites, wider safe zone.

export const GEAR = [
  { id: "rod", icon: "🎋", name: "Bamboo Rod", effect: "casts farther · rarer fish" },
  { id: "lure", icon: "🌸", name: "Sakura Lure", effect: "fish bite sooner" },
  { id: "line", icon: "🧵", name: "Silk Line", effect: "wider safe tension zone" },
];

export const GEAR_MAX_LEVEL = 5;

export function gearCost(level) {
  return 80 + level * 90;
}

export function gearStats(upgrades) {
  return {
    castBonus: upgrades.rod * 0.03,
    rarityLuck: upgrades.rod * 0.12,
    biteSpeed: upgrades.lure * 0.5,
    safeZoneTop: 0.88 + upgrades.line * 0.02,
    reelSpeed: 0.16 + upgrades.rod * 0.02,
  };
}

export function loadoutLabel(upgrades) {
  return GEAR.map((g) => `${g.icon} ${g.name} Lv${upgrades[g.id]}`).join(" · ");
}
