// One day at Kestrel Cove: the whole game state in one plain object.
// Spots, baits and shop gear live here as data; the other modules
// read and move this state, they never keep a second copy of it.

export const VIEW = { width: 1280, height: 720, waterline: 302, panelX: 1006 };
export const DAY_START_HOUR = 5.5;   // 05:30, first light
export const DAY_END_HOUR = 19.5;    // 19:30, last light

export const SPOTS = [
  {
    id: 'reeds', name: 'Reed Bed', key: '1', aimX: 430,
    blurb: 'Shallow and weedy. Minnows, perch, dawn darters.',
  },
  {
    id: 'channel', name: 'Deep Channel', key: '2', aimX: 660,
    blurb: 'Cold deep water. Runners, catfish, old legends.',
  },
  {
    id: 'jetty', name: 'Jetty Shade', key: '3', aimX: 880,
    blurb: 'Shadow under the posts. Bream, bass, pale koi.',
  },
];

export const BAITS = [
  { id: 'crumb', name: 'Bread Crumb', price: 2, blurb: 'Cheap and cheerful; small fish approve.' },
  { id: 'worm', name: 'Garden Worm', price: 5, blurb: 'The honest classic. Perch and catfish.' },
  { id: 'spoon', name: 'Silver Spoon', price: 9, blurb: 'A flashing lure for hunters that chase.' },
  { id: 'glow', name: 'Glow Grub', price: 14, blurb: 'Shines at dawn and dusk; rare mouths rise.' },
];

export const RODS = [
  { id: 'hazel', name: 'Hazel Rod', price: 0, castReach: 1.0, hookWindow: 0.85, reelPower: 1.0,
    blurb: 'Cut from the hedge. Honest, bendy, yours.' },
  { id: 'kestrel', name: 'Kestrel Carbon', price: 90, castReach: 1.14, hookWindow: 1.05, reelPower: 1.22,
    blurb: 'Longer casts, quicker strike, stronger reel.' },
  { id: 'lanternwood', name: 'Lanternwood Master', price: 240, castReach: 1.28, hookWindow: 1.3, reelPower: 1.5,
    blurb: 'Built for the fish that built the stories.' },
];

export const LINES = [
  { id: 'twine', name: 'Hemp Twine', price: 0, strength: 1.0, blurb: 'Snaps if you bully a big fish.' },
  { id: 'braid', name: 'River Braid', price: 60, strength: 1.35, blurb: 'Forgives a hard hand on the reel.' },
  { id: 'ghostline', name: 'Ghostline', price: 170, strength: 1.8, blurb: 'Nearly invisible, nearly unbreakable.' },
];

// A small seeded generator so a ?seed= day plays the same twice —
// handy for screenshots, and for arguing about the one that got away.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createDayState(seed) {
  return {
    rng: makeRng(seed),
    seed,
    time: 0,                    // seconds since the day began (real time)
    hour: DAY_START_HOUR,       // clock on the cove, 05:30 -> 19:30
    phase: 'aim',               // aim | casting | waiting | bite | fight | caught | message
    paused: false,
    muted: false,
    demo: false,                // "Watch the cove" autopilot
    spotId: 'reeds',
    baitId: 'worm',
    baitStock: { crumb: 6, worm: 6, spoon: 2, glow: 1 },
    rodId: 'hazel',
    lineId: 'twine',
    ownedRods: ['hazel'],
    ownedLines: ['twine'],
    coins: 40,
    aimX: 430,                  // where the next cast will land
    aimPower: 0.55,
    bobber: null,               // {x, y, vx, vy, landed, dip}
    visitor: null,              // the fish nosing at the bait
    biteTimer: 0,
    nibbleTimer: 0,
    hooked: null,               // {species, kg, x, y, distance, stamina, surge...}
    tension: 0,                 // 0..100 on the line
    reeling: false,
    counterDir: 0,              // -1 / 0 / 1, the way the player leans
    creel: [],                  // caught fish: {speciesId, kg, cm, coins, hour}
    soldCoins: 0,
    escaped: 0,
    message: null,              // {title, body, until}
    catchCard: null,            // the fish just landed, shown big
    shopOpen: false,
    helpOpen: false,
    dayOver: false,
    wind: 0.2,                  // -1..1, pushes casts and ripples
    windTimer: 6,
    ripples: [],
    splashes: [],
    bubbles: [],
    ambientFish: [],
    buttons: [],                // canvas buttons registered each frame
    hint: '',
  };
}

export function spotById(id) { return SPOTS.find((s) => s.id === id) || SPOTS[0]; }
export function baitById(id) { return BAITS.find((b) => b.id === id) || BAITS[0]; }
export function rodById(id) { return RODS.find((r) => r.id === id) || RODS[0]; }
export function lineById(id) { return LINES.find((l) => l.id === id) || LINES[0]; }

export function creelValueCoins(state) {
  return state.creel.reduce((sum, fish) => sum + fish.coins, 0);
}

export function clockLabel(hour) {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function dayPartName(hour) {
  if (hour < 7.5) return 'Dawn';
  if (hour < 11) return 'Morning';
  if (hour < 15.5) return 'Midday';
  if (hour < 17.8) return 'Afternoon';
  if (hour < 19) return 'Golden hour';
  return 'Dusk';
}
