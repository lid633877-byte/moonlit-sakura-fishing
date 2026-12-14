// bait-and-orders.js — tonight's choices before the cast.
// Three baits pull three different harbors out of the same water, three
// harbor orders give the night a shopping list, and the market price of
// the day's catch moves with the weather. Depth alone is not the plan:
// bait × spot × weather × order is.

import { SPECIES } from "./species-data.js";

export const BAITS = [
  {
    id: "petal", icon: "🌸", name: "Petal Dough", cost: 0,
    note: "shallows bite fast · commons love it",
    spotLuck: { shallows: 0.1, deep: 0, abyss: -0.2 },
    rarityLuck: -0.15, biteSpeed: 0.9, weightBonus: 0,
  },
  {
    id: "shrimp", icon: "🦐", name: "Lantern Shrimp", cost: 12,
    note: "deep water · rare fish rise to it",
    spotLuck: { shallows: -0.1, deep: 0.45, abyss: 0.2 },
    rarityLuck: 0.3, biteSpeed: 0.2, weightBonus: 0.12,
  },
  {
    id: "mochi", icon: "⭐", name: "Star Mochi", cost: 30,
    note: "the abyss only · legends wake for it",
    spotLuck: { shallows: -0.3, deep: 0.1, abyss: 0.75 },
    rarityLuck: 0.55, biteSpeed: -0.4, weightBonus: 0.25,
  },
];

export function baitById(id) {
  return BAITS.find((b) => b.id === id) || BAITS[0];
}

export function nextBait(id) {
  const i = BAITS.findIndex((b) => b.id === id);
  return BAITS[(i + 1) % BAITS.length];
}

// What this bait does in this spot, as one luck number the catch roller
// and the HUD both read — the player sees the same math the fish feel.
export function baitLuckInSpot(bait, spotId) {
  return bait.rarityLuck + (bait.spotLuck[spotId] ?? 0);
}

export function baitAdvice(bait, spotId) {
  const luck = baitLuckInSpot(bait, spotId);
  if (luck >= 0.6) return "perfect match ✨";
  if (luck >= 0.25) return "good match";
  if (luck <= -0.25) return "wrong water for this bait";
  return "an honest chance";
}

// The harbor posts three orders a night: a named species for the chef, a
// rarity for the collector, a heavy one for the festival. Fulfilling an
// order pays on top of the fish's own price, so a common fish can be the
// right fish tonight.
const ORDER_TEMPLATES = [
  { who: "🍜 Harbor chef", kind: "species", reward: 260 },
  { who: "🔭 Collector", kind: "rarity", reward: 340 },
  { who: "🎏 Festival stall", kind: "weight", reward: 220 },
];

export function harborOrdersForDay(day) {
  const speciesPick = SPECIES[(day * 5 + 3) % SPECIES.length];
  const rarityPick = 3 + (day % 3); // Rare, Epic or LEGENDARY by rotation
  const weightPick = 2.5 + (day % 4) * 0.8;
  return ORDER_TEMPLATES.map((tpl, i) => ({
    id: "order-" + day + "-" + i,
    who: tpl.who,
    kind: tpl.kind,
    reward: tpl.reward,
    species: tpl.kind === "species" ? speciesPick.name : null,
    minRarity: tpl.kind === "rarity" ? rarityPick : 0,
    minKg: tpl.kind === "weight" ? weightPick : 0,
    done: false,
  }));
}

export function orderLabel(order) {
  if (order.kind === "species") return `1× ${order.species}`;
  if (order.kind === "rarity") return `any ${["", "Common", "Uncommon", "Rare", "Epic", "LEGENDARY"][order.minRarity]}+ fish`;
  return `${order.minKg.toFixed(1)}kg+ fish`;
}

export function catchFulfilsOrder(order, species, kg) {
  if (order.done) return false;
  if (order.kind === "species") return species.name === order.species;
  if (order.kind === "rarity") return species.rar >= order.minRarity;
  return kg >= order.minKg;
}

// Star-shower nights the whole harbor pays more; a clear moon is honest
// money. Selling is a timing decision, not just a button.
export function marketMultiplierForWeather(weather) {
  if (weather.id === "stars") return 1.3;
  if (weather.id === "breeze") return 1.1;
  return 1.0;
}

export function marketLabel(weather) {
  const m = marketMultiplierForWeather(weather);
  return m > 1 ? `market ×${m.toFixed(1)} tonight` : "market ×1.0 tonight";
}
