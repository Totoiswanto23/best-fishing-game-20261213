// The fight: a reading game, not a mashing game. Hold to reel and
// the fish comes in but the line tightens; let go and it runs,
// easing the tension while it catches its breath. When it surges
// left or right, lean the other way — the arrow over its head is
// the tell. Land it by the dock, or hear the line sing and snap.

import { VIEW, rodById, lineById } from './state.js';
import { drawFish } from './fish-species.js';
import { fishSizePx } from './cast-and-bite.js';
import { spawnSplash } from './water-and-sky.js';
import * as sfx from './sound.js';

const SURFACE = VIEW.waterline;
const LAND_X = 252; // close enough to the dock to lift

export function hookVisitor(state) {
  const v = state.visitor;
  if (!v) return;
  state.hooked = {
    species: v.species,
    kg: v.kg,
    size: fishSizePx(v.kg),
    x: Math.max(320, v.x),
    y: Math.max(SURFACE + 60, v.y),
    dir: v.x > 420 ? -1 : 1,
    phase: v.phase,
    stamina: 55 + v.kg * 26 + v.species.strength * 30,
    maxStamina: 55 + v.kg * 26 + v.species.strength * 30,
    surge: 0,          // -1 left, 0 calm, 1 right
    surgeTimer: 1.2 + state.rng() * 1.4,
    surgeLeft: 0,
    jumpT: 0,
  };
  state.visitor = null;
  state.phase = 'fight';
  state.tension = 34;
  spawnSplash(state, state.hooked.x, 18, 1.1);
  sfx.playHookSet();
  sfx.playSplash(true);
}

export function updateFight(state, dt) {
  const fish = state.hooked;
  if (!fish) return;
  const rod = rodById(state.rodId);
  const line = lineById(state.lineId);
  const strength = fish.species.strength * (0.65 + fish.kg * 0.16);

  fish.phase += dt * (7 + fish.species.speed * 4 + (state.reeling ? 3 : 0));

  // Surges: the fish picks a direction and lunges. Counter-leaning
  // (arrow keys, or holding the mouse on the far side) blunts it.
  fish.surgeTimer -= dt;
  if (fish.surgeTimer <= 0 && fish.surge === 0) {
    fish.surge = state.rng() < 0.5 ? -1 : 1;
    fish.surgeLeft = 0.85 + state.rng() * 0.7;
    fish.surgeTimer = 1.5 + state.rng() * 1.8 - Math.min(0.7, strength * 0.3);
    if (state.rng() < 0.4) { fish.jumpT = 0.0001; sfx.playSplash(); }
  }
  let surgeForce = 0;
  if (fish.surge !== 0) {
    fish.surgeLeft -= dt;
    const countered = state.counterDir === -fish.surge;
    const wrongWay = state.counterDir === fish.surge;
    surgeForce = strength * (countered ? 7 : wrongWay ? 30 : 19);
    fish.x += fish.surge * dt * (countered ? 14 : 52) * fish.species.speed;
    if (fish.surgeLeft <= 0) fish.surge = 0;
  }

  if (state.reeling) {
    const pull = 96 * rod.reelPower * (1.25 - Math.min(0.75, strength * 0.4));
    fish.x -= pull * dt;
    fish.y += ((SURFACE + 74) - fish.y) * dt * 0.9;
    state.tension += dt * (17 + strength * 16 + surgeForce) / line.strength;
    fish.stamina -= dt * (10.5 * rod.reelPower + strength * 2.6);
    if (state.rng() < dt * 11) sfx.playReelClick();
  } else {
    // Let it run: tension bleeds off, the fish wins back water
    // and a little of its wind.
    fish.x += dt * (16 + strength * 22) * fish.species.speed;
    fish.y += ((SURFACE + 120 + fish.species.depth * 190) - fish.y) * dt * 0.55;
    state.tension -= dt * (30 + surgeForce * -0.35);
    fish.stamina = Math.min(fish.maxStamina, fish.stamina + dt * 2.6);
  }
  state.tension = Math.max(4, state.tension);

  // A tired fish comes in almost willingly.
  if (fish.stamina <= 0) {
    fish.x -= dt * 88;
    state.tension = Math.min(state.tension, 46);
  }

  fish.x = Math.max(238, Math.min(978, fish.x));
  fish.dir = fish.surge !== 0 ? fish.surge : (state.reeling ? -1 : 1);
  if (fish.jumpT > 0) {
    fish.jumpT += dt * 1.7;
    if (fish.jumpT >= 1) { fish.jumpT = 0; spawnSplash(state, fish.x, 14, 0.9); }
  }
  if (fish.y < SURFACE + 84 && state.rng() < dt * 3) spawnSplash(state, fish.x, 6, 0.6);

  if (state.tension >= 100) {
    state.phase = 'message';
    state.message = {
      title: 'The line sang — and snapped!',
      body: `The ${fish.species.name} keeps your ${state.baitId === 'spoon' ? 'spoon' : 'bait'}. Ease off when the meter reddens.`,
      until: state.time + 2.6,
    };
    state.escaped += 1;
    state.hooked = null;
    state.bobber = null;
    state.tension = 0;
    sfx.playLineSnap();
    return 'snapped';
  }
  if (fish.x <= LAND_X + fish.size * 0.3) return 'landed';
  return null;
}

export function drawHookedFish(ctx, state) {
  const fish = state.hooked;
  if (!fish) return;
  let y = fish.y;
  let bend = 0;
  if (fish.jumpT > 0) {
    // Breaching: arcs clear of the surface, droplets flying.
    y = SURFACE + 30 - Math.sin(fish.jumpT * Math.PI) * 118;
    bend = Math.cos(fish.jumpT * Math.PI) * 0.8;
  } else {
    bend = Math.sin(fish.phase * 0.7) * 0.22 + (state.reeling ? -0.18 : 0.1);
  }
  drawFish(ctx, fish.species, fish.x, y, fish.size, fish.dir, fish.phase, bend);

  // Surge tell: a bold arrow the player must lean against.
  if (fish.surge !== 0) {
    const ax = fish.x + fish.surge * (fish.size * 0.62 + 26);
    const ay = Math.max(SURFACE + 26, y - fish.size * 0.42);
    const countered = state.counterDir === -fish.surge;
    ctx.save();
    ctx.translate(ax, ay);
    ctx.scale(fish.surge, 1);
    ctx.fillStyle = countered ? '#7fd08c' : '#ffcf5c';
    ctx.strokeStyle = 'rgba(40,26,8,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 0); ctx.lineTo(-6, -13); ctx.lineTo(-6, -5);
    ctx.lineTo(-20, -5); ctx.lineTo(-20, 5); ctx.lineTo(-6, 5); ctx.lineTo(-6, 13);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

// The tension meter: the single most important gauge in a fight.
export function drawTensionMeter(ctx, state, x, y, width) {
  const t = Math.max(0, Math.min(100, state.tension));
  ctx.save();
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText('LINE TENSION', x, y - 8);
  ctx.fillStyle = 'rgba(8,26,36,0.72)';
  roundRect(ctx, x, y, width, 20, 10);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + width, 0);
  grad.addColorStop(0, '#7fd08c');
  grad.addColorStop(0.55, '#ffcf5c');
  grad.addColorStop(0.82, '#f08a3c');
  grad.addColorStop(1, '#e84a30');
  ctx.fillStyle = grad;
  if (t > 1) {
    roundRect(ctx, x + 2, y + 2, (width - 4) * (t / 100), 16, 8);
    ctx.fill();
  }
  // Danger hatch past 82 — where lines go to die.
  ctx.strokeStyle = 'rgba(255,240,220,0.85)';
  ctx.lineWidth = 2;
  const dangerX = x + width * 0.82;
  ctx.beginPath(); ctx.moveTo(dangerX, y - 3); ctx.lineTo(dangerX, y + 23); ctx.stroke();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = t > 82 ? '#ff9a7a' : '#ffe9c4';
  ctx.fillText(`${Math.round(t)}%`, x + width, y - 8);
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
