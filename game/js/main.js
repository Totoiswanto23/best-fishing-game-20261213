// Dawn at Kestrel Cove — one fishing day, dawn to dusk.
// This module wires the cove together: it owns the clock, routes
// input to the phase that needs it, lands fish into the creel,
// runs the shop till, and stages the demo / screenshot scenes.

import {
  VIEW, SPOTS, BAITS, createDayState, baitById, rodById, lineById,
  creelValueCoins, DAY_END_HOUR,
} from './state.js';
import { speciesById, fishLengthCm, fishValueCoins } from './fish-species.js';
import {
  drawSky, drawWater, seedAmbientFish, updateAmbientFish, drawAmbientFish,
  updateParticles, drawParticles, spawnSplash, spawnRipple,
} from './water-and-sky.js';
import { drawDock, drawAngler, drawLineAndBobber, drawAimGuide } from './angler-and-line.js';
import {
  startCast, updateCasting, updateWaiting, updateBite, drawVisitor, fishSizePx,
} from './cast-and-bite.js';
import { hookVisitor, updateFight, drawHookedFish } from './fight-and-tension.js';
import {
  drawHud, drawSidePanel, drawHintBar, drawCatchCard, drawMessage,
  drawShop, drawHelp, drawDayOver,
} from './creel-log-and-shop.js';
import { attachInput, readCounterDir, readAimDrift, readPowerDrift } from './input.js';
import * as sfx from './sound.js';

const canvas = document.getElementById('cove');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 20261213;
const state = createDayState(seed);
seedAmbientFish(state);

const DAY_SECONDS = 480; // a full day in about eight real minutes
let demoTimer = 0;
let frozenShot = false;

// ------------------------------------------------------------------
// Actions: what a press means depends on the phase of the day.
// ------------------------------------------------------------------

function pressAction() {
  if (state.demo) state.demo = false;
  if (state.shopOpen || state.helpOpen || state.dayOver || state.paused) return;
  if (state.phase === 'aim') {
    if (!startCast(state)) {
      state.message = {
        title: `Out of ${baitById(state.baitId).name}!`,
        body: 'Pick another bait, or visit the Tackle Shed (S).',
        until: state.time + 2.4,
      };
      sfx.playDeniedBuzz();
    }
  } else if (state.phase === 'bite') {
    hookVisitor(state);
  } else if (state.phase === 'fight') {
    state.reeling = true;
  } else if (state.phase === 'caught') {
    state.catchCard = null;
    state.phase = 'aim';
  } else if (state.phase === 'waiting') {
    // Reel in early and cast again — the bait is spent either way.
    state.phase = 'aim';
    state.bobber = null;
    state.visitor = null;
  }
}

function releaseAction() {
  state.reeling = false;
}

function keyAction(key) {
  if (key === 'p') state.paused = !state.paused;
  else if (key === 'm') { state.muted = !state.muted; sfx.setMuted(state.muted); }
  else if (key === 'h') state.helpOpen = !state.helpOpen;
  else if (key === 's') { if (!state.dayOver) state.shopOpen = !state.shopOpen; }
  else if (key === 'r') restartDay();
  else if (key === 'q') cycleBait();
  else {
    const spot = SPOTS.find((s) => s.key === key);
    if (spot) chooseSpot(spot.id);
  }
}

function chooseSpot(spotId) {
  state.spotId = spotId;
  const spot = SPOTS.find((s) => s.id === spotId);
  if (spot) state.aimX = spot.aimX;
}

function cycleBait() {
  const index = BAITS.findIndex((b) => b.id === state.baitId);
  for (let step = 1; step <= BAITS.length; step++) {
    const next = BAITS[(index + step) % BAITS.length];
    if (state.baitStock[next.id] > 0) { state.baitId = next.id; return; }
  }
}

function buttonAction(id) {
  if (id.startsWith('spot:')) chooseSpot(id.slice(5));
  else if (id.startsWith('bait:')) state.baitId = id.slice(5);
  else if (id === 'shop') state.shopOpen = true;
  else if (id === 'close-shop') state.shopOpen = false;
  else if (id === 'help') state.helpOpen = true;
  else if (id === 'close-help') state.helpOpen = false;
  else if (id === 'demo') { state.demo = !state.demo; demoTimer = 0.4; }
  else if (id === 'restart') restartDay();
  else if (id === 'sell-all') sellCreel();
  else if (id.startsWith('buy-rod:')) buyGear('rod', id.slice(8));
  else if (id.startsWith('buy-line:')) buyGear('line', id.slice(9));
  else if (id.startsWith('buy-bait:')) buyBait(id.slice(9));
}

function sellCreel() {
  const value = creelValueCoins(state);
  if (!state.creel.length) return;
  state.coins += value;
  state.soldCoins += value;
  state.creel = [];
  sfx.playCoinClink();
}

function buyGear(kind, id) {
  const item = kind === 'rod' ? rodById(id) : lineById(id);
  const owned = kind === 'rod' ? state.ownedRods : state.ownedLines;
  if (!owned.includes(id)) {
    if (state.coins < item.price) { sfx.playDeniedBuzz(); return; }
    state.coins -= item.price;
    owned.push(id);
  }
  if (kind === 'rod') state.rodId = id; else state.lineId = id;
  sfx.playCoinClink();
}

function buyBait(id) {
  const bait = baitById(id);
  const cost = bait.price * 4;
  if (state.coins < cost) { sfx.playDeniedBuzz(); return; }
  state.coins -= cost;
  state.baitStock[id] += 4;
  state.baitId = id;
  sfx.playCoinClink();
}

function restartDay() {
  const keepMuted = state.muted;
  Object.assign(state, createDayState((Math.random() * 1e9) | 0));
  state.muted = keepMuted;
  seedAmbientFish(state);
  frozenShot = false;
  sfx.playDawnBirds();
}

// ------------------------------------------------------------------
// Landing a fish: creel, catch card, chime.
// ------------------------------------------------------------------

function landFish() {
  const fish = state.hooked;
  const species = fish.species;
  const caught = {
    speciesId: species.id,
    kg: Math.round(fish.kg * 100) / 100,
    cm: fishLengthCm(species, fish.kg),
    coins: fishValueCoins(species, fish.kg),
    hour: state.hour,
  };
  state.creel.push(caught);
  state.catchCard = caught;
  state.hooked = null;
  state.bobber = null;
  state.tension = 0;
  state.reeling = false;
  state.phase = 'caught';
  spawnSplash(state, 300, 22, 1.2);
  sfx.playSplash(true);
  sfx.playCatchChime(species.rarity);
}

// ------------------------------------------------------------------
// "Watch the cove": a gentle autopilot that plays the day itself.
// Any real press hands the rod back to the player.
// ------------------------------------------------------------------

function updateDemo(dt) {
  demoTimer -= dt;
  if (state.shopOpen || state.helpOpen) { state.shopOpen = false; state.helpOpen = false; }
  if (state.dayOver) { if (demoTimer <= 0) restartDay(); return; }
  if (state.phase === 'aim' && demoTimer <= 0) {
    const spot = SPOTS[Math.floor(state.rng() * SPOTS.length)];
    chooseSpot(spot.id);
    cycleBait();
    state.aimX = spot.aimX + (state.rng() - 0.5) * 90;
    state.aimPower = 0.45 + state.rng() * 0.45;
    if (state.baitStock[state.baitId] <= 0) {
      state.shopOpen = true;
      sellCreel();
      buyBait('worm');
      state.shopOpen = false;
    }
    startCast(state);
    demoTimer = 1;
  } else if (state.phase === 'bite') {
    if (demoTimer <= 0) { hookVisitor(state); demoTimer = 0.5; }
  } else if (state.phase === 'fight') {
    state.reeling = state.tension < 66;
    state.counterDir = state.hooked && state.hooked.surge !== 0
      ? -state.hooked.surge : 0;
  } else if (state.phase === 'caught' && demoTimer <= 0) {
    state.catchCard = null;
    state.phase = 'aim';
    demoTimer = 1.4;
  } else if (state.phase === 'message' && demoTimer <= 0) {
    demoTimer = 1;
  }
  if (state.phase === 'waiting') demoTimer = 0.22; // strike delay
  if (state.phase === 'caught' && demoTimer > 2.4) demoTimer = 2.4;
}

// ------------------------------------------------------------------
// Screenshot / demo staging (?shot=cover|bite|catch|shop).
// Real game state, arranged at a photogenic moment — the same
// trick the kit starter uses — then frozen so the frame holds.
// ------------------------------------------------------------------

function addCreelFish(speciesId, kg) {
  const species = speciesById(speciesId);
  state.creel.push({
    speciesId, kg,
    cm: fishLengthCm(species, kg),
    coins: fishValueCoins(species, kg),
    hour: state.hour,
  });
}

function stageShot(name) {
  frozenShot = true;
  if (name === 'cover') {
    state.hour = 6.35;
    state.coins = 132;
    state.spotId = 'channel';
    state.baitId = 'glow';
    addCreelFish('cinder-perch', 0.92);
    addCreelFish('pebble-minnow', 0.21);
    addCreelFish('cobalt-runner', 1.64);
    addCreelFish('suncoin-bream', 1.08);
    addCreelFish('bramble-bass', 2.31);
    const species = speciesById('lantern-sturgeon');
    state.phase = 'fight';
    state.tension = 74;
    state.reeling = true;
    state.hooked = {
      species, kg: 6.84, size: fishSizePx(6.84),
      x: 598, y: VIEW.waterline + 128, dir: 1, phase: 1.2,
      stamina: 88, maxStamina: 150, surge: 1, surgeTimer: 9, surgeLeft: 9, jumpT: 0,
    };
    state.counterDir = -1;
    spawnRipple(state, 598, 1.4);
  } else if (name === 'bite') {
    state.hour = 7.15;
    state.coins = 64;
    state.spotId = 'reeds';
    state.baitId = 'worm';
    addCreelFish('pebble-minnow', 0.18);
    addCreelFish('cinder-perch', 0.74);
    state.phase = 'bite';
    state.biteTimer = 0.8;
    state.bobber = { x: 472, y: VIEW.waterline, dip: 16, landed: true };
    const species = speciesById('rosefin-darter');
    state.visitor = {
      species, kg: 0.62, size: fishSizePx(0.62),
      x: 428, y: VIEW.waterline + 66, dir: 1, phase: 2.1,
      mood: 'circling', circleAngle: 0,
    };
    spawnRipple(state, 472, 1.3);
  } else if (name === 'catch') {
    state.hour = 18.62;
    state.coins = 188;
    state.spotId = 'jetty';
    state.baitId = 'glow';
    addCreelFish('suncoin-bream', 1.22);
    addCreelFish('cobalt-runner', 1.87);
    addCreelFish('velvet-catfish', 2.64);
    addCreelFish('bramble-bass', 1.95);
    addCreelFish('mist-eel', 1.31);
    addCreelFish('moonmoth-koi', 3.42);
    state.catchCard = state.creel[state.creel.length - 1];
    state.phase = 'caught';
  } else if (name === 'shop') {
    state.hour = 17.85;
    state.coins = 214;
    state.rodId = 'kestrel';
    state.ownedRods.push('kestrel');
    state.soldCoins = 96;
    addCreelFish('cobalt-runner', 2.05);
    addCreelFish('velvet-catfish', 3.18);
    addCreelFish('suncoin-bream', 1.44);
    addCreelFish('rosefin-darter', 0.58);
    state.phase = 'aim';
    state.shopOpen = true;
  }
}

// ------------------------------------------------------------------
// The frame loop.
// ------------------------------------------------------------------

function update(dt) {
  state.time += dt;
  updateAmbientFish(state, dt);
  updateParticles(state, dt);
  if (frozenShot || state.paused) return;

  if (state.demo) updateDemo(dt);

  // Clock and wind.
  if (!state.shopOpen && !state.helpOpen && !state.dayOver) {
    state.hour += dt * (14 / DAY_SECONDS);
  }
  state.windTimer -= dt;
  if (state.windTimer <= 0) {
    state.windTimer = 7 + state.rng() * 8;
    state.wind = Math.max(-1, Math.min(1, state.wind + (state.rng() - 0.5) * 0.9));
  }
  if (state.hour < 8 && state.rng() < dt * 0.05) sfx.playDawnBirds();

  if (!state.demo) state.counterDir = readCounterDir(state);

  switch (state.phase) {
    case 'aim': {
      const drift = readAimDrift();
      if (drift) {
        state.aimX = Math.max(300, Math.min(972, state.aimX + drift * 260 * dt));
        state.aimPower = Math.max(0.15, Math.min(1, (state.aimX - 300) / 700));
      }
      const power = readPowerDrift();
      if (power) state.aimPower = Math.max(0.1, Math.min(1, state.aimPower + power * dt * 0.7));
      break;
    }
    case 'casting': updateCasting(state, dt); break;
    case 'waiting': updateWaiting(state, dt); break;
    case 'bite': updateBite(state, dt); break;
    case 'fight': {
      const result = updateFight(state, dt);
      if (result === 'landed') landFish();
      break;
    }
    case 'message':
      if (state.message && state.time > state.message.until) {
        state.message = null;
        state.phase = 'aim';
      }
      break;
    default: break;
  }

  if (state.hour >= DAY_END_HOUR && !state.dayOver
      && ['aim', 'caught', 'message'].includes(state.phase)) {
    state.hour = DAY_END_HOUR;
    state.dayOver = true;
    state.catchCard = null;
  }
}

function draw() {
  state.buttons = [];
  const pal = drawSky(ctx, state);
  drawWater(ctx, state, pal);
  drawAmbientFish(ctx, state);
  drawVisitor(ctx, state);
  drawHookedFish(ctx, state);
  drawDock(ctx, state);
  drawAngler(ctx, state);
  drawLineAndBobber(ctx, state);
  drawAimGuide(ctx, state);
  drawParticles(ctx, state);
  drawHud(ctx, state);
  drawSidePanel(ctx, state);
  drawHintBar(ctx, state);
  drawMessage(ctx, state);
  drawCatchCard(ctx, state);
  drawShop(ctx, state);
  drawHelp(ctx, state);
  drawDayOver(ctx, state);
  if (state.paused) {
    ctx.fillStyle = 'rgba(4,16,24,0.45)';
    ctx.fillRect(0, 0, VIEW.panelX, VIEW.height);
    ctx.fillStyle = '#ffe9c4';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused', VIEW.panelX / 2, 360);
    ctx.textAlign = 'left';
  }
}

attachInput(canvas, state, {
  onPress: pressAction,
  onRelease: releaseAction,
  onKey: keyAction,
  onButton: buttonAction,
  onAim: (x) => {
    if (state.phase === 'aim' && x < VIEW.panelX) {
      state.aimX = Math.max(300, Math.min(972, x));
      state.aimPower = Math.max(0.15, Math.min(1, (state.aimX - 300) / 700));
    }
  },
});

if (params.get('demo') === '1') state.demo = true;
if (params.get('shot')) stageShot(params.get('shot'));

let lastStamp = performance.now();
function frame(stamp) {
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
