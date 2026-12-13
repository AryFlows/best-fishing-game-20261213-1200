// Reel tension — the catch you read rather than mash. Hold to gain line,
// ease off when the fish surges, and never let the strain needle kiss red.

import { drawFish, drawSplash } from './fish-art.js';
import { RARITY } from './config-and-species.js';

// One tick of the fight. Returns 'caught', 'snapped', 'escaped' or null.
// S.fight: { species, weightKg, progress, stamina, surge, surgeTimer }
export function updateFight(S, dt, holding, rand) {
  const fight = S.fight;
  const strength = fight.species.fight * (0.7 + Math.min(1.4, fight.weightKg / 4));
  fight.surgeTimer -= dt;
  if (fight.surgeTimer <= 0) {
    fight.surge = !fight.surge;
    fight.surgeTimer = fight.surge ? 0.9 + rand() * 1.1 : 1.4 + rand() * 1.8;
  }
  const lineCap = 100 * (S.gearTension || 1);
  if (holding) {
    // Reeling into a surge is how lines snap; reeling a tired fish is free.
    const strainRate = (fight.surge ? 34 : 15) * strength * (0.45 + fight.stamina * 0.75);
    S.tension += strainRate * dt;
    const gain = (fight.surge ? 2.2 : 9.5) * (1.25 - fight.stamina * 0.55);
    fight.progress += gain * dt;
    fight.stamina = Math.max(0, fight.stamina - dt * (fight.surge ? 0.02 : 0.085));
    S.reelClicks = (S.reelClicks || 0) + dt * 14;
  } else {
    S.tension -= 46 * dt;
    fight.progress -= (fight.surge ? 4.6 : 1.1) * dt;
    fight.stamina = Math.min(1, fight.stamina + dt * 0.016);
  }
  S.tension = Math.max(0, S.tension);
  fight.progress = Math.max(0, Math.min(100, fight.progress));
  if (S.tension >= lineCap) return 'snapped';
  if (fight.progress >= 100) return 'caught';
  if (fight.progress <= 0 && fight.surge && !holding && fight.stamina > 0.92) return 'escaped';
  return null;
}

// Where the fighting fish is: far out and deep at first, close and leaping late.
export function fightFishPosition(S, t) {
  const fight = S.fight;
  const closeness = fight.progress / 100;
  const x = S.bobber.x + (470 - S.bobber.x) * closeness * 0.92
    + Math.sin(t * 1.7) * (26 - closeness * 14);
  const leap = fight.leap > 0 ? Math.sin(Math.min(1, fight.leap) * Math.PI) : 0;
  const y = 540 - closeness * 26 - leap * 118 + Math.sin(t * 3.1) * 5;
  return { x, y, leap };
}

export function drawFightingFish(ctx, S, t) {
  if (S.phase !== 'reeling' || !S.fight) return;
  const pos = fightFishPosition(S, t);
  S.fishPos = { x: pos.x - 40, y: pos.y - 6 };
  const len = 92 + Math.min(120, S.fight.weightKg * 16);
  if (pos.leap > 0.12) {
    drawSplash(ctx, pos.x, 536, t, 0.8 + pos.leap * 0.7);
    drawFish(ctx, S.fight.species, pos.x, pos.y, len, -1, t,
      { tilt: -0.5 + pos.leap * 0.85, bend: Math.sin(t * 18) * 0.14 });
  } else {
    // Under the surface: a coloured shape thrashing, tail breaking water.
    drawFish(ctx, S.fight.species, pos.x, pos.y + 16, len, -1, t,
      { alpha: 0.82, bend: Math.sin(t * 13) * 0.16 });
    drawSplash(ctx, pos.x - len * 0.42, 534, t, 0.55);
    ctx.strokeStyle = 'rgba(240,250,255,0.6)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(pos.x, 538, len * 0.62, 11, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Name tag so the stakes are readable mid-fight.
  const sp = S.fight.species;
  ctx.font = '800 21px Georgia, serif';
  ctx.textAlign = 'center';
  const label = `${sp.name} · ${S.fight.weightKg.toFixed(1)} kg`;
  const w = ctx.measureText(label).width + 26;
  const ly = Math.max(120, pos.y - 86);
  ctx.fillStyle = 'rgba(10,26,36,0.72)';
  ctx.beginPath(); ctx.roundRect(pos.x - w / 2, ly - 27, w, 36, 10); ctx.fill();
  ctx.fillStyle = RARITY[sp.rarity].color;
  ctx.fillText(label, pos.x, ly);
  if (S.fight.surge) {
    ctx.font = '900 26px Georgia, serif';
    ctx.fillStyle = '#ffb199';
    ctx.fillText('SURGE — ease off!', pos.x, ly - 40);
  }
}

// The tension gauge: one wide strain bar with green, amber and red zones and
// a needle that trembles near the breaking point, progress and stamina below.
// Horizontal, so it stays readable when the whole frame is shrunk to a thumb.
export function drawTensionMeter(ctx, S, t) {
  if (S.phase !== 'reeling' || !S.fight) return;
  const bx = 390, bw = 500, by = 574, bh = 28;
  const cap = 100 * (S.gearTension || 1);
  const frac = Math.min(1.12, S.tension / cap);
  ctx.save();
  ctx.fillStyle = 'rgba(10,26,36,0.72)';
  ctx.beginPath(); ctx.roundRect(340, 532, 600, 136, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,210,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const zone = (from, to, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(bx + from * bw, by, (to - from) * bw, bh);
  };
  zone(0, 0.55, '#57b26a');
  zone(0.55, 0.8, '#e8b13a');
  zone(0.8, 1, '#d94f3a');
  ctx.strokeStyle = 'rgba(255,246,224,0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);
  // Zone labels under the bar, SNAP in warning red at the breaking end.
  ctx.font = '800 16px Georgia, serif';
  ctx.textAlign = 'center';
  for (const [f, text, color] of [[0.14, 'slack', '#a8d8ae'], [0.67, 'working', '#f2d38a'],
                                  [0.9, 'danger — SNAP', '#ff8a6c']]) {
    ctx.fillStyle = color;
    ctx.fillText(text, bx + f * bw - (f === 1 ? 24 : 0), by + bh + 21);
  }
  // Needle: a bright blade across the bar, trembling as strain climbs.
  const tremble = frac > 0.7 ? Math.sin(t * 47) * 3 : 0;
  const nx = bx + Math.min(1, frac) * bw + tremble;
  ctx.fillStyle = '#fff6e0';
  ctx.beginPath();
  ctx.moveTo(nx - 9, by - 13);
  ctx.lineTo(nx + 9, by - 13);
  ctx.lineTo(nx, by + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(nx - 3, by - 4, 6, bh + 8);

  ctx.font = '900 26px Georgia, serif';
  ctx.fillStyle = frac > 0.8 ? '#ff9d87' : '#fff3d6';
  ctx.fillText(frac > 0.8 ? 'LINE TENSION — EASE OFF!' : 'LINE TENSION', 640, 564);

  // Progress to the net and the fish's remaining stamina.
  const bar = (x, value, color, label) => {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.roundRect(x, 634, 242, 20, 9); ctx.fill();
    ctx.fillStyle = color;
    if (value > 0.01) {
      ctx.beginPath(); ctx.roundRect(x, 634, 242 * Math.min(1, value), 20, 9); ctx.fill();
    }
    ctx.font = '800 15px Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, x + 121, 649);
  };
  bar(366, S.fight.progress / 100, '#2f7fc4',
    `TO THE NET  ${Math.round(S.fight.progress)}%`);
  bar(672, S.fight.stamina, '#c4527e',
    S.fight.surge ? 'FISH SURGING' : 'FISH STAMINA');
  ctx.restore();
}
