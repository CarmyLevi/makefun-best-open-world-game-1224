// Nusa Rimba configuration: world size, speeds, colours and every named landmark of the island.
export const VIEW = { width: 1280, height: 800 };
export const WORLD = { width: 4800, height: 3600 };
export const STEP = 1 / 60;
export const PLAYER = { radius: 16, walk: 235, sprint: 360, bike: 560, boat: 430 };
export const FONT = 'system-ui, "Segoe UI", Arial, sans-serif';
export const LANDMARKS = [
  { id: 'port', name: 'PORT LARAS', sub: 'Kota Pelabuhan', x: 980, y: 2620, icon: '⚓', color: '#ffd166' },
  { id: 'lighthouse', name: 'MERCUSUAR OMBAK', sub: 'Menara Mercusuar', x: 780, y: 2020, icon: '🗼', color: '#ff8fa3' },
  { id: 'village', name: 'DESA TERAS', sub: 'Desa Sawah Terasering', x: 1760, y: 2960, icon: '🌾', color: '#b7e26b' },
  { id: 'forest', name: 'HUTAN RIMBUN', sub: 'Hutan Pinus Purba', x: 2050, y: 1720, icon: '🌲', color: '#5fd68a' },
  { id: 'tower', name: 'MENARA ANGIN', sub: 'Menara Pengintai', x: 2480, y: 880, icon: '🏰', color: '#c3a6ff' },
  { id: 'lake', name: 'DANAU CERMIN', sub: 'Danau & Dermaga Perahu', x: 3080, y: 1960, icon: '⛵', color: '#6fd3e7' },
  { id: 'summit', name: 'GUNUNG ARUNA', sub: 'Puncak Salju 2.840 m', x: 3980, y: 620, icon: '🏔', color: '#eaf6ff' },
  { id: 'oasis', name: 'OASIS PASIR', sub: 'Gurun & Mata Air', x: 4080, y: 2920, icon: '🌴', color: '#ffb35c' },
];
export const ROADS = [
  [[980,2620],[780,2020]], [[980,2620],[1760,2960]], [[1760,2960],[2050,1720]],
  [[980,2620],[2050,1720]], [[2050,1720],[2480,880]], [[2050,1720],[3080,1960]],
  [[2480,880],[3980,620]], [[3080,1960],[4080,2920]], [[1760,2960],[4080,2920]],
  [[3080,1960],[3980,620]],
];
export const NPC_DEFS = [
  ['Kapten Sari', 1040, 2540, '#ff6b6b'], ['Nelayan Bimo', 860, 2760, '#4ecdc4'],
  ['Penjaga Laras', 820, 2100, '#ffe66d'], ['Petani Dewi', 1820, 2880, '#95e06c'],
  ['Ranger Kiko', 1980, 1800, '#5fd68a'], ['Penjaga Menara', 2540, 960, '#c3a6ff'],
  ['Nahoda Ombak', 2960, 2060, '#6fd3e7'], ['Pendaki Putri', 3900, 760, '#eaf6ff'],
  ['Pengembara Jaka', 4000, 2840, '#ffb35c'], ['Pedagang Nusa', 1160, 2700, '#f7a8d8'],
];
export const QUESTS = [
  { title: 'Surat untuk Mercusuar', desc: 'Bicara dengan Kapten Sari di Port Laras', target: 'port', reward: 40 },
  { title: 'Antar ke Mercusuar Ombak', desc: 'Ikuti rute emas ke mercusuar di utara', target: 'lighthouse', reward: 60 },
  { title: 'Pecahan Bintang Hutan', desc: 'Kumpulkan 5 ★ pecahan bintang', target: 'forest', reward: 80, need: 5 },
  { title: 'Seberangi Danau Cermin', desc: 'Naik perahu (E) dan capai tengah danau', target: 'lake', reward: 100 },
  { title: 'Puncak Gunung Aruna', desc: 'Daki gunung salju di timur laut', target: 'summit', reward: 150 },
  { title: 'Mata Air Oasis Pasir', desc: 'Seberangi gurun ke oasis terakhir', target: 'oasis', reward: 200 },
];
export const SIDE_TASKS = ['Kunjungi 8 landmark (codex [M])', 'Kumpulkan 40 ★ pecahan bintang', 'Naik motor 🏍 + perahu ⛵', 'Fast-travel dari peta [M]', 'Beli 3 upgrade [1-3]', 'Bicara dengan 10 NPC'];
export const WORLD_NAME = 'Nusa Rimba — pulau 8 landmark, 6 quest, 40 pecahan bintang';
export const UPGRADES = [
  { id: 'boots', name: 'Sepatu Rimba', cost: 60, desc: '+15% kecepatan jalan' },
  { id: 'engine', name: 'Mesin Turbo', cost: 120, desc: '+25% kecepatan kendaraan' },
  { id: 'pack', name: 'Ransel Besar', cost: 90, desc: 'Stamina +50%' },
];
