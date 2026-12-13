// Fish art — every species drawn from its own silhouette, colours and pattern.
// No images: a fish is paths, so it can bend, leap and flash in the sun.

function bodyPath(ctx, len, depth, pointed) {
  const hl = len / 2;
  ctx.beginPath();
  ctx.moveTo(hl, 0); // nose
  ctx.bezierCurveTo(hl * 0.45, -depth, -hl * 0.35, -depth * 0.92, -hl, -depth * 0.18);
  ctx.lineTo(-hl, depth * 0.18);
  ctx.bezierCurveTo(-hl * 0.35, depth * (pointed ? 0.7 : 0.95), hl * 0.45, depth, hl, 0);
  ctx.closePath();
}

function tailFin(ctx, len, depth, forked, color) {
  const hl = len / 2;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-hl + 2, 0);
  ctx.lineTo(-hl - len * 0.19, -depth * (forked ? 0.98 : 0.8));
  if (forked) ctx.lineTo(-hl - len * 0.1, 0);
  ctx.lineTo(-hl - len * 0.19, depth * (forked ? 0.98 : 0.8));
  ctx.closePath();
  ctx.fill();
}

function eye(ctx, x, y, r) {
  ctx.fillStyle = '#fff8e7';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17202a';
  ctx.beginPath(); ctx.arc(x + r * 0.25, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
}

function scales(ctx, len, depth, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, len * 0.012);
  ctx.globalAlpha *= 0.5;
  for (let row = -1; row <= 1; row++) {
    for (let i = 0; i < 5; i++) {
      const x = -len * 0.28 + i * len * 0.13 + (row % 2) * len * 0.05;
      const y = row * depth * 0.42;
      ctx.beginPath();
      ctx.arc(x, y, len * 0.075, -0.4, Math.PI * 0.75);
      ctx.stroke();
    }
  }
  ctx.globalAlpha /= 0.5;
}

// drawFish(ctx, species, x, y, length, facing, time, opts)
// facing: 1 = head right, -1 = head left. opts: { shadow, alpha, bend, tilt }
export function drawFish(ctx, sp, x, y, len, facing, t, opts = {}) {
  const c = sp.colors;
  const depthOf = { perch: 0.34, trout: 0.27, bass: 0.33, catfish: 0.3,
    pike: 0.17, eel: 0.11, koi: 0.3, sturgeon: 0.26 };
  const depth = len * (depthOf[sp.body] || 0.28);
  const bend = opts.bend ?? Math.sin(t * 6 + x * 0.01) * 0.06;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.rotate((opts.tilt || 0) * facing);
  ctx.globalAlpha = opts.alpha ?? 1;

  if (opts.shadow) {
    const shadowColor = opts.shadowColor || 'rgba(8,32,44,0.55)';
    ctx.fillStyle = shadowColor;
    bodyPath(ctx, len, depth, sp.body === 'pike');
    ctx.fill();
    tailFin(ctx, len, depth, sp.body === 'trout', shadowColor);
    ctx.restore();
    return;
  }

  // Eel: a swimming ribbon, drawn as a thick wavy stroke.
  if (sp.body === 'eel') {
    ctx.lineCap = 'round';
    for (const [w, col] of [[depth * 1.7, c.back], [depth * 0.8, c.belly]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = len / 2 - (i / 24) * len;
        const py = Math.sin(i * 0.55 + t * 7) * depth * 0.9 * (i / 24);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    eye(ctx, len * 0.42, -depth * 0.3, len * 0.035);
    ctx.restore();
    return;
  }

  ctx.rotate(bend * 0.4);
  tailFin(ctx, len, depth, sp.body === 'trout' || sp.body === 'sturgeon', c.fin);

  // Dorsal fin — spiny for perch, long for pike, sail for bass.
  ctx.fillStyle = c.fin;
  ctx.beginPath();
  if (sp.body === 'perch') {
    for (let i = 0; i < 6; i++) {
      const fx = len * 0.22 - i * len * 0.09;
      ctx.moveTo(fx, -depth * 0.82);
      ctx.lineTo(fx - len * 0.035, -depth * 1.32);
      ctx.lineTo(fx - len * 0.08, -depth * 0.8);
    }
  } else if (sp.body === 'pike') {
    ctx.moveTo(-len * 0.12, -depth * 0.9);
    ctx.lineTo(-len * 0.42, -depth * 1.7);
    ctx.lineTo(-len * 0.46, -depth * 0.75);
  } else {
    ctx.moveTo(len * 0.18, -depth * 0.85);
    ctx.quadraticCurveTo(-len * 0.05, -depth * 1.28, -len * 0.3, -depth * 0.8);
    ctx.quadraticCurveTo(-len * 0.05, -depth * 1.0, len * 0.18, -depth * 0.85);
  }
  ctx.fill();

  // Body with a back-to-belly gradient.
  const grad = ctx.createLinearGradient(0, -depth, 0, depth);
  grad.addColorStop(0, c.back);
  grad.addColorStop(0.55, c.back);
  grad.addColorStop(1, c.belly);
  ctx.fillStyle = grad;
  bodyPath(ctx, len, depth, sp.body === 'pike' || sp.body === 'sturgeon');
  ctx.fill();

  ctx.save();
  bodyPath(ctx, len, depth, sp.body === 'pike' || sp.body === 'sturgeon');
  ctx.clip();

  if (sp.body === 'perch' || sp.body === 'bass') {
    ctx.fillStyle = c.stripe;
    ctx.globalAlpha *= 0.75;
    const bars = sp.body === 'perch' ? 5 : 4;
    for (let i = 0; i < bars; i++) {
      const bx = len * 0.3 - i * len * 0.15;
      ctx.beginPath();
      ctx.moveTo(bx, -depth);
      ctx.lineTo(bx - len * 0.055, -depth);
      ctx.lineTo(bx - len * 0.1, depth);
      ctx.lineTo(bx - len * 0.04, depth);
      ctx.fill();
    }
    ctx.globalAlpha /= 0.75;
  }
  if (sp.body === 'trout') {
    // The rainbow band plus speckles that make a trout a trout.
    const band = ctx.createLinearGradient(-len / 2, 0, len / 2, 0);
    band.addColorStop(0, 'rgba(229,139,176,0)');
    band.addColorStop(0.5, 'rgba(229,139,176,0.85)');
    band.addColorStop(1, 'rgba(120,200,180,0.7)');
    ctx.fillStyle = band;
    ctx.fillRect(-len / 2, -depth * 0.34, len, depth * 0.68);
    ctx.fillStyle = 'rgba(30,45,55,0.8)';
    for (let i = 0; i < 30; i++) {
      const sx = -len * 0.42 + ((i * 53) % 89) / 89 * len * 0.84;
      const sy = (((i * 31) % 67) / 67 - 0.5) * depth * 1.35;
      ctx.beginPath(); ctx.arc(sx, sy, len * 0.016, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (sp.body === 'pike') {
    ctx.fillStyle = c.stripe;
    for (let i = 0; i < 18; i++) {
      const sx = -len * 0.44 + (i % 6) * len * 0.15;
      const sy = (Math.floor(i / 6) - 1) * depth * 0.5;
      ctx.beginPath();
      ctx.ellipse(sx, sy, len * 0.045, depth * 0.22, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (sp.body === 'koi') {
    ctx.fillStyle = c.stripe;
    for (const [px, py, pr] of [[0.24, -0.3, 0.16], [-0.02, 0.25, 0.2], [-0.3, -0.2, 0.13]]) {
      ctx.beginPath();
      ctx.ellipse(len * px, depth * py, len * pr, depth * pr * 1.6, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    scales(ctx, len, depth, '#b97a1e');
  }
  if (sp.body === 'sturgeon') {
    // Armour plates along the flank, each edged in ledger gold.
    for (let i = 0; i < 6; i++) {
      const px = len * 0.34 - i * len * 0.14;
      ctx.fillStyle = '#71879c';
      ctx.strokeStyle = c.stripe;
      ctx.lineWidth = Math.max(1, len * 0.008);
      ctx.beginPath();
      ctx.moveTo(px, -depth * 0.55);
      ctx.lineTo(px - len * 0.07, 0);
      ctx.lineTo(px, depth * 0.55);
      ctx.lineTo(px + len * 0.05, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  }
  if (sp.body === 'catfish') scales(ctx, len, depth, '#37354a');
  ctx.restore();

  // Pectoral fin, gill curve, mouth, eye.
  ctx.fillStyle = c.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.18, depth * 0.25);
  ctx.quadraticCurveTo(len * 0.02, depth * 1.05, -len * 0.08, depth * 0.85);
  ctx.quadraticCurveTo(len * 0.05, depth * 0.4, len * 0.18, depth * 0.25);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.45)';
  ctx.lineWidth = Math.max(1.2, len * 0.014);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, depth * 0.78, -1.1, 1.1);
  ctx.stroke();

  if (sp.body === 'catfish' || sp.body === 'koi') {
    // Whiskers: long barbels for the catfish, a neat pair for the koi.
    ctx.strokeStyle = sp.body === 'catfish' ? '#d8d2e8' : '#fff3da';
    ctx.lineWidth = Math.max(1.4, len * 0.016);
    ctx.lineCap = 'round';
    const reach = sp.body === 'catfish' ? 0.34 : 0.14;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.47, depth * 0.18 * s);
      ctx.quadraticCurveTo(len * (0.47 + reach * 0.6), depth * 0.75 * s,
        len * (0.47 + reach), depth * 0.45 * s + Math.sin(t * 5 + s) * 2);
      ctx.stroke();
    }
  }
  if (sp.body === 'pike') {
    ctx.strokeStyle = 'rgba(20,30,20,0.7)';
    ctx.beginPath();
    ctx.moveTo(len * 0.5, depth * 0.12);
    ctx.lineTo(len * 0.3, depth * 0.3);
    ctx.stroke();
  }
  eye(ctx, len * 0.36, -depth * 0.32, Math.max(2.2, len * 0.038));
  ctx.restore();
}

// A small leaping arc of droplets where a fish breaks the surface.
export function drawSplash(ctx, x, y, t, strength = 1) {
  ctx.save();
  ctx.strokeStyle = 'rgba(240,250,255,0.9)';
  ctx.fillStyle = 'rgba(240,250,255,0.95)';
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI - Math.PI;
    const r = (14 + (i % 5) * 9) * strength;
    const px = x + Math.cos(a) * r * 1.5;
    const py = y + Math.sin(a) * r - Math.sin(t * 9 + i) * 3;
    ctx.beginPath();
    ctx.arc(px, py, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  for (let ring = 0; ring < 3; ring++) {
    ctx.globalAlpha = 0.55 - ring * 0.15;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(x, y + 3, (26 + ring * 22) * strength, (6 + ring * 4) * strength, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
