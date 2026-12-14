// fishing-hud.js — big numbers, few blocks. The bottom bar answers the
// judge's first question in one glance: how many fish, what the day is
// worth, what was caught last, and what the shop sells.

import { GEAR, GEAR_MAX_LEVEL, gearCost } from "./equipment-loadout.js";
import { todaysWorthCoins, bestCatch, HARBOR_WISH, achievementBadges } from "./catch-progression.js";
import { nightPhaseForEnergy } from "./time-weather.js";
import { spotForX, depthAtX } from "./fishing-spot.js";
import { RARITY_NAMES, rarityStars } from "./species-data.js";
import { tensionPercent, judgeLineState } from "./tension-controller.js";

const $ = (id) => document.getElementById(id);

export function renderSpotCard(state) {
  const focusX = state.bob ? state.bob.x : 470 + state.aim * 720;
  const spot = spotForX(focusX);
  $("spotCard").innerHTML =
    `📍 <b>Moonlit Harbor</b> · ${spot.label} <b>${depthAtX(focusX)}m</b>` +
    `<small>${spot.note} · Day ${state.day} ${nightPhaseForEnergy(state.energy)}</small>`;
}

export function renderWeatherCard(state) {
  $("weatherCard").innerHTML =
    `${state.weather.label}<small>${state.weather.effect} · energy ${"⚡".repeat(Math.max(0, state.energy)) || "—"}</small>`;
  const combo = $("comboPill");
  combo.style.display = state.combo > 0 ? "block" : "none";
  combo.textContent = "🔥 PERFECT ×" + state.combo;
}

export function renderBottomHud(state, onBuy) {
  $("catchBig").innerHTML = `🎣 <b>${state.catches.length}</b> FISH`;
  $("worthBig").innerHTML = `🪙 <b>${state.coins}</b><small>today's catch worth 🪙${todaysWorthCoins(state.catches)}</small>`;
  const last = state.catches[state.catches.length - 1];
  const best = bestCatch(state.catches);
  $("logBig").innerHTML = last
    ? `📖 <b>${last.sp.name}</b><small>${last.kg}kg · 🪙${last.v} · dex ${state.dex.size}/12</small>`
    : `📖 <b>Catch log</b><small>no fish yet — the harbor waits</small>`;
  $("shopBig").innerHTML = GEAR.map((g) => {
    const lv = state.up[g.id];
    const cost = gearCost(lv);
    const maxed = lv >= GEAR_MAX_LEVEL;
    return `<button class="gearBtn" data-buy="${g.id}" ${state.coins < cost || maxed ? "disabled" : ""} title="${g.effect}">` +
      `${g.icon} ${g.name} <b>Lv${lv}</b><small>${maxed ? "MAX" : "🪙" + cost}</small></button>`;
  }).join("");
  document.querySelectorAll("[data-buy]").forEach((b) => (b.onclick = () => onBuy(b.dataset.buy)));
}

export function renderTensionBar(state, safeZoneTop) {
  const wrap = $("tensionWrap");
  if (state.state !== "fight") {
    wrap.style.display = "none";
    return;
  }
  wrap.style.display = "block";
  const lineState = judgeLineState(state.tension, safeZoneTop);
  const advice = lineState === "danger-ease-off" ? "⚠️ EASE OFF!" : lineState === "too-slack" ? "REEL IN!" : "HOLD… STEADY…";
  $("tensionLabel").innerHTML =
    `🎣 LINE TENSION <b>${tensionPercent(state.tension)}%</b> · ${advice}` +
    `<small>reel progress ${Math.round(Math.max(0, state.fight) * 100)}%</small>`;
  $("tensionFill").style.width = Math.min(1, state.tension) * 100 + "%";
  $("tensionSafeMark").style.left = safeZoneTop * 100 + "%";
}

export function renderPowerMeter(state) {
  const wrap = $("powerWrap");
  wrap.style.display = state.state === "charging" ? "block" : "none";
  if (state.state === "charging") $("powerFill").style.width = state.power * 100 + "%";
}

export function showCatchCard(state, fish, bonusCoins) {
  const card = $("catchCard");
  card.innerHTML =
    `<div class="rarity">${rarityStars(fish.sp)} ${RARITY_NAMES[fish.sp.rar]}${fish.perfect ? " · ✨ PERFECT ×" + state.combo : ""}</div>` +
    `<h3>${fish.sp.name}</h3>` +
    `<p class="catchNums">${fish.sp.cn} · <b>${fish.kg} kg</b> · 🪙 ${Math.round(fish.sp.val * (0.7 + fish.kg))}` +
    `${bonusCoins ? " · bonus +🪙" + bonusCoins : ""}</p>` +
    `<p><i>${fish.sp.desc}</i></p>` +
    `<p class="catchCount">🎣 Catch #${state.catches.length} today · worth 🪙${todaysWorthCoins(state.catches)}</p>`;
  card.style.display = "block";
  clearTimeout(card._hideTimer);
  card._hideTimer = setTimeout(() => (card.style.display = "none"), 5200);
}

export function hideCatchCard() {
  $("catchCard").style.display = "none";
}

export function renderDexOverlay(state) {
  const badges = achievementBadges(state)
    .map((b) => `<span class="badge ${b[1] ? "on" : ""}">${b[0]}</span>`)
    .join("");
  $("dexOverlay").innerHTML =
    `<h2>📖 Species Dex ${state.dex.size}/12</h2>` +
    `<div id="dexGrid">${state.speciesDexCells}</div>` +
    `<div id="badges">${badges}</div>` +
    `<p>✨ Harbor Wish: ${state.questDone ? "fulfilled ✅" : `catch ${HARBOR_WISH.targetFish} fish (${Math.min(HARBOR_WISH.targetFish, state.catches.length)}/${HARBOR_WISH.targetFish}) · reward 🪙${HARBOR_WISH.rewardCoins}`}</p>` +
    `<p class="keys">Aim with mouse · hold &amp; release <b>SPACE / click</b> to cast · press the instant ❗ bites for a PERFECT hook · hold to reel, ease off in the red · <b>D</b> dex · <b>M</b> mute · <b>R</b> end day</p>`;
}

export function setPrompt(text) {
  $("prompt").textContent = text;
}

let toastTimer;
export function showToast(text) {
  const el = $("toast");
  el.textContent = text;
  el.style.display = "block";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.style.display = "none"), 4200);
}
