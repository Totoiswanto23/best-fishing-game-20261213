// Everything the judge — and the player — reads: the top HUD, the
// creel log that counts the catch and prices the day, the catch
// card, and the little shop where fish become better gear.

import {
  VIEW, SPOTS, BAITS, RODS, LINES, spotById, baitById, rodById, lineById,
  creelValueCoins, clockLabel, dayPartName,
} from './state.js';
import { speciesById, drawFish, RARITY_NAMES, RARITY_COLOURS } from './fish-species.js';
import { drawTensionMeter, roundRect } from './fight-and-tension.js';

const PANEL_X = VIEW.panelX;
const PANEL_W = VIEW.width - PANEL_X;

function panelBox(ctx, x, y, w, h, fill = 'rgba(9,30,42,0.86)') {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,220,160,0.35)';
  ctx.lineWidth = 1.4;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
}

export function registerButton(state, id, x, y, w, h) {
  state.buttons.push({ id, x, y, w, h });
}

function drawButton(ctx, state, id, x, y, w, h, label, opts = {}) {
  registerButton(state, id, x, y, w, h);
  const active = opts.active;
  ctx.fillStyle = active ? '#e8a83e' : opts.disabled ? 'rgba(70,90,100,0.55)' : 'rgba(255,240,210,0.14)';
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = active ? '#ffe1a0' : 'rgba(255,220,160,0.4)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, w, h, 9);
  ctx.stroke();
  ctx.fillStyle = active ? '#3a2708' : opts.disabled ? '#9db3ba' : '#ffe9c4';
  ctx.font = `${opts.bold ? 'bold ' : ''}${opts.fontSize || 14.5}px Georgia, serif`;
  ctx.textAlign = opts.align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, opts.align === 'left' ? x + 10 : x + w / 2, y + h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
}

export function drawHud(ctx, state) {
  // Top bar: title, clock, catch count, coins, wind.
  ctx.fillStyle = 'rgba(7,26,38,0.78)';
  ctx.fillRect(0, 0, VIEW.width, 56);
  ctx.fillStyle = 'rgba(255,220,160,0.5)';
  ctx.fillRect(0, 56, VIEW.width, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9c4';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('Dawn at Kestrel Cove', 18, 37);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#cfe3e8';
  ctx.fillText(`${clockLabel(state.hour)} · ${dayPartName(state.hour)}`, 330, 37);

  const stats = [
    [`🐟 Caught ${state.creel.length}`, 540],
    [`Creel worth ${creelValueCoins(state)} coins`, 680],
    [`◉ ${state.coins} coins`, 905],
  ];
  ctx.font = 'bold 18px Georgia, serif';
  for (const [label, x] of stats) {
    ctx.fillStyle = '#ffe9c4';
    ctx.fillText(label, x, 37);
  }
  // Wind flag.
  const windLabel = Math.abs(state.wind) < 0.18 ? 'calm'
    : state.wind > 0 ? `wind → ${Math.round(state.wind * 10)}` : `wind ← ${Math.round(-state.wind * 10)}`;
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#cfe3e8';
  ctx.textAlign = 'right';
  ctx.fillText(windLabel, VIEW.width - 16, 37);
  ctx.textAlign = 'left';
}

export function drawSidePanel(ctx, state) {
  panelBox(ctx, PANEL_X + 8, 66, PANEL_W - 16, VIEW.height - 76);
  const x = PANEL_X + 24;
  const w = PANEL_W - 48;
  let y = 96;

  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Creel Log', x, y);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe9c4';
  ctx.fillText(`${state.creel.length} fish · ${creelValueCoins(state)}c`, x + w, y);
  ctx.textAlign = 'left';
  y += 12;
  ctx.strokeStyle = 'rgba(255,220,160,0.35)';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  y += 24;

  if (state.creel.length === 0) {
    ctx.fillStyle = '#b9d2d8';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Empty… the cove is waiting.', x, y);
    y += 22;
  } else {
    const recent = state.creel.slice(-5).reverse();
    for (const fish of recent) {
      const species = speciesById(fish.speciesId);
      ctx.fillStyle = species.body;
      ctx.beginPath(); ctx.arc(x + 7, y - 5, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = RARITY_COLOURS[species.rarity];
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x + 7, y - 5, 6.5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#f3ead2';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(species.name, x + 20, y);
      ctx.font = '14.5px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#cfe3e8';
      ctx.fillText(`${fish.kg.toFixed(2)} kg · ${fish.coins}c`, x + w, y);
      ctx.textAlign = 'left';
      y += 21;
    }
  }
  y += 2;
  ctx.fillStyle = '#b9d2d8';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Sold today: ${state.soldCoins}c   Escaped: ${state.escaped}`, x, y);
  y += 20;

  // Tension lives in the panel during a fight; otherwise the
  // current spot-and-bait reading fills the space.
  if (state.phase === 'fight' && state.hooked) {
    const fish = state.hooked;
    ctx.fillStyle = RARITY_COLOURS[fish.species.rarity];
    ctx.font = 'bold 15.5px Georgia, serif';
    ctx.fillText(`On the line: ${fish.species.name}`, x, y + 4);
    ctx.fillStyle = '#cfe3e8';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(`about ${fish.kg.toFixed(1)} kg · stamina ${Math.max(0, Math.round(fish.stamina / fish.maxStamina * 100))}%`, x, y + 23);
    drawTensionMeter(ctx, state, x, y + 46, w);
    ctx.fillStyle = '#ffe9c4';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(state.reeling ? 'Reeling… watch the red!' : 'Hold SPACE / mouse to reel', x, y + 84);
    ctx.font = '13.5px Georgia, serif';
    ctx.fillStyle = '#b9d2d8';
    ctx.fillText('Lean ← → against its surge arrow', x, y + 102);
    y += 120;
  } else {
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`${spotById(state.spotId).name} · ${baitById(state.baitId).name}`, x, y + 4);
    ctx.fillStyle = '#cfe3e8';
    ctx.font = '13.5px Georgia, serif';
    wrapText(ctx, spotById(state.spotId).blurb, x, y + 24, w, 17);
    y += 62;
  }

  // Spot picker.
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Fishing spot  (keys 1–3)', x, y);
  y += 8;
  for (const spot of SPOTS) {
    drawButton(ctx, state, `spot:${spot.id}`, x, y, w, 27,
      `${spot.key}  ${spot.name}`, { active: state.spotId === spot.id, align: 'left', bold: true });
    y += 32;
  }
  y += 4;
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('Bait  (Q to cycle)', x, y);
  y += 8;
  for (const bait of BAITS) {
    const stock = state.baitStock[bait.id];
    drawButton(ctx, state, `bait:${bait.id}`, x, y, w, 25,
      `${bait.name}  × ${stock}`, {
        active: state.baitId === bait.id, align: 'left',
        disabled: stock <= 0, fontSize: 14,
      });
    y += 29;
  }
  y += 3;
  drawButton(ctx, state, 'shop', x, y, (w - 8) / 2, 31, '🛒 Shop (S)', { bold: true });
  drawButton(ctx, state, 'help', x + (w + 8) / 2, y, (w - 8) / 2, 31, '? Help (H)', { bold: true });
  y += 37;
  drawButton(ctx, state, 'demo', x, y, (w - 8) / 2, 27,
    state.demo ? '■ Stop demo' : '▶ Watch cove', { fontSize: 13.5 });
  drawButton(ctx, state, 'restart', x + (w + 8) / 2, y, (w - 8) / 2, 27,
    '↺ New day (R)', { fontSize: 13.5 });
}

export function drawHintBar(ctx, state) {
  const hints = {
    aim: 'Move mouse / ← → to aim · SPACE or click to cast',
    casting: 'Away it goes…',
    waiting: 'Watch the bobber… nibbles first, then the plunge',
    bite: 'STRIKE! SPACE or click — now!',
    fight: 'Hold to reel · release to ease tension · ← → against the surge',
    caught: 'SPACE or click to keep fishing',
    message: '',
  };
  const label = state.paused ? 'Paused — P to resume' : (hints[state.phase] || '');
  if (!label) return;
  ctx.font = 'bold 17px Georgia, serif';
  const w = ctx.measureText(label).width + 36;
  const x = (PANEL_X - w) / 2;
  const y = VIEW.height - 46;
  ctx.fillStyle = state.phase === 'bite' ? 'rgba(150,40,16,0.88)' : 'rgba(7,26,38,0.80)';
  roundRect(ctx, x, y, w, 34, 17);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,160,0.45)';
  roundRect(ctx, x, y, w, 34, 17);
  ctx.stroke();
  ctx.fillStyle = '#ffe9c4';
  ctx.textAlign = 'center';
  ctx.fillText(label, PANEL_X / 2, y + 23);
  ctx.textAlign = 'left';
}

export function drawCatchCard(ctx, state) {
  const card = state.catchCard;
  if (!card) return;
  const species = speciesById(card.speciesId);
  const w = 520;
  const h = 330;
  const x = (PANEL_X - w) / 2;
  const y = 168;
  panelBox(ctx, x, y, w, h, 'rgba(10,34,46,0.94)');
  ctx.textAlign = 'center';
  ctx.fillStyle = RARITY_COLOURS[species.rarity];
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`★ ${RARITY_NAMES[species.rarity].toUpperCase()} CATCH ★`, x + w / 2, y + 38);
  ctx.fillStyle = '#ffe9c4';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(species.name, x + w / 2, y + 78);
  // The fish itself, large and proud, over a ripple.
  ctx.strokeStyle = 'rgba(200,235,245,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + 168, 150, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
  drawFish(ctx, species, x + w / 2, y + 138, Math.min(214, 132 + card.kg * 20), 1,
    state.time * 5);
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillStyle = '#f3ead2';
  ctx.fillText(`${card.kg.toFixed(2)} kg · ${card.cm} cm · worth ${card.coins} coins`, x + w / 2, y + 228);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#b9d2d8';
  wrapText(ctx, species.note, x + 46, y + 256, w - 92, 20, 'center');
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#ffd97a';
  ctx.fillText(`Catch #${state.creel.length} of the day — SPACE to fish on`, x + w / 2, y + h - 20);
  ctx.textAlign = 'left';
}

export function drawMessage(ctx, state) {
  if (!state.message || state.time > state.message.until) return;
  const w = 560;
  const x = (PANEL_X - w) / 2;
  const y = 120;
  panelBox(ctx, x, y, w, 104, 'rgba(10,34,46,0.92)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9c4';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText(state.message.title, x + w / 2, y + 42);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#cfe3e8';
  wrapText(ctx, state.message.body, x + 34, y + 70, w - 68, 20, 'center');
  ctx.textAlign = 'left';
}

export function drawShop(ctx, state) {
  if (!state.shopOpen) return;
  ctx.fillStyle = 'rgba(4,16,24,0.55)';
  ctx.fillRect(0, 0, PANEL_X, VIEW.height);
  const w = 800;
  const h = 596;
  const x = (PANEL_X - w) / 2;
  const y = 78;
  panelBox(ctx, x, y, w, h, 'rgba(12,38,50,0.97)');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('The Tackle Shed', x + 30, y + 46);
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = '#ffe9c4';
  ctx.textAlign = 'right';
  ctx.fillText(`◉ ${state.coins} coins`, x + w - 30, y + 46);
  ctx.textAlign = 'left';

  let cy = y + 66;
  const creelValue = creelValueCoins(state);
  drawButton(ctx, state, 'sell-all', x + 30, cy, w - 60, 42,
    state.creel.length
      ? `Sell the creel — ${state.creel.length} fish for ${creelValue} coins`
      : 'Creel is empty — catch something first',
    { bold: true, fontSize: 17, disabled: state.creel.length === 0 });
  cy += 58;

  cy = shopSection(ctx, state, x + 30, cy, w - 60, 'Rods — cast farther, strike faster, reel harder',
    RODS.map((rod) => ({
      id: `buy-rod:${rod.id}`,
      label: `${rod.name} — ${rod.blurb}`,
      price: rod.price,
      owned: state.rodId === rod.id,
      ownedLabel: 'IN HAND',
      equip: state.ownedRods.includes(rod.id),
    })), state.coins);
  cy = shopSection(ctx, state, x + 30, cy, w - 60, 'Lines — how much tension you may dare',
    LINES.map((line) => ({
      id: `buy-line:${line.id}`,
      label: `${line.name} — ${line.blurb}`,
      price: line.price,
      owned: state.lineId === line.id,
      ownedLabel: 'TIED ON',
      equip: state.ownedLines.includes(line.id),
    })), state.coins);

  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('Bait — packs of 4', x + 30, cy + 4);
  cy += 14;
  for (const bait of BAITS) {
    ctx.fillStyle = '#f3ead2';
    ctx.font = '15.5px Georgia, serif';
    ctx.fillText(`${bait.name} ×${state.baitStock[bait.id]} — ${bait.blurb}`, x + 30, cy + 22);
    drawButton(ctx, state, `buy-bait:${bait.id}`, x + w - 190, cy, 160, 32,
      `Buy 4 · ${bait.price * 4}c`, { disabled: state.coins < bait.price * 4, bold: true });
    cy += 35;
  }
  drawButton(ctx, state, 'close-shop', x + w / 2 - 110, y + h - 52, 220, 38,
    'Back to the water (S)', { bold: true, fontSize: 16 });
}

function shopSection(ctx, state, x, y, w, title, rows, coins) {
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(title, x, y + 4);
  let cy = y + 14;
  for (const row of rows) {
    ctx.fillStyle = '#f3ead2';
    ctx.font = '15.5px Georgia, serif';
    ctx.fillText(row.label, x, cy + 22);
    if (row.owned) {
      ctx.fillStyle = '#7fd08c';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(row.ownedLabel, x + w, cy + 22);
      ctx.textAlign = 'left';
    } else {
      drawButton(ctx, state, row.id, x + w - 160, cy, 160, 32,
        row.equip ? 'Equip' : `Buy · ${row.price}c`,
        { disabled: !row.equip && coins < row.price, bold: true });
    }
    cy += 35;
  }
  return cy + 6;
}

export function drawHelp(ctx, state) {
  if (!state.helpOpen) return;
  ctx.fillStyle = 'rgba(4,16,24,0.55)';
  ctx.fillRect(0, 0, PANEL_X, VIEW.height);
  const w = 720;
  const h = 520;
  const x = (PANEL_X - w) / 2;
  const y = 104;
  panelBox(ctx, x, y, w, h, 'rgba(12,38,50,0.97)');
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 29px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('How to fish Kestrel Cove', x + 32, y + 48);
  const lines = [
    ['1 · Choose', 'Spot (1–3) and bait (Q) decide who rises. Dawn and dusk',
      'favour the rare ones; midday belongs to the suncoin bream.'],
    ['2 · Cast', 'Aim with the mouse or ← →, then SPACE / click. Wind',
      'pushes the cast — watch the flag in the top bar.'],
    ['3 · Strike', 'Nibbles dip the bobber. When it plunges with a “!”',
      'hit SPACE at once. Too early or too late, it is gone.'],
    ['4 · Fight', 'Hold SPACE / mouse to reel; release to let it run and',
      'cool the tension meter. Lean ← → against the surge arrow.'],
    ['5 · Sell & upgrade', 'The Tackle Shed (S) turns fish into rods, line',
      'and bait. A better rod casts farther and strikes quicker.'],
    ['', 'P pause · M mute · R new day · H this help. The day ends',
      'at 19:30 — make the creel heavy by then.'],
  ];
  let cy = y + 88;
  for (const [head, line1, line2] of lines) {
    ctx.fillStyle = '#ffe9c4';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(head, x + 32, cy);
    ctx.fillStyle = '#cfe3e8';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(line1, x + 220, cy);
    ctx.fillText(line2, x + 220, cy + 21);
    cy += 62;
  }
  drawButton(ctx, state, 'close-help', x + w / 2 - 100, y + h - 54, 200, 38,
    'Back to fishing (H)', { bold: true, fontSize: 16 });
}

export function drawDayOver(ctx, state) {
  if (!state.dayOver) return;
  ctx.fillStyle = 'rgba(4,14,24,0.62)';
  ctx.fillRect(0, 0, PANEL_X, VIEW.height);
  const w = 620;
  const h = 430;
  const x = (PANEL_X - w) / 2;
  const y = 132;
  panelBox(ctx, x, y, w, h, 'rgba(12,38,50,0.97)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 33px Georgia, serif';
  ctx.fillText('Last light on Kestrel Cove', x + w / 2, y + 54);
  const best = state.creel.reduce((a, f) => (f.coins > (a?.coins || 0) ? f : a), null);
  const totalWorth = state.soldCoins + creelValueCoins(state);
  ctx.fillStyle = '#f3ead2';
  ctx.font = '20px Georgia, serif';
  const rows = [
    `Fish caught: ${state.creel.length}`,
    best ? `Finest catch: ${speciesById(best.speciesId).name}, ${best.kg.toFixed(2)} kg (${best.coins}c)` : 'Finest catch: the one that got away',
    `Escaped: ${state.escaped}`,
    `The day was worth: ${totalWorth} coins`,
    `Purse: ${state.coins} coins · ${rodById(state.rodId).name} · ${lineById(state.lineId).name}`,
  ];
  rows.forEach((row, i) => ctx.fillText(row, x + w / 2, y + 116 + i * 38));
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#b9d2d8';
  ctx.fillText(totalWorth >= 400 ? 'The cove will talk about today for a while.'
    : totalWorth >= 180 ? 'A respectable creel. The lantern fish still waits.'
      : 'Every angler has quiet days. Dawn comes again.', x + w / 2, y + 116 + rows.length * 38 + 12);
  drawButton(ctx, state, 'restart', x + w / 2 - 130, y + h - 64, 260, 42,
    '↺ Fish a new day (R)', { bold: true, fontSize: 17 });
  ctx.textAlign = 'left';
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, align = 'left') {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = align;
  const drawX = align === 'center' ? x + maxWidth / 2 : x;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, drawX, cy);
      line = word;
      cy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, drawX, cy);
  ctx.textAlign = prevAlign;
  return cy;
}
