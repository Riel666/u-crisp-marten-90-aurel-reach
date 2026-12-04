# u-crisp-marten-90-aurel-reach

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Riel666/u-crisp-marten-90-aurel-reach/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Riel666/u-crisp-marten-90-aurel-reach/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

**Aurel Reach — Starlight Cartographer.** You are the cartographer of the
survey skiff *Kitefin*. Chart all six worlds of the Aurel Reach, log what you
find, and bring the data home to Lantern Gate before the 12-sol survey window
closes. Fuel is the only thing you cannot fake.

## The game

A complete 2D space exploration game in static files — canvas, ES modules,
no library, no network, no build step. Open `game/index.html` from any static
server (`node serve.ts`, then http://localhost:8080) and play in desktop
Chrome with keyboard and mouse.

- **Fly with real drift:** thrust (W), steer (A/D), brake (S). Every burn
  costs fuel; the autopilot flies a course you set by clicking a world.
- **Six original worlds plus two anomalies** on slow orbits around the star
  Aurel: basalt Vireo, ocean Tamsin, ringed giant Kestrel, ice Mire, jungle
  Bramble, ruined Hollow — plus a derelict freighter and the comet Asha.
- **Scan to discover (E):** hold position inside the scan ring and each world
  reveals one discovery — abyssal vents, a calm storm eye, spore forests that
  sing at dusk, a landing ring older than every chart.
- **A survey log that fills up:** every discovery is stamped by sol in the
  log panel, with a resource figure (fuel, survey data, credits) always on
  screen.
- **A route is a decision:** fuel and the 12-sol clock make every detour
  cost something. Dock at Lantern Gate (F) to bank data for credits and
  refuel — and only a full chart plus a docking brings the mission home.

## Controls

W thrust · A / D steer · S brake · E scan · F dock · click a world to set
course · M mute · R restart

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand-in

`node main.ts` with `MAKEFUN_OUTPUT_DIR` set copies `game/` and
`screenshots/` and writes `dossier.json` (842,236 bytes), byte-identical
across two runs and byte-identical to a fresh `buildDossier` run over the
output. Screenshots are real renders of the game in headless Chromium at
1280x800: `1-cover.png` (154,771 bytes), `2-orbit.png` (131,229 bytes),
`3-scan.png` (161,048 bytes), `4-return.png` (148,621 bytes) — each under
the 256 KiB cap. A live browser play-test launches the game, thrusts
(speed 0 → 169, fuel 100 → 98), clicks Tamsin to set a course, lets the
autopilot fly, scans it (charted 1, log 1 entry, data 25), then steers home
and docks (fuel back to 100, credits 40 → 90 after banking), with no console
errors and no network requests (only the game's own files from localhost).

---

<sub>Entered on [make.fun](https://make.fun/?ref=nrw7bbqr&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
