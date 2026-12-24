// Nusa Rimba renderer: layered top-down biomes, roads, towns, landmarks, vehicles and characters.
import { FONT, LANDMARKS, ROADS, VIEW, WORLD } from './config.js';
import { biomeAt, groundShade, questTarget } from './world.js';
import { clamp, dist } from './random.js';

const BIOME = {
  ocean: ['#1668a8', '#1d7fc4'], lake: ['#2a9dc4', '#3db6d9'], beach: ['#ecd9a0', '#e2c98a'],
  grass: ['#69b85c', '#5da951'], forest: ['#3f9152', '#357f46'], snow: ['#eef6fb', '#dbeaf4'],
  desert: ['#eec27a', '#e3ae5e'],
};
export function cameraFor(state) {
  return {
    x: clamp(state.player.x - VIEW.width / 2, 0, WORLD.width - VIEW.width),
    y: clamp(state.player.y - VIEW.height / 2, 0, WORLD.height - VIEW.height),
  };
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
export function pill(ctx, x, y, text, size = 17, fg = '#fff', bg = 'rgba(12,26,38,0.82)') {
  ctx.font = `800 ${size}px ${FONT}`;
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = bg; rr(ctx, x - w / 2, y - size - 7, w, size + 15, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}
function drawTerrain(ctx, state, cam) {
  const T = 120;
  const x0 = Math.floor(cam.x / T) * T, y0 = Math.floor(cam.y / T) * T;
  for (let y = y0; y < cam.y + VIEW.height + T; y += T) {
    for (let x = x0; x < cam.x + VIEW.width + T; x += T) {
      const b = biomeAt(x + T / 2, y + T / 2);
      ctx.fillStyle = BIOME[b][groundShade(x, y, state.seed) > 0.5 ? 0 : 1];
      ctx.fillRect(x - cam.x, y - cam.y, T + 1, T + 1);
      if (b === 'grass' || b === 'forest') {
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        for (let i = 0; i < 3; i++) ctx.fillRect(x - cam.x + ((x * 7 + i * 41) % 100), y - cam.y + ((y * 5 + i * 37) % 100), 16, 4);
      }
      if (b === 'ocean' || b === 'lake') {
        ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2.5;
        for (let i = 0; i < 2; i++) {
          const wy = y - cam.y + 30 + i * 55 + Math.sin(state.time * 1.6 + x / 90 + i) * 4;
          ctx.beginPath(); ctx.arc(x - cam.x + 34 + i * 46, wy, 17, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        }
      }
      if (b === 'desert') {
        ctx.strokeStyle = 'rgba(160,105,40,0.35)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x - cam.x + 60, y - cam.y + 92, 46, Math.PI, 2 * Math.PI); ctx.stroke();
      }
      if (b === 'snow') {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath(); ctx.arc(x - cam.x + 30 + (x % 60), y - cam.y + 34 + (y % 50), 4, 0, 7); ctx.fill();
      }
    }
  }
  // Terraced rice fields by the village.
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = i % 2 ? '#8fd45e' : '#c9e88a'; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.arc(1760 - cam.x, 3120 - cam.y, 130 + i * 46, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  }
  // Docks at the port and the lake.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(600 - cam.x, 2780 - cam.y, 230, 34);
  ctx.fillRect(2520 - cam.x, 2018 - cam.y, 190, 34);
  ctx.fillStyle = '#6e4525';
  for (let i = 0; i < 8; i++) { ctx.fillRect(612 + i * 28 - cam.x, 2780 - cam.y, 5, 34); ctx.fillRect(2532 + i * 24 - cam.x, 2018 - cam.y, 5, 34); }
}
function drawRoads(ctx, cam) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const pass of [[30, '#c9a86a'], [22, '#dcbd82']]) {
    ctx.strokeStyle = pass[1]; ctx.lineWidth = pass[0];
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => i ? ctx.lineTo(x - cam.x, y - cam.y) : ctx.moveTo(x - cam.x, y - cam.y));
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([16, 18]);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => i ? ctx.lineTo(x - cam.x, y - cam.y) : ctx.moveTo(x - cam.x, y - cam.y));
    ctx.stroke();
  }
  ctx.setLineDash([]);
}
export function drawRoute(ctx, state, cam) {
  const t = questTarget(state);
  if (!t) return;
  const p = state.player;
  ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 6; ctx.setLineDash([18, 13]);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 5;
  ctx.beginPath(); ctx.moveTo(p.x - cam.x, p.y - cam.y - 34);
  ctx.quadraticCurveTo((p.x + t.x) / 2 - cam.x, Math.min(p.y, t.y) - cam.y - 130, t.x - cam.x, t.y - cam.y - 46);
  ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0;
  // Bouncing quest marker over the target when on screen, edge arrow otherwise.
  const offscreen = t.x - cam.x < 60 || t.x - cam.x > VIEW.width - 60 || t.y - cam.y < 140 || t.y - cam.y > VIEW.height - 60;
  const tx = offscreen ? clamp(t.x - cam.x, 640, VIEW.width - 380) : t.x - cam.x;
  const ty = clamp(t.y - cam.y - 78, 168, VIEW.height - 96);
  const bob = Math.sin(state.time * 4) * 7;
  ctx.fillStyle = '#ffd60a'; ctx.strokeStyle = '#7a5200'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(tx, ty + 30 + bob); ctx.lineTo(tx - 19, ty - 8 + bob); ctx.lineTo(tx + 19, ty - 8 + bob); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5c3d00'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center';
  ctx.fillText('!', tx, ty + 8 + bob);
  pill(ctx, tx, ty - 34 + bob, `${t.icon} ${t.name} • ${Math.round(dist(p.x, p.y, t.x, t.y) / 10)} m`, 16, '#ffe97a');
}
const ROOFS = ['#d94f3d', '#e8873a', '#3d7bd9', '#39a06b', '#8b5cc7', '#d94f8b'];
function drawHouse(ctx, h, cam) {
  const x = h.x - cam.x, y = h.y - cam.y;
  if (x < -140 || y < -140 || x > VIEW.width + 140 || y > VIEW.height + 140) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(h.rot);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(ctx, -h.w / 2 + 7, -h.h / 2 + 10, h.w, h.h, 8); ctx.fill();
  ctx.fillStyle = '#f3e5c8'; rr(ctx, -h.w / 2, -h.h / 2, h.w, h.h, 8); ctx.fill();
  ctx.fillStyle = ROOFS[h.hue];
  ctx.beginPath(); ctx.moveTo(-h.w / 2 - 7, 4); ctx.lineTo(0, -h.h / 2 - 24); ctx.lineTo(h.w / 2 + 7, 4); ctx.lineTo(h.w / 2 - 8, 12); ctx.lineTo(-h.w / 2 + 8, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5b3a22'; ctx.fillRect(-9, 8, 18, h.h / 2 - 8);
  ctx.fillStyle = '#ffe9a3'; ctx.fillRect(-h.w / 2 + 10, 6, 14, 14); ctx.fillRect(h.w / 2 - 24, 6, 14, 14);
  ctx.restore();
}
function drawProp(ctx, p, cam) {
  const x = p.x - cam.x, y = p.y - cam.y;
  if (x < -70 || y < -90 || x > VIEW.width + 70 || y > VIEW.height + 70) return;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(x + 6, y + 8, 22 * p.s, 8 * p.s, 0, 0, 7); ctx.fill();
  if (p.kind === 'tree' || p.kind === 'pine' || p.kind === 'pine-snow') {
    ctx.fillStyle = '#6e4525'; ctx.fillRect(x - 4, y - 8, 8, 18);
    const greens = p.kind === 'tree' ? ['#2e7d43', '#3fa055', '#57b96a'] : ['#1f6b3d', '#2a8550', '#379e63'];
    greens.forEach((g, i) => {
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y - 24 - i * 13, (30 - i * 7) * p.s, 0, 7); ctx.fill();
    });
    if (p.kind === 'pine-snow') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - 52 * p.s, 11 * p.s, 0, 7); ctx.fill(); }
    if (p.kind === 'tree' && p.v > 0.6) { ctx.fillStyle = '#ff8fa3'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x - 18 + i * 9, y - 34 + (i % 2) * 12, 4, 0, 7); ctx.fill(); } }
  } else if (p.kind === 'cactus') {
    ctx.fillStyle = '#2f9e5f'; rr(ctx, x - 8, y - 42 * p.s, 16, 46 * p.s, 8); ctx.fill();
    rr(ctx, x - 24, y - 30 * p.s, 12, 22, 6); ctx.fill(); rr(ctx, x + 12, y - 36 * p.s, 12, 26, 6); ctx.fill();
    ctx.fillStyle = '#ff8fa3'; ctx.beginPath(); ctx.arc(x, y - 46 * p.s, 6, 0, 7); ctx.fill();
  } else if (p.kind === 'flower') {
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = ['#ff8fa3', '#ffd166', '#c3a6ff'][i % 3];
      ctx.beginPath(); ctx.arc(x - 18 + (i * 13) % 38, y - 6 + (i * 7) % 16, 5, 0, 7); ctx.fill();
    }
  } else {
    ctx.fillStyle = '#8d99a6';
    ctx.beginPath(); ctx.moveTo(x - 22 * p.s, y + 8); ctx.lineTo(x - 8, y - 24 * p.s); ctx.lineTo(x + 14, y - 16 * p.s); ctx.lineTo(x + 24 * p.s, y + 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#aeb9c4'; ctx.beginPath(); ctx.moveTo(x - 8, y - 24 * p.s); ctx.lineTo(x + 14, y - 16 * p.s); ctx.lineTo(x + 2, y + 2); ctx.closePath(); ctx.fill();
  }
}
function drawLandmark(ctx, state, l, cam) {
  const x = l.x - cam.x, y = l.y - cam.y;
  if (x < -260 || y < -300 || x > VIEW.width + 260 || y > VIEW.height + 260) return;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x + 10, y + 14, 74, 20, 0, 0, 7); ctx.fill();
  if (l.id === 'lighthouse') {
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#e63946' : '#fff'; ctx.fillRect(x - 26 + i * 2, y - i * 34, 52 - i * 4, 34); }
    ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(x, y - 182, 17, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,10,0.28)';
    ctx.beginPath(); ctx.moveTo(x, y - 182); ctx.lineTo(x + 260, y - 240); ctx.lineTo(x + 260, y - 110); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#22303c'; ctx.beginPath(); ctx.moveTo(x - 30, y - 196); ctx.lineTo(x, y - 228); ctx.lineTo(x + 30, y - 196); ctx.closePath(); ctx.fill();
  } else if (l.id === 'summit') {
    ctx.fillStyle = '#7d8fa3';
    ctx.beginPath(); ctx.moveTo(x - 190, y + 90); ctx.lineTo(x, y - 230); ctx.lineTo(x + 190, y + 90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d7186';
    ctx.beginPath(); ctx.moveTo(x, y - 230); ctx.lineTo(x + 190, y + 90); ctx.lineTo(x + 40, y + 90); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(x - 62, y - 128); ctx.lineTo(x, y - 230); ctx.lineTo(x + 62, y - 128); ctx.lineTo(x + 24, y - 104); ctx.lineTo(x, y - 128); ctx.lineTo(x - 28, y - 102); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y - 230); ctx.lineTo(x, y - 272); ctx.stroke();
    ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(x, y - 272); ctx.lineTo(x + 40, y - 260); ctx.lineTo(x, y - 248); ctx.closePath(); ctx.fill();
  } else if (l.id === 'tower') {
    ctx.fillStyle = '#9a8fb5'; ctx.fillRect(x - 34, y - 170, 68, 180);
    ctx.fillStyle = '#7c6fa3'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 40 + i * 22, y - 192, 16, 26);
    ctx.fillStyle = '#5b4a8a'; ctx.beginPath(); ctx.moveTo(x - 48, y - 188); ctx.lineTo(x, y - 256); ctx.lineTo(x + 48, y - 188); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a3'; ctx.fillRect(x - 11, y - 140, 22, 30); ctx.fillRect(x - 11, y - 76, 22, 30);
  } else if (l.id === 'oasis') {
    ctx.fillStyle = '#37b6d9'; ctx.beginPath(); ctx.ellipse(x, y + 24, 120, 44, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7fe0f2'; ctx.beginPath(); ctx.ellipse(x - 24, y + 14, 62, 20, 0, 0, 7); ctx.fill();
    for (const dx of [-110, 96, 40]) {
      ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(x + dx, y + 20); ctx.quadraticCurveTo(x + dx + 12, y - 50, x + dx + 30, y - 92); ctx.stroke();
      ctx.strokeStyle = '#2f9e5f'; ctx.lineWidth = 7;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + dx + 30, y - 92); ctx.lineTo(x + dx + 30 + Math.cos(a) * 52, y - 92 + Math.sin(a) * 26 + 12); ctx.stroke(); }
    }
  } else if (l.id === 'forest') {
    for (const [dx, dy, s] of [[-80, 20, 1.5], [0, -30, 1.9], [84, 16, 1.5], [-36, 44, 1.2], [44, 48, 1.25]]) {
      drawProp(ctx, { kind: 'pine', x: l.x + dx, y: l.y + dy, s, v: 0.2 }, cam);
    }
  } else if (l.id === 'lake') {
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(x - 300, y + 40, 180, 26);
    pill(ctx, x - 210, y + 8, 'DERMAGA PERAHU', 15, '#bfefff');
  } else if (l.id === 'port') {
    ctx.fillStyle = '#22303c'; rr(ctx, x - 156, y - 152, 192, 44, 10); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.font = `900 27px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('⚓ PORT LARAS', x - 60, y - 122);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(x - 146, y - 108, 10, 100); ctx.fillRect(x + 16, y - 108, 10, 100);
  } else if (l.id === 'village') {
    ctx.fillStyle = '#6e4525'; ctx.fillRect(x - 5, y - 86, 10, 92);
    ctx.fillStyle = '#b7e26b'; rr(ctx, x - 82, y - 128, 164, 42, 10); ctx.fill();
    ctx.fillStyle = '#24401a'; ctx.font = `900 24px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('🌾 DESA TERAS', x, y - 100);
  }
  if (l.id !== 'port' && l.id !== 'village') pill(ctx, x, y + 104, `${l.icon} ${l.name}`, 18, l.color);
}
export function drawCharacter(ctx, x, y, dir, color, phase, scale = 1, label = null) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(3, 20, 17, 6, 0, 0, 7); ctx.fill();
  const swing = Math.sin(phase) * 8;
  ctx.strokeStyle = '#2b3a4a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 4); ctx.lineTo(swing, 19); ctx.moveTo(0, 4); ctx.lineTo(-swing, 19); ctx.stroke();
  ctx.fillStyle = color; rr(ctx, -13, -18, 26, 27, 9); ctx.fill();
  ctx.fillStyle = '#f2c14e'; rr(ctx, -9, -14, 18, 18, 5); ctx.fill(); // backpack
  ctx.strokeStyle = color; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-12, -10); ctx.lineTo(-18, 4 + swing * 0.5); ctx.moveTo(12, -10); ctx.lineTo(18, 4 - swing * 0.5); ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(0, -27, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8873a'; ctx.beginPath(); ctx.arc(0, -30, 12, Math.PI, 2 * Math.PI); ctx.fill();
  ctx.fillRect(-15, -32, 30, 5);
  ctx.fillStyle = '#22303c';
  ctx.beginPath(); ctx.arc(Math.cos(dir) * 5 - 4, -26 + Math.sin(dir) * 3, 1.8, 0, 7); ctx.arc(Math.cos(dir) * 5 + 4, -26 + Math.sin(dir) * 3, 1.8, 0, 7); ctx.fill();
  ctx.restore();
  if (label) pill(ctx, x, y - 58 * scale, label, 15);
}
export function drawVehicle(ctx, v, cam, time, occupied) {
  const x = v.x - cam.x, y = v.y - cam.y;
  ctx.save(); ctx.translate(x, y); ctx.rotate(v.dir);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(4, 10, v.water ? 52 : 38, 13, 0, 0, 7); ctx.fill();
  if (v.water) {
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-52, 0, 20 + Math.sin(time * 5) * 4, 0.6, 5.6); ctx.stroke();
    ctx.fillStyle = '#a85f2e';
    ctx.beginPath(); ctx.moveTo(-52, -17); ctx.lineTo(34, -17); ctx.lineTo(58, 0); ctx.lineTo(34, 17); ctx.lineTo(-52, 17); ctx.lineTo(-40, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c97e42'; ctx.fillRect(-44, -12, 76, 24);
    ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(2, -58); ctx.stroke();
    ctx.fillStyle = '#fff7e0';
    ctx.beginPath(); ctx.moveTo(5, -56); ctx.lineTo(5, -6); ctx.lineTo(42, -8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.moveTo(-1, -52); ctx.lineTo(-1, -10); ctx.lineTo(-30, -12); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#22303c';
    ctx.beginPath(); ctx.arc(-26, 9, 13, 0, 7); ctx.arc(28, 9, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#cfd8e3';
    ctx.beginPath(); ctx.arc(-26, 9, 6, 0, 7); ctx.arc(28, 9, 6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-26, 8); ctx.lineTo(-4, -10); ctx.lineTo(24, -6); ctx.lineTo(28, 8); ctx.stroke();
    ctx.fillStyle = '#22303c'; rr(ctx, -22, -17, 30, 9, 4); ctx.fill();
    ctx.strokeStyle = '#22303c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(24, -8); ctx.lineTo(34, -22); ctx.moveTo(24, -22); ctx.lineTo(42, -22); ctx.stroke();
    ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(36, -12, 6, 0, 7); ctx.fill();
  }
  ctx.restore();
  pill(ctx, x, y - (v.water ? 86 : 52), `${v.icon} ${v.name}${occupied ? ' • KAMU' : ' [E]'}`, 15, occupied ? '#ffe97a' : '#fff');
}
export function drawWorld(ctx, state, cam) {
  drawTerrain(ctx, state, cam);
  drawRoads(ctx, cam);
  for (const h of state.houses) drawHouse(ctx, h, cam);
  const sorted = [...state.props].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawProp(ctx, p, cam);
  for (const l of LANDMARKS) drawLandmark(ctx, state, l, cam);
  for (const s of state.shards) {
    if (s.taken) continue;
    const x = s.x - cam.x, y = s.y - cam.y + Math.sin(state.time * 3 + s.phase) * 5;
    if (x < -30 || y < -30 || x > VIEW.width + 30 || y > VIEW.height + 30) continue;
    ctx.fillStyle = 'rgba(255,214,10,0.35)'; ctx.beginPath(); ctx.arc(x, y, 20, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd60a'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('★', x, y);
  }
  drawRoute(ctx, state, cam);
  for (const v of state.vehicles) if (state.player.vehicle !== v) drawVehicle(ctx, v, cam, state.time, false);
  for (const n of state.npcs) {
    const x = n.x - cam.x, y = n.y - cam.y;
    if (x < -60 || y < -80 || x > VIEW.width + 60 || y > VIEW.height + 60) continue;
    drawCharacter(ctx, x, y, Math.PI / 2, n.color, state.time * 5 + n.phase, 0.95, n.name);
  }
  const p = state.player;
  if (p.vehicle) {
    drawVehicle(ctx, p.vehicle, cam, state.time, true);
    drawCharacter(ctx, p.x - cam.x, p.y - cam.y - (p.vehicle.water ? 6 : 16), p.dir, '#ff7847', 0, 1.05, 'KAMU');
  } else {
    // Golden ring so the hero reads instantly even at contact-sheet size.
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(p.x - cam.x, p.y - cam.y + 20, 27, 10, 0, 0, 7); ctx.stroke();
    drawCharacter(ctx, p.x - cam.x, p.y - cam.y, p.dir, '#ff7847', p.walkPhase, 1.25, '▼ KAMU');
  }
  // Day / night tint + weather.
  const night = state.clock < 6 || state.clock > 18.5;
  const dusk = (state.clock > 17 && state.clock <= 18.5) || (state.clock >= 6 && state.clock < 7.5);
  if (night) { ctx.fillStyle = 'rgba(10,18,54,0.42)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height); }
  else if (dusk) { ctx.fillStyle = 'rgba(255,130,60,0.16)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height); }
  if (state.weather === 'Berawan') {
    ctx.fillStyle = 'rgba(70,90,110,0.13)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 331 + state.time * 26) % (VIEW.width + 360)) - 180;
      ctx.beginPath(); ctx.ellipse(cx, 90 + i * 150, 190, 52, 0, 0, 7); ctx.fill();
    }
  }
  if (state.weather === 'Hujan ringan') {
    ctx.strokeStyle = 'rgba(190,225,255,0.75)'; ctx.lineWidth = 2;
    for (let i = 0; i < 90; i++) {
      const x = (i * 149 + state.time * 420) % VIEW.width, y = (i * 97 + state.time * 640) % VIEW.height;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 20); ctx.stroke();
    }
  }
}
