// Screenshot scenes — deterministic rich states reached with ?shot=<name>.
// Each one stages a real moment of the game (a dusk fight, a dawn bite, the
// shop at noon, a catch card at sunset) so the cover carries the whole loop.

import { speciesById } from './config-and-species.js';
import { recordCatch } from './creel-log-and-shop.js';

function seedCreel(S, entries) {
  for (const [id, kg, atPhase] of entries) {
    S.dayPhase = atPhase;
    recordCatch(S, speciesById(id), kg);
  }
}

// Cover: dusk on the deep channel, a golden koi leaping on a taut line,
// tension needle in the amber, and the creel log pricing the day.
function coverShot(S) {
  S.dayPhase = 0.88;
  S.spotId = 'deep';
  S.coins = 137;
  seedCreel(S, [
    ['perch', 0.8, 0.12],
    ['trout', 1.9, 0.3],
    ['bass', 2.7, 0.55],
    ['pike', 3.4, 0.74],
  ]);
  S.dayPhase = 0.88;
  S.caughtToday = 5;
  S.journal = { perch: 3, trout: 2, bass: 2, pike: 1, catfish: 1 };
  S.gear = { rod: 1, line: 1, lure: 1 };
  S.phase = 'reeling';
  S.bobber = { x: 1128, y: 514 };
  S.fight = {
    species: speciesById('koi'), weightKg: 2.4, progress: 62,
    stamina: 0.42, surge: true, surgeTimer: 1.2, leap: 0.55,
  };
  S.tension = 78;
  S.rodAngle = -0.62;
  S.rodBend = 0.78;
  S.showCreel = true;
  S.toast = '';
}

// Dawn in the reeds: shadows circling, bobber down, the BITE moment itself.
function biteShot(S) {
  S.dayPhase = 0.09;
  S.spotId = 'reeds';
  S.coins = 24;
  seedCreel(S, [['perch', 0.6, 0.05]]);
  S.dayPhase = 0.09;
  S.phase = 'bite';
  S.shadowSpecies = [speciesById('pike'), speciesById('perch'), speciesById('trout')];
  S.bobber = { x: 648, y: 514 };
  S.rodAngle = -0.4;
  S.rodBend = 0.14;
  S.showCreel = true;
}

// Noon at the tackle shop: sell value, three gear ladders, species journal,
// and the creel log beside it — what the morning was worth.
function shopShot(S) {
  S.dayPhase = 0.5;
  S.spotId = 'log';
  S.coins = 286;
  seedCreel(S, [
    ['trout', 2.2, 0.18],
    ['bass', 3.1, 0.34],
    ['catfish', 4.6, 0.46],
  ]);
  S.dayPhase = 0.5;
  S.journal = { perch: 4, trout: 3, bass: 2, catfish: 1, pike: 2, koi: 1 };
  S.gear = { rod: 1, line: 1, lure: 0 };
  S.phase = 'aim';
  S.rodAngle = -0.5;
  S.shopOpen = true;
  S.showCreel = true;
}

// Sunset catch card: a rainbow trout weighed, priced, and counted.
function caughtShot(S) {
  S.dayPhase = 0.79;
  S.spotId = 'log';
  S.coins = 96;
  seedCreel(S, [
    ['perch', 0.9, 0.2],
    ['bass', 2.4, 0.6],
  ]);
  S.dayPhase = 0.79;
  S.lastCatch = recordCatch(S, speciesById('trout'), 2.3);
  S.journal = { perch: 2, bass: 1, trout: 2, pike: 1 };
  S.phase = 'caught';
  S.bobber = { x: 872, y: 514 };
  S.fishPos = { x: 470, y: 470 };
  S.rodAngle = -0.3;
  S.rodBend = 0.2;
  S.showCreel = true;
}

export function applyShot(S, name) {
  const scenes = { cover: coverShot, bite: biteShot, shop: shopShot, caught: caughtShot };
  if (!scenes[name]) return false;
  scenes[name](S);
  S.frozen = true; // hold the moment still for the camera
  S.t = 12.35;
  return true;
}
