// Nusa Rimba world simulation: seeded multi-biome island, movement, vehicles, quests, NPCs and loot.
import { LANDMARKS, NPC_DEFS, PLAYER, QUESTS, UPGRADES, WORLD } from './config.js';
import { clamp, dist, hash2, makeRng } from './random.js';

export function biomeAt(x, y) {
  const lake = ((x - 3080) / 620) ** 2 + ((y - 1960) / 430) ** 2;
  if (x < 640 + Math.sin(y / 420) * 90) return 'ocean';
  if (lake < 1) return 'lake';
  if (y > 3220 + Math.sin(x / 500) * 70) return 'ocean';
  if (x > 3300 && y < 1150) return 'snow';
  if (x > 3450 && y > 2350) return 'desert';
  if (x > 1500 && x < 2750 && y > 1150 && y < 2350) return 'forest';
  if (x < 900 || y > 3050) return 'beach';
  return 'grass';
}
export const isWater = (x, y) => { const b = biomeAt(x, y); return b === 'ocean' || b === 'lake'; };

export function createWorld(seed = 7) {
  const rng = makeRng(seed * 7919 + 13);
  const props = [];
  for (let i = 0; i < 1500; i++) {
    const x = 80 + rng() * (WORLD.width - 160), y = 80 + rng() * (WORLD.height - 160);
    const b = biomeAt(x, y);
    if (b === 'ocean' || b === 'lake') continue;
    if (LANDMARKS.some(l => dist(x, y, l.x, l.y) < 190)) continue;
    const kind = b === 'desert' ? (rng() < 0.6 ? 'cactus' : 'rock')
      : b === 'snow' ? (rng() < 0.7 ? 'pine-snow' : 'rock')
      : b === 'forest' ? (rng() < 0.85 ? 'pine' : 'rock')
      : rng() < 0.55 ? 'tree' : rng() < 0.5 ? 'flower' : 'rock';
    props.push({ kind, x, y, s: 0.75 + rng() * 0.7, v: rng() });
  }
  const houses = [];
  const town = (cx, cy, n, spread) => {
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2, r = 90 + rng() * spread;
      houses.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.72, w: 74 + rng() * 46, h: 58 + rng() * 34, hue: Math.floor(rng() * 6), rot: (rng() - 0.5) * 0.25 });
    }
  };
  town(980, 2620, 16, 300); town(1760, 2960, 10, 240); town(4080, 2920, 5, 170);
  const shards = [];
  while (shards.length < 40) {
    const x = 200 + rng() * (WORLD.width - 400), y = 200 + rng() * (WORLD.height - 400);
    if (!isWater(x, y)) shards.push({ x, y, taken: false, phase: rng() * 6.28 });
  }
  // Five quest shards sit in and around the forest so quest 3 is always finishable on foot.
  for (let i = 0; i < 6; i++) shards[i] = { x: 1880 + rng() * 420, y: 1500 + rng() * 460, taken: false, phase: rng() * 6.28 };
  return {
    seed, time: 0, clock: 9.4, weather: 'Cerah', paused: false, overlay: null,
    player: { x: 980, y: 2740, vx: 0, vy: 0, dir: -Math.PI / 2, hp: 100, stamina: 100, coins: 120, level: 3, xp: 64, vehicle: null, walkPhase: 0 },
    vehicles: [
      { id: 'bike', name: 'Motor Rimba', icon: '🏍', x: 1085, y: 2690, dir: -0.6, water: false },
      { id: 'boat', name: 'Perahu Layar', icon: '⛵', x: 700, y: 2820, dir: 0.4, water: true },
      { id: 'boat2', name: 'Perahu Danau', icon: '⛵', x: 2620, y: 2050, dir: 0, water: true },
    ],
    npcs: NPC_DEFS.map((d, i) => ({ name: d[0], x: d[1], y: d[2], homeX: d[1], homeY: d[2], color: d[3], phase: i * 1.7 })),
    props, houses, shards,
    quest: 0, questShards: 0, done: [], discovered: new Set(['port']),
    inventory: { boots: false, engine: false, pack: false },
    dialog: null, banner: null, toast: null, rodeBike: false, rodeBoat: false, fastTravels: 0,
  };
}

export function questTarget(state) {
  const q = QUESTS[state.quest];
  return q ? LANDMARKS.find(l => l.id === q.target) : null;
}
export function completeQuest(state) {
  const q = QUESTS[state.quest];
  if (!q) return false;
  state.done.push(q.title);
  state.player.coins += q.reward;
  state.player.xp += 35;
  if (state.player.xp >= 100) { state.player.level += 1; state.player.xp -= 100; }
  state.banner = { title: 'QUEST SELESAI!', text: `${q.title}  •  +${q.reward} koin  •  +35 XP`, t: 4 };
  state.quest += 1;
  state.questShards = 0;
  return true;
}
function checkQuest(state) {
  const q = QUESTS[state.quest], t = questTarget(state);
  if (!q || !t) return;
  const d = dist(state.player.x, state.player.y, t.x, t.y);
  if (q.need) { if (state.questShards >= q.need) completeQuest(state); }
  else if (d < 150) completeQuest(state);
}
export function nearestInteract(state) {
  const p = state.player;
  if (p.vehicle) return { kind: 'exit', label: `E — Turun dari ${p.vehicle.name}` };
  for (const v of state.vehicles) if (dist(p.x, p.y, v.x, v.y) < 85) return { kind: 'vehicle', v, label: `E — Naik ${v.name} ${v.icon}` };
  for (const n of state.npcs) if (dist(p.x, p.y, n.x, n.y) < 80) return { kind: 'npc', n, label: `E — Bicara: ${n.name}` };
  return null;
}
export function interact(state) {
  const p = state.player, hit = nearestInteract(state);
  if (!hit) return null;
  if (hit.kind === 'exit') {
    p.vehicle.x = p.x; p.vehicle.y = p.y;
    const name = p.vehicle.name; p.vehicle = null;
    p.x += 46; state.toast = { text: `Turun dari ${name}`, t: 2.2 };
    return 'exit';
  }
  if (hit.kind === 'vehicle') {
    p.vehicle = hit.v; p.x = hit.v.x; p.y = hit.v.y;
    if (hit.v.water) state.rodeBoat = true; else state.rodeBike = true;
    state.toast = { text: `${hit.v.icon} ${hit.v.name} — WASD kemudi, Shift turbo, E turun`, t: 3 };
    return 'vehicle';
  }
  const lines = {
    'Kapten Sari': 'Rute emas di minimap menuntunmu. Ambil Motor Rimba, antar surat ini ke Mercusuar Ombak!',
    'Ranger Kiko': 'Pecahan bintang ★ berkilau di antara pinus. Kumpulkan lima untuk membuka jalan danau.',
    'Nahoda Ombak': 'Perahu Danau menunggu di dermaga barat. Tekan E untuk berlayar menyeberangi Danau Cermin.',
    'Pendaki Putri': 'Puncak Aruna dingin tapi pemandangannya juara. Ikuti jalan setapak dari Menara Angin.',
  };
  state.dialog = { name: hit.n.name, text: lines[hit.n.name] || 'Selamat menjelajah Nusa Rimba! Tekan M untuk peta dunia & codex landmark.', t: 5 };
  if (state.quest === 0 && hit.n.name === 'Kapten Sari') completeQuest(state);
  return 'npc';
}
export function buyUpgrade(state, id) {
  const u = UPGRADES.find(x => x.id === id);
  if (!u || state.inventory[id] || state.player.coins < u.cost) return false;
  state.player.coins -= u.cost; state.inventory[id] = true;
  state.toast = { text: `Upgrade: ${u.name} — ${u.desc}`, t: 3 };
  return true;
}
export function fastTravel(state, landmarkId) {
  const l = LANDMARKS.find(x => x.id === landmarkId);
  if (!l || !state.discovered.has(landmarkId)) return false;
  state.player.x = l.x + 60; state.player.y = l.y + 90;
  if (state.player.vehicle) { state.player.vehicle.x = state.player.x; state.player.vehicle.y = state.player.y; }
  state.fastTravels += 1; state.overlay = null;
  state.toast = { text: `Fast travel → ${l.name}`, t: 2.5 };
  return true;
}
export function stepWorld(state, input, dt) {
  if (state.paused || state.overlay) return state;
  state.time += dt;
  state.clock = (state.clock + dt / 90) % 24; // one game day ≈ 36 real minutes
  const p = state.player;
  let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const len = Math.hypot(mx, my) || 1;
  mx /= len; my /= len;
  const moving = mx !== 0 || my !== 0;
  let speed = PLAYER.walk * (state.inventory.boots ? 1.15 : 1);
  if (p.vehicle) speed = (p.vehicle.water ? PLAYER.boat : PLAYER.bike) * (state.inventory.engine ? 1.25 : 1);
  const sprinting = input.sprint && moving && p.stamina > 1;
  if (sprinting) { speed *= p.vehicle ? 1.45 : 1.55; p.stamina = Math.max(0, p.stamina - dt * (state.inventory.pack ? 9 : 16)); }
  else p.stamina = Math.min(100, p.stamina + dt * 14);
  const nx = clamp(p.x + mx * speed * dt, 40, WORLD.width - 40);
  const ny = clamp(p.y + my * speed * dt, 40, WORLD.height - 40);
  const water = isWater(nx, ny);
  if (moving) {
    if (p.vehicle && p.vehicle.water && !water) state.toast = { text: 'Perahu hanya bisa di air — tekan E untuk turun di dermaga', t: 1.6 };
    else if (p.vehicle && !p.vehicle.water && water) state.toast = { text: 'Motor tidak bisa menyeberangi air — cari perahu ⛵', t: 1.6 };
    else if (!p.vehicle && water) state.toast = { text: 'Air terlalu dalam — naik perahu ⛵ untuk menyeberang', t: 1.6 };
    else { p.x = nx; p.y = ny; p.dir = Math.atan2(my, mx); p.walkPhase += dt * (sprinting ? 13 : 9); }
  }
  if (p.vehicle) { p.vehicle.x = p.x; p.vehicle.y = p.y; p.vehicle.dir = p.dir; }
  for (const n of state.npcs) {
    n.phase += dt * 0.55;
    n.x = n.homeX + Math.sin(n.phase) * 46;
    n.y = n.homeY + Math.cos(n.phase * 0.8) * 30;
  }
  for (const s of state.shards) {
    if (!s.taken && dist(p.x, p.y, s.x, s.y) < 42) {
      s.taken = true; p.coins += 10; state.questShards += 1;
      state.toast = { text: `★ Pecahan bintang! +10 koin (${state.shards.filter(z => z.taken).length}/40)`, t: 2.2 };
    }
  }
  for (const l of LANDMARKS) {
    if (!state.discovered.has(l.id) && dist(p.x, p.y, l.x, l.y) < 320) {
      state.discovered.add(l.id);
      state.banner = { title: `LANDMARK BARU: ${l.name}`, text: `${l.sub} — tercatat di codex [M] • +25 koin`, t: 3.5 };
      p.coins += 25;
    }
  }
  const cycle = Math.floor(state.time / 75) % 4;
  state.weather = ['Cerah', 'Berawan', 'Hujan ringan', 'Cerah'][cycle];
  // Gentle stamina reward for standing at a discovered landmark: exploration refuels the sprint.
  if (!moving && LANDMARKS.some(l => state.discovered.has(l.id) && dist(p.x, p.y, l.x, l.y) < 220)) {
    p.stamina = Math.min(100, p.stamina + dt * 10);
    p.hp = Math.min(100, p.hp + dt * 1.5);
  }
  if (state.banner) { state.banner.t -= dt; if (state.banner.t <= 0) state.banner = null; }
  if (state.toast) { state.toast.t -= dt; if (state.toast.t <= 0) state.toast = null; }
  if (state.dialog) { state.dialog.t -= dt; if (state.dialog.t <= 0) state.dialog = null; }
  checkQuest(state);
  return state;
}
export const shardCount = state => state.shards.filter(s => s.taken).length;
export const groundShade = (x, y, seed) => hash2(Math.floor(x / 120), Math.floor(y / 120), seed);
