# Nusa Rimba — Open World Adventure

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/CarmyLevi/makefun-best-open-world-game-1224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/CarmyLevi/makefun-best-open-world-game-1224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original open-world adventure built for the [make.fun](https://make.fun/bounty/best-open-world-game-20261224-0000) bounty **best-open-world-game-20261224-0000**.

Explore **Nusa Rimba**, a 4800×3600 seeded island you cross **on foot, by motorbike and by sailboat**: the harbour town **Port Laras**, the striped **Mercusuar Ombak** lighthouse, terraced **Desa Teras**, the ancient pine **Hutan Rimbun**, the **Menara Angin** watchtower, sailboat-crossed **Danau Cermin**, the snow summit **Gunung Aruna** and the desert **Oasis Pasir** — eight named landmarks joined by dirt roads, with a **gold quest route** drawn in the world and on the **minimap**.

## How to play

- **WASD / arrow keys** — walk or steer. **Shift** — sprint / vehicle turbo (drains stamina).
- **E** — talk to NPCs, mount the **Motor Rimba** or board a **Perahu Layar**; E again to dismount. Bikes stay on land, boats stay on water — crossing the island means switching vehicles at docks.
- **Six-quest chain** (deliver the letter, gather 5 star shards, sail the lake, summit the snow peak, reach the oasis) plus side tasks, with an always-visible quest panel, distance-to-target and gold route line.
- **M** — world map + **landmark codex** gallery; discovered landmarks unlock **fast travel** (click a codex row or press its number).
- **1 / 2 / 3** — buy upgrades with coins: Sepatu Rimba (faster walking), Mesin Turbo (faster vehicles), Ransel Besar (more stamina).
- Collect **40 ★ star shards**, level up, meet **10 named NPCs**, and watch the **day/night cycle and weather** (clear, overcast, light rain) change over the biomes. **P** pause, **R** restart.

## Run locally

```bash
node serve.ts --port 8080
```

Then open the local page in desktop Chrome. Screenshots are staged deterministically with `?shot=cover`, `?shot=boat`, `?shot=map` and `?shot=summit` (seed 7).

## Structure

- `game/src/config.js` — world size, speeds, eight landmarks, roads, NPCs, quest chain, upgrades.
- `game/src/random.js` — deterministic seeded RNG and geometry helpers.
- `game/src/world.js` — DOM-free simulation: multi-biome island generation, movement, vehicles, quests, NPCs, collectibles, fast travel.
- `game/src/render.js` — layered top-down renderer: biomes, roads, towns, landmark structures, characters, vehicles, route line.
- `game/src/hud.js` — quest panel, status bars, minimap with gold route, world-map overlay and landmark codex.
- `game/src/input.js` — keyboard input (WASD, E, M, P, R, upgrades, fast travel).
- `game/src/shots.js` — deterministic screenshot scenes played through the real rules.
- `game/src/main.js` — canvas loop and fixed-step simulation.
- `main.ts` — hands the game in: copies `game/` + `screenshots/` and writes `dossier.json`.
- `serve.ts` — tiny local static server for `game/`; `shots.json` — the four deterministic screenshot scenes.
