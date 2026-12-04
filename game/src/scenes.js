// scenes.js — posed, deterministic states for honest screenshots (?scene=).
// Each scene is built from the same world/ship code the live game uses: a
// fresh world, a placed ship, charted planets and a survey log — no pixels
// drawn by hand, no borrowed images. The page renders one frame and stops.
import { GOAL_CREDITS, START_CREDITS } from './config.js';
import { createShip } from './ship.js';
import { buildWorld, planetPos, stationPos } from './world.js';

function baseState() {
  const world = buildWorld();
  world.time = 40;
  const ship = createShip();
  return {
    world,
    ship,
    clock: 0,
    log: [],
    data: 0,
    credits: START_CREDITS,
    goalCredits: GOAL_CREDITS,
    toast: null,
    phase: 'playing',
    failReason: null,
  };
}

function nearPlanet(state, planetId, dist, angle) {
  const planet = state.world.planets.find((p) => p.id === planetId);
  const pos = planetPos(planet);
  state.ship.x = pos.x + Math.cos(angle) * (planet.size + dist);
  state.ship.y = pos.y + Math.sin(angle) * (planet.size + dist);
  state.ship.angle = Math.atan2(pos.y - state.ship.y, pos.x - state.ship.x);
  state.ship.vx = 0;
  state.ship.vy = 0;
  return planet;
}

function logDiscovery(state, sol, text) {
  state.log.push({ sol, text });
}

function chart(state, planetId, sol) {
  const planet = state.world.planets.find((p) => p.id === planetId);
  planet.charted = true;
  logDiscovery(state, sol, `${planet.name}: ${planet.discovery}`);
  state.data += 25;
}

export function buildScene(name) {
  const state = baseState();
  if (name === 'cover') {
    // Mid-flight past Tamsin, two worlds charted, log open, fuel healthy.
    chart(state, 'vireo', 1);
    chart(state, 'tamsin', 2);
    nearPlanet(state, 'tamsin', 90, -1.2);
    state.ship.thrusting = true;
    state.ship.fuel = 78;
    state.clock = 2 * 50 + 18;
    state.toast = { text: 'Tamsin charted — abyssal vents below the ice', until: 1e9 };
    state.ship.navTarget = { kind: 'planet', body: state.world.planets.find((p) => p.id === 'kestrel') };
  } else if (name === 'orbit') {
    // Closing on ringed Kestrel, scan pulse running.
    chart(state, 'vireo', 1);
    chart(state, 'tamsin', 2);
    chart(state, 'mire', 3);
    const kestrel = nearPlanet(state, 'kestrel', 60, 2.6);
    state.ship.scanning = { kind: 'planet', body: kestrel, progress: 0.55 };
    state.ship.fuel = 64;
    state.clock = 4 * 50 + 31;
    state.data = 75;
  } else if (name === 'scan') {
    // The moment a discovery lands: Tamsin's vents, log filling up.
    chart(state, 'vireo', 1);
    chart(state, 'kestrel', 2);
    chart(state, 'mire', 3);
    chart(state, 'tamsin', 4);
    nearPlanet(state, 'tamsin', 110, -0.8);
    state.ship.fuel = 71;
    state.clock = 3 * 50 + 44;
    state.data = 100;
    state.toast = { text: 'DISCOVERY — Abyssal vents bloom with pale life', until: 1e9 };
  } else if (name === 'return') {
    // Home: all six worlds and both anomalies charted, docked, mission done.
    for (const p of state.world.planets) chart(state, p.id, 1 + state.world.planets.indexOf(p));
    for (const a of state.world.anomalies) {
      a.charted = true;
      logDiscovery(state, 8, `${a.name}: ${a.discovery}`);
      state.data += 15;
    }
    const sp = stationPos(state.world);
    state.ship.x = sp.x + 46;
    state.ship.y = sp.y + 18;
    state.ship.angle = Math.atan2(sp.y - state.ship.y, sp.x - state.ship.x);
    state.ship.docked = true;
    state.ship.fuel = 100;
    state.clock = 8 * 50 + 12;
    state.data = 0;
    state.credits = 285;
    state.phase = 'complete';
  } else {
    // Unknown scene: the title screen, so a bad query never breaks the page.
    state.phase = 'title';
  }
  return state;
}
