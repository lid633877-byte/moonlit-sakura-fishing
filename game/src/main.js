// main.js — the fishing session state machine.
// idle → charging → waiting → bite → fight → landed, then sell, upgrade,
// sleep, and cast again under a new night's weather.

import { SPECIES, rollWeightKg } from "./species-data.js";
import { castLandingX, spotForX } from "./fishing-spot.js";
import { weatherForDay, biteWaitSeconds } from "./time-weather.js";
import { gearCost, gearStats } from "./equipment-loadout.js";
import { updateTension, reelProgressRate } from "./tension-controller.js";
import { catchValueCoins, pickSpeciesForCast, todaysWorthCoins, HARBOR_WISH, perfectHookBonusCoins } from "./catch-progression.js";
import { drawHarborScene, VIEW } from "./harbor-scene.js";
import {
  baitById, nextBait, baitLuckInSpot, harborOrdersForDay,
  catchFulfilsOrder, marketMultiplierForWeather,
} from "./bait-and-orders.js";
import { surgePhaseAt, surgePullPerSecond, surgeReelRate } from "./fish-surge-telegraph.js";
import {
  renderSpotCard, renderWeatherCard, renderBottomHud, renderTensionBar,
  renderPowerMeter, renderOrderStrip, showCatchCard, hideCatchCard, renderDexOverlay,
  setPrompt, showToast,
} from "./fishing-hud.js";

const canvas = document.getElementById("cv");
const ctx = canvas.getContext("2d");
const demo = new URLSearchParams(location.search).has("demo");

function freshState(isDemo) {
  return {
    day: 1,
    coins: isDemo ? 486 : 120,
    energy: 8,
    catches: [],
    dex: new Set(),
    questDone: false,
    up: { rod: isDemo ? 2 : 0, lure: isDemo ? 1 : 0, line: isDemo ? 1 : 0 },
    state: "idle",
    t: 0,
    power: 0,
    aim: 0.62,
    bob: null,
    fish: null,
    fight: 0,
    tension: 0,
    waitFor: 0,
    muted: false,
    combo: isDemo ? 2 : 0,
    bestCombo: isDemo ? 2 : 0,
    weather: weatherForDay(1),
    baitId: isDemo ? "shrimp" : "petal",
    orders: harborOrdersForDay(1),
    surgePhase: "calm",
    fightT: 0,
    banner: null,
    bursts: [],
    splashes: [],
    landedT: 0,
    speciesDexCells: "",
    petals: Array.from({ length: 64 }, () => ({
      x: Math.random() * VIEW.w, y: Math.random() * VIEW.h,
      s: 2 + Math.random() * 5, v: 0.3 + Math.random(), p: Math.random() * 6,
    })),
  };
}

const S = freshState(demo);

function refreshDexCells() {
  S.speciesDexCells = SPECIES.map((sp) =>
    S.dex.has(sp.name)
      ? `<div class="dexcell" title="${sp.name}" style="background:${sp.col}">🐟</div>`
      : `<div class="dexcell" title="???">?</div>`
  ).join("");
}

function refreshHud() {
  refreshDexCells();
  renderSpotCard(S);
  renderWeatherCard(S);
  renderOrderStrip(S);
  renderBottomHud(S, buyGear, switchBait);
  renderDexOverlay(S);
}

function switchBait() {
  const bait = nextBait(S.baitId);
  S.baitId = bait.id;
  sfx("coin");
  showToast(`${bait.icon} ${bait.name} on the hook — ${bait.note}${bait.cost ? ` (🪙${bait.cost}/cast)` : " (free)"}`);
  refreshHud();
}

function addCatch(species, kg) {
  const value = catchValueCoins(species, kg);
  S.catches.push({ sp: species, kg, v: value });
  S.dex.add(species.name);
  refreshHud();
  return value;
}

if (demo) {
  [0, 2, 4, 8, 1, 6, 10].forEach((i, k) => addCatch(SPECIES[i], +(SPECIES[i].wt[0] + k * 0.37).toFixed(1)));
  S.energy = 5;
}

// --- synthesized sound, no files, no network ---
let audioCtx;
function sfx(kind) {
  if (S.muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const t = audioCtx.currentTime;
    const seq = { cast: [520, 880], splash: [300, 140], bite: [980, 1320], coin: [880, 1320], catch: [660, 990], snap: [220, 70] }[kind] || [440, 660];
    osc.frequency.setValueAtTime(seq[0], t);
    osc.frequency.exponentialRampToValueAtTime(seq[1], t + 0.18);
    osc.type = kind === "coin" ? "triangle" : "sine";
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.start(t);
    osc.stop(t + 0.4);
  } catch (e) { /* sound is decoration; never break the game for it */ }
}

function splash(px, py, n) {
  for (let i = 0; i < n; i++) {
    S.splashes.push({ x: px, y: py, vx: (Math.random() - 0.5) * 5.5, vy: -Math.random() * 4.4 - 1, l: 1 });
  }
}

function burst(px, py, n, col) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28;
    const v = 1 + Math.random() * 4.5;
    S.bursts.push({
      x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.4, l: 1,
      col: col || ["#ffd166", "#ff7eb6", "#8ef6ff", "#fff1f6"][i % 4],
      s: 2.5 + Math.random() * 4,
    });
  }
}

// --- session flow ---
function startChargingCast() {
  S.state = "charging";
  S.power = 0;
  holding = true;
}

function castLine() {
  S.state = "waiting";
  S.energy--;
  S.t = 0;
  let bait = baitById(S.baitId);
  if (bait.cost > S.coins) {
    showToast(`Not enough coins for ${bait.name} — Petal Dough it is 🌸`);
    S.baitId = "petal";
    bait = baitById(S.baitId);
  } else if (bait.cost) {
    S.coins -= bait.cost;
  }
  const x = castLandingX(S.power, S.up.rod);
  S.bob = { x, y: VIEW.waterline + 16 };
  S.waitFor = Math.max(0.9, biteWaitSeconds(S.up.lure, S.weather) - bait.biteSpeed);
  sfx("cast");
  setTimeout(() => sfx("splash"), 250);
  splash(S.bob.x, S.bob.y, 16);
  const spot = spotForX(x);
  setPrompt(`${bait.icon} ${bait.name} in ${spot.label} (${spot.depthM}m)… watch the shadow rise ❗`);
  refreshHud();
}

function hookFish() {
  const stats = gearStats(S.up);
  const spot = spotForX(S.bob.x);
  const bait = baitById(S.baitId);
  const luck = S.power + stats.rarityLuck + S.weather.luck + spot.luck
    + baitLuckInSpot(bait, spot.id);
  const species = pickSpeciesForCast(luck);
  const perfect = S.t < 0.38;
  if (perfect) {
    S.combo++;
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    S.banner = { text: "✨ PERFECT HOOK ×" + S.combo, until: performance.now() + 1600 };
    burst(S.bob.x, S.bob.y - 34, 28, "#ffd166");
  }
  S.fish = {
    sp: species,
    kg: +(rollWeightKg(species) * (1 + bait.weightBonus)).toFixed(1),
    x: S.bob.x - 40,
    y: VIEW.waterline - 40,
    perfect,
  };
  S.state = "fight";
  S.fight = 0;
  S.fightT = 0;
  S.surgePhase = "calm";
  S.tension = 0.45;
  sfx("bite");
  setPrompt(perfect
    ? `✨ Perfect hook! ${species.name} is fighting — reel, and ease off when it flashes!`
    : `${species.name} is on the line — hold to reel, ease off when it flashes to surge!`);
  refreshHud();
}

function landFish() {
  const fish = S.fish;
  S.state = "landed";
  S.landedT = 0;
  sfx("catch");
  splash(fish.x, VIEW.waterline + 10, 34);
  if (fish.sp.rar >= 3) burst(fish.x, fish.y - 46, 96);
  else if (fish.perfect) burst(fish.x, fish.y - 34, 40, "#ff7eb6");
  const bonus = fish.perfect ? perfectHookBonusCoins(S.combo) : 0;
  if (bonus) S.coins += bonus;
  addCatch(fish.sp, fish.kg);
  showCatchCard(S, fish, bonus);
  if (S.catches.length >= HARBOR_WISH.targetFish && !S.questDone) {
    S.questDone = true;
    S.coins += HARBOR_WISH.rewardCoins;
    showToast("✨ Harbor wish fulfilled! +🪙" + HARBOR_WISH.rewardCoins);
  }
  for (const order of S.orders) {
    if (catchFulfilsOrder(order, fish.sp, fish.kg)) {
      order.done = true;
      S.coins += order.reward;
      showToast(`📋 Order fulfilled! ${order.who} pays 🪙${order.reward}`);
      burst(fish.x, fish.y - 60, 44, "#57e6c9");
    }
  }
  setPrompt(S.energy > 0 ? "Beautiful! Hold SPACE to cast again 🌸" : "🌙 Out of energy — sell your catch & end the day");
  refreshHud();
}

function loseFish(why) {
  S.combo = 0;
  S.surgePhase = "calm";
  S.state = "idle";
  S.fish = null;
  S.bob = null;
  sfx("snap");
  setPrompt(why + " Hold SPACE to cast again.");
  refreshHud();
}

function buyGear(id) {
  const cost = gearCost(S.up[id]);
  if (S.coins < cost || S.up[id] >= 5) return;
  S.coins -= cost;
  S.up[id]++;
  sfx("coin");
  showToast(`Upgraded! ${id} is now Lv${S.up[id]}`);
  refreshHud();
}

function sellTodaysCatch() {
  if (!S.catches.length) return showToast("Nothing to sell yet — catch something first");
  const mult = marketMultiplierForWeather(S.weather);
  const worth = Math.round(todaysWorthCoins(S.catches) * mult);
  S.coins += worth;
  S.catches = [];
  sfx("coin");
  showToast(mult > 1
    ? `Sold at market ×${mult.toFixed(1)} for 🪙 ${worth}!`
    : `Sold today's catch for 🪙 ${worth}!`);
  refreshHud();
}

function endDayAndSleep() {
  const worth = todaysWorthCoins(S.catches);
  showToast(`🌙 Day ${S.day} settled: ${S.catches.length} fish worth 🪙${worth}. A new dusk begins…`);
  S.day++;
  S.weather = weatherForDay(S.day);
  S.orders = harborOrdersForDay(S.day);
  S.energy = 8;
  S.catches = [];
  S.questDone = false;
  S.state = "idle";
  S.fish = null;
  S.bob = null;
  hideCatchCard();
  setPrompt("A new dusk. Hold SPACE or mouse to cast 🌸");
  refreshHud();
}

// --- input: mouse aims, SPACE / click casts, hooks and reels ---
let holding = false;
canvas.addEventListener("mousemove", (e) => {
  const r = canvas.getBoundingClientRect();
  const mx = ((e.clientX - r.left) / r.width) * VIEW.w;
  S.aim = Math.min(1, Math.max(0, (mx - 470) / 720));
  renderSpotCard(S);
});

function pressAction() {
  if (S.state === "idle" && S.energy > 0) startChargingCast();
  else if (S.state === "bite") hookFish();
  else if (S.state === "fight") holding = true;
}

function releaseAction() {
  holding = false;
  if (S.state === "charging") castLine();
}

canvas.addEventListener("mousedown", pressAction);
addEventListener("mouseup", releaseAction);
addEventListener("keydown", (e) => {
  if (e.code === "Space" && !e.repeat) { e.preventDefault(); pressAction(); }
  if (e.key === "m" || e.key === "M") { S.muted = !S.muted; showToast(S.muted ? "🔇 Muted" : "🔊 Sound on"); }
  if (e.key === "b" || e.key === "B") switchBait();
  if (e.key === "d" || e.key === "D") document.getElementById("dexOverlay").classList.toggle("open");
  if (e.key === "r" || e.key === "R") endDayAndSleep();
});
addEventListener("keyup", (e) => { if (e.code === "Space") releaseAction(); });
document.getElementById("sellBtn").onclick = sellTodaysCatch;
document.getElementById("sleepBtn").onclick = endDayAndSleep;
document.getElementById("dexBtn").onclick = () => document.getElementById("dexOverlay").classList.toggle("open");

// --- main loop ---
let lastFrame = performance.now();
let demoTimer = 0;

function updateSession(dt, t) {
  S.t += dt;
  if (S.state === "charging") S.power = Math.min(1, S.power + dt * 0.85);
  if (S.state === "waiting" && S.t > S.waitFor) {
    S.state = "bite";
    S.t = 0;
    setPrompt("❗ NOW! Press SPACE / click to hook!");
    sfx("bite");
    splash(S.bob.x, S.bob.y, 22);
  }
  if (S.state === "bite" && S.t > 1.15) loseFish("It slipped away…");
  if (S.state === "fight") {
    const stats = gearStats(S.up);
    const f = S.fish;
    S.fightT += dt;
    const surge = surgePhaseAt(S.fightT, f.sp);
    if (surge.phase !== S.surgePhase) {
      S.surgePhase = surge.phase;
      if (surge.phase === "warn") sfx("bite");
      if (surge.phase === "surge") splash(f.x, VIEW.waterline + 12, 26);
    }
    const surgePull = surge.phase === "surge" ? surgePullPerSecond(f.sp, f.kg) : 0;
    S.tension = updateTension(S.tension, holding, t, dt, surgePull);
    S.fight += (reelProgressRate(S.tension, stats.safeZoneTop, stats.reelSpeed)
      + surgeReelRate(surge.phase, holding)) * dt;
    f.x += (560 - f.x) * dt * 0.2 + (surge.phase === "surge" ? dt * 130 : 0);
    f.y = VIEW.waterline - 52 + Math.sin(t * 6.2) * 30
      - (surge.phase === "surge" ? 26 : surge.phase === "warn" ? 10 : 0);
    if (Math.random() < 0.4) splash(f.x, VIEW.waterline + 14, 2);
    if (S.tension >= 1) loseFish("💥 The line snapped!");
    else if (S.fight >= 1) landFish();
    else if (S.fight < -0.25) loseFish("The fish shook free…");
  }
  if (S.state === "landed") {
    S.landedT += dt;
    const f = S.fish;
    if (f) {
      f.x += (330 - f.x) * dt * 2.4;
      f.y += (VIEW.waterline - 66 - f.y) * dt * 2.4 - Math.sin(Math.min(1, S.landedT) * 3.14) * 3;
    }
    if (S.bob) {
      S.bob.x += (380 - S.bob.x) * dt * 2;
      S.bob.y += (VIEW.waterline - 30 - S.bob.y) * dt * 2;
    }
    if (S.landedT > 1.8) { S.state = "idle"; S.fish = null; S.bob = null; }
  }
  if (demo && !window.__demoOff) {
    demoTimer += dt;
    if (S.state === "idle" && demoTimer > 1) { demoTimer = 0; pressAction(); }
    else if (S.state === "charging" && S.power > 0.72) releaseAction();
    else if (S.state === "bite") hookFish();
    else if (S.state === "fight") holding = S.surgePhase !== "surge" && S.tension < 0.68;
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;
  updateSession(dt, t);
  drawHarborScene(ctx, S, t);
  renderTensionBar(S, gearStats(S.up).safeZoneTop);
  renderPowerMeter(S);
  requestAnimationFrame(frame);
}

refreshHud();
if (demo) setPrompt("🌸 Attract mode — watch her fish! Press SPACE to take over");
requestAnimationFrame(frame);

// hooks for the screenshot rig and playtest (same objects the game uses)
window.__game = { S, SPECIES, landFish, hookFish, refreshHud, setPrompt, hideCatchCard, switchBait };
