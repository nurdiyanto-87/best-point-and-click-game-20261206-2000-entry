// Mira & the Lantern Cat — all sound is synthesised live with WebAudio.
// No sound files, no network: every blip, chime and note is built in code.
let ctx = null;
let muted = false;
let master = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ensure();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

function tone(freq, startAt, duration, type = 'sine', volume = 0.22) {
  const c = ensure();
  if (!c || muted) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, c.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(volume, c.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + startAt + duration);
  osc.connect(gain);
  gain.connect(master);
  osc.start(c.currentTime + startAt);
  osc.stop(c.currentTime + startAt + duration + 0.05);
}

// A soft UI click when a hotspot is pressed.
export function playClick() {
  tone(660, 0, 0.09, 'triangle', 0.16);
  tone(990, 0.03, 0.07, 'sine', 0.1);
}

// A bright two-note chime when an item is picked up.
export function playPickup() {
  tone(880, 0, 0.16, 'sine', 0.2);
  tone(1318.5, 0.1, 0.28, 'sine', 0.2);
}

// A warm whoosh when the fire catches (filtered noise burst).
export function playFire() {
  const c = ensure();
  if (!c || muted) return;
  const length = Math.floor(c.sampleRate * 0.9);
  const buffer = c.createBuffer(1, length, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(400, c.currentTime);
  filter.frequency.exponentialRampToValueAtTime(2400, c.currentTime + 0.7);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.25, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.9);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  tone(196, 0.1, 0.5, 'triangle', 0.1);
}

// A small metallic click when the music box unlocks.
export function playUnlock() {
  tone(1568, 0, 0.08, 'square', 0.08);
  tone(2093, 0.09, 0.14, 'square', 0.08);
  tone(2637, 0.2, 0.3, 'sine', 0.14);
}

// The music-box lullaby: a music-box voice (sine + a bright harmonic) playing
// the original melody from config.js. `notes` is [freq, beats].
export function playLullaby(notes) {
  const c = ensure();
  if (!c) return;
  const beat = 0.42;
  let t = 0;
  for (const [freq, beats] of notes) {
    tone(freq, t, beat * beats * 0.95, 'sine', 0.2);
    tone(freq * 3, t, beat * beats * 0.5, 'sine', 0.05);
    t += beat * beats;
  }
}

// A sleepy purr for Biscuit: a low pulsing triangle wave.
export function playPurr() {
  const c = ensure();
  if (!c || muted) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  const lfo = c.createOscillator();
  const lfoGain = c.createGain();
  osc.type = 'triangle';
  osc.frequency.value = 82;
  lfo.frequency.value = 11;
  lfoGain.gain.value = 0.08;
  gain.gain.setValueAtTime(0.0001, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.12, c.currentTime + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.9);
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  osc.connect(gain);
  gain.connect(master);
  osc.start();
  lfo.start();
  osc.stop(c.currentTime + 1);
  lfo.stop(c.currentTime + 1);
}
