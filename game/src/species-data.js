// species-data.js — the twelve harbor species, rarity tiers and their look.
// Every fish the judge sees is drawn from this table: colour pair, rarity,
// coin value and weight range all live here, nowhere else.

export const RARITY_NAMES = ["", "Common", "Uncommon", "Rare", "Epic", "LEGENDARY"];

export const SPECIES = [
  { name: "Sakura Koi", pattern: "koi-spots", cn: "樱花锦鲤", col: "#ff8fb8", col2: "#fff1f6", rar: 1, val: 18, wt: [0.4, 1.6], desc: "Petals follow it like a tiny parade." },
  { name: "Moon Minnow", pattern: "glow-belly", cn: "月光鲦", col: "#bfe3ff", col2: "#ffffff", rar: 1, val: 12, wt: [0.1, 0.6], desc: "Glows faintly under a full moon." },
  { name: "Lantern Perch", pattern: "lantern-stripes", cn: "灯笼鲈", col: "#ffb86b", col2: "#ffe9c9", rar: 1, val: 22, wt: [0.5, 2.2], desc: "Warm as festival light." },
  { name: "Indigo Eel", pattern: "eel-ribbon", cn: "靛蓝鳗", col: "#5b6ee1", col2: "#aeb8ff", rar: 2, val: 38, wt: [0.8, 3.4], desc: "A ribbon of deep water." },
  { name: "Peach Trout", pattern: "trout-speckles", cn: "蜜桃鳟", col: "#ffab91", col2: "#ffe0d6", rar: 2, val: 44, wt: [0.7, 3.0], desc: "Smells faintly of summer." },
  { name: "Jade Catfish", pattern: "catfish-whiskers", cn: "翡翠鲶", col: "#3ecf8e", col2: "#d2ffe9", rar: 2, val: 52, wt: [1.2, 4.8], desc: "Old, calm, and very whiskery." },
  { name: "Starlight Ray", pattern: "ray-wings", cn: "星辉鳐", col: "#8e7bff", col2: "#e6e0ff", rar: 3, val: 95, wt: [1.5, 5.5], desc: "It carries a pocket of night sky." },
  { name: "Crimson Snapper", pattern: "snapper-fins", cn: "绯红鲷", col: "#e63950", col2: "#ffd6da", rar: 3, val: 110, wt: [1.4, 5.0], desc: "The harbor chef's dream." },
  { name: "Golden Carp", pattern: "carp-scales", cn: "金鳞鲤", col: "#ffcf3f", col2: "#fff3b0", rar: 3, val: 140, wt: [1.0, 4.2], desc: "Luck, in fish form." },
  { name: "Aurora Salmon", pattern: "aurora-bands", cn: "极光鲑", col: "#37e0c8", col2: "#d8fff7", rar: 4, val: 220, wt: [2.0, 7.5], desc: "Northern lights, swimming south." },
  { name: "Crystal Jellyfish", pattern: "jelly-bell", cn: "水晶水母", col: "#f3c6ff", col2: "#ffffff", rar: 4, val: 260, wt: [0.3, 1.2], desc: "Handle with wonder." },
  { name: "Dragon of the Deep", pattern: "dragon-horns", cn: "深海小龙", col: "#ff5d8f", col2: "#ffe3ef", rar: 5, val: 600, wt: [3.0, 9.9], desc: "Legend says it grants one small wish." },
];

export function rarityStars(species) {
  return "★".repeat(species.rar);
}

export function rollWeightKg(species) {
  return +(species.wt[0] + Math.random() * (species.wt[1] - species.wt[0])).toFixed(1);
}
