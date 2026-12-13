// Stillwater Ledger — species table, fishing spots, and gear that changes the cast.
// Every number the rest of the game balances against lives here, in one place.

export const VIEW = { w: 1280, h: 720, waterY: 438, dockY: 472 };

export const RARITY = {
  common:    { label: 'Common',    color: '#cfd8dc', coinMult: 1 },
  uncommon:  { label: 'Uncommon',  color: '#8fd18b', coinMult: 1.8 },
  rare:      { label: 'Rare',      color: '#6fc3ff', coinMult: 3.2 },
  epic:      { label: 'Epic',      color: '#c792ff', coinMult: 6 },
  legendary: { label: 'Legendary', color: '#ffd54f', coinMult: 14 },
};

// body: silhouette family drawn by fish-art.js. fight: how hard it pulls in the
// reel phase. hours: [dawn, noon, dusk] activity weights — time of day matters.
export const SPECIES = [
  { id: 'perch',   name: 'Ember Perch',    body: 'perch',  rarity: 'common',
    minKg: 0.2, maxKg: 1.1, coinsPerKg: 9,  fight: 0.55, hours: [1.2, 1.0, 1.1],
    spots: { reeds: 3, log: 1, deep: 0.4 },
    colors: { back: '#3e6b35', belly: '#e8d98a', fin: '#e07b39', stripe: '#274a22' },
    note: 'Striped, spiny, first to the bobber.' },
  { id: 'trout',   name: 'Rainbow Trout',  body: 'trout',  rarity: 'uncommon',
    minKg: 0.4, maxKg: 2.6, coinsPerKg: 16, fight: 0.85, hours: [1.6, 0.6, 1.4],
    spots: { reeds: 0.6, log: 2, deep: 1.2 },
    colors: { back: '#4a7d8c', belly: '#f2e7d5', fin: '#d96f5a', stripe: '#e58bb0' },
    note: 'Leaps twice before it tires. Dawn fish.' },
  { id: 'bass',    name: 'Lantern Bass',   body: 'bass',   rarity: 'uncommon',
    minKg: 0.5, maxKg: 3.4, coinsPerKg: 15, fight: 0.95, hours: [0.8, 1.2, 1.3],
    spots: { reeds: 1, log: 3, deep: 0.6 },
    colors: { back: '#35543a', belly: '#dfe6c8', fin: '#5d7a4a', stripe: '#22381f' },
    note: 'Lives under the fallen log, hits like a door.' },
  { id: 'catfish', name: 'Mudwhisker',     body: 'catfish', rarity: 'rare',
    minKg: 1.2, maxKg: 7.5, coinsPerKg: 13, fight: 1.15, hours: [0.7, 0.5, 1.8],
    spots: { reeds: 0.3, log: 1, deep: 3 },
    colors: { back: '#4c4a63', belly: '#b9b3c9', fin: '#6a6785', stripe: '#37354a' },
    note: 'Whiskers first, questions later. Deep water.' },
  { id: 'pike',    name: 'Reed Pike',      body: 'pike',   rarity: 'rare',
    minKg: 0.8, maxKg: 5.2, coinsPerKg: 19, fight: 1.25, hours: [1.3, 0.8, 1.0],
    spots: { reeds: 3, log: 0.8, deep: 0.5 },
    colors: { back: '#5a6e3c', belly: '#e6e3bd', fin: '#8a9a52', stripe: '#e9e7a8' },
    note: 'A green arrow in the shallows. Surges hard.' },
  { id: 'eel',     name: 'Glass Eel',      body: 'eel',    rarity: 'epic',
    minKg: 0.3, maxKg: 1.6, coinsPerKg: 42, fight: 1.05, hours: [0.4, 0.3, 2.0],
    spots: { reeds: 0.5, log: 1.4, deep: 2.2 },
    colors: { back: '#7fb7b2', belly: '#eaf7f2', fin: '#a8d8d2', stripe: '#5b9691' },
    note: 'Half light, half ribbon. Only at dusk.' },
  { id: 'koi',     name: 'Golden Koi',     body: 'koi',    rarity: 'epic',
    minKg: 0.6, maxKg: 3.0, coinsPerKg: 55, fight: 0.9, hours: [1.5, 0.7, 1.5],
    spots: { reeds: 1.6, log: 1.2, deep: 1.2 },
    colors: { back: '#e8a13a', belly: '#fff0d0', fin: '#f4c05e', stripe: '#ffffff' },
    note: 'The lake keeps one bright secret per day.' },
  { id: 'sturgeon', name: 'Old Ledgerback', body: 'sturgeon', rarity: 'legendary',
    minKg: 6, maxKg: 18, coinsPerKg: 38, fight: 1.6, hours: [1.2, 0.4, 1.6],
    spots: { reeds: 0.05, log: 0.3, deep: 2.6 },
    colors: { back: '#5d6d7e', belly: '#d7dee6', fin: '#8296ab', stripe: '#ffd54f' },
    note: 'Armoured, ancient, worth a whole week.' },
];

export const SPOTS = [
  { id: 'reeds', key: '1', name: 'Reed Shallows', x: 618, range: [470, 760],
    blurb: 'Perch and pike hide in the green.' },
  { id: 'log',   key: '2', name: 'Fallen Log',    x: 872, range: [730, 1010],
    blurb: 'Bass country. Snags if you rush.' },
  { id: 'deep',  key: '3', name: 'Deep Channel',  x: 1128, range: [980, 1245],
    blurb: 'Catfish, eels — and the old one.' },
];

// Gear tiers: each purchase visibly changes distance, tension tolerance or bites.
export const GEAR = {
  rod: [
    { name: 'Willow Wand',    cast: 1.0,  price: 0 },
    { name: 'Split-Cane Rod', cast: 1.18, price: 90 },
    { name: 'Carbon Ledger',  cast: 1.38, price: 240 },
  ],
  line: [
    { name: 'Twine Line',     tension: 1.0,  price: 0 },
    { name: 'Braided Line',   tension: 1.3,  price: 80 },
    { name: 'Silksteel Line', tension: 1.65, price: 220 },
  ],
  lure: [
    { name: 'Bread Crumb',    bite: 1.0,  rare: 1.0, price: 0 },
    { name: 'Copper Spoon',   bite: 1.35, rare: 1.4, price: 70 },
    { name: 'Moon Moth Fly',  bite: 1.7,  rare: 2.1, price: 200 },
  ],
};

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

export function spotById(id) {
  return SPOTS.find((s) => s.id === id) || SPOTS[0];
}

// Which stretch of water a landing x belongs to — the cast itself picks the spot.
export function spotAtX(x) {
  for (const spot of SPOTS) {
    if (x >= spot.range[0] && x <= spot.range[1]) return spot;
  }
  return x < SPOTS[0].range[0] ? SPOTS[0] : SPOTS[SPOTS.length - 1];
}

// dayPhase 0 = dawn, 0.5 = noon, 1 = dusk. Returns the activity weight for now.
export function hourWeight(species, dayPhase) {
  const [dawn, noon, dusk] = species.hours;
  if (dayPhase < 0.5) return dawn + (noon - dawn) * (dayPhase / 0.5);
  return noon + (dusk - noon) * ((dayPhase - 0.5) / 0.5);
}

export function clockLabel(dayPhase) {
  const minutes = 5 * 60 + 40 + dayPhase * (14 * 60 + 20); // 05:40 → 20:00
  const hh = Math.floor(minutes / 60);
  const mm = Math.floor(minutes % 60);
  return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}

export function phaseName(dayPhase) {
  if (dayPhase < 0.22) return 'Dawn rise';
  if (dayPhase < 0.45) return 'Morning';
  if (dayPhase < 0.62) return 'Midday lull';
  if (dayPhase < 0.85) return 'Afternoon';
  return 'Dusk feeding';
}
