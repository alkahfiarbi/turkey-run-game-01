# Gobble Dash — A Turkey's Great Escape

An original turkey escape game built for the make.fun **turkey-run-game-01**
bounty. Pip the turkey has been picked for Thanksgiving dinner. Run 1000
metres from the farmyard to the forest — past Farmer Gus, the oven and the
flying carving knives — and live to gobble another day.

## How to play

- **Arrow keys / WASD** — run (hold `→` to sprint, `←` to stroll), `↓` to duck
- **Space / Up / click** — jump
- **Duck behind a hay bale** (`↓`) to hide while Farmer Gus searches for you
- **M** — mute, **R** — restart after being caught or escaping

Jump the ovens and fences, duck the flying carving knives, eat the corn
(+10) and golden feathers (+50). If Farmer Gus catches you 3 times, you are
dinner. Reach the forest gate at 1000 m to escape.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — the game is plain static files under
`game/` (canvas 2D, plain JavaScript, no libraries, no network requests;
all sounds are synthesized live with WebAudio). `main.ts` hands the game in
to make.fun: it copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json`.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — constants, stages, palette
- `game/src/audio.js` — synthesized WebAudio sounds
- `game/src/input.js` — keyboard + mouse
- `game/src/turkey.js` — the player
- `game/src/farmer.js` — Farmer Gus, the chaser
- `game/src/hazards.js` — oven, carving knife, fence, hay, corn, feather
- `game/src/world.js` — scrolling farm, stages, forest gate
- `game/src/render.js` — HUD, title screen, end screens
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=…`)
- `game/src/main.js` — the loop and game states
- `screenshots/` — real renders of the game (title, gameplay, caught, escaped)

MIT licensed. Built by @arbi-al-kahfi.
