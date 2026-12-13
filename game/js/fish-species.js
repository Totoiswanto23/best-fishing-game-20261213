// The fish of Kestrel Cove: ten original species, each with its own
// silhouette, colours, weight, value, temper and habits. A species
// favours one spot, one bait and one stretch of the day, so where and
// when you cast — and what you tie on — decides what rises.

export const RARITY_NAMES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLOURS = ['#b8c9c4', '#7fd08c', '#5db9e8', '#c792ea', '#ffcf5c'];

// shape: 'slim' | 'deep' | 'disc' | 'eel' | 'catfish' | 'long'
// pattern: 'plain' | 'stripes' | 'spots' | 'band' | 'speckle'
// hours: [from, to] in 24h clock time when the species feeds hardest.
export const SPECIES = [
  {
    id: 'pebble-minnow', name: 'Pebble Minnow', shape: 'slim', pattern: 'plain',
    body: '#c8d6d2', belly: '#eef3ec', fin: '#8fa8a2', mark: '#7d9690',
    minKg: 0.08, maxKg: 0.35, coinsPerKg: 14, rarity: 0, strength: 0.25, speed: 1.15,
    spot: 'reeds', bait: 'crumb', hours: [5.5, 19.5], depth: 0.25,
    note: 'Silver flicker in the shallows; brave for its size.',
  },
  {
    id: 'cinder-perch', name: 'Cinder Perch', shape: 'deep', pattern: 'stripes',
    body: '#e07840', belly: '#f7c98a', fin: '#b84e24', mark: '#7e3418',
    minKg: 0.3, maxKg: 1.4, coinsPerKg: 26, rarity: 0, strength: 0.5, speed: 1.0,
    spot: 'reeds', bait: 'worm', hours: [6, 11], depth: 0.4,
    note: 'Ember-orange flanks, first to the worm at dawn.',
  },
  {
    id: 'suncoin-bream', name: 'Suncoin Bream', shape: 'disc', pattern: 'band',
    body: '#e9b949', belly: '#fbe3a1', fin: '#c78f24', mark: '#9a6d14',
    minKg: 0.4, maxKg: 1.8, coinsPerKg: 34, rarity: 1, strength: 0.55, speed: 0.85,
    spot: 'jetty', bait: 'crumb', hours: [10, 16], depth: 0.35,
    note: 'A living coin that turns broadside to the sun.',
  },
  {
    id: 'velvet-catfish', name: 'Velvet Catfish', shape: 'catfish', pattern: 'speckle',
    body: '#4c4a63', belly: '#9a97b3', fin: '#37354c', mark: '#2c2a3e',
    minKg: 0.8, maxKg: 4.2, coinsPerKg: 30, rarity: 1, strength: 0.85, speed: 0.7,
    spot: 'channel', bait: 'worm', hours: [16, 19.5], depth: 0.85,
    note: 'Whiskers first, opinions later. Pulls like a cart.',
  },
  {
    id: 'cobalt-runner', name: 'Cobalt Runner', shape: 'slim', pattern: 'band',
    body: '#2e6fb7', belly: '#cfe8f7', fin: '#1d4e86', mark: '#123a66',
    minKg: 0.5, maxKg: 2.6, coinsPerKg: 44, rarity: 1, strength: 0.75, speed: 1.5,
    spot: 'channel', bait: 'spoon', hours: [8, 15], depth: 0.45,
    note: 'Chases anything that flashes. Runs, then runs again.',
  },
  {
    id: 'bramble-bass', name: 'Bramble Bass', shape: 'deep', pattern: 'spots',
    body: '#5d7d3c', belly: '#cfd9a8', fin: '#435c2a', mark: '#31451e',
    minKg: 0.7, maxKg: 3.4, coinsPerKg: 48, rarity: 2, strength: 0.95, speed: 0.95,
    spot: 'jetty', bait: 'spoon', hours: [6, 10], depth: 0.55,
    note: 'Lurks in jetty shade and ambushes at first light.',
  },
  {
    id: 'mist-eel', name: 'Mist Eel', shape: 'eel', pattern: 'plain',
    body: '#7d94a6', belly: '#d7e4ea', fin: '#5a7285', mark: '#465c6c',
    minKg: 0.4, maxKg: 2.2, coinsPerKg: 56, rarity: 2, strength: 0.8, speed: 1.25,
    spot: 'reeds', bait: 'glow', hours: [17, 19.5], depth: 0.7,
    note: 'A ribbon of river-mist; slips the hook if you rush.',
  },
  {
    id: 'rosefin-darter', name: 'Rosefin Darter', shape: 'slim', pattern: 'stripes',
    body: '#c65b7c', belly: '#f6d3dd', fin: '#9c3d5c', mark: '#7c2c47',
    minKg: 0.25, maxKg: 1.1, coinsPerKg: 72, rarity: 2, strength: 0.6, speed: 1.6,
    spot: 'reeds', bait: 'glow', hours: [5.5, 8.5], depth: 0.3,
    note: 'Dawn-pink and gone in a blink. Strike fast.',
  },
  {
    id: 'moonmoth-koi', name: 'Moonmoth Koi', shape: 'deep', pattern: 'spots',
    body: '#f2ead8', belly: '#ffffff', fin: '#e8b7c3', mark: '#d98a3d',
    minKg: 1.2, maxKg: 5.0, coinsPerKg: 55, rarity: 3, strength: 1.05, speed: 0.8,
    spot: 'jetty', bait: 'glow', hours: [18, 19.5], depth: 0.5,
    note: 'Pale as a moth over still water. The cove keeps few.',
  },
  {
    id: 'lantern-sturgeon', name: 'Old Lantern Sturgeon', shape: 'long', pattern: 'speckle',
    body: '#3f5a52', belly: '#a9bfae', fin: '#2c423b', mark: '#ffd97a',
    minKg: 4.0, maxKg: 14.0, coinsPerKg: 70, rarity: 4, strength: 1.5, speed: 0.75,
    spot: 'channel', bait: 'glow', hours: [5.5, 7.5], depth: 0.9,
    note: 'Older than the jetty. Its flank-lights glow at dawn.',
  },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// How strongly a species wants the bait in this spot at this hour.
// The cast-and-bite module turns these weights into a visitor.
export function speciesAppetite(species, spotId, baitId, hour) {
  let weight = [34, 26, 16, 6, 2.2][species.rarity];
  if (species.spot === spotId) weight *= 3.1;
  if (species.bait === baitId) weight *= 2.6;
  const [from, to] = species.hours;
  if (hour >= from && hour <= to) weight *= 2.4;
  else if (hour >= from - 1.5 && hour <= to + 1.5) weight *= 1.1;
  else weight *= 0.35;
  return weight;
}

export function rollWeightKg(species, rng) {
  // Skew small: most fish are modest, the odd one is a story.
  const t = Math.pow(rng(), 1.6);
  return species.minKg + (species.maxKg - species.minKg) * t;
}

export function fishLengthCm(species, kg) {
  const base = { slim: 34, deep: 30, disc: 27, eel: 62, catfish: 46, long: 78 }[species.shape];
  return Math.round(base * Math.cbrt(kg / Math.max(0.2, species.maxKg * 0.55)) + 6);
}

export function fishValueCoins(species, kg) {
  const rarityBonus = [1, 1.15, 1.35, 1.8, 2.5][species.rarity];
  return Math.max(2, Math.round(kg * species.coinsPerKg * rarityBonus));
}

// Draw one fish centred at (x, y), facing `dir` (1 right, -1 left),
// `size` is body length in pixels. `swim` is a phase for the tail beat,
// `bend` curves the spine while it fights on the line.
export function drawFish(ctx, species, x, y, size, dir, swim, bend = 0) {
  const L = size;
  const H = L * { slim: 0.30, deep: 0.46, disc: 0.62, eel: 0.16, catfish: 0.34, long: 0.30 }[species.shape];
  const wag = Math.sin(swim) * L * 0.06;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(bend * 0.35);

  // Tail fin, beating behind the body.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  const tailX = -L * 0.46;
  const tailSpread = species.shape === 'eel' ? H * 0.7 : H * 0.95;
  ctx.moveTo(tailX + L * 0.06, 0);
  ctx.quadraticCurveTo(tailX - L * 0.16, -tailSpread + wag, tailX - L * 0.24, -tailSpread * 0.9 + wag * 1.6);
  ctx.quadraticCurveTo(tailX - L * 0.13, wag * 1.2, tailX - L * 0.24, tailSpread * 0.9 + wag * 1.6);
  ctx.quadraticCurveTo(tailX - L * 0.16, tailSpread + wag, tailX + L * 0.06, 0);
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.02, -H * (species.shape === 'disc' ? 0.78 : 0.72), L * 0.22, -H * 0.40);
  ctx.quadraticCurveTo(L * 0.02, -H * 0.30, -L * 0.18, -H * 0.42);
  ctx.fill();

  // Body: a tapered ellipse, blunter at the head.
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.62, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L * 0.5, 0);
  ctx.bezierCurveTo(L * 0.34, -H * 0.52, -L * 0.10, -H * 0.54, -L * 0.42, -H * 0.16);
  ctx.quadraticCurveTo(-L * 0.5, 0, -L * 0.42, H * 0.16);
  ctx.bezierCurveTo(-L * 0.10, H * 0.54, L * 0.34, H * 0.52, L * 0.5, 0);
  ctx.fill();

  // Pattern, clipped to the body.
  ctx.save();
  ctx.clip();
  ctx.fillStyle = species.mark;
  if (species.pattern === 'stripes') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 5; i++) {
      const sx = L * (0.28 - i * 0.16);
      ctx.beginPath();
      ctx.ellipse(sx, 0, L * 0.035, H * 0.55, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'spots') {
    ctx.globalAlpha = 0.6;
    const spots = [[0.22, -0.14, 0.09], [0.02, 0.10, 0.12], [-0.18, -0.10, 0.08], [-0.30, 0.12, 0.06], [0.34, 0.12, 0.05]];
    for (const [px, py, pr] of spots) {
      ctx.beginPath();
      ctx.ellipse(L * px, H * py, L * pr, L * pr * 0.8, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'band') {
    ctx.globalAlpha = 0.5;
    ctx.fillRect(-L * 0.06, -H * 0.6, L * 0.09, H * 1.2);
    ctx.globalAlpha = 0.35;
    ctx.fillRect(L * 0.16, -H * 0.6, L * 0.05, H * 1.2);
  } else if (species.pattern === 'speckle') {
    ctx.globalAlpha = 0.75;
    for (let i = 0; i < 14; i++) {
      const px = -0.38 + (i % 7) * 0.12;
      const py = (i < 7 ? -0.16 : 0.14) + Math.sin(i * 2.7) * 0.05;
      ctx.beginPath();
      ctx.arc(L * px, H * py, Math.max(1.4, L * 0.016), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;

  // Pectoral fin, rowing.
  ctx.fillStyle = species.fin;
  ctx.save();
  ctx.translate(L * 0.16, H * 0.16);
  ctx.rotate(0.5 + Math.sin(swim * 1.4) * 0.35);
  ctx.beginPath();
  ctx.ellipse(-L * 0.07, H * 0.10, L * 0.10, H * 0.16, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Catfish whiskers.
  if (species.shape === 'catfish') {
    ctx.strokeStyle = species.belly;
    ctx.lineWidth = Math.max(1.2, L * 0.012);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.46, H * 0.10 * s);
      ctx.quadraticCurveTo(L * 0.62, H * 0.22 * s, L * 0.72, H * 0.38 * s + wag * 0.4);
      ctx.stroke();
    }
  }

  // Gill curve and eye.
  ctx.strokeStyle = 'rgba(20,30,35,0.35)';
  ctx.lineWidth = Math.max(1.2, L * 0.014);
  ctx.beginPath();
  ctx.arc(L * 0.30, 0, H * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#10181d';
  ctx.beginPath();
  ctx.arc(L * 0.36, -H * 0.12, Math.max(2, L * 0.032), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(L * 0.375, -H * 0.16, Math.max(0.8, L * 0.012), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
