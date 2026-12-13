// Casting and the long, hopeful wait: the bobber arcs out, settles,
// and something below decides whether your spot, bait and hour were
// chosen well. Nibbles telegraph the bite; the bite is a window,
// not a mash — strike inside it or watch the rings fade.

import { VIEW, rodById } from './state.js';
import { SPECIES, speciesAppetite, rollWeightKg, drawFish } from './fish-species.js';
import { rodTip } from './angler-and-line.js';
import { spawnRipple, spawnSplash } from './water-and-sky.js';
import * as sfx from './sound.js';

const SURFACE = VIEW.waterline;

export function fishSizePx(kg) {
  return Math.min(178, 44 + Math.pow(kg, 0.42) * 40);
}

export function startCast(state) {
  if (state.baitStock[state.baitId] <= 0) return false;
  state.baitStock[state.baitId] -= 1;
  const tip = rodTip(state);
  const rod = rodById(state.rodId);
  const reach = 250 + state.aimPower * 560 * rod.castReach;
  const landingX = Math.max(300, Math.min(972,
    tip.x + reach * 0.82 + state.wind * 46));
  // Blend the player's aim with the power of the cast.
  const targetX = Math.max(300, Math.min(972, (state.aimX + landingX) / 2));
  state.castT = 0;
  state.castFrom = { x: tip.x, y: tip.y };
  state.castTo = { x: targetX, y: SURFACE };
  state.bobber = { x: tip.x, y: tip.y, dip: 0, landed: false };
  state.phase = 'casting';
  state.visitor = null;
  sfx.playCastWhoosh();
  return true;
}

export function updateCasting(state, dt) {
  state.castT += dt * 1.35;
  const t = Math.min(1, state.castT);
  const from = state.castFrom;
  const to = state.castTo;
  const peak = 130 + state.aimPower * 140;
  state.bobber.x = from.x + (to.x - from.x) * t;
  state.bobber.y = from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * peak;
  if (t >= 1) {
    state.bobber.y = SURFACE;
    state.bobber.landed = true;
    state.phase = 'waiting';
    state.waitTimer = 0;
    state.nibbleTimer = 1.1 + state.rng() * 1.6;
    state.biteAt = 3.2 + state.rng() * 4.5;
    state.visitor = chooseVisitor(state);
    spawnRipple(state, state.bobber.x, 1.2);
    spawnSplash(state, state.bobber.x, 7, 0.55);
    sfx.playBobberPlip();
  }
}

// Who rises to this bait, in this spot, at this hour?
export function chooseVisitor(state) {
  const weights = SPECIES.map((s) => speciesAppetite(s, state.spotId, state.baitId, state.hour));
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = state.rng() * total;
  let species = SPECIES[0];
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) { species = SPECIES[i]; break; }
  }
  const kg = rollWeightKg(species, state.rng);
  const fromLeft = state.rng() < 0.5;
  return {
    species,
    kg,
    size: fishSizePx(kg),
    x: state.bobber.x + (fromLeft ? -340 : 340),
    y: SURFACE + 70 + species.depth * 300,
    dir: fromLeft ? 1 : -1,
    phase: state.rng() * Math.PI * 2,
    mood: 'approaching', // approaching | circling | nibbling
    circleAngle: state.rng() * Math.PI * 2,
  };
}

export function updateWaiting(state, dt) {
  state.waitTimer += dt;
  const b = state.bobber;
  b.dip *= Math.pow(0.02, dt); // settle back to floating
  if (state.rng() < dt * 0.7) spawnRipple(state, b.x + (state.rng() - 0.5) * 30, 0.5);

  const v = state.visitor;
  if (v) {
    v.phase += dt * (5 + v.species.speed * 3);
    const baitY = SURFACE + 34;
    if (v.mood === 'approaching') {
      const tx = b.x - v.dir * 46;
      const ty = baitY + v.species.depth * 60;
      v.x += Math.sign(tx - v.x) * Math.min(Math.abs(tx - v.x), dt * 95 * v.species.speed);
      v.y += (ty - v.y) * dt * 1.6;
      if (Math.abs(tx - v.x) < 8) v.mood = 'circling';
    } else {
      v.circleAngle += dt * (0.7 + v.species.speed * 0.35);
      const radius = 62 + Math.sin(state.time * 0.8) * 16;
      const tx = b.x + Math.cos(v.circleAngle) * radius;
      const ty = baitY + 26 + Math.sin(v.circleAngle * 1.3) * 20 + v.species.depth * 36;
      v.dir = tx >= v.x ? 1 : -1;
      v.x += (tx - v.x) * dt * 2.4;
      v.y += (ty - v.y) * dt * 2.4;
    }
  }

  // Nibbles: small dips that teach you the rhythm before the strike.
  state.nibbleTimer -= dt;
  if (state.nibbleTimer <= 0 && state.waitTimer < state.biteAt - 0.5) {
    state.nibbleTimer = 0.9 + state.rng() * 1.5;
    b.dip = 5 + state.rng() * 5;
    spawnRipple(state, b.x, 0.7);
    sfx.playNibbleTick();
    if (v) v.mood = 'circling';
  }

  if (state.waitTimer >= state.biteAt) {
    state.phase = 'bite';
    state.biteTimer = rodById(state.rodId).hookWindow;
    b.dip = 17;
    spawnSplash(state, b.x, 12, 0.8);
    sfx.playBiteAlarm();
  }
}

export function updateBite(state, dt) {
  state.biteTimer -= dt;
  state.bobber.dip = 15 + Math.sin(state.time * 22) * 3.5;
  if (state.rng() < dt * 9) spawnRipple(state, state.bobber.x, 0.9);
  if (state.biteTimer <= 0) {
    // Too slow: the bait is gone and so is the fish.
    state.phase = 'message';
    state.message = {
      title: 'It spat the hook…',
      body: 'Strike the instant the bobber plunges — Space or click.',
      until: state.time + 2.2,
    };
    state.escaped += 1;
    state.visitor = null;
    state.bobber = null;
  }
}

export function drawVisitor(ctx, state) {
  const v = state.visitor;
  if (!v || (state.phase !== 'waiting' && state.phase !== 'bite')) return;
  drawFish(ctx, v.species, v.x, v.y, v.size, v.dir, v.phase);
  // The bait itself, dangling under the bobber.
  if (state.bobber) {
    ctx.strokeStyle = 'rgba(245,250,255,0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(state.bobber.x, SURFACE + 4);
    ctx.lineTo(state.bobber.x, SURFACE + 32);
    ctx.stroke();
    ctx.fillStyle = state.baitId === 'glow' ? '#b8ff9e' : state.baitId === 'spoon' ? '#e8f2f8' : '#d9a0a8';
    if (state.baitId === 'glow') {
      const glow = ctx.createRadialGradient(state.bobber.x, SURFACE + 36, 1, state.bobber.x, SURFACE + 36, 26);
      glow.addColorStop(0, 'rgba(160,255,140,0.8)');
      glow.addColorStop(1, 'rgba(160,255,140,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(state.bobber.x - 28, SURFACE + 8, 56, 56);
      ctx.fillStyle = '#d8ffb8';
    }
    ctx.beginPath();
    ctx.ellipse(state.bobber.x, SURFACE + 36, 5, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}
