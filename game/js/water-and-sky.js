// The cove itself: a sky that walks from dawn to dusk, hills and
// reeds, a wooden dock, jetty posts in the shade, and the cut-away
// water below the surface where every fish can be seen thinking.

import { VIEW } from './state.js';
import { SPECIES, drawFish } from './fish-species.js';

const W = VIEW.width;
const H = VIEW.height;
const SURFACE = VIEW.waterline;

// Sky colours at five hours; everything between is a blend.
const SKY_STOPS = [
  { hour: 5.5, top: '#2e4a72', mid: '#c96f4a', low: '#f7b267', sun: '#ffd9a0', waterTop: '#2b6a7a', waterDeep: '#123c4c' },
  { hour: 8.5, top: '#4a90c4', mid: '#9fd0e8', low: '#fdeec9', sun: '#fff3c4', waterTop: '#2f8296', waterDeep: '#154a5c' },
  { hour: 13, top: '#3d8fd1', mid: '#a8dcf2', low: '#eaf7ee', sun: '#fffbe8', waterTop: '#3193a3', waterDeep: '#175263' },
  { hour: 17.5, top: '#4a6fa5', mid: '#e8a56b', low: '#ffd9a3', sun: '#ffcf87', waterTop: '#2c7284', waterDeep: '#143f52' },
  { hour: 19.5, top: '#232c52', mid: '#8a4a63', low: '#e07a4f', sun: '#ff9d5c', waterTop: '#1f5468', waterDeep: '#0d2c3e' },
];

function blendHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mixed = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mixed[0]},${mixed[1]},${mixed[2]})`;
}

export function skyPalette(hour) {
  let lo = SKY_STOPS[0];
  let hi = SKY_STOPS[SKY_STOPS.length - 1];
  for (let i = 0; i < SKY_STOPS.length - 1; i++) {
    if (hour >= SKY_STOPS[i].hour && hour <= SKY_STOPS[i + 1].hour) {
      lo = SKY_STOPS[i]; hi = SKY_STOPS[i + 1]; break;
    }
  }
  const t = hi.hour === lo.hour ? 0 : (hour - lo.hour) / (hi.hour - lo.hour);
  const out = {};
  for (const key of ['top', 'mid', 'low', 'sun', 'waterTop', 'waterDeep']) {
    out[key] = blendHex(lo[key], hi[key], Math.max(0, Math.min(1, t)));
  }
  return out;
}

export function drawSky(ctx, state) {
  const pal = skyPalette(state.hour);
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE);
  grad.addColorStop(0, pal.top);
  grad.addColorStop(0.62, pal.mid);
  grad.addColorStop(1, pal.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, SURFACE);

  // The sun rides an arc from the left reeds to the jetty.
  const dayT = (state.hour - 5.5) / 14;
  const sunX = 140 + dayT * 760;
  const sunY = SURFACE - 26 - Math.sin(dayT * Math.PI) * 190;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255,240,200,0.95)');
  glow.addColorStop(0.25, 'rgba(255,214,140,0.45)');
  glow.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = pal.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();

  // Slow clouds, drifting with the wind.
  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 317 + state.time * (3 + state.wind * 7)) % (W + 260)) - 130;
    const cy = 86 + (i % 3) * 34;
    drawCloud(ctx, cx, cy, 30 + (i % 3) * 11);
  }

  // Two hill ridges and a pine fringe on the far shore.
  drawRidge(ctx, 238, '#3d6b5e', 26, 1.7);
  drawRidge(ctx, 272, '#2c5245', 18, 4.2);
  ctx.fillStyle = '#23453a';
  for (let i = 0; i < 26; i++) {
    const tx = 250 + i * 30 + Math.sin(i * 7.3) * 8;
    const th = 26 + ((i * 37) % 22);
    drawPine(ctx, tx, SURFACE - 6, th);
  }
  return pal;
}

function drawCloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.5, r * 0.42, 0, 0, Math.PI * 2);
  ctx.ellipse(x - r * 0.7, y + r * 0.12, r * 0.9, r * 0.34, 0, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.75, y + r * 0.1, r, r * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawRidge(ctx, baseY, colour, amp, phase) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE);
  for (let x = 0; x <= W; x += 32) {
    ctx.lineTo(x, baseY - Math.abs(Math.sin(x * 0.004 + phase)) * amp - Math.sin(x * 0.011 + phase) * 6);
  }
  ctx.lineTo(W, SURFACE);
  ctx.closePath();
  ctx.fill();
}

function drawPine(ctx, x, baseY, height) {
  ctx.beginPath();
  ctx.moveTo(x, baseY - height);
  ctx.lineTo(x - height * 0.30, baseY);
  ctx.lineTo(x + height * 0.30, baseY);
  ctx.closePath();
  ctx.fill();
}

export function drawWater(ctx, state, pal) {
  const grad = ctx.createLinearGradient(0, SURFACE, 0, H);
  grad.addColorStop(0, pal.waterTop);
  grad.addColorStop(0.35, blendHex('#1d6376', '#123c4c', 0.4));
  grad.addColorStop(1, pal.waterDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, SURFACE, W, H - SURFACE);

  // Sun glitter path under the sun.
  const dayT = (state.hour - 5.5) / 14;
  const sunX = 140 + dayT * 760;
  ctx.fillStyle = 'rgba(255,226,160,0.20)';
  for (let i = 0; i < 26; i++) {
    const gy = SURFACE + 8 + i * 13;
    const spread = 24 + i * 5;
    const gx = sunX + Math.sin(state.time * 1.7 + i * 2.3) * spread * 0.5;
    ctx.beginPath();
    ctx.ellipse(gx, gy, spread * (0.5 + 0.3 * Math.sin(state.time * 2 + i)), 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Light rays slanting into the deep channel.
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = '#fff2cf';
  for (let i = 0; i < 4; i++) {
    const rx = 470 + i * 130 + Math.sin(state.time * 0.4 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(rx, SURFACE);
    ctx.lineTo(rx + 46, SURFACE);
    ctx.lineTo(rx - 60, H);
    ctx.lineTo(rx - 150, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  drawRiverbed(ctx, state);
  drawJettyPosts(ctx, state);
  drawReedBed(ctx, state);
  drawSurfaceWaves(ctx, state);
}

function drawRiverbed(ctx, state) {
  // Sandy bed with a deep channel scooped through the middle.
  ctx.fillStyle = '#8a7a56';
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, 648);
  ctx.quadraticCurveTo(300, 622, 520, 668);
  ctx.quadraticCurveTo(700, 700, 860, 656);
  ctx.quadraticCurveTo(1030, 626, W, 650);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(60,50,32,0.35)';
  for (let i = 0; i < 30; i++) {
    const px = (i * 173) % W;
    const py = 656 + ((i * 61) % 48);
    ctx.beginPath();
    ctx.ellipse(px, py, 14 + (i % 4) * 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rocks and weed clumps.
  for (let i = 0; i < 9; i++) {
    const rx = 290 + i * 86 + Math.sin(i * 5.1) * 18;
    const ry = 664 + (i % 3) * 14;
    ctx.fillStyle = '#5c665f';
    ctx.beginPath();
    ctx.ellipse(rx, ry, 30 + (i % 3) * 9, 15 + (i % 2) * 6, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.ellipse(rx - 8, ry - 9, 16, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 16; i++) {
    const wx = 270 + i * 47 + Math.sin(i * 3.7) * 12;
    drawWaterweed(ctx, wx, 676, 54 + ((i * 29) % 46), state.time, i);
  }
  // A sunken rowboat in the channel — the cove's quiet landmark.
  ctx.save();
  ctx.translate(668, 668);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#4a3b2c';
  ctx.beginPath();
  ctx.moveTo(-74, 0);
  ctx.quadraticCurveTo(0, 26, 78, -4);
  ctx.lineTo(62, -16);
  ctx.quadraticCurveTo(0, 2, -58, -14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(230,210,170,0.35)';
  ctx.lineWidth = 2;
  for (const px of [-38, -8, 24]) {
    ctx.beginPath(); ctx.moveTo(px, -12); ctx.lineTo(px + 4, 8); ctx.stroke();
  }
  ctx.restore();
}

function drawWaterweed(ctx, x, baseY, height, time, seed) {
  ctx.strokeStyle = 'rgba(64,140,92,0.8)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (let blade = -1; blade <= 1; blade++) {
    const sway = Math.sin(time * 1.1 + seed + blade) * 9;
    ctx.beginPath();
    ctx.moveTo(x + blade * 6, baseY);
    ctx.quadraticCurveTo(x + blade * 9 + sway * 0.4, baseY - height * 0.55,
      x + blade * 12 + sway, baseY - height);
    ctx.stroke();
  }
}

function drawJettyPosts(ctx, state) {
  // The old jetty on the right: posts, crossbeam, deep shade below.
  ctx.fillStyle = 'rgba(10,40,52,0.34)';
  ctx.fillRect(824, SURFACE, 182, 300);
  for (const px of [842, 902, 962]) {
    ctx.fillStyle = '#5d4630';
    ctx.fillRect(px, SURFACE - 34, 15, 330);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(px, SURFACE - 34, 4, 330);
    ctx.fillStyle = '#3f2f20';
    ctx.fillRect(px - 2, SURFACE - 40, 19, 9);
  }
  ctx.fillStyle = '#6d5439';
  ctx.fillRect(818, SURFACE - 44, 188, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 6; i++) ctx.fillRect(826 + i * 31, SURFACE - 44, 3, 12);
  // A lantern hangs off the jetty, lit at dawn and dusk.
  const lit = state.hour < 7.5 || state.hour > 18;
  ctx.strokeStyle = '#2e2418';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(902, SURFACE - 44); ctx.lineTo(902, SURFACE - 24); ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(902, SURFACE - 12, 2, 902, SURFACE - 12, 52);
    glow.addColorStop(0, 'rgba(255,205,110,0.75)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(848, SURFACE - 66, 108, 108);
  }
  ctx.fillStyle = lit ? '#ffcf7a' : '#8a97a0';
  ctx.fillRect(894, SURFACE - 24, 16, 22);
  ctx.strokeStyle = '#2e2418';
  ctx.strokeRect(894, SURFACE - 24, 16, 22);
}

function drawReedBed(ctx, state) {
  // Tall reeds where the shallows meet the dock.
  for (let i = 0; i < 34; i++) {
    const rx = 252 + i * 6.4 + Math.sin(i * 9.1) * 5;
    const height = 66 + ((i * 41) % 52);
    const sway = Math.sin(state.time * 0.9 + i * 0.7) * (3 + state.wind * 5);
    ctx.strokeStyle = i % 3 ? '#4d7d4a' : '#63935a';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(rx, SURFACE + 26);
    ctx.quadraticCurveTo(rx + sway * 0.4, SURFACE - height * 0.5, rx + sway, SURFACE - height);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.fillStyle = '#7a5230';
      ctx.beginPath();
      ctx.ellipse(rx + sway, SURFACE - height - 8, 4.5, 13, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Lily pads with two flowers.
  for (let i = 0; i < 7; i++) {
    const lx = 300 + i * 34 + Math.sin(i * 4.3) * 10;
    const ly = SURFACE + 12 + (i % 3) * 9 + Math.sin(state.time * 1.3 + i) * 1.6;
    ctx.fillStyle = '#3f7d4e';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 17, 5.5, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.fill();
    if (i === 1 || i === 5) {
      ctx.fillStyle = '#f4a9c0';
      for (let petal = 0; petal < 5; petal++) {
        const a = (petal / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(lx + Math.cos(a) * 5, ly - 4 + Math.sin(a) * 2.4, 5, 3, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath(); ctx.arc(lx, ly - 4, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawSurfaceWaves(ctx, state) {
  ctx.strokeStyle = 'rgba(235,250,255,0.75)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 14) {
    const y = SURFACE + Math.sin(x * 0.035 + state.time * 2.1) * 2.2
      + Math.sin(x * 0.011 - state.time * 1.2) * 1.8;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(235,250,255,0.28)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 230; x <= VIEW.panelX; x += 26) {
      const y = SURFACE + 20 + row * 26 + Math.sin(x * 0.03 + state.time * 1.6 + row * 2) * 2;
      const len = 14 + ((x + row * 40) % 23);
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y);
    }
    ctx.stroke();
  }
}

// Fish that are simply living in the cove, behind the action.
export function seedAmbientFish(state) {
  state.ambientFish = [];
  for (let i = 0; i < 11; i++) {
    const species = SPECIES[Math.floor(state.rng() * 7)];
    state.ambientFish.push({
      species,
      x: 300 + state.rng() * 660,
      y: SURFACE + 60 + state.rng() * 270,
      dir: state.rng() < 0.5 ? 1 : -1,
      size: 34 + state.rng() * 44,
      phase: state.rng() * Math.PI * 2,
      speed: 14 + state.rng() * 22,
    });
  }
}

export function updateAmbientFish(state, dt) {
  for (const fish of state.ambientFish) {
    fish.phase += dt * (4 + fish.speed * 0.12);
    fish.x += fish.dir * fish.speed * dt;
    fish.y += Math.sin(fish.phase * 0.6) * 6 * dt;
    if (fish.x > 985) fish.dir = -1;
    if (fish.x < 268) fish.dir = 1;
    fish.y = Math.max(SURFACE + 42, Math.min(648, fish.y));
  }
}

export function drawAmbientFish(ctx, state) {
  for (const fish of state.ambientFish) {
    ctx.save();
    ctx.globalAlpha = 0.82;
    drawFish(ctx, fish.species, fish.x, fish.y, fish.size, fish.dir, fish.phase);
    ctx.restore();
  }
}

export function spawnRipple(state, x, strength = 1) {
  state.ripples.push({ x, y: SURFACE + 3, r: 4, alpha: 0.75 * strength, speed: 46 * strength });
  if (state.ripples.length > 40) state.ripples.shift();
}

export function spawnSplash(state, x, count = 16, power = 1) {
  for (let i = 0; i < count; i++) {
    state.splashes.push({
      x: x + (Math.random() - 0.5) * 22,
      y: SURFACE,
      vx: (Math.random() - 0.5) * 130 * power,
      vy: -(70 + Math.random() * 150) * power,
      r: 1.6 + Math.random() * 3,
    });
  }
  spawnRipple(state, x, power);
}

export function updateParticles(state, dt) {
  for (const ripple of state.ripples) {
    ripple.r += ripple.speed * dt;
    ripple.alpha -= dt * 0.55;
  }
  state.ripples = state.ripples.filter((r) => r.alpha > 0.02);
  for (const drop of state.splashes) {
    drop.vy += 520 * dt;
    drop.x += drop.vx * dt;
    drop.y += drop.vy * dt;
  }
  state.splashes = state.splashes.filter((d) => d.y < SURFACE + 14);
  if (state.rng() < dt * 2.2) {
    state.bubbles.push({ x: 300 + state.rng() * 660, y: 650, r: 1.5 + state.rng() * 3, speed: 22 + state.rng() * 30 });
  }
  for (const bubble of state.bubbles) {
    bubble.y -= bubble.speed * dt;
    bubble.x += Math.sin(bubble.y * 0.05) * 9 * dt;
  }
  state.bubbles = state.bubbles.filter((b) => b.y > SURFACE + 8);
}

export function drawParticles(ctx, state) {
  ctx.strokeStyle = 'rgba(240,252,255,0.8)';
  for (const ripple of state.ripples) {
    ctx.globalAlpha = Math.max(0, ripple.alpha);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(ripple.x, ripple.y, ripple.r, ripple.r * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(240,252,255,0.9)';
  for (const drop of state.splashes) {
    ctx.beginPath();
    ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(220,245,255,0.55)';
  ctx.lineWidth = 1.2;
  for (const bubble of state.bubbles) {
    ctx.beginPath();
    ctx.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2);
    ctx.stroke();
  }
}
