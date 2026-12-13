// Keyboard and mouse, translated into game intentions. The main
// module decides what an intention means in each phase; this file
// only reports presses, releases, aim and held keys faithfully.

import { VIEW } from './state.js';
import { wakeAudio } from './sound.js';

export const heldKeys = new Set();
export const pointer = { x: 520, y: 300, down: false, seen: false };

function toGameCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.width / rect.width),
    y: (event.clientY - rect.top) * (VIEW.height / rect.height),
  };
}

function buttonAt(state, x, y) {
  // Later buttons are drawn on top, so search back to front.
  for (let i = state.buttons.length - 1; i >= 0; i--) {
    const b = state.buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

export function attachInput(canvas, state, actions) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toGameCoords(canvas, event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.seen = true;
    actions.onAim(p.x, p.y);
  });

  canvas.addEventListener('pointerdown', (event) => {
    wakeAudio();
    canvas.focus();
    const p = toGameCoords(canvas, event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.down = true;
    const id = buttonAt(state, p.x, p.y);
    if (id) actions.onButton(id);
    else actions.onPress();
  });

  const release = () => {
    if (pointer.down) actions.onRelease();
    pointer.down = false;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointerleave', release);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    wakeAudio();
    const key = event.key.toLowerCase();
    if ([' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    heldKeys.add(key);
    if (key === ' ' || key === 'enter') actions.onPress();
    else actions.onKey(key);
  });

  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    heldKeys.delete(key);
    if (key === ' ' || key === 'enter') actions.onRelease();
  });

  window.addEventListener('blur', () => {
    heldKeys.clear();
    release();
  });
}

// Which way the player is leaning this frame: arrow keys win,
// otherwise the mouse side of the fish counts while it is held.
export function readCounterDir(state) {
  if (heldKeys.has('arrowleft') || heldKeys.has('a')) return -1;
  if (heldKeys.has('arrowright') || heldKeys.has('d')) return 1;
  if (pointer.down && state.hooked) {
    return pointer.x < state.hooked.x ? -1 : 1;
  }
  return 0;
}

export function readAimDrift() {
  let drift = 0;
  if (heldKeys.has('arrowleft') || heldKeys.has('a')) drift -= 1;
  if (heldKeys.has('arrowright') || heldKeys.has('d')) drift += 1;
  return drift;
}

export function readPowerDrift() {
  let drift = 0;
  if (heldKeys.has('arrowup') || heldKeys.has('w')) drift += 1;
  if (heldKeys.has('arrowdown')) drift -= 1; // S is the shop, not power
  return drift;
}
