// Audio synth — cast whoosh, plop, bite blip, reel clicks and a catch chime,
// all generated with WebAudio. No sound files, nothing loaded over the wire.

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startLakeAmbience();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, vol, type = 'bandpass', slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(filterFreq, t0);
  if (slideTo) filter.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

// The lake itself: slow filtered noise, like water against the dock posts.
function startLakeAmbience() {
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = last * 0.98 + (Math.random() * 2 - 1) * 0.02;
    data[i] = last * 3;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.16;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.07;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  lfo.start();
}

export const sfx = {
  cast()   { noiseBurst(0.45, 500, 0.22, 'bandpass', 2400); },
  plop()   { tone(320, 0.16, 'sine', 0.28, 90); noiseBurst(0.12, 900, 0.1, 'lowpass'); },
  nibble() { tone(880, 0.07, 'triangle', 0.12, 660); },
  bite()   { tone(1240, 0.12, 'square', 0.1, 1560); tone(1560, 0.16, 'square', 0.09, 1240, 0.1); },
  hook()   { noiseBurst(0.2, 1600, 0.2, 'bandpass', 500); tone(220, 0.2, 'triangle', 0.18, 330); },
  reel()   { tone(1900 + Math.random() * 500, 0.03, 'square', 0.035); },
  strain() { tone(140, 0.3, 'sawtooth', 0.05, 110); },
  snap()   { noiseBurst(0.25, 3000, 0.3, 'highpass'); tone(900, 0.3, 'sawtooth', 0.12, 180); },
  splash() { noiseBurst(0.35, 1100, 0.2, 'bandpass', 500); },
  caught() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.2, null, i * 0.09)); },
  coin()   { tone(1568, 0.1, 'square', 0.08); tone(2093, 0.22, 'square', 0.08, null, 0.08); },
  buy()    { tone(784, 0.12, 'triangle', 0.18); tone(1175, 0.24, 'triangle', 0.18, null, 0.1); },
  denied() { tone(196, 0.22, 'square', 0.1, 147); },
  bird()   { tone(2400, 0.14, 'sine', 0.05, 3100); tone(2800, 0.18, 'sine', 0.04, 2200, 0.16); },
};
