// Nusa Rimba HUD: quest panel, minimap with gold route, status bars, world map and landmark codex.
import { FONT, LANDMARKS, QUESTS, SIDE_TASKS, UPGRADES, VIEW, WORLD } from './config.js';
import { biomeAt, nearestInteract, questTarget, shardCount } from './world.js';
import { clamp, dist } from './random.js';
import { pill } from './render.js';

function panel(ctx, x, y, w, h, alpha = 0.86) {
  ctx.fillStyle = `rgba(10,24,36,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; ctx.stroke();
}
function bar(ctx, x, y, w, frac, color, label) {
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 17, 8); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(10, w * clamp(frac, 0, 1)), 17, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `800 13px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 8, y + 9);
}
const clockText = c => `${String(Math.floor(c)).padStart(2, '0')}:${String(Math.floor((c % 1) * 60)).padStart(2, '0')}`;
const BIOME_NAME = { ocean: 'Laut Ombak', lake: 'Danau Cermin', beach: 'Pantai Laras', grass: 'Padang Rumput', forest: 'Hutan Rimbun', snow: 'Pegunungan Aruna', desert: 'Gurun Pasir' };

export function drawMinimap(ctx, state, x, y, w, h, big = false) {
  panel(ctx, x - 8, y - 34, w + 16, h + 44, 0.9);
  ctx.fillStyle = '#fff'; ctx.font = `900 ${big ? 24 : 19}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(big ? '🗺 PETA DUNIA — NUSA RIMBA' : '🗺 MINIMAP  [M] peta', x, y - 17);
  const sx = v => x + (v / WORLD.width) * w, sy = v => y + (v / WORLD.height) * h;
  // Biome blobs, coarse but readable: ocean west, lake, snow NE, desert SE, forest centre.
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip();
  ctx.fillStyle = '#69b85c'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#1668a8'; ctx.fillRect(x, y, w * 0.135, h); ctx.fillRect(x, y + h * 0.9, w, h * 0.1);
  ctx.fillStyle = '#3f9152'; ctx.fillRect(sx(1500), sy(1150), sx(2750) - sx(1500), sy(2350) - sy(1150));
  ctx.fillStyle = '#eef6fb'; ctx.fillRect(sx(3300), y, w - (sx(3300) - x), sy(1150) - y);
  ctx.fillStyle = '#eec27a'; ctx.fillRect(sx(3450), sy(2350), w - (sx(3450) - x), h - (sy(2350) - y));
  ctx.fillStyle = '#2a9dc4';
  ctx.beginPath(); ctx.ellipse(sx(3080), sy(1960), w * 0.13, h * 0.12, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(220,189,130,0.95)'; ctx.lineWidth = big ? 5 : 3;
  ctx.beginPath(); ctx.moveTo(sx(980), sy(2620)); ctx.lineTo(sx(2050), sy(1720)); ctx.lineTo(sx(3080), sy(1960)); ctx.lineTo(sx(4080), sy(2920)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx(2050), sy(1720)); ctx.lineTo(sx(2480), sy(880)); ctx.lineTo(sx(3980), sy(620)); ctx.stroke();
  const t = questTarget(state), p = state.player;
  if (t) {
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = big ? 7 : 5; ctx.setLineDash([11, 8]);
    ctx.beginPath(); ctx.moveTo(sx(p.x), sy(p.y)); ctx.lineTo(sx(t.x), sy(t.y)); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const l of LANDMARKS) {
    const found = state.discovered.has(l.id);
    ctx.fillStyle = found ? l.color : 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), big ? 11 : 7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#10202e'; ctx.lineWidth = 2; ctx.stroke();
    if (big) pill(ctx, sx(l.x), sy(l.y) - 26, `${l.icon} ${l.name}`, 15, found ? l.color : '#cfe6f5');
  }
  for (const v of state.vehicles) {
    ctx.font = `${big ? 22 : 16}px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText(v.water ? '⛵' : '🏍', sx(v.x), sy(v.y));
  }
  ctx.fillStyle = '#ff7847'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), big ? 13 : 10, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = `900 ${big ? 17 : 13}px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText('KAMU', sx(p.x), sy(p.y) - (big ? 24 : 18));
  if (t) { ctx.font = `900 ${big ? 30 : 24}px ${FONT}`; ctx.fillStyle = '#ffd60a'; ctx.fillText('!', sx(t.x), sy(t.y) - 16); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.stroke();
  pill(ctx, x + w - 30, y + 20, 'U ↑', 14);
}
export function drawHud(ctx, state) {
  const p = state.player, q = QUESTS[state.quest], t = questTarget(state);
  // Title + status (top centre-left, big enough for the contact sheet).
  panel(ctx, 16, 14, 432, 118);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166'; ctx.font = `900 30px ${FONT}`;
  ctx.fillText('🌏 NUSA RIMBA', 34, 42);
  ctx.fillStyle = '#fff'; ctx.font = `800 19px ${FONT}`;
  ctx.fillText(`Lv ${p.level} (XP ${p.xp}/100)  •  🪙 ${p.coins}  •  ★ ${shardCount(state)}/40  •  🕘 ${clockText(state.clock)} ${state.weather}`, 34, 74);
  bar(ctx, 34, 92, 182, p.hp / 100, '#e63946', `HP ${Math.round(p.hp)}`);
  bar(ctx, 230, 92, 182, p.stamina / 100, '#2fbf71', `Stamina ${Math.round(p.stamina)}`);
  // Quest panel (left, below status).
  panel(ctx, 16, 144, 432, q ? 168 : 120);
  ctx.fillStyle = '#ffd60a'; ctx.font = `900 21px ${FONT}`;
  ctx.fillText(`📜 QUEST ${Math.min(state.quest + 1, QUESTS.length)}/${QUESTS.length}${state.done.length ? `  ✓${state.done.length} selesai` : ''}`, 34, 170);
  if (q && t) {
    ctx.fillStyle = '#fff'; ctx.font = `900 24px ${FONT}`;
    ctx.fillText(q.title, 34, 202);
    ctx.fillStyle = '#cfe6f5'; ctx.font = `700 18px ${FONT}`;
    ctx.fillText(q.desc, 34, 232);
    ctx.fillStyle = '#ffe97a'; ctx.font = `800 19px ${FONT}`;
    const prog = q.need ? `  •  ★ ${state.questShards}/${q.need}` : '';
    ctx.fillText(`➜ ${t.icon} ${t.name} • ${Math.round(dist(p.x, p.y, t.x, t.y) / 10)} m${prog} • hadiah ${q.reward}🪙`, 34, 262);
    ctx.fillStyle = '#9fd8a8'; ctx.font = `700 16px ${FONT}`;
    ctx.fillText(`Tugas samping: ${SIDE_TASKS[state.quest % SIDE_TASKS.length]}`, 34, 290);
  } else {
    ctx.fillStyle = '#9fd8a8'; ctx.font = `900 23px ${FONT}`;
    ctx.fillText('🏆 SEMUA QUEST SELESAI!', 34, 206);
    ctx.fillStyle = '#cfe6f5'; ctx.font = `700 18px ${FONT}`;
    ctx.fillText('Jelajahi bebas: codex, ★, upgrade & fast-travel.', 34, 238);
  }
  drawMinimap(ctx, state, VIEW.width - 322, 48, 292, 219);
  // Location + inventory strip (bottom left) and controls (bottom centre).
  panel(ctx, 16, VIEW.height - 96, 432, 80);
  ctx.fillStyle = '#fff'; ctx.font = `900 20px ${FONT}`; ctx.textAlign = 'left';
  ctx.fillText(`📍 ${BIOME_NAME[biomeAt(p.x, p.y)]}${p.vehicle ? `  •  ${p.vehicle.icon} ${p.vehicle.name}` : '  •  🚶 Jalan kaki'}`, 34, VIEW.height - 68);
  ctx.fillStyle = '#cfe6f5'; ctx.font = `700 16px ${FONT}`;
  const inv = UPGRADES.map(u => `${state.inventory[u.id] ? '✓' : '·'} ${u.name.split(' ')[0]}`).join('  ');
  ctx.fillText(`Upgrade [1-3]: ${inv}  •  landmark ${state.discovered.size}/8`, 34, VIEW.height - 38);
  pill(ctx, VIEW.width / 2 + 170, VIEW.height - 34, 'WASD jalan/kemudi • Shift sprint • E naik/bicara • M peta • P jeda • R ulang', 16);
  const hit = nearestInteract(state);
  if (hit && !state.overlay) pill(ctx, VIEW.width / 2, VIEW.height - 118, hit.label, 22, '#10202e', 'rgba(255,214,10,0.95)');
  if (state.banner) {
    panel(ctx, VIEW.width / 2 - 280, 118, 560, 92, 0.92);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd60a'; ctx.font = `900 34px ${FONT}`;
    ctx.fillText(state.banner.title, VIEW.width / 2, 152);
    ctx.fillStyle = '#fff'; ctx.font = `800 20px ${FONT}`;
    ctx.fillText(state.banner.text, VIEW.width / 2, 186);
  } else if (state.toast) {
    pill(ctx, VIEW.width / 2 + 90, VIEW.height - 172, state.toast.text, 20, '#fff', 'rgba(16,60,44,0.94)');
  }
  if (state.dialog) {
    panel(ctx, VIEW.width / 2 - 380, VIEW.height - 252, 760, 104, 0.94);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166'; ctx.font = `900 24px ${FONT}`;
    ctx.fillText(`💬 ${state.dialog.name}`, VIEW.width / 2 - 350, VIEW.height - 222);
    ctx.fillStyle = '#fff'; ctx.font = `700 20px ${FONT}`;
    wrap(ctx, state.dialog.text, VIEW.width / 2 - 350, VIEW.height - 190, 700, 26);
  }
  if (state.paused) {
    ctx.fillStyle = 'rgba(6,14,22,0.62)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    panel(ctx, VIEW.width / 2 - 300, 250, 600, 280, 0.95);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166'; ctx.font = `900 44px ${FONT}`;
    ctx.fillText('⏸ JEDA', VIEW.width / 2, 312);
    ctx.fillStyle = '#fff'; ctx.font = `700 21px ${FONT}`;
    wrap(ctx, 'WASD / panah — jalan & kemudi    Shift — sprint / turbo    E — naik kendaraan / bicara NPC    M — peta dunia, codex & fast-travel    1/2/3 — beli upgrade    P — lanjut    R — mulai ulang', VIEW.width / 2 - 260, 362, 520, 32);
  }
}
function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(`${line} ${w}`).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += lh; }
    else line = line ? `${line} ${w}` : w;
  }
  if (line) ctx.fillText(line, x, yy);
}
export function drawMapOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(6,16,26,0.78)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawMinimap(ctx, state, 36, 84, 760, 570, true);
  panel(ctx, 828, 50, 416, 604, 0.94);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166'; ctx.font = `900 27px ${FONT}`;
  ctx.fillText('📖 CODEX LANDMARK', 852, 86);
  ctx.fillStyle = '#cfe6f5'; ctx.font = `700 16px ${FONT}`;
  ctx.fillText(`Ditemukan ${state.discovered.size}/8 • klik / tombol 4-9,0 fast-travel`, 852, 116);
  LANDMARKS.forEach((l, i) => {
    const y = 152 + i * 56, found = state.discovered.has(l.id);
    ctx.fillStyle = found ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.04)';
    ctx.beginPath(); ctx.roundRect(848, y - 24, 376, 48, 10); ctx.fill();
    ctx.fillStyle = found ? l.color : '#7d8fa3'; ctx.font = `900 19px ${FONT}`;
    ctx.fillText(found ? `${l.icon} ${l.name}` : `❔ ??? belum ditemukan`, 862, y - 6);
    ctx.fillStyle = '#cfe6f5'; ctx.font = `700 15px ${FONT}`;
    ctx.fillText(found ? `${l.sub}  •  [${(i + 4) % 10}] fast-travel` : 'Jelajahi dunia untuk membuka', 862, y + 15);
  });
  ctx.fillStyle = '#9fd8a8'; ctx.font = `800 17px ${FONT}`;
  ctx.fillText(`Quest selesai ${state.done.length}/${QUESTS.length} • ★ ${shardCount(state)}/40 • 🪙 ${state.player.coins}`, 852, 622);
  pill(ctx, VIEW.width / 2, VIEW.height - 36, 'M / Esc — tutup peta   •   rute emas = quest aktif   •   🏍 motor di darat, ⛵ perahu di air', 18);
}
