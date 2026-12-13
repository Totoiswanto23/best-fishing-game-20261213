// Every sound in the cove is synthesised here with WebAudio —
// no audio files, nothing borrowed. Cast whoosh, bobber plip,
// nibble ticks, the bite alarm, reel clicks, splashes, and a
// little three-note chime when a fish comes over the rail.

let audioCtx = null;
let masterGain = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  if (masterGain) masterGain.gain.value = muted ? 0 : 0.5;
}

export function isMuted() { return muted; }

// Browsers want a user gesture first; input calls this on any press.
export function wakeAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;
  audioCtx = new Ctor();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = muted ? 0 : 0.5;
  masterGain.connect(audioCtx.destination);
}

function tone({ from, to, seconds, type = 'sine', gain = 0.2, delay = 0 }) {
  if (!audioCtx || muted) return;
  const start = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const env = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + seconds);
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(gain, start + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(env).connect(masterGain);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

function noiseBurst({ seconds, gain = 0.15, lowpass = 1200, delay = 0 }) {
  if (!audioCtx || muted) return;
  const start = audioCtx.currentTime + delay;
  const length = Math.max(1, Math.floor(audioCtx.sampleRate * seconds));
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const env = audioCtx.createGain();
  env.gain.setValueAtTime(gain, start);
  env.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(env).connect(masterGain);
  source.start(start);
}

export function playCastWhoosh() {
  noiseBurst({ seconds: 0.35, gain: 0.10, lowpass: 2400 });
  tone({ from: 900, to: 300, seconds: 0.3, type: 'triangle', gain: 0.03 });
}

export function playBobberPlip() {
  tone({ from: 620, to: 180, seconds: 0.14, gain: 0.16 });
  noiseBurst({ seconds: 0.08, gain: 0.05, lowpass: 900 });
}

export function playNibbleTick() {
  tone({ from: 1100, to: 900, seconds: 0.05, type: 'square', gain: 0.035 });
}

export function playBiteAlarm() {
  tone({ from: 880, to: 880, seconds: 0.09, type: 'square', gain: 0.07 });
  tone({ from: 1318, to: 1318, seconds: 0.14, type: 'square', gain: 0.07, delay: 0.1 });
  noiseBurst({ seconds: 0.18, gain: 0.12, lowpass: 1400 });
}

export function playHookSet() {
  tone({ from: 240, to: 520, seconds: 0.12, type: 'triangle', gain: 0.14 });
  noiseBurst({ seconds: 0.12, gain: 0.08, lowpass: 1800 });
}

export function playReelClick() {
  tone({ from: 1900, to: 1500, seconds: 0.03, type: 'square', gain: 0.025 });
}

export function playSplash(big = false) {
  noiseBurst({ seconds: big ? 0.5 : 0.28, gain: big ? 0.22 : 0.12, lowpass: 1000 });
  tone({ from: 300, to: 90, seconds: 0.25, gain: 0.06 });
}

export function playLineSnap() {
  tone({ from: 1600, to: 200, seconds: 0.18, type: 'sawtooth', gain: 0.10 });
  noiseBurst({ seconds: 0.1, gain: 0.1, lowpass: 3000 });
}

export function playCatchChime(rarity = 0) {
  const base = 523 + rarity * 60;
  [1, 1.25, 1.5, 2].forEach((step, i) => {
    tone({ from: base * step, to: base * step, seconds: 0.32, type: 'triangle', gain: 0.13, delay: i * 0.09 });
  });
}

export function playCoinClink() {
  tone({ from: 2093, to: 2093, seconds: 0.09, type: 'square', gain: 0.045 });
  tone({ from: 2637, to: 2637, seconds: 0.16, type: 'square', gain: 0.04, delay: 0.06 });
}

export function playDeniedBuzz() {
  tone({ from: 160, to: 120, seconds: 0.18, type: 'square', gain: 0.06 });
}

export function playDawnBirds() {
  for (let i = 0; i < 3; i++) {
    const at = i * 0.35 + Math.random() * 0.1;
    tone({ from: 2400 + Math.random() * 600, to: 3100, seconds: 0.09, gain: 0.03, delay: at });
    tone({ from: 3000, to: 2300, seconds: 0.08, gain: 0.025, delay: at + 0.12 });
  }
}
