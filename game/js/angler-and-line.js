// The angler on the dock, the rod in their hands, and the line that
// tells the story: slack while you wait, singing tight in a fight,
// shuddering red a breath before it snaps.

import { VIEW } from './state.js';

const SURFACE = VIEW.waterline;
export const DOCK_TOP = SURFACE - 12;
export const ANGLER_X = 148;

// Where the rod tip sits this frame — the line and the cast both
// start here, so every module asks this one function.
export function rodTip(state) {
  const handX = ANGLER_X + 34;
  const handY = DOCK_TOP - 92;
  let angle = -0.72; // raised, ready to cast
  if (state.phase === 'casting') angle = -0.72 + Math.min(1, state.castT || 0) * 1.15;
  if (state.phase === 'waiting' || state.phase === 'bite') angle = 0.18;
  if (state.phase === 'fight') angle = -0.28 - state.tension * 0.0035;
  if (state.phase === 'caught' || state.phase === 'message') angle = -0.45;
  const length = 168;
  const bend = state.phase === 'fight' ? state.tension * 0.55 : 4;
  return {
    handX, handY, angle, length,
    x: handX + Math.cos(angle) * length,
    y: handY + Math.sin(angle) * length + bend * 0.55,
    bend,
  };
}

export function drawDock(ctx, state) {
  // Planks, posts, a creel basket, a bait tin and a coiled rope.
  ctx.fillStyle = '#7a5c3d';
  ctx.fillRect(0, DOCK_TOP, 238, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let i = 0; i < 8; i++) ctx.fillRect(6 + i * 30, DOCK_TOP, 3, 14);
  ctx.fillStyle = 'rgba(255,235,200,0.16)';
  ctx.fillRect(0, DOCK_TOP, 238, 3);
  for (const px of [26, 118, 208]) {
    ctx.fillStyle = '#5d4630';
    ctx.fillRect(px, DOCK_TOP + 12, 15, 250);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(px, DOCK_TOP + 12, 4, 250);
  }
  // Creel basket with the day's catch peeking out.
  ctx.save();
  ctx.translate(58, DOCK_TOP);
  ctx.fillStyle = '#a87f4c';
  ctx.beginPath();
  ctx.moveTo(-26, 0); ctx.lineTo(-20, -30); ctx.lineTo(20, -30); ctx.lineTo(26, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,62,30,0.7)';
  ctx.lineWidth = 2;
  for (const wy of [-9, -18, -27]) {
    ctx.beginPath(); ctx.moveTo(-24, wy); ctx.lineTo(24, wy); ctx.stroke();
  }
  if (state.creel.length > 0) {
    ctx.fillStyle = '#c8d6d2';
    ctx.beginPath();
    ctx.moveTo(-8, -30); ctx.lineTo(2, -46); ctx.lineTo(10, -30);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // Bait tin and rope coil.
  ctx.fillStyle = '#b8452e';
  ctx.fillRect(196, DOCK_TOP - 16, 24, 16);
  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(196, DOCK_TOP - 16, 24, 5);
  ctx.strokeStyle = '#c9b083';
  ctx.lineWidth = 3.4;
  for (const r of [13, 9, 5]) {
    ctx.beginPath();
    ctx.ellipse(104, DOCK_TOP - 3, r, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Grassy bank behind the dock.
  ctx.fillStyle = '#3c6b47';
  ctx.beginPath();
  ctx.moveTo(0, DOCK_TOP + 2);
  ctx.quadraticCurveTo(70, DOCK_TOP - 26, 150, DOCK_TOP - 6);
  ctx.lineTo(238, DOCK_TOP + 2);
  ctx.closePath();
  ctx.fill();
}

export function drawAngler(ctx, state) {
  const tip = rodTip(state);
  const x = ANGLER_X;
  const feetY = DOCK_TOP;
  const lean = state.phase === 'fight' ? state.tension * 0.0016 + state.counterDir * 0.05 : 0.02;
  const bob = Math.sin(state.time * 1.6) * 1.4;
  ctx.save();
  ctx.translate(x, feetY);
  ctx.rotate(lean);

  // Boots and legs.
  ctx.fillStyle = '#33414d';
  ctx.fillRect(-13, -58, 11, 54);
  ctx.fillRect(3, -58, 11, 54);
  ctx.fillStyle = '#22282e';
  ctx.fillRect(-16, -7, 18, 7);
  ctx.fillRect(1, -7, 18, 7);
  // Mustard coat.
  const coat = ctx.createLinearGradient(0, -118, 0, -52);
  coat.addColorStop(0, '#d9a13b');
  coat.addColorStop(1, '#b57e26');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, -52);
  ctx.quadraticCurveTo(-21, -96, -12, -114 + bob);
  ctx.lineTo(14, -114 + bob);
  ctx.quadraticCurveTo(21, -92, 17, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(90,58,14,0.55)';
  ctx.fillRect(-2, -112 + bob, 3.4, 58);
  // Scarf.
  ctx.fillStyle = '#a03d3d';
  ctx.beginPath();
  ctx.ellipse(1, -112 + bob, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -110 + bob, 8, 24 + Math.sin(state.time * 2.2) * 2);
  // Head and wide hat.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath();
  ctx.arc(2, -126 + bob, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4630';
  ctx.beginPath();
  ctx.ellipse(2, -134 + bob, 25, 6.5, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -140 + bob, 13.5, 9, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a03d3d';
  ctx.fillRect(-11, -138 + bob, 27, 4.5);
  // Eye, fixed on the bobber.
  ctx.fillStyle = '#22282e';
  ctx.beginPath();
  ctx.arc(10, -126 + bob, 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Arms reaching to the rod handle.
  const handLocalX = tip.handX - x;
  const handLocalY = tip.handY - feetY;
  ctx.strokeStyle = '#c28c2e';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, -104 + bob);
  ctx.quadraticCurveTo(24, -98, handLocalX, handLocalY);
  ctx.stroke();
  ctx.strokeStyle = '#a87824';
  ctx.beginPath();
  ctx.moveTo(4, -96 + bob);
  ctx.quadraticCurveTo(16, -84, handLocalX - 12, handLocalY + 9);
  ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(handLocalX, handLocalY, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  drawRod(ctx, state, tip);
}

function drawRod(ctx, state, tip) {
  // Tapered rod, bending toward the fish as tension climbs.
  const segments = 16;
  ctx.lineCap = 'round';
  for (let i = 0; i < segments; i++) {
    const t0 = i / segments;
    const t1 = (i + 1) / segments;
    const p0 = rodPoint(tip, t0);
    const p1 = rodPoint(tip, t1);
    ctx.strokeStyle = i % 4 === 3 ? '#8a6a42' : '#6d4f2e';
    ctx.lineWidth = 4.6 - t0 * 3.2;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();
  }
  // Reel under the handle; its handle spins while reeling.
  const reelX = tip.handX + 4;
  const reelY = tip.handY + 13;
  ctx.fillStyle = '#3a4652';
  ctx.beginPath(); ctx.arc(reelX, reelY, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8d2da';
  ctx.beginPath(); ctx.arc(reelX, reelY, 4.6, 0, Math.PI * 2); ctx.fill();
  const spin = state.reeling ? state.time * 14 : 0.7;
  ctx.strokeStyle = '#3a4652';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(reelX, reelY);
  ctx.lineTo(reelX + Math.cos(spin) * 12, reelY + Math.sin(spin) * 12);
  ctx.stroke();
}

function rodPoint(tip, t) {
  // Quadratic curve from handle to tip, bowed by the bend.
  const midX = tip.handX + Math.cos(tip.angle) * tip.length * 0.55;
  const midY = tip.handY + Math.sin(tip.angle) * tip.length * 0.55 + tip.bend * 0.18;
  const a = (1 - t) * (1 - t);
  const b = 2 * (1 - t) * t;
  const c = t * t;
  return {
    x: a * tip.handX + b * midX + c * tip.x,
    y: a * tip.handY + b * midY + c * tip.y,
  };
}

// The line from rod tip to whatever is on the end of it.
export function drawLineAndBobber(ctx, state) {
  const tip = rodTip(state);
  let end = null;
  if (state.phase === 'fight' && state.hooked) {
    end = { x: state.hooked.x + state.hooked.dir * state.hooked.size * 0.48, y: state.hooked.y };
  } else if (state.bobber) {
    end = { x: state.bobber.x, y: state.bobber.y };
  } else if (state.phase === 'aim') {
    end = { x: tip.x + 6, y: tip.y + 34 + Math.sin(state.time * 2) * 3 };
  }
  if (!end) return;

  const tension = state.phase === 'fight' ? state.tension : 12;
  const sag = Math.max(2, 46 - tension * 0.5);
  const shudder = tension > 72 ? Math.sin(state.time * 46) * (tension - 72) * 0.09 : 0;
  ctx.strokeStyle = tension > 78 ? 'rgba(255,120,90,0.95)' : 'rgba(245,250,255,0.9)';
  ctx.lineWidth = tension > 60 ? 2.1 : 1.5;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, (tip.y + end.y) / 2 + sag + shudder, end.x, end.y);
  ctx.stroke();

  if (state.bobber && state.phase !== 'fight') drawBobber(ctx, state);
  if (state.phase === 'aim') {
    // The baited hook dangles, ready.
    ctx.fillStyle = '#e8e2d2';
    ctx.beginPath(); ctx.arc(end.x, end.y + 4, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a97a0';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(end.x, end.y + 9, 4, 0.4, Math.PI * 1.5); ctx.stroke();
  }
}

export function drawBobber(ctx, state) {
  const b = state.bobber;
  const dip = b.dip || 0;
  const y = b.y + dip;
  ctx.save();
  ctx.translate(b.x, y);
  ctx.rotate(Math.sin(state.time * 2.4) * 0.14 + dip * 0.02);
  ctx.fillStyle = '#f3ede0';
  ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c93b2e';
  ctx.beginPath(); ctx.arc(0, 0, 8, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-1.6, -17, 3.2, 10);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.arc(0, -18, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (state.phase === 'bite') {
    // The unmissable moment: a shout of punctuation over the water.
    const pop = 1 + Math.sin(state.time * 18) * 0.12;
    ctx.save();
    ctx.translate(b.x, y - 52);
    ctx.scale(pop, pop);
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(90,20,10,0.85)';
    ctx.strokeText('!', 0, 0);
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('!', 0, 0);
    ctx.restore();
  }
}

// Dotted arc showing where the next cast will land, with a target ring.
export function drawAimGuide(ctx, state) {
  if (state.phase !== 'aim' || state.shopOpen || state.dayOver) return;
  const tip = rodTip(state);
  const targetX = state.aimX;
  const peak = 120 + state.aimPower * 130;
  ctx.fillStyle = 'rgba(255,246,220,0.85)';
  for (let i = 1; i < 22; i++) {
    const t = i / 22;
    const x = tip.x + (targetX - tip.x) * t;
    const y = tip.y + (SURFACE - tip.y) * t - Math.sin(t * Math.PI) * peak;
    ctx.beginPath();
    ctx.arc(x, y, 2.6 - t * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  const pulse = 1 + Math.sin(state.time * 4) * 0.08;
  ctx.strokeStyle = 'rgba(255,217,122,0.95)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(targetX, SURFACE + 4, 30 * pulse, 8 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(targetX, SURFACE + 4, 15 * pulse, 4.4 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
}
