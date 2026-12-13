// Cast and bite — where the lure lands picks the spot, the hour picks who is
// feeding, and the bite is read, not mashed: nibbles telegraph, then one
// clear BITE moment with a hook window you can be early or late for.

import { SPECIES, GEAR, hourWeight, spotAtX } from './config-and-species.js';
import { rodTip } from './water-and-sky.js';
import { drawFish } from './fish-art.js';

// Weighted species roll: spot favour × hour activity × lure rarity pull.
export function pickSpecies(spotId, dayPhase, lureTier, rand) {
  const lure = GEAR.lure[lureTier];
  let total = 0;
  const weights = SPECIES.map((sp) => {
    let w = (sp.spots[spotId] || 0.1) * hourWeight(sp, dayPhase);
    if (sp.rarity === 'rare' || sp.rarity === 'epic' || sp.rarity === 'legendary') {
      w *= lure.rare;
    }
    total += w;
    return w;
  });
  let roll = rand() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollWeightKg(species, rand) {
  const skew = Math.pow(rand(), 1.6); // most fish modest, a few memorable
  return species.minKg + (species.maxKg - species.minKg) * skew;
}

// Seconds until the real bite; better lures shorten the wait.
export function biteDelay(lureTier, rand) {
  return (3.2 + rand() * 4.6) / GEAR.lure[lureTier].bite;
}

export function landingSpot(x) {
  return spotAtX(x);
}

// The line: slack and sagging while you wait, bar-taut when a fish pulls.
// Sag amount is the tension story told in one curve.
export function drawFishingLine(ctx, S, t) {
  const tip = rodTip(S);
  let end = null;
  if (S.phase === 'flying' || S.phase === 'waiting' || S.phase === 'bite') {
    end = S.phase === 'flying' ? S.lure : S.bobber;
  } else if (S.phase === 'reeling' || S.phase === 'caught') {
    end = S.fishPos;
  }
  if (!end) return;
  const taut = S.phase === 'reeling' ? Math.min(1, S.tension / 85) : 0;
  const dist = Math.hypot(end.x - tip.x, end.y - tip.y);
  const sag = (1 - taut) * Math.min(64, dist * 0.16) + Math.sin(t * 2.2) * 2;
  ctx.strokeStyle = taut > 0.75 ? 'rgba(255,240,200,0.98)' : 'rgba(245,250,252,0.85)';
  ctx.lineWidth = taut > 0.75 ? 2.4 : 1.7;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, (tip.y + end.y) / 2 + sag, end.x, end.y);
  ctx.stroke();
  if (taut > 0.8) {
    // Strain shimmer along a line near its limit.
    ctx.strokeStyle = 'rgba(255,120,90,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y + 2);
    ctx.quadraticCurveTo((tip.x + end.x) / 2, (tip.y + end.y) / 2 + sag + 3, end.x, end.y + 2);
    ctx.stroke();
  }
}

export function drawBobberAndShadows(ctx, S, t) {
  // Fish shadows circling the bait — the wait has something to watch.
  if (S.phase === 'waiting' || S.phase === 'bite') {
    for (let i = 0; i < 3; i++) {
      const a = t * (0.5 + i * 0.17) + i * 2.2;
      const r = 66 - i * 15 + Math.sin(t * 1.3 + i) * 8;
      const sx = S.bobber.x + Math.cos(a) * r;
      const sy = S.bobber.y + 44 + Math.sin(a) * 15 + i * 13;
      const sp = S.shadowSpecies[i % S.shadowSpecies.length];
      drawFish(ctx, sp, sx, sy, 84 - i * 12, Math.cos(a + 0.4) > 0 ? 1 : -1, t + i,
        { shadow: true, alpha: 0.72 - i * 0.12 });
    }
  }
  if (S.phase === 'flying') {
    // The lure in flight, trailing a glint.
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.arc(S.lure.x, S.lure.y, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e07b39';
    ctx.beginPath(); ctx.arc(S.lure.x, S.lure.y, 2.6, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (S.phase !== 'waiting' && S.phase !== 'bite') return;

  const dip = S.phase === 'bite' ? 13 : (S.nibble > 0 ? 6 : Math.sin(t * 2.6) * 2.4);
  const bx = S.bobber.x, by = S.bobber.y + dip;
  // Expanding rings, faster and wider as the bite builds.
  const ringRate = S.phase === 'bite' ? 2.4 : 0.9;
  for (let i = 0; i < 3; i++) {
    const phase = (t * ringRate + i / 3) % 1;
    ctx.strokeStyle = `rgba(240,250,255,${0.55 * (1 - phase)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(bx, S.bobber.y + 6, 12 + phase * (S.phase === 'bite' ? 74 : 44),
      4 + phase * 13, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Red-and-white bobber with a stem; it vanishes under on the bite.
  ctx.fillStyle = '#f4f6f8';
  ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d93a2e';
  ctx.beginPath(); ctx.arc(bx, by, 10, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(bx - 10, by - 2, 20, 3.4);
  ctx.strokeStyle = '#f4f6f8';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx, by - 9); ctx.lineTo(bx, by - 24); ctx.stroke();
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath(); ctx.arc(bx, by - 26, 4, 0, Math.PI * 2); ctx.fill();

  if (S.phase === 'bite') {
    // The bite reads from across the room: burst, rings, and the word itself.
    const pulse = 1 + Math.sin(t * 16) * 0.07;
    ctx.save();
    ctx.translate(bx, by - 84);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffd54f';
    ctx.strokeStyle = '#8a4a10';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = i % 2 ? 44 : 62;
      const px = Math.cos(a) * r * 1.55, py = Math.sin(a) * r * 0.62;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5d2e08';
    ctx.font = '900 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BITE!', 0, 2);
    ctx.restore();
    ctx.textBaseline = 'alphabetic';
  } else if (S.nibble > 0) {
    ctx.font = '700 21px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,248,225,0.95)';
    ctx.fillText('… nibble …', bx, by - 52);
  }
}

// Dotted aim arc while charging: power and angle made visible before release.
export function drawAimGuide(ctx, S) {
  if (S.phase !== 'aim' || !S.charging) return;
  const tip = rodTip(S);
  const v = castVelocity(S);
  ctx.fillStyle = 'rgba(255,248,225,0.9)';
  let x = tip.x, y = tip.y, vx = v.x, vy = v.y;
  for (let i = 0; i < 34; i++) {
    vy += 620 * 0.055;
    x += vx * 0.055;
    y += vy * 0.055;
    if (y > 512) break;
    if (i % 2 === 0) {
      ctx.globalAlpha = 0.95 - i * 0.02;
      ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Landing ring where the lure will meet the water.
  ctx.strokeStyle = '#ffd54f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, 514, 26, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function castVelocity(S) {
  const power = 330 + S.power * 560 * (S.gearCast || 1);
  const angle = S.aimAngle; // radians above horizontal, negative = up
  return { x: Math.cos(angle) * power, y: Math.sin(angle) * power };
}
