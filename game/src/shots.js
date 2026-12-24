// Deterministic screenshot scenes for Nusa Rimba: port cover, lake boat, world map codex, summit quest.
import { LANDMARKS } from './config.js';
import { completeQuest, interact, stepWorld } from './world.js';

const idle = { left: false, right: false, up: false, down: false, sprint: false };
function run(state, input, seconds) {
  for (let i = 0; i < seconds * 60; i++) stepWorld(state, input, 1 / 60);
}
function place(state, x, y, dir = -Math.PI / 2) {
  state.player.x = x; state.player.y = y; state.player.dir = dir;
  if (state.player.vehicle) { state.player.vehicle.x = x; state.player.vehicle.y = y; state.player.vehicle.dir = dir; }
}
export function stageShot(name, state) {
  state.clock = 10.2; state.weather = 'Cerah';
  state.player.coins = 186; state.player.level = 3; state.player.xp = 64;
  state.player.hp = 92; state.player.stamina = 78;
  state.discovered = new Set(['port', 'lighthouse', 'village', 'forest', 'lake']);
  for (let i = 0; i < 9; i++) state.shards[i].taken = true;
  if (name === 'boat') {
    state.quest = 3; state.done = ['Surat untuk Mercusuar', 'Antar ke Mercusuar Ombak', 'Pecahan Bintang Hutan'];
    state.clock = 17.6; state.weather = 'Berawan';
    state.npcs[6].homeX = 2720; state.npcs[6].homeY = 2280; // Nahoda waits on the south shore
    const boat = state.vehicles[2];
    place(state, boat.x, boat.y, 0);
    interact(state); // board the lake boat through the real rule
    run(state, { ...idle, right: true, sprint: true }, 0.45);
    state.time = 80; state.clock = 17.6; state.weather = 'Berawan'; state.player.stamina = 72;
    state.toast = { text: '⛵ Berlayar menyeberangi Danau Cermin — Shift turbo', t: 9 };
    state.banner = null;
  } else if (name === 'map') {
    state.quest = 3; state.done = ['Surat untuk Mercusuar', 'Antar ke Mercusuar Ombak', 'Pecahan Bintang Hutan'];
    state.discovered = new Set(['port', 'lighthouse', 'village', 'forest', 'tower', 'lake']);
    place(state, 2050, 1900, -Math.PI / 2);
    state.overlay = 'map';
  } else if (name === 'summit') {
    state.quest = 4; state.done = ['Surat untuk Mercusuar', 'Antar ke Mercusuar Ombak', 'Pecahan Bintang Hutan', 'Seberangi Danau Cermin'];
    state.discovered = new Set(LANDMARKS.map(l => l.id));
    state.clock = 8.4;
    for (let i = 9; i < 21; i++) state.shards[i].taken = true;
    place(state, 3980, 700, -Math.PI / 2);
    run(state, { ...idle, up: true }, 0.4); // real step triggers the summit quest completion
    if (state.quest === 4) completeQuest(state);
    place(state, 3980, 716, -Math.PI / 2);
    state.dialog = { name: 'Pendaki Putri', text: 'Kamu sampai di Puncak Gunung Aruna! Rute terakhir menunggumu di Oasis Pasir, jauh di tenggara.', t: 9 };
    if (state.banner) state.banner.t = 9;
  } else {
    // Cover: mid-game in Port Laras, hero beside the motorbike, gold route to the lighthouse quest.
    state.quest = 1; state.done = ['Surat untuk Mercusuar'];
    place(state, 1010, 2720, -Math.PI / 2);
    state.vehicles[0].x = 1108; state.vehicles[0].y = 2682; state.vehicles[0].dir = -0.7;
    run(state, { ...idle, up: true }, 0.55);
    place(state, 1010, 2686, -Math.PI / 2);
    state.toast = { text: '🏍 Motor Rimba di sampingmu — E naik kendaraan, rute emas ke Mercusuar Ombak!', t: 9 };
    state.banner = null;
  }
  return state;
}
