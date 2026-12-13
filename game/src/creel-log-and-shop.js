// Creel log and shop — what the day was worth, written down. Every catch is
// counted, weighed and priced here; selling funds gear that changes the cast.

import { GEAR, RARITY, SPECIES, clockLabel, phaseName, spotById } from './config-and-species.js';
import { drawFish } from './fish-art.js';

export function creelValue(S) {
  return S.creel.reduce((sum, entry) => sum + entry.coins, 0);
}

export function creelWeight(S) {
  return S.creel.reduce((sum, entry) => sum + entry.kg, 0);
}

export function recordCatch(S, species, kg) {
  const coins = Math.max(2, Math.round(kg * species.coinsPerKg * RARITY[species.rarity].coinMult));
  const entry = { species, kg, coins, at: clockLabel(S.dayPhase) };
  S.creel.push(entry);
  S.journal[species.id] = (S.journal[species.id] || 0) + 1;
  S.caughtToday += 1;
  S.bestKg = Math.max(S.bestKg, kg);
  return entry;
}

export function sellCreel(S) {
  const value = creelValue(S);
  if (!S.creel.length) return 'The creel is empty — catch something first.';
  S.coins += value;
  S.creel = [];
  return `Sold the creel for ${value} coins.`;
}

export function buyGear(S, kind) {
  const tier = S.gear[kind];
  const next = GEAR[kind][tier + 1];
  if (!next) return 'Already the finest on the lake.';
  if (S.coins < next.price) return `Need ${next.price} coins for the ${next.name}.`;
  S.coins -= next.price;
  S.gear[kind] += 1;
  return `${next.name} bought — feel the difference on the next cast.`;
}

function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(12,28,38,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,170,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function coinIcon(ctx, x, y, r = 10) {
  ctx.save(); // never leak font or alignment into the caller's next text
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r - 3, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a5a10';
  ctx.font = `900 ${r + 3}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('c', x, y + r * 0.42);
  ctx.restore();
}

// Top strip: title, day clock with a sun-arc, coins, creel count and spot.
export function drawHud(ctx, S, t) {
  panel(ctx, 14, 12, 1252, 58, 0.62);
  ctx.textAlign = 'left';
  ctx.font = '900 27px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('STILLWATER LEDGER', 30, 50);
  ctx.font = 'italic 600 16px Georgia, serif';
  ctx.fillStyle = '#bcd6de';
  ctx.fillText(`Day ${S.day} · ${phaseName(S.dayPhase)}`, 332, 50);

  // Day clock: an arc the sun travels, dawn left to dusk right.
  const cx = 640, cy = 64, r = 36;
  ctx.strokeStyle = 'rgba(255,240,210,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, Math.PI * 2); ctx.stroke();
  const sa = Math.PI + S.dayPhase * Math.PI;
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath();
  ctx.arc(cx + Math.cos(sa) * r, cy + Math.sin(sa) * r, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '900 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(clockLabel(S.dayPhase), cx, 52);

  // Coins and the counted catch.
  coinIcon(ctx, 782, 41, 12);
  ctx.textAlign = 'left';
  ctx.font = '900 27px Georgia, serif';
  ctx.fillStyle = '#ffd54f';
  ctx.fillText(String(S.coins), 802, 51);
  ctx.font = '800 21px Georgia, serif';
  ctx.fillStyle = '#eaf4f6';
  ctx.fillText(`Creel ${S.creel.length} fish · ${creelWeight(S).toFixed(1)} kg`, 892, 50);

  const spot = spotById(S.spotId);
  ctx.textAlign = 'right';
  ctx.font = '800 19px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`${spot.key} ${spot.name}`, 1248, 50);
  void t;
}

// The ledger page: recent catches with species, weight, time and price,
// plus the running total the day is worth so far.
export function drawCreelPanel(ctx, S, x, y, w) {
  const rows = Math.min(5, S.creel.length);
  const h = 122 + rows * 40;
  panel(ctx, x, y, w, h, 0.82);
  ctx.textAlign = 'left';
  ctx.font = '900 24px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('CREEL LOG', x + 18, y + 34);
  ctx.font = 'italic 600 15px Georgia, serif';
  ctx.fillStyle = '#bcd6de';
  ctx.fillText(`caught today: ${S.caughtToday}`, x + 18, y + 56);

  const recent = S.creel.slice(-5).reverse();
  if (!recent.length) {
    ctx.font = 'italic 600 18px Georgia, serif';
    ctx.fillStyle = '#cfe3ea';
    ctx.fillText('Nothing yet — the ledger waits.', x + 18, y + 92);
  }
  recent.forEach((entry, i) => {
    const ry = y + 90 + i * 40;
    drawFish(ctx, entry.species, x + 42, ry - 7, 46, 1, i * 1.3, { bend: 0.04 });
    ctx.font = '800 18px Georgia, serif';
    ctx.fillStyle = RARITY[entry.species.rarity].color;
    ctx.fillText(entry.species.name, x + 84, ry);
    ctx.font = '700 16px Georgia, serif';
    ctx.fillStyle = '#eaf4f6';
    ctx.fillText(`${entry.kg.toFixed(1)} kg · ${entry.at}`, x + 84, ry + 19);
    coinIcon(ctx, x + w - 66, ry - 4, 9);
    ctx.font = '900 19px Georgia, serif';
    ctx.fillStyle = '#ffd54f';
    ctx.fillText(String(entry.coins), x + w - 50, ry + 3);
  });

  const totalY = y + h - 24;
  ctx.strokeStyle = 'rgba(255,225,170,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 16, totalY - 26); ctx.lineTo(x + w - 16, totalY - 26); ctx.stroke();
  ctx.font = '900 21px Georgia, serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('Day so far', x + 18, totalY);
  coinIcon(ctx, x + w - 152, totalY - 7, 10);
  ctx.fillStyle = '#ffd54f';
  ctx.fillText(`${creelValue(S)} coins`, x + w - 134, totalY);
  return h;
}

// Shop: sell the creel, then three gear ladders. Each rung says what it does
// to the cast, the line, or the bite — gear you can feel, not just own.
export function drawShopPanel(ctx, S, t) {
  const x = 596, y = 92, w = 660, h = 520;
  panel(ctx, x, y, w, h, 0.9);
  ctx.textAlign = 'left';
  ctx.font = '900 32px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('TACKLE SHOP & LEDGER', x + 26, y + 46);
  coinIcon(ctx, x + w - 150, y + 36, 12);
  ctx.font = '900 28px Georgia, serif';
  ctx.fillStyle = '#ffd54f';
  ctx.fillText(String(S.coins), x + w - 130, y + 46);

  // Sell row.
  ctx.fillStyle = 'rgba(87,178,106,0.28)';
  ctx.beginPath(); ctx.roundRect(x + 22, y + 66, w - 44, 58, 12); ctx.fill();
  ctx.font = '900 23px Georgia, serif';
  ctx.fillStyle = '#d9f2dc';
  ctx.fillText(`[S] Sell creel — ${S.creel.length} fish, ${creelWeight(S).toFixed(1)} kg`, x + 40, y + 93);
  ctx.fillStyle = '#ffd54f';
  ctx.fillText(`+${creelValue(S)} coins`, x + 40, y + 117);

  const rows = [
    ['rod', 'R', 'Rod — casts farther',
      (g) => `cast ×${g.cast.toFixed(2)}`],
    ['line', 'L', 'Line — holds more tension',
      (g) => `tension ×${g.tension.toFixed(2)}`],
    ['lure', 'U', 'Lure — quicker, rarer bites',
      (g) => `bite ×${g.bite.toFixed(2)} · rare ×${g.rare.toFixed(1)}`],
  ];
  rows.forEach(([kind, key, blurb, stat], i) => {
    const ry = y + 142 + i * 86;
    const tier = S.gear[kind];
    const current = GEAR[kind][tier];
    const next = GEAR[kind][tier + 1];
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.beginPath(); ctx.roundRect(x + 22, ry, w - 44, 76, 12); ctx.fill();
    ctx.font = '900 22px Georgia, serif';
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(`[${key}] ${current.name}`, x + 40, ry + 30);
    ctx.font = '700 17px Georgia, serif';
    ctx.fillStyle = '#bcd6de';
    ctx.fillText(`${blurb}  (${stat(current)})`, x + 40, ry + 56);
    // Tier pips.
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p <= tier ? '#ffd54f' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(x + w - 150 + p * 26, ry + 24, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.font = '900 20px Georgia, serif';
    if (next) {
      const afford = S.coins >= next.price;
      ctx.fillStyle = afford ? '#8fd18b' : '#ff9d87';
      ctx.fillText(`${next.name} · ${next.price}c`, x + w - 292, ry + 60);
    } else {
      ctx.fillStyle = '#ffd54f';
      ctx.fillText('Finest on the lake', x + w - 292, ry + 60);
    }
  });

  // Species journal along the bottom: silhouettes fill in as you catch them.
  const jy = y + h - 96;
  ctx.font = '900 20px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('SPECIES JOURNAL', x + 26, jy);
  SPECIES.forEach((sp, i) => {
    const jx = x + 62 + i * 76;
    const count = S.journal[sp.id] || 0;
    if (count > 0) {
      drawFish(ctx, sp, jx, jy + 40, 54, 1, t + i, { bend: 0.05 });
      ctx.font = '900 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = RARITY[sp.rarity].color;
      ctx.fillText(`×${count}`, jx, jy + 68);
      ctx.textAlign = 'left';
    } else {
      drawFish(ctx, sp, jx, jy + 40, 54, 1, t + i,
        { shadow: true, alpha: 0.9, shadowColor: 'rgba(150,185,200,0.55)' });
      ctx.font = '800 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8fa8b4';
      ctx.fillText('???', jx, jy + 68);
      ctx.textAlign = 'left';
    }
  });
  ctx.font = 'italic 600 16px Georgia, serif';
  ctx.fillStyle = '#bcd6de';
  ctx.fillText('B / Tab closes the shop. The fish keep their own hours.', x + 26, y + h - 14);
}

// The catch card: species art big enough to admire, weight, rarity, price,
// and the running creel count it just joined.
export function drawCatchCard(ctx, S, t) {
  if (!S.lastCatch) return;
  const entry = S.lastCatch;
  const sp = entry.species;
  const x = 372, y = 118, w = 536, h = 330;
  panel(ctx, x, y, w, h, 0.88);
  ctx.strokeStyle = RARITY[sp.rarity].color;
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '900 25px Georgia, serif';
  ctx.fillStyle = RARITY[sp.rarity].color;
  ctx.fillText(`${RARITY[sp.rarity].label.toUpperCase()} CATCH!`, x + w / 2, y + 44);
  // Sparkles around the fish.
  for (let i = 0; i < 14; i++) {
    const sx = x + 60 + ((i * 67) % (w - 120));
    const sy = y + 70 + ((i * 41) % 130) + Math.sin(t * 4 + i) * 4;
    ctx.fillStyle = `rgba(255,226,150,${0.5 + Math.sin(t * 6 + i * 2) * 0.4})`;
    ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
  }
  drawFish(ctx, sp, x + w / 2, y + 134, 272, 1, t, { bend: Math.sin(t * 7) * 0.07 });
  ctx.font = '900 40px Georgia, serif';
  ctx.fillStyle = '#fff6e0';
  ctx.fillText(sp.name, x + w / 2, y + 222);
  ctx.font = 'italic 600 19px Georgia, serif';
  ctx.fillStyle = '#cfe3ea';
  ctx.fillText(sp.note, x + w / 2, y + 250);
  ctx.font = '900 27px Georgia, serif';
  ctx.fillStyle = '#eaf4f6';
  ctx.fillText(`${entry.kg.toFixed(2)} kg`, x + w / 2 - 108, y + 296);
  coinIcon(ctx, x + w / 2 + 26, y + 288, 12);
  ctx.fillStyle = '#ffd54f';
  ctx.fillText(`${entry.coins} coins`, x + w / 2 + 112, y + 296);
  ctx.font = '800 18px Georgia, serif';
  ctx.fillStyle = '#bcd6de';
  ctx.fillText(`In the creel: ${S.creel.length} fish · ${creelValue(S)} coins of day`,
    x + w / 2, y + h - 14);
}

// Cast power bar beside the angler, with the spot ranges marked on it.
export function drawPowerMeter(ctx, S) {
  if (S.phase !== 'aim' || S.shopOpen) return;
  const x = 56, y = 520, w = 300, h = 30;
  panel(ctx, x - 14, y - 46, w + 28, 104, 0.66);
  ctx.textAlign = 'left';
  ctx.font = '900 19px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(S.charging ? 'RELEASE TO CAST!' : 'HOLD to charge the cast', x, y - 16);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57b26a');
  grad.addColorStop(0.62, '#e8b13a');
  grad.addColorStop(1, '#d94f3a');
  ctx.fillStyle = grad;
  if (S.power > 0.01) {
    ctx.beginPath(); ctx.roundRect(x, y, w * S.power, h, 9); ctx.fill();
  }
  ctx.font = '800 15px Georgia, serif';
  ctx.fillStyle = '#eaf4f6';
  ctx.fillText('reeds', x + 34, y + h + 20);
  ctx.fillText('log', x + 148, y + h + 20);
  ctx.fillText('deep', x + 238, y + h + 20);
}

// Bottom hint strip: the one line that tells you what to do next.
export function drawHintBar(ctx, S) {
  const hints = {
    aim: 'Mouse aims · hold SPACE / click to charge, release to cast · 1/2/3 spots · B shop',
    flying: 'Watch it land — where it lands is where you fish…',
    waiting: 'Wait for it… nibbles are not the bite. SPACE too early scares the fish.',
    bite: 'BITE! Press SPACE / click NOW to set the hook!',
    reeling: 'HOLD to reel · release through surges · keep the needle out of the red',
    caught: 'SPACE to cast again · B to sell and shop',
  };
  const text = S.shopOpen
    ? 'S sell creel · R rod · L line · U lure · B close shop'
    : (hints[S.phase] || '');
  ctx.fillStyle = 'rgba(10,26,36,0.66)';
  ctx.beginPath(); ctx.roundRect(190, 676, 900, 36, 12); ctx.fill();
  ctx.font = '800 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = S.phase === 'bite' ? '#ffd54f' : '#eaf4f6';
  ctx.fillText(text, 640, 700);
  if (S.toast && S.toastTimer > 0) {
    ctx.font = '900 24px Georgia, serif';
    const w = ctx.measureText(S.toast).width + 44;
    ctx.fillStyle = 'rgba(12,28,38,0.85)';
    ctx.beginPath(); ctx.roundRect(640 - w / 2, 84, w, 44, 12); ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(S.toast, 640, 114);
  }
  if (S.paused) {
    ctx.fillStyle = 'rgba(8,18,28,0.55)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.font = '900 54px Georgia, serif';
    ctx.fillStyle = '#fff3d6';
    ctx.fillText('PAUSED', 640, 350);
    ctx.font = '700 22px Georgia, serif';
    ctx.fillText('P to return to the lake', 640, 392);
  }
}
