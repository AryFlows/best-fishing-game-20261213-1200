// Stillwater Ledger — main loop, state and input.
// A dawn-to-dusk fishing day: cast to a spot, read the bite, fight the
// tension, count the catch in the creel log, and spend the day at the shop.

import { VIEW, GEAR, SPOTS, spotById } from './config-and-species.js';
import { drawSkyAndShore, drawWater, drawSpotDressing, drawDockAndAngler } from './water-and-sky.js';
import {
  pickSpecies, rollWeightKg, biteDelay, landingSpot,
  drawFishingLine, drawBobberAndShadows, drawAimGuide, castVelocity,
} from './cast-and-bite.js';
import { updateFight, drawFightingFish, drawTensionMeter } from './reel-tension.js';
import {
  drawHud, drawCreelPanel, drawShopPanel, drawCatchCard,
  drawPowerMeter, drawHintBar, recordCatch, sellCreel, buyGear,
} from './creel-log-and-shop.js';
import { drawSplash } from './fish-art.js';
import { ensureAudio, toggleMute, sfx } from './audio-synth.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');

const S = {
  t: 0, frozen: false, paused: false,
  day: 1, dayPhase: 0.06,
  phase: 'aim', spotId: 'reeds',
  aimAngle: -0.72, rodAngle: -0.55, rodBend: 0,
  charging: false, power: 0, powerDir: 1, holding: false,
  lure: { x: 0, y: 0, vx: 0, vy: 0 },
  bobber: { x: 648, y: 514 },
  waitTimer: 0, nibble: 0, nibbleTimer: 0, biteWindow: 0,
  shadowSpecies: [],
  fight: null, tension: 0, fishPos: { x: 470, y: 500 }, reelClicks: 0,
  coins: 30, creel: [], journal: {}, caughtToday: 0, bestKg: 0,
  gear: { rod: 0, line: 0, lure: 0 },
  shopOpen: false, showCreel: false, lastCatch: null,
  toast: '', toastTimer: 0, particles: [],
};

function refreshGearStats() {
  S.gearCast = GEAR.rod[S.gear.rod].cast;
  S.gearTension = GEAR.line[S.gear.line].tension;
}
refreshGearStats();

function toast(message, seconds = 2.6) {
  S.toast = message;
  S.toastTimer = seconds;
}

function burst(x, y, n = 26, color = 'rgba(240,250,255,') {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.15 + Math.random() * 0.7);
    const speed = 60 + Math.random() * 190;
    S.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      life: 0.7 + Math.random() * 0.5, color,
    });
  }
}

function startCast() {
  const v = castVelocity(S);
  S.lure = { x: 505, y: 300, vx: v.x, vy: v.y };
  S.phase = 'flying';
  S.charging = false;
  sfx.cast();
}

function landLure() {
  S.bobber = { x: Math.max(440, Math.min(1245, S.lure.x)), y: 514 };
  const spot = landingSpot(S.bobber.x);
  S.spotId = spot.id;
  S.phase = 'waiting';
  S.waitTimer = biteDelay(S.gear.lure, Math.random);
  S.nibbleTimer = 0.8 + Math.random() * 1.4;
  S.shadowSpecies = [0, 1, 2].map(() =>
    pickSpecies(spot.id, S.dayPhase, S.gear.lure, Math.random));
  burst(S.bobber.x, 516, 18);
  sfx.plop();
  toast(`${spot.name} — ${spot.blurb}`, 2.2);
}

function startFight() {
  const species = pickSpecies(S.spotId, S.dayPhase, S.gear.lure, Math.random);
  S.fight = {
    species,
    weightKg: rollWeightKg(species, Math.random),
    progress: 6, stamina: 1, surge: false,
    surgeTimer: 1.6 + Math.random(), leap: 0, leapTimer: 2 + Math.random() * 2,
  };
  S.tension = 22;
  S.phase = 'reeling';
  burst(S.bobber.x, 516, 34);
  sfx.hook();
  sfx.splash();
  toast(`Hooked a ${species.name}!`, 2);
}

function endFight(result) {
  if (result === 'caught') {
    S.lastCatch = recordCatch(S, S.fight.species, S.fight.weightKg);
    S.phase = 'caught';
    S.fishPos = { x: 470, y: 466 };
    burst(470, 500, 40, 'rgba(255,226,150,');
    sfx.caught();
  } else if (result === 'snapped') {
    toast('The line snapped! Ease off through surges.', 3);
    sfx.snap();
    S.phase = 'aim';
  } else {
    toast('It shook the hook and slipped away…', 3);
    sfx.splash();
    S.phase = 'aim';
  }
  S.fight = null;
  S.tension = 0;
  S.power = 0;
}

function pressAction() {
  ensureAudio();
  if (S.paused || S.shopOpen) return;
  if (S.phase === 'aim' && !S.charging) {
    S.charging = true;
    S.power = 0;
    S.powerDir = 1;
  } else if (S.phase === 'waiting') {
    toast('Too early — that was only a nibble. The fish is gone.', 2.8);
    sfx.splash();
    S.phase = 'aim';
    S.power = 0;
  } else if (S.phase === 'bite') {
    startFight();
  } else if (S.phase === 'caught') {
    S.phase = 'aim';
    S.lastCatch = null;
    S.power = 0;
  }
  S.holding = true;
}

function releaseAction() {
  if (S.phase === 'aim' && S.charging) startCast();
  S.holding = false;
}

function update(dt) {
  S.t += dt;
  if (S.toastTimer > 0) S.toastTimer -= dt;
  // The day runs dawn to dusk in about four minutes; hours change who feeds.
  S.dayPhase += dt / 240;
  if (S.dayPhase >= 1) {
    S.dayPhase = 0;
    S.day += 1;
    S.caughtToday = 0;
    toast(`Day ${S.day} — first light on the lake again.`, 3.4);
    sfx.bird();
  }
  for (const p of S.particles) {
    p.life -= dt;
    p.vy += 520 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  S.particles = S.particles.filter((p) => p.life > 0);
  if (Math.random() < dt * 0.05) sfx.bird();

  if (S.phase === 'aim') {
    S.rodBend += (0 - S.rodBend) * dt * 6;
    S.rodAngle = S.charging
      ? -1.18 + S.power * 0.24
      : S.aimAngle + 0.18 + Math.sin(S.t * 1.6) * 0.02;
    if (S.charging) {
      S.power += S.powerDir * dt * 1.05;
      if (S.power >= 1) { S.power = 1; S.powerDir = -1; }
      if (S.power <= 0) { S.power = 0; S.powerDir = 1; }
    }
  } else if (S.phase === 'flying') {
    S.rodAngle += (-0.34 - S.rodAngle) * dt * 7;
    S.lure.vy += 620 * dt;
    S.lure.x += S.lure.vx * dt;
    S.lure.y += S.lure.vy * dt;
    if (S.lure.y >= 514) landLure();
  } else if (S.phase === 'waiting') {
    S.rodAngle += (-0.42 - S.rodAngle) * dt * 4;
    S.rodBend += (0.05 - S.rodBend) * dt * 4;
    S.waitTimer -= dt;
    S.nibbleTimer -= dt;
    if (S.nibble > 0) S.nibble -= dt;
    if (S.nibbleTimer <= 0 && S.waitTimer > 0.7) {
      S.nibble = 0.55;
      S.nibbleTimer = 0.9 + Math.random() * 1.6;
      sfx.nibble();
    }
    if (S.waitTimer <= 0) {
      S.phase = 'bite';
      S.biteWindow = 0.95;
      sfx.bite();
      burst(S.bobber.x, 516, 22);
    }
  } else if (S.phase === 'bite') {
    S.rodBend += (0.2 - S.rodBend) * dt * 8;
    S.biteWindow -= dt;
    if (S.biteWindow <= 0) {
      toast('Too late — it spat the hook. Watch for the BITE!', 2.8);
      S.phase = 'aim';
      S.power = 0;
    }
  } else if (S.phase === 'reeling') {
    const before = Math.floor(S.reelClicks);
    const result = updateFight(S, dt, S.holding, Math.random);
    if (S.holding && Math.floor(S.reelClicks) > before) sfx.reel();
    if (S.tension > 78 * S.gearTension && Math.random() < dt * 3) sfx.strain();
    S.rodAngle += (-0.58 - S.rodAngle) * dt * 5;
    S.rodBend += (Math.min(1, S.tension / 95) - S.rodBend) * dt * 7;
    if (S.fight) {
      S.fight.leapTimer -= dt;
      if (S.fight.leap > 0) S.fight.leap += dt * 1.15;
      if (S.fight.leap >= 1) { S.fight.leap = 0; sfx.splash(); }
      if (S.fight.leapTimer <= 0 && S.fight.progress > 28) {
        S.fight.leap = 0.01;
        S.fight.leapTimer = 2.4 + Math.random() * 2.6;
        sfx.splash();
      }
    }
    if (result) endFight(result);
  } else if (S.phase === 'caught') {
    S.rodAngle += (-0.3 - S.rodAngle) * dt * 4;
    S.rodBend += (0.16 - S.rodBend) * dt * 4;
  }
}

function render() {
  const t = S.t;
  const pal = drawSkyAndShore(ctx, S, t);
  drawWater(ctx, S, t, pal);
  drawSpotDressing(ctx, S, t);
  drawBobberAndShadows(ctx, S, t);
  drawFightingFish(ctx, S, t);
  drawDockAndAngler(ctx, S, t);
  drawFishingLine(ctx, S, t);
  drawAimGuide(ctx, S);
  for (const p of S.particles) {
    ctx.fillStyle = p.color + Math.min(0.95, p.life) + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  if (S.phase === 'caught' && S.lastCatch) drawSplash(ctx, 470, 512, t, 0.7);
  drawHud(ctx, S, t);
  if (S.shopOpen) {
    drawCreelPanel(ctx, S, 24, 92, 330);
    drawShopPanel(ctx, S, t);
  } else if (S.showCreel) {
    drawCreelPanel(ctx, S, 928, 84, 330);
  }
  if (S.phase === 'caught') drawCatchCard(ctx, S, t);
  drawTensionMeter(ctx, S, t);
  drawPowerMeter(ctx, S);
  drawHintBar(ctx, S);
  // A soft vignette keeps the eye on the water.
  const vig = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(6,14,22,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

let lastStamp = performance.now();
function frame(stamp) {
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  if (!S.frozen && !S.paused) update(dt);
  render();
  requestAnimationFrame(frame);
}

// --- Input: mouse aims, hold/release casts and reels, keys run the ledger.
function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.w / rect.width),
    y: (event.clientY - rect.top) * (VIEW.h / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  const frac = Math.max(0, Math.min(1, (560 - p.y) / 480));
  S.aimAngle = -0.38 - frac * 0.68;
});
canvas.addEventListener('mousedown', (event) => {
  ensureAudio();
  const p = canvasPoint(event);
  if (S.shopOpen) {
    if (p.x > 618 && p.x < 1234 && p.y > 158 && p.y < 216) {
      toast(sellCreel(S)); sfx.coin();
    } else if (p.x > 618 && p.x < 1234 && p.y > 234 && p.y < 310) {
      toast(buyGear(S, 'rod')); refreshGearStats(); sfx.buy();
    } else if (p.x > 618 && p.x < 1234 && p.y > 320 && p.y < 396) {
      toast(buyGear(S, 'line')); refreshGearStats(); sfx.buy();
    } else if (p.x > 618 && p.x < 1234 && p.y > 406 && p.y < 482) {
      toast(buyGear(S, 'lure')); refreshGearStats(); sfx.buy();
    }
    return;
  }
  pressAction();
});
window.addEventListener('mouseup', releaseAction);

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    pressAction();
  } else if (key === 'arrowup') {
    S.aimAngle = Math.max(-1.06, S.aimAngle - 0.05);
  } else if (key === 'arrowdown') {
    S.aimAngle = Math.min(-0.38, S.aimAngle + 0.05);
  } else if (key === '1' || key === '2' || key === '3') {
    const spot = SPOTS[Number(key) - 1];
    S.spotId = spot.id;
    toast(`${spot.name} — ${spot.blurb}`, 2.4);
  } else if (key === 'b' || key === 'tab') {
    event.preventDefault();
    ensureAudio();
    S.shopOpen = !S.shopOpen;
    if (S.shopOpen) S.showCreel = true;
  } else if (key === 'p') {
    S.paused = !S.paused;
  } else if (key === 'm') {
    ensureAudio();
    toast(toggleMute() ? 'Sound off — just the lake.' : 'Sound on.', 1.6);
  } else if (S.shopOpen && key === 's') {
    toast(sellCreel(S)); sfx.coin();
  } else if (S.shopOpen && key === 'r') {
    toast(buyGear(S, 'rod')); refreshGearStats(); sfx.buy();
  } else if (S.shopOpen && key === 'l') {
    toast(buyGear(S, 'line')); refreshGearStats(); sfx.buy();
  } else if (S.shopOpen && key === 'u') {
    toast(buyGear(S, 'lure')); refreshGearStats(); sfx.buy();
  } else if (key === 'c') {
    S.showCreel = !S.showCreel;
  }
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ' || event.key === 'Enter') releaseAction();
});

// Deterministic screenshot scenes: ?shot=cover|bite|shop|caught
const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) {
  applyShot(S, shotName);
  refreshGearStats();
} else {
  toast('Dawn rise — cast to the reeds, or press B for the shop.', 3.6);
}
requestAnimationFrame(frame);
