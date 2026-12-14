// harbor-scene.js — every pixel of the moonlit harbor, drawn from scratch.
// Composition rule: the water owns the frame. The fisher stays small on the
// left, the fish on the line is the biggest living thing in the picture.

import { SPECIES } from "./species-data.js";
import { FISHING_SPOTS, depthAtX, spotForX, aimLandingX } from "./fishing-spot.js";

export const VIEW = { w: 1280, h: 720, waterline: 462, pierEnd: 400 };

function roundRectPath(x, a, b, w, h, r) {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
}

// Each species wears its own pattern, so a catch reads at thumbnail size:
// koi spots, eel ribbon, ray wings, jelly bell, dragon horns.
function drawSpeciesPattern(x, species, wiggle) {
  const p = species.pattern;
  x.save();
  if (p === "koi-spots" || p === "trout-speckles") {
    x.fillStyle = p === "koi-spots" ? "#e63950cc" : "#7b3f8ccc";
    for (const s of [[-34, -8, 13], [-6, 9, 16], [22, -13, 11], [38, 8, 8], [-48, 10, 8]]) {
      x.beginPath(); x.ellipse(s[0], s[1], s[2], s[2] * 0.66, 0.4, 0, 7); x.fill();
    }
  } else if (p === "lantern-stripes" || p === "aurora-bands") {
    const cols = p === "lantern-stripes" ? ["#c96a2b", "#ffe9c9"] : ["#8e7bff", "#57e6c9", "#ff7eb6"];
    cols.forEach((c, i) => {
      x.strokeStyle = c; x.lineWidth = 9; x.globalAlpha = 0.75;
      x.beginPath();
      x.moveTo(-38 + i * 26, -24);
      x.quadraticCurveTo(-26 + i * 26, 0, -38 + i * 26, 24);
      x.stroke();
    });
    x.globalAlpha = 1;
  } else if (p === "carp-scales") {
    x.strokeStyle = "#c98a00"; x.lineWidth = 2.6;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) {
      x.beginPath(); x.arc(-40 + i * 20 + (r % 2) * 9, -15 + r * 15, 11, 0.15, Math.PI - 0.15); x.stroke();
    }
    x.strokeStyle = "#fff3b0"; x.lineWidth = 3; // barbels — a carp, not a gold blob
    for (const s of [-1, 1]) {
      x.beginPath(); x.moveTo(62, 8 * s); x.quadraticCurveTo(78, 16 * s, 84, 26 * s); x.stroke();
    }
  } else if (p === "catfish-whiskers") {
    x.strokeStyle = "#eafff3"; x.lineWidth = 3.4; x.lineCap = "round";
    for (const s of [-1, 1]) for (const o of [0, 9]) {
      x.beginPath(); x.moveTo(58, (4 + o) * s);
      x.quadraticCurveTo(84, (14 + o) * s, 96, (4 + o * 2) * s); x.stroke();
    }
  } else if (p === "eel-ribbon") {
    x.strokeStyle = "#aeb8ff"; x.lineWidth = 6; x.globalAlpha = 0.85;
    x.beginPath(); x.moveTo(-56, 6);
    x.quadraticCurveTo(-20, -16, 16, 8); x.quadraticCurveTo(42, 22, 62, 2); x.stroke();
    x.globalAlpha = 1;
  } else if (p === "glow-belly") {
    const g = x.createRadialGradient(0, 14, 2, 0, 14, 52);
    g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#ffffff00");
    x.fillStyle = g; x.beginPath(); x.ellipse(0, 12, 54, 22, 0, 0, 7); x.fill();
  } else if (p === "snapper-fins") {
    x.fillStyle = "#ffd6da";
    x.beginPath(); x.moveTo(-16, -24); x.lineTo(6, -56); x.lineTo(30, -22); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(-4, 22); x.lineTo(16, 48); x.lineTo(34, 18); x.closePath(); x.fill();
  } else if (p === "ray-wings") {
    x.fillStyle = species.col; x.globalAlpha = 0.92;
    x.beginPath(); x.moveTo(-30, -6); x.quadraticCurveTo(6, -64, 52, -14);
    x.quadraticCurveTo(10, -26, -30, -6); x.fill();
    x.beginPath(); x.moveTo(-30, 8); x.quadraticCurveTo(8, 62, 52, 14);
    x.quadraticCurveTo(10, 26, -30, 8); x.fill();
    x.globalAlpha = 1; x.fillStyle = "#ffffff";
    for (const s of [[-6, -26], [18, -16], [2, 24], [28, 14], [-24, 0]]) {
      x.beginPath(); x.arc(s[0], s[1], 3.4, 0, 7); x.fill();
    }
    x.strokeStyle = species.col2; x.lineWidth = 4; // whip tail
    x.beginPath(); x.moveTo(-56, 0); x.quadraticCurveTo(-96, 16, -118, 4 + Math.sin(wiggle * 2) * 8); x.stroke();
  } else if (p === "jelly-bell") {
    x.fillStyle = "#ffffff88";
    x.beginPath(); x.ellipse(8, -12, 46, 30, 0, Math.PI, 0); x.fill();
    x.strokeStyle = "#f3c6ff"; x.lineWidth = 5; x.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      x.beginPath(); x.moveTo(-28 + i * 17, 12);
      x.quadraticCurveTo(-34 + i * 17 + Math.sin(wiggle * 2 + i) * 7, 36, -26 + i * 17, 56); x.stroke();
    }
    x.fillStyle = "#ff7eb6";
    x.beginPath(); x.ellipse(8, -18, 17, 11, 0, 0, 7); x.fill();
  } else if (p === "dragon-horns") {
    x.strokeStyle = "#ffd166"; x.lineWidth = 6; x.lineCap = "round";
    for (const s of [-1, 1]) { // swept horns + whiskers
      x.beginPath(); x.moveTo(38, -20 * s); x.quadraticCurveTo(18, -46 * s, -8, -52 * s); x.stroke();
      x.lineWidth = 3.4;
      x.beginPath(); x.moveTo(62, 6 * s); x.quadraticCurveTo(88, 10 * s, 98, 24 * s); x.stroke();
      x.lineWidth = 6;
    }
    x.fillStyle = "#ffd166"; // spine fins down the back
    for (let i = 0; i < 5; i++) {
      const bx = 26 - i * 20;
      x.beginPath(); x.moveTo(bx, -24); x.lineTo(bx - 8, -48 + i * 3); x.lineTo(bx - 17, -22);
      x.closePath(); x.fill();
    }
    x.fillStyle = "#ffffff";
    for (const s of [[-28, -6], [0, 10], [24, -14]]) {
      x.beginPath(); x.arc(s[0], s[1], 4, 0, 7); x.fill();
    }
  }
  x.restore();
}

export function drawFishShape(x, fx, fy, scale, species, flip, wiggle, surgePhase) {
  x.save();
  x.translate(fx, fy);
  x.scale((flip ? -1 : 1) * scale, scale);
  x.rotate(Math.sin(wiggle) * 0.14);
  const body = x.createLinearGradient(-60, 0, 60, 0);
  body.addColorStop(0, species.col2);
  body.addColorStop(0.5, species.col);
  body.addColorStop(1, species.col);
  x.fillStyle = body;
  x.beginPath();
  x.moveTo(-58, 0);
  x.quadraticCurveTo(-20, -36, 34, -23);
  x.quadraticCurveTo(68, 0, 34, 23);
  x.quadraticCurveTo(-20, 36, -58, 0);
  x.fill();
  drawSpeciesPattern(x, species, wiggle);
  // surge telegraph: the fish flashes white-gold while it gathers, and
  // burns red-gold through the surge itself — read the flash, ease off
  if (surgePhase === "warn" || surgePhase === "surge") {
    x.strokeStyle = surgePhase === "surge" ? "#ff1744" : "#ffd166";
    x.lineWidth = surgePhase === "surge" ? 7 : 5;
    x.globalAlpha = 0.65 + Math.sin(wiggle * 6) * 0.35;
    x.beginPath();
    x.moveTo(-58, 0);
    x.quadraticCurveTo(-20, -40, 34, -27);
    x.quadraticCurveTo(72, 0, 34, 27);
    x.quadraticCurveTo(-20, 40, -58, 0);
    x.stroke();
    x.globalAlpha = 1;
  }
  // tail fin, wagging (body colour, so it never reads as a white flag)
  x.fillStyle = species.col;
  x.beginPath();
  x.moveTo(-52, 0);
  x.lineTo(-92, -34 + Math.sin(wiggle * 2) * 9);
  x.lineTo(-82, 0);
  x.lineTo(-92, 34 - Math.sin(wiggle * 2) * 9);
  x.closePath();
  x.fill();
  // dorsal fin + belly shine
  x.fillStyle = "#ffffff99";
  x.beginPath();
  x.moveTo(-8, -25);
  x.quadraticCurveTo(16, -52, 36, -21);
  x.closePath();
  x.fill();
  x.fillStyle = "#ffffff55";
  x.beginPath();
  x.ellipse(6, 12, 34, 10, 0, 0, 7);
  x.fill();
  // eye + gill + scale arcs
  x.fillStyle = "#fff";
  x.beginPath(); x.arc(41, -6, 9, 0, 7); x.fill();
  x.fillStyle = "#24153f";
  x.beginPath(); x.arc(43, -6, 4.6, 0, 7); x.fill();
  x.strokeStyle = "#2a164066";
  x.lineWidth = 2.4;
  x.beginPath();
  x.moveTo(-58, 0);
  x.quadraticCurveTo(-20, -36, 34, -23);
  x.quadraticCurveTo(68, 0, 34, 23);
  x.quadraticCurveTo(-20, 36, -58, 0);
  x.stroke();
  x.strokeStyle = "#00000030";
  x.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    x.beginPath();
    x.arc(10 - i * 17, 0, 21, -1, 1);
    x.stroke();
  }
  x.restore();
}

function drawFisherGirl(x, state, t) {
  const gx = 238, gy = 434, bob = Math.sin(t * 2) * 2;
  x.save();
  x.translate(gx, gy + bob);
  x.scale(0.8, 0.8);
  // dress
  x.fillStyle = "#ff7eb6";
  x.beginPath();
  x.moveTo(-8, -92);
  x.quadraticCurveTo(-46, -8, -34, 4);
  x.lineTo(38, 4);
  x.quadraticCurveTo(30, -40, 10, -92);
  x.closePath(); x.fill();
  x.fillStyle = "#fff1f6";
  x.beginPath();
  x.moveTo(-34, 4); x.lineTo(38, 4); x.lineTo(30, -14); x.lineTo(-26, -14);
  x.closePath(); x.fill();
  // legs and shoes
  x.fillStyle = "#ffe0d6";
  x.fillRect(-16, 2, 9, 26); x.fillRect(10, 2, 9, 26);
  x.fillStyle = "#5b2a6e";
  roundRectPath(x, -20, 26, 16, 8, 4); x.fill();
  roundRectPath(x, 7, 26, 16, 8, 4); x.fill();
  // hair back, face, twin tails
  x.fillStyle = "#4a2a72";
  x.beginPath(); x.ellipse(-6, -118, 30, 46, 0.12, 0, 7); x.fill();
  x.fillStyle = "#ffe7dc";
  x.beginPath(); x.arc(6, -130, 26, 0, 7); x.fill();
  x.fillStyle = "#6b3fa0";
  x.beginPath();
  x.arc(6, -136, 27, Math.PI * 1.02, Math.PI * 1.98);
  x.quadraticCurveTo(20, -146, 6, -140);
  x.quadraticCurveTo(-8, -146, -20, -138);
  x.closePath(); x.fill();
  x.beginPath(); x.ellipse(-26, -100, 11, 40, 0.18, 0, 7); x.fill();
  x.beginPath(); x.ellipse(36, -100, 11, 40, -0.18, 0, 7); x.fill();
  // eyes, blush, mouth, sakura hairpin
  x.fillStyle = "#2a1640";
  x.beginPath(); x.ellipse(14, -130, 3.4, 5.5, 0, 0, 7); x.fill();
  x.beginPath(); x.ellipse(-4, -130, 3.4, 5.5, 0, 0, 7); x.fill();
  x.fillStyle = "#ffb7d5";
  x.beginPath(); x.ellipse(22, -120, 6, 3.5, 0, 0, 7); x.fill();
  x.beginPath(); x.ellipse(-12, -120, 6, 3.5, 0, 0, 7); x.fill();
  x.strokeStyle = "#c2185b"; x.lineWidth = 2;
  x.beginPath(); x.arc(5, -121, 4, 0.2, Math.PI - 0.2); x.stroke();
  x.fillStyle = "#ffd9e8";
  for (let i = 0; i < 5; i++) {
    x.beginPath();
    x.ellipse(26 + Math.cos(i * 1.256) * 7, -156 + Math.sin(i * 1.256) * 7, 6, 4, i, 0, 7);
    x.fill();
  }
  // arm reaching to the rod grip
  x.strokeStyle = "#ffe7dc"; x.lineWidth = 11; x.lineCap = "round";
  x.beginPath(); x.moveTo(8, -84); x.quadraticCurveTo(44, -72, 66, -88); x.stroke();
  x.restore();
  // the rod bends under tension — the line's anchor point
  const bend = state.state === "fight" ? state.tension * 78 : state.state === "charging" ? state.power * 38 : 8;
  x.strokeStyle = "#7a4a2b"; x.lineWidth = 6; x.lineCap = "round";
  x.beginPath();
  x.moveTo(gx + 42, gy - 74 + bob);
  x.quadraticCurveTo(gx + 170, gy - 196 + bend * 0.4, gx + 268, gy - 222 + bend);
  x.stroke();
  return { x: gx + 268, y: gy - 222 + bend };
}

function drawSkyAndWater(x, state, t) {
  const { w: W, h: H, waterline } = VIEW;
  const sky = x.createLinearGradient(0, 0, 0, waterline);
  sky.addColorStop(0, "#241457");
  sky.addColorStop(0.45, "#7b3f8c");
  sky.addColorStop(0.78, "#ff7e9d");
  sky.addColorStop(1, "#ffc98b");
  x.fillStyle = sky;
  x.fillRect(0, 0, W, waterline + 4);
  // stars
  x.fillStyle = "#ffffffcc";
  for (let i = 0; i < 90; i++) {
    x.globalAlpha = 0.35 + ((i * 7) % 10) / 16;
    x.fillRect((i * 137) % W, (i * 89) % 260, 2, 2);
  }
  x.globalAlpha = 1;
  // moon with halo
  const halo = x.createRadialGradient(1064, 118, 10, 1064, 118, 200);
  halo.addColorStop(0, "#fff8e0");
  halo.addColorStop(0.25, "#ffe9b8aa");
  halo.addColorStop(1, "#ffe9b800");
  x.fillStyle = halo;
  x.fillRect(840, 0, 440, 340);
  x.fillStyle = "#fff6d8";
  x.beginPath(); x.arc(1064, 118, 58, 0, 7); x.fill();
  x.fillStyle = "#f3dfae";
  for (const c of [[1040, 98, 11], [1088, 140, 8], [1058, 150, 6]]) {
    x.beginPath(); x.arc(c[0], c[1], c[2], 0, 7); x.fill();
  }
  // shooting stars on star-shower nights
  if (state.weather.id === "stars") {
    for (let i = 0; i < 3; i++) {
      const sx = ((t * 260 + i * 520) % 1500) - 100;
      const sy = 50 + i * 62 + ((t * 90 + i * 40) % 54);
      const trail = x.createLinearGradient(sx, sy, sx - 140, sy + 44);
      trail.addColorStop(0, "#ffffff");
      trail.addColorStop(1, "#ffffff00");
      x.strokeStyle = trail; x.lineWidth = 3;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx - 140, sy + 44); x.stroke();
    }
  }
  // clouds, mountains, torii silhouette
  x.fillStyle = "#ffffff2e";
  for (const c of [[330, 96, 0.9], [700, 66, 0.65], [920, 205, 0.5]]) {
    x.save();
    x.translate(c[0] + Math.sin(t * 0.1 + c[0]) * 16, c[1]);
    x.scale(c[2], c[2]);
    for (const o of [0, 60, 120]) { x.beginPath(); x.ellipse(o, 0, 72, 22, 0, 0, 7); x.fill(); }
    x.restore();
  }
  x.fillStyle = "#452870";
  x.beginPath();
  x.moveTo(0, waterline);
  x.lineTo(240, 286); x.lineTo(440, 420); x.lineTo(660, 248);
  x.lineTo(900, 428); x.lineTo(1090, 312); x.lineTo(1280, 420);
  x.lineTo(1280, waterline);
  x.closePath(); x.fill();
  x.fillStyle = "#ffffffd9";
  x.beginPath();
  x.moveTo(660, 248); x.lineTo(694, 282); x.lineTo(674, 291);
  x.lineTo(660, 280); x.lineTo(646, 290); x.lineTo(626, 282);
  x.closePath(); x.fill();
  x.fillStyle = "#8e2450";
  x.fillRect(1168, 352, 13, 112); x.fillRect(1240, 352, 13, 112);
  x.fillRect(1146, 334, 130, 15); x.fillRect(1158, 374, 106, 10);
  // water body
  const water = x.createLinearGradient(0, waterline, 0, H);
  water.addColorStop(0, "#ff9d9d");
  water.addColorStop(0.22, "#7b4a9e");
  water.addColorStop(1, "#16225e");
  x.fillStyle = water;
  x.fillRect(0, waterline, W, H - waterline);
  // moon glitter path
  for (let i = 0; i < 46; i++) {
    const ry = waterline + 12 + i * 3.4;
    const rx = 1064 + Math.sin(i * 2.7 + t * 2) * (12 + i * 1.05);
    x.fillStyle = `rgba(255,240,190,${0.55 - i * 0.009})`;
    roundRectPath(x, rx - 24, ry, 48 + (i % 5) * 7, 3, 2);
    x.fill();
  }
  // drifting wave strokes
  x.strokeStyle = "#ffffff50"; x.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const wy = waterline + 26 + ((i * 47) % 150);
    const wx = (i * 197 + t * 22) % W;
    x.beginPath();
    x.moveTo(wx, wy);
    x.quadraticCurveTo(wx + 26, wy - 5, wx + 52, wy);
    x.stroke();
  }
  // fish shadows cruising under the surface
  for (let i = 0; i < 6; i++) {
    const fx = ((i * 263 + t * (14 + i * 4)) % (W + 240)) - 120;
    const fy = waterline + 74 + ((i * 61) % 96);
    x.globalAlpha = 0.3;
    drawFishShape(x, fx, fy, 0.6, SPECIES[i % 12], false, t * 3 + i);
    x.globalAlpha = 1;
  }
}

function drawPierAndFriends(x, state, t) {
  const { waterline, pierEnd } = VIEW;
  // pier deck and posts
  x.fillStyle = "#5b3a4a";
  x.fillRect(0, waterline, pierEnd, 16);
  for (let i = 0; i < 6; i++) x.fillRect(26 + i * 64, waterline + 16, 15, 84);
  x.fillStyle = "#7a4a5e";
  for (let i = 0; i < 9; i++) x.fillRect(i * 46, waterline, 40, 6);
  // lanterns
  for (const p of [[58, waterline - 62], [372, waterline - 62]]) {
    x.strokeStyle = "#3a2340"; x.lineWidth = 6;
    x.beginPath(); x.moveTo(p[0], waterline); x.lineTo(p[0], p[1]); x.stroke();
    const glow = x.createRadialGradient(p[0], p[1] - 16, 4, p[0], p[1] - 16, 70);
    glow.addColorStop(0, "#ffe9a8");
    glow.addColorStop(1, "#ffb86b00");
    x.fillStyle = glow;
    x.fillRect(p[0] - 70, p[1] - 86, 140, 140);
    x.fillStyle = "#ffcf7d";
    roundRectPath(x, p[0] - 16, p[1] - 38, 32, 42, 13); x.fill();
    x.strokeStyle = "#c96a2b"; x.lineWidth = 2;
    for (let j = 0; j < 3; j++) {
      x.beginPath();
      x.moveTo(p[0] - 16, p[1] - 27 + j * 12);
      x.lineTo(p[0] + 16, p[1] - 27 + j * 12);
      x.stroke();
    }
  }
  // sakura tree leaning over the pier
  x.strokeStyle = "#3a2340"; x.lineCap = "round";
  x.lineWidth = 17;
  x.beginPath(); x.moveTo(38, waterline); x.quadraticCurveTo(70, 330, 140, 262); x.stroke();
  x.lineWidth = 10;
  x.beginPath(); x.moveTo(108, 312); x.quadraticCurveTo(196, 258, 276, 268); x.stroke();
  x.beginPath(); x.moveTo(84, 348); x.quadraticCurveTo(22, 292, -8, 272); x.stroke();
  for (let i = 0; i < 38; i++) {
    const cx = 26 + ((i * 83) % 300);
    const cy = 168 + ((i * 57) % 140);
    x.fillStyle = i % 3 ? "#ffb7d5dd" : "#ff8fb8dd";
    x.beginPath(); x.arc(cx, cy, 23 + ((i * 13) % 19), 0, 7); x.fill();
  }
  x.fillStyle = "#fff1f655";
  for (let i = 0; i < 16; i++) {
    x.beginPath(); x.arc(44 + ((i * 97) % 268), 186 + ((i * 61) % 116), 8, 0, 7); x.fill();
  }
  // catch bucket with a big count
  x.fillStyle = "#8e5a3b";
  x.beginPath();
  x.moveTo(128, waterline - 34); x.lineTo(198, waterline - 34);
  x.lineTo(187, waterline + 4); x.lineTo(139, waterline + 4);
  x.closePath(); x.fill();
  if (state.catches.length) {
    drawFishShape(x, 163, waterline - 40, 0.42, state.catches[state.catches.length - 1].sp, false, t * 4);
  }
  x.fillStyle = "#fff";
  x.font = "900 24px system-ui";
  x.fillText("🧺 " + state.catches.length, 128, waterline - 52);
  // black cat companion watching the water
  x.fillStyle = "#2e1c4d";
  x.beginPath(); x.ellipse(352, waterline - 12, 23, 15, 0, 0, 7); x.fill();
  x.beginPath(); x.arc(371, waterline - 26, 13, 0, 7); x.fill();
  x.beginPath();
  x.moveTo(362, waterline - 36); x.lineTo(360, waterline - 50); x.lineTo(369, waterline - 40);
  x.moveTo(377, waterline - 38); x.lineTo(383, waterline - 51); x.lineTo(385, waterline - 37);
  x.fill();
  x.strokeStyle = "#2e1c4d"; x.lineWidth = 6;
  x.beginPath();
  x.moveTo(331, waterline - 16);
  x.quadraticCurveTo(310, waterline - 38, 319, waterline - 54 + Math.sin(t * 3) * 5);
  x.stroke();
  x.fillStyle = "#ffd166";
  x.beginPath(); x.arc(376, waterline - 27, 2.4, 0, 7); x.fill();
}

function drawSpotZones(x, state, t) {
  // labelled depth zones while aiming — the depth choice is the strategy
  if (state.state !== "idle" && state.state !== "charging") return;
  const { waterline } = VIEW;
  for (const spot of FISHING_SPOTS) {
    const mid = (spot.xFrom + spot.xTo) / 2;
    x.fillStyle = "#160d30a6";
    roundRectPath(x, mid - 86, waterline - 86, 172, 52, 14); x.fill();
    x.textAlign = "center";
    x.fillStyle = "#ffd9e8";
    x.font = "900 19px system-ui";
    x.fillText(spot.label, mid, waterline - 62);
    x.fillStyle = "#bfe3ff";
    x.font = "800 17px system-ui";
    x.fillText(spot.depthM + "m · " + spot.note, mid, waterline - 41);
    x.textAlign = "left";
    x.strokeStyle = "#ffffff38"; x.lineWidth = 2; x.setLineDash([5, 7]);
    x.beginPath(); x.moveTo(spot.xFrom, waterline + 6); x.lineTo(spot.xFrom, waterline + 118); x.stroke();
    x.setLineDash([]);
  }
  const ax = aimLandingX(state.aim);
  x.strokeStyle = "#ffffff"; x.lineWidth = 3; x.setLineDash([7, 7]);
  x.beginPath(); x.arc(ax, waterline + 16, 30 + Math.sin(t * 4) * 4, 0, 7); x.stroke();
  x.setLineDash([]);
  x.fillStyle = "#fff";
  x.font = "900 20px system-ui";
  x.textAlign = "center";
  x.fillText("🎯 " + depthAtX(ax) + "m", ax, waterline - 26);
  x.textAlign = "left";
}

function drawLineBobberAndFish(x, state, t, rodTip) {
  if (!state.bob) return;
  const b = state.bob;
  const by = b.y + Math.sin(t * 3.2) * 4;
  // the fishing line, thick enough to read at thumbnail size
  x.strokeStyle = "#ffffff";
  x.lineWidth = state.state === "fight" ? 3.4 : 2.6;
  x.beginPath();
  x.moveTo(rodTip.x, rodTip.y);
  x.quadraticCurveTo((rodTip.x + b.x) / 2, Math.min(rodTip.y, by) + (state.state === "fight" ? 26 : 96), b.x, by);
  x.stroke();
  // ripples around the bobber
  x.strokeStyle = "#ffffff77"; x.lineWidth = 2.4;
  for (let i = 1; i < 4; i++) {
    x.beginPath();
    x.ellipse(b.x, by + 9, i * 20 + ((t * 24) % 20), i * 5.5, 0, 0, 7);
    x.stroke();
  }
  // bobber
  x.fillStyle = "#ff4757";
  x.beginPath(); x.arc(b.x, by, 13, Math.PI, 0); x.fill();
  x.fillStyle = "#fff";
  x.beginPath(); x.arc(b.x, by, 13, 0, Math.PI); x.fill();
  x.strokeStyle = "#7b1e4d"; x.lineWidth = 2;
  x.beginPath(); x.arc(b.x, by, 13, 0, 7); x.stroke();
  // depth tag under the bobber (hidden in the bite, the ring owns that space)
  const spot = spotForX(b.x);
  if (state.state !== "bite") {
  x.fillStyle = "#160d30c9";
  roundRectPath(x, b.x - 92, by + 30, 184, 34, 17); x.fill();
  x.fillStyle = "#bfe3ff";
  x.font = "900 19px system-ui";
  x.textAlign = "center";
  x.fillText("🌊 " + depthAtX(b.x) + "m · " + spot.label, b.x, by + 53);
  x.textAlign = "left";
  }
  // the approach: a shadow rises under the bobber while you wait, so the
  // bite is read off the water, not just reacted to
  if (state.state === "waiting" || state.state === "bite") {
    const rise = state.state === "bite" ? 1 : Math.min(1, state.t / Math.max(0.1, state.waitFor));
    x.save();
    x.globalAlpha = 0.22 + rise * 0.3;
    drawFishShape(x, b.x - 150 + rise * 128, by + 78 - rise * 34, 0.9 + rise * 0.3,
      SPECIES[(state.day * 3 + state.catches.length) % 12], false, t * 7);
    x.restore();
    // shrinking bite ring: the perfect-hook window, drawn on the water
    if (state.state === "bite") {
      const left = Math.max(0, 1 - state.t / 1.15);
      x.strokeStyle = state.t < 0.38 ? "#ffd166" : "#ffffff";
      x.lineWidth = 5;
      x.beginPath();
      x.arc(b.x, by, 24 + left * 46, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2);
      x.stroke();
    }
  }
  // the bite: one huge exclamation the whole harbor can read
  if (state.state === "bite") {
    x.save();
    x.translate(b.x, by - 92);
    const s = 1 + Math.sin(t * 18) * 0.14;
    x.scale(s, s);
    x.font = "900 92px system-ui";
    x.strokeStyle = "#7b1e4d"; x.lineWidth = 11;
    x.strokeText("!", -13, 32);
    x.fillStyle = "#ffd166";
    x.fillText("!", -13, 32);
    x.restore();
  }
  // the fish on the line — biggest living thing in the frame
  if (state.fish) {
    const f = state.fish;
    // weight you can see: a 9kg legend fills the frame, a minnow does not
    const fishScale = Math.min(2.75, 1.55 + f.kg * 0.14);
    drawFishShape(x, f.x, f.y, fishScale, f.sp, f.x > 700, t * 9, state.surgePhase);
    x.strokeStyle = "#ffffff"; x.lineWidth = 3;
    x.beginPath();
    x.moveTo(b.x, by);
    x.lineTo(f.x + 64 * fishScale * (f.x > 700 ? -1 : 1), f.y - 14);
    x.stroke();
    // name tag riding with the fish
    const label = (f.sp.rar >= 5 ? "👑 " : f.sp.rar >= 4 ? "★ " : "") + f.sp.name + " " + f.kg + "kg";
    x.font = "900 24px system-ui";
    const w = x.measureText(label).width + 34;
    x.fillStyle = "#160d30d9";
    roundRectPath(x, f.x - w / 2, f.y - 52 * fishScale - 34, w, 40, 20); x.fill();
    x.fillStyle = "#ffd166";
    x.textAlign = "center";
    x.fillText(label, f.x, f.y - 52 * fishScale - 6);
    x.textAlign = "left";
  }
}

function drawParticles(x, state, t) {
  const { w: W, h: H } = VIEW;
  // falling sakura petals
  for (const p of state.petals) {
    p.y += p.v * (state.weather.id === "breeze" ? 1.5 : 1);
    p.x += Math.sin(t * 2 + p.p) * 0.7 + (state.weather.id === "breeze" ? 1.1 : 0);
    if (p.y > H) { p.y = -10; p.x = Math.random() * W; }
    x.save();
    x.translate(p.x, p.y);
    x.rotate(t + p.p);
    x.fillStyle = "#ffc7ddcc";
    x.beginPath(); x.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 7); x.fill();
    x.restore();
  }
  // splash droplets
  state.splashes = state.splashes.filter((s) => s.l > 0);
  for (const s of state.splashes) {
    s.x += s.vx; s.y += s.vy; s.vy += 0.22; s.l -= 0.025;
    x.fillStyle = `rgba(255,255,255,${s.l})`;
    x.beginPath(); x.arc(s.x, s.y, 3.8, 0, 7); x.fill();
  }
  // celebration bursts
  state.bursts = state.bursts.filter((b) => b.l > 0);
  for (const b of state.bursts) {
    b.x += b.vx; b.y += b.vy; b.vy += 0.09; b.l -= 0.014;
    x.save();
    x.translate(b.x, b.y);
    x.rotate(b.x * 0.05);
    x.globalAlpha = Math.max(0, b.l);
    x.fillStyle = b.col;
    x.beginPath(); x.ellipse(0, 0, b.s, b.s * 0.55, 0, 0, 7); x.fill();
    x.restore();
  }
  x.globalAlpha = 1;
  // fireflies
  for (let i = 0; i < 22; i++) {
    x.fillStyle = `rgba(255,230,150,${0.35 + 0.35 * Math.sin(t * 3 + i)})`;
    x.beginPath();
    x.arc((i * 173) % W, 360 + ((i * 47) % 170) + Math.sin(t * 2 + i) * 9, 2.8, 0, 7);
    x.fill();
  }
  // perfect-hook banner
  if (state.banner && performance.now() < state.banner.until) {
    const a = Math.min(1, (state.banner.until - performance.now()) / 400);
    x.save();
    x.globalAlpha = a;
    x.font = "900 52px Georgia";
    x.textAlign = "center";
    x.strokeStyle = "#7b1e4d"; x.lineWidth = 10;
    x.strokeText(state.banner.text, W / 2, 196);
    x.fillStyle = "#ffd166";
    x.fillText(state.banner.text, W / 2, 196);
    x.restore();
    x.textAlign = "left";
  }
}

export function drawHarborScene(x, state, t) {
  drawSkyAndWater(x, state, t);
  drawSpotZones(x, state, t);
  drawPierAndFriends(x, state, t);
  const rodTip = drawFisherGirl(x, state, t);
  drawLineBobberAndFish(x, state, t, rodTip);
  drawParticles(x, state, t);
}
