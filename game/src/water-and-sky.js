// Water and sky — the mood of the lake from dawn rise to dusk feeding.
// Layered mountains, a pine shore, sun glitter on the water, the dock, and
// the angler whose rod bend tells you how the fight is going.

import { VIEW, SPOTS } from './config-and-species.js';

function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function mix(a, b, f) {
  const ca = hexRgb(a), cb = hexRgb(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
// Three palettes — dawn, noon, dusk — blended by the day clock.
const PALETTES = [
  { skyTop: '#3d5a80', skyMid: '#e5989b', skyLow: '#ffd9a0', sun: '#fff3c4',
    far: '#5d7a96', near: '#33503f', tree: '#24402f', waterTop: '#7fb0b8', waterLow: '#2c5d6b' },
  { skyTop: '#3a8fd9', skyMid: '#8ecfec', skyLow: '#dff3f7', sun: '#fffbe8',
    far: '#7aa5b8', near: '#3f6b4a', tree: '#2c5436', waterTop: '#6fc3cf', waterLow: '#1f6f83' },
  { skyTop: '#2e2a5e', skyMid: '#b5546e', skyLow: '#ff9e5e', sun: '#ffd27a',
    far: '#4a4470', near: '#263b34', tree: '#182b24', waterTop: '#c97e63', waterLow: '#274b5e' },
];

export function paletteAt(dayPhase) {
  const seg = dayPhase < 0.5 ? [PALETTES[0], PALETTES[1], dayPhase / 0.5]
                             : [PALETTES[1], PALETTES[2], (dayPhase - 0.5) / 0.5];
  const out = {};
  for (const key of Object.keys(seg[0])) out[key] = mix(seg[0][key], seg[1][key], seg[2]);
  return out;
}

// Deterministic pseudo-random from an integer seed — same lake every frame.
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export const ANGLER = { x: 296, feetY: VIEW.dockY, handX: 322, handY: 404 };

export function rodTip(S) {
  const len = 205;
  const bend = S.rodBend || 0;
  return {
    x: ANGLER.handX + Math.cos(S.rodAngle) * len - bend * 34,
    y: ANGLER.handY + Math.sin(S.rodAngle) * len + bend * 52,
  };
}

function mountainLayer(ctx, baseY, amp, color, seed, t) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  for (let x = 0; x <= VIEW.w; x += 32) {
    const peak = Math.sin(x * 0.004 + seed) * amp + Math.sin(x * 0.011 + seed * 2) * amp * 0.4;
    ctx.lineTo(x, baseY - Math.abs(peak) - hash(seed + x) * 14);
  }
  ctx.lineTo(VIEW.w, VIEW.waterY);
  ctx.closePath();
  ctx.fill();
  void t;
}

function pine(ctx, x, y, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2, y - h * 0.18, 4, h * 0.18);
  for (let tier = 0; tier < 3; tier++) {
    const w = h * (0.42 - tier * 0.1);
    const ty = y - h * 0.14 - tier * h * 0.27;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, ty);
    ctx.lineTo(x, ty - h * 0.36);
    ctx.lineTo(x + w / 2, ty);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawSkyAndShore(ctx, S, t) {
  const pal = paletteAt(S.dayPhase);
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(0.55, pal.skyMid);
  sky.addColorStop(1, pal.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.waterY + 2);

  // Sun on its arc; low and huge at both ends of the day.
  const sunX = 140 + S.dayPhase * 1000;
  const sunY = VIEW.waterY - 46 - Math.sin(S.dayPhase * Math.PI) * 300;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, pal.sun);
  glow.addColorStop(0.22, 'rgba(255,214,140,0.55)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();

  // Drifting cloud bands, lit from below at dawn and dusk.
  ctx.fillStyle = 'rgba(255,246,235,0.72)';
  for (let i = 0; i < 6; i++) {
    const cx = ((hash(i * 7 + 1) * 1500 + t * (4 + i)) % 1500) - 110;
    const cy = 52 + hash(i * 13 + 2) * 138;
    const cw = 54 + hash(i * 3) * 62;
    // Puffy cumulus: overlapping circles on a flat-ish base.
    for (const [ox, oy, orr] of [[-0.8, 8, 0.5], [-0.35, -6, 0.72], [0.15, -13, 0.85],
                                 [0.62, -4, 0.66], [1.0, 7, 0.46]]) {
      ctx.beginPath();
      ctx.arc(cx + ox * cw, cy + oy, cw * orr * 0.52, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(cx + cw * 0.1, cy + 12, cw * 1.05, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Birds crossing in loose Vs, and dragonflies over the reeds later.
  ctx.strokeStyle = 'rgba(30,40,55,0.8)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = ((t * 26 + i * 90) % 1500) - 110;
    const by = 84 + i * 17 + Math.sin(t * 2 + i) * 6;
    const flap = Math.sin(t * 9 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 4, bx + 13, by + flap);
    ctx.stroke();
  }

  mountainLayer(ctx, 392, 130, pal.far, 3.1, t);
  // Snow-and-light caps on the far ridge.
  ctx.fillStyle = 'rgba(255,244,224,0.5)';
  for (let i = 0; i < 6; i++) {
    const px = 130 + i * 205 + hash(i * 9) * 60;
    const py = 392 - Math.abs(Math.sin(px * 0.004 + 3.1)) * 130 - 26;
    ctx.beginPath();
    ctx.moveTo(px - 34, py + 26); ctx.lineTo(px, py); ctx.lineTo(px + 34, py + 26);
    ctx.lineTo(px + 12, py + 15); ctx.lineTo(px, py + 24); ctx.lineTo(px - 14, py + 14);
    ctx.closePath(); ctx.fill();
  }
  mountainLayer(ctx, 436, 62, pal.near, 7.7, t);

  // Pine shore along the waterline.
  for (let x = 356; x < VIEW.w; x += 21) {
    const h = 44 + hash(x * 0.37) * 58;
    pine(ctx, x + hash(x) * 8, VIEW.waterY + 6, h, pal.tree);
  }
  // Mist lying on the far shore at the ends of the day.
  const mist = Math.max(0, 1 - Math.abs(S.dayPhase - 0.5) * 2.6);
  if (mist > 0.04) {
    ctx.fillStyle = `rgba(255,240,225,${0.34 * mist})`;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(240 + i * 300 + Math.sin(t * 0.3 + i) * 24, VIEW.waterY - 14 - i * 9,
        300, 17, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return pal;
}

export function drawWater(ctx, S, t, pal) {
  const grad = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  grad.addColorStop(0, pal.waterTop);
  grad.addColorStop(0.35, pal.waterLow);
  grad.addColorStop(1, '#12303f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);

  // Sun glitter: a shimmering road of light under the sun.
  const sunX = 140 + S.dayPhase * 1000;
  for (let i = 0; i < 90; i++) {
    const fy = VIEW.waterY + 8 + hash(i * 3.3) * (VIEW.h - VIEW.waterY - 24);
    const spread = 26 + (fy - VIEW.waterY) * 0.55;
    const fx = sunX + (hash(i * 7.1 + Math.floor(t * 2.2)) - 0.5) * 2 * spread;
    const w = 12 + hash(i * 5.7) * 44 * (0.4 + (fy - VIEW.waterY) / 280);
    ctx.fillStyle = `rgba(255,226,160,${0.1 + hash(i * 9.3) * 0.3})`;
    ctx.fillRect(fx - w / 2, fy, w, 2.6);
  }
  // General wave sparkle across the whole surface.
  ctx.fillStyle = 'rgba(235,250,255,0.28)';
  for (let i = 0; i < 70; i++) {
    const fy = VIEW.waterY + 10 + hash(i * 11.7) * (VIEW.h - VIEW.waterY - 30);
    const fx = (hash(i * 4.9) * VIEW.w + Math.sin(t * 0.9 + i) * 9 + VIEW.w) % VIEW.w;
    ctx.fillRect(fx, fy, 9 + hash(i) * 26, 2);
  }
  // Darker deep channel, so the deep spot reads as deep.
  const deep = ctx.createRadialGradient(1128, 600, 30, 1128, 600, 240);
  deep.addColorStop(0, 'rgba(6,26,44,0.5)');
  deep.addColorStop(1, 'rgba(6,26,44,0)');
  ctx.fillStyle = deep;
  ctx.fillRect(880, VIEW.waterY, 400, VIEW.h - VIEW.waterY);
}

export function drawSpotDressing(ctx, S, t) {
  // Reed shallows: tall green blades with cattail heads, swaying.
  for (let i = 0; i < 46; i++) {
    const x = 492 + hash(i * 2.9) * 250;
    const h = 74 + hash(i * 5.1) * 86;
    const sway = Math.sin(t * 1.4 + i * 0.8) * 7;
    ctx.strokeStyle = i % 3 ? '#3f7040' : '#5d8a46';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x, 668 + hash(i) * 40);
    ctx.quadraticCurveTo(x + sway * 0.4, 560 - h * 0.55, x + sway, 560 - h);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.fillStyle = '#7a4a28';
      ctx.beginPath();
      ctx.ellipse(x + sway, 560 - h + 12, 4.6, 15, sway * 0.01, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Lily pads with two open flowers near the reeds.
  for (let i = 0; i < 9; i++) {
    const x = 530 + hash(i * 8.3) * 210;
    const y = 580 + hash(i * 4.1) * 84;
    const r = 11 + hash(i * 6.7) * 12;
    ctx.fillStyle = i % 2 ? '#3e7d4c' : '#4c8f57';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, 0.5 + Math.sin(t + i) * 0.06, Math.PI * 2 - 0.4);
    ctx.closePath();
    ctx.fill();
    if (i === 2 || i === 6) {
      ctx.fillStyle = '#f7b8c9';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 7, y - 4 + Math.sin(a) * 3.4, 7, 4.4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath(); ctx.arc(x, y - 4, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // The fallen log, half sunk, with a heron keeping watch.
  ctx.save();
  ctx.translate(884, 528);
  ctx.rotate(-0.045);
  ctx.fillStyle = '#6b4a30';
  ctx.beginPath();
  ctx.ellipse(0, 0, 128, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#86603e';
  ctx.beginPath();
  ctx.ellipse(-6, -6, 118, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,38,20,0.65)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-112, -8 + i * 6);
    ctx.quadraticCurveTo(0, -12 + i * 7, 112, -6 + i * 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a876';
  ctx.beginPath(); ctx.ellipse(126, 0, 10, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a42';
  for (const r of [3.4, 6.4]) {
    ctx.beginPath(); ctx.ellipse(126, 0, r, r * 1.5, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Broken branch stubs.
  ctx.strokeStyle = '#5d3f27';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-58, -10); ctx.lineTo(-84, -46); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(38, -12); ctx.lineTo(58, -42); ctx.stroke();
  ctx.restore();

  // Heron on the log — still as a held breath.
  const hx = 952, hy = 506;
  ctx.strokeStyle = '#dfe6ea';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - 3, hy - 34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + 8, hy); ctx.lineTo(hx + 6, hy - 32); ctx.stroke();
  ctx.fillStyle = '#aebfc9';
  ctx.beginPath(); ctx.ellipse(hx + 2, hy - 44, 27, 13, -0.22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c3d2dc';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(hx + 22, hy - 50);
  ctx.quadraticCurveTo(hx + 38, hy - 66, hx + 34, hy - 84);
  ctx.stroke();
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath(); ctx.ellipse(hx + 34, hy - 86, 9, 6, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(hx + 41, hy - 86); ctx.lineTo(hx + 64, hy - 80); ctx.lineTo(hx + 41, hy - 81);
  ctx.fill();

  // Spot markers: a small buoy and a name that stays out of the fight.
  for (const spot of SPOTS) {
    const active = S.spotId === spot.id;
    const bobY = 486 + Math.sin(t * 1.8 + spot.x) * 3;
    ctx.fillStyle = active ? '#ffd54f' : 'rgba(240,246,248,0.85)';
    ctx.beginPath();
    ctx.moveTo(spot.x - 9, bobY + 8);
    ctx.lineTo(spot.x, bobY - 13);
    ctx.lineTo(spot.x + 9, bobY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = active ? '#8a5a10' : '#33505e';
    ctx.fillRect(spot.x - 9, bobY + 2, 18, 4);
    ctx.font = `700 ${active ? 19 : 16}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,26,36,0.55)';
    const label = `${spot.key} · ${spot.name}`;
    const w = ctx.measureText(label).width + 18;
    ctx.beginPath();
    ctx.roundRect(spot.x - w / 2, bobY + 14, w, 26, 8);
    ctx.fill();
    ctx.fillStyle = active ? '#ffe9a8' : '#e8f2f4';
    ctx.fillText(label, spot.x, bobY + 33);
  }
}

export function drawDockAndAngler(ctx, S, t) {
  // Shore bank and a small tackle hut with a lit window at dusk.
  ctx.fillStyle = '#2e4a38';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY + 8);
  ctx.quadraticCurveTo(150, VIEW.waterY - 26, 330, VIEW.waterY + 26);
  ctx.lineTo(360, VIEW.h);
  ctx.lineTo(0, VIEW.h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5636';
  ctx.fillRect(28, 330, 118, 96);
  ctx.fillStyle = '#5d3f27';
  for (let i = 0; i < 5; i++) ctx.fillRect(28, 330 + i * 20, 118, 3);
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(16, 334); ctx.lineTo(87, 282); ctx.lineTo(158, 334);
  ctx.closePath(); ctx.fill();
  const lit = S.dayPhase < 0.18 || S.dayPhase > 0.78;
  ctx.fillStyle = lit ? '#ffd98a' : '#9fc6d4';
  ctx.fillRect(48, 356, 34, 38);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 356, 34, 38);
  ctx.beginPath();
  ctx.moveTo(65, 356); ctx.lineTo(65, 394);
  ctx.moveTo(48, 375); ctx.lineTo(82, 375);
  ctx.stroke();
  ctx.fillStyle = '#63452a';
  ctx.fillRect(102, 352, 34, 74);

  // Dock planks reaching over the water, posts below the surface.
  ctx.fillStyle = '#4c3823';
  for (const px of [120, 215, 318, 392]) ctx.fillRect(px, VIEW.dockY + 8, 15, 128);
  for (let i = 0; i < 9; i++) {
    const x = 44 + i * 42;
    ctx.fillStyle = i % 2 ? '#8a6742' : '#7c5a38';
    ctx.fillRect(x, VIEW.dockY - 4, 40, 15);
    ctx.fillStyle = 'rgba(50,32,16,0.5)';
    ctx.fillRect(x, VIEW.dockY + 8, 40, 3);
  }
  // Creel basket and tackle box waiting beside the angler.
  ctx.fillStyle = '#a97e4c';
  ctx.beginPath();
  ctx.moveTo(196, VIEW.dockY - 4);
  ctx.lineTo(206, VIEW.dockY - 38);
  ctx.lineTo(250, VIEW.dockY - 38);
  ctx.lineTo(258, VIEW.dockY - 4);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,28,0.8)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(200 + i * 2, VIEW.dockY - 14 - i * 9);
    ctx.lineTo(255 - i * 2, VIEW.dockY - 14 - i * 9);
    ctx.stroke();
  }
  ctx.fillStyle = '#3f6b5a';
  ctx.beginPath(); ctx.roundRect(138, VIEW.dockY - 34, 52, 30, 5); ctx.fill();
  ctx.fillStyle = '#d8c58a';
  ctx.fillRect(138, VIEW.dockY - 22, 52, 4);

  // The angler: waders, waxed jacket, wide hat, both hands on the rod.
  const ax = ANGLER.x, fy = ANGLER.feetY;
  const lean = (S.rodBend || 0) * 7 - 2;
  ctx.strokeStyle = '#31424e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax - 4, fy - 62); ctx.lineTo(ax - 12, fy - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 6, fy - 62); ctx.lineTo(ax + 16, fy - 2); ctx.stroke();
  ctx.fillStyle = '#22303a';
  ctx.fillRect(ax - 24, fy - 8, 26, 9);
  ctx.fillRect(ax + 6, fy - 8, 27, 9);
  ctx.fillStyle = '#b5542e'; // jacket
  ctx.beginPath();
  ctx.moveTo(ax - 17, fy - 58);
  ctx.quadraticCurveTo(ax - 20 + lean, fy - 112, ax - 6 + lean, fy - 126);
  ctx.lineTo(ax + 18 + lean, fy - 124);
  ctx.quadraticCurveTo(ax + 24, fy - 92, ax + 17, fy - 56);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#94431f';
  ctx.fillRect(ax - 16, fy - 66, 34, 7);
  // Head and hat.
  ctx.fillStyle = '#e8b58c';
  ctx.beginPath(); ctx.arc(ax + 6 + lean, fy - 140, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e3c878';
  ctx.beginPath(); ctx.ellipse(ax + 6 + lean, fy - 150, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 4 + lean, fy - 156, 15, 10, -0.06, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4a28';
  ctx.fillRect(ax - 11 + lean, fy - 154, 31, 5);
  // Arms to the rod grip.
  ctx.strokeStyle = '#b5542e';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(ax + 12 + lean, fy - 116);
  ctx.quadraticCurveTo(ax + 30, fy - 92, ANGLER.handX - 4, ANGLER.handY + 4);
  ctx.stroke();
  ctx.strokeStyle = '#a04a28';
  ctx.beginPath();
  ctx.moveTo(ax + 8 + lean, fy - 108);
  ctx.quadraticCurveTo(ax + 26, fy - 78, ANGLER.handX + 14, ANGLER.handY + 14);
  ctx.stroke();
  ctx.fillStyle = '#e8b58c';
  ctx.beginPath(); ctx.arc(ANGLER.handX, ANGLER.handY + 2, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(ANGLER.handX + 16, ANGLER.handY + 15, 7, 0, Math.PI * 2); ctx.fill();

  // The rod itself: a tapered curve that bends under load.
  const tip = rodTip(S);
  const bend = S.rodBend || 0;
  const midX = ANGLER.handX + Math.cos(S.rodAngle) * 118 - bend * 8;
  const midY = ANGLER.handY + Math.sin(S.rodAngle) * 118 + bend * 16;
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(ANGLER.handX - 16, ANGLER.handY + 16);
  ctx.lineTo(ANGLER.handX + 10, ANGLER.handY + 2);
  ctx.stroke();
  ctx.strokeStyle = '#6e4f2a';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(ANGLER.handX + 8, ANGLER.handY + 3);
  ctx.quadraticCurveTo(midX, midY, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,210,0.75)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(ANGLER.handX + 8, ANGLER.handY + 1);
  ctx.quadraticCurveTo(midX, midY - 2, tip.x, tip.y);
  ctx.stroke();
  // Reel spool under the grip.
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath(); ctx.arc(ANGLER.handX + 2, ANGLER.handY + 18, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a646e';
  ctx.beginPath(); ctx.arc(ANGLER.handX + 2, ANGLER.handY + 18, 4, 0, Math.PI * 2); ctx.fill();
  void t;
}
