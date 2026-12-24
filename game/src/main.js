// Nusa Rimba entry point: canvas loop, fixed-step simulation, overlays, upgrades and fast travel.
import { LANDMARKS, STEP, UPGRADES, VIEW } from './config.js';
import { buyUpgrade, createWorld, fastTravel, interact, stepWorld } from './world.js';
import { cameraFor, drawWorld } from './render.js';
import { drawHud, drawMapOverlay } from './hud.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
let state = createWorld(seed);
const shot = params.get('shot');
if (shot) stageShot(shot, state);
else state.toast = { text: '🌏 Selamat datang di Nusa Rimba! Bicara dengan Kapten Sari (E), naik Motor Rimba, ikuti rute emas.', t: 6 };

function resize() {
  const scale = Math.min(innerWidth / VIEW.width, innerHeight / VIEW.height);
  canvas.width = VIEW.width; canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
addEventListener('resize', resize); resize();

const keys = createInput(action => {
  if (action === 'interact') interact(state);
  else if (action === 'map') state.overlay = state.overlay === 'map' ? null : 'map';
  else if (action === 'close') { state.overlay = null; state.paused = false; }
  else if (action === 'pause') state.paused = !state.paused;
  else if (action === 'restart') { state = createWorld(seed); state.toast = { text: 'Petualangan dimulai ulang di Port Laras.', t: 3 }; }
  else if (action.startsWith('digit')) {
    const n = Number(action.slice(5));
    if (state.overlay === 'map') {
      const idx = (n + 6) % 10; // keys 4..9,0,1,2,3 map to codex rows in order
      const l = LANDMARKS[idx];
      if (l) fastTravel(state, l.id);
    } else if (n >= 1 && n <= 3) buyUpgrade(state, UPGRADES[n - 1].id);
  }
});
canvas.addEventListener('pointerdown', e => {
  if (state.overlay !== 'map') { interact(state); return; }
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * VIEW.width;
  const y = (e.clientY - r.top) / r.height * VIEW.height;
  if (x > 828) {
    const i = Math.floor((y - 128) / 56);
    if (LANDMARKS[i]) fastTravel(state, LANDMARKS[i].id);
  } else state.overlay = null;
});

let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(0.1, (now - last) / 1000); last = now;
  while (acc >= STEP) { stepWorld(state, keys, STEP); acc -= STEP; }
  ctx.fillStyle = '#0d2233'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawWorld(ctx, state, cameraFor(state));
  if (state.overlay === 'map') drawMapOverlay(ctx, state);
  else drawHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
