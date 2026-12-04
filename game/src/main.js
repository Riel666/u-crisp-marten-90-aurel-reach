// main.js — boot and loop for Aurel Reach. The live game runs on
// requestAnimationFrame; a ?scene= query renders one posed frame and stops,
// so screenshots are exact. window.__game exposes the state for play-tests.
import {
  CANVAS_H, CANVAS_W, DOCK_RANGE, GOAL_CREDITS, MISSION_SOLS, SCAN_RANGE,
  SOL_SECONDS, START_CREDITS,
} from './config.js';
import { createInput, bindInput, handleClick, handleKey } from './input.js';
import { render } from './render.js';
import { buildScene } from './scenes.js';
import { createShip, discoveryReward, tryDock, tryScan, updateShip } from './ship.js';
import { discoveryChime, dockThud, isMuted, scanBlip, toggleMute } from './audio.js';
import { allPlanetsCharted, buildWorld, chartedCount, nearestScannable, stationPos, updateWorld } from './world.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const sceneName = params.get('scene');

let state;
if (sceneName) {
  state = buildScene(sceneName);
} else {
  state = freshState();
}

function freshState() {
  return {
    world: buildWorld(),
    ship: createShip(),
    clock: 0,
    log: [],
    data: 0,
    credits: START_CREDITS,
    goalCredits: GOAL_CREDITS,
    toast: null,
    phase: 'title',
    failReason: null,
    wantScan: false,
    wantDock: false,
    canScan: false,
    canDock: false,
    cam: { x: 0, y: 0 },
    charted: 0,
  };
}

function solNow() {
  return Math.min(MISSION_SOLS, Math.floor(state.clock / SOL_SECONDS) + 1);
}

function say(text, holdSec = 4) {
  state.toast = { text, until: state.clock + holdSec };
}

function handleEvents(events) {
  for (const e of events) {
    if (e.type === 'discovered') {
      discoveryReward(state, e.kind);
      state.log.push({ sol: solNow(), text: `${e.body.name}: ${e.body.discovery}` });
      say(`DISCOVERY — ${e.body.discovery}`, 5);
      discoveryChime();
    } else if (e.type === 'scan-start') {
      scanBlip();
      say(`Scanning ${e.body.name}…`, 2);
    } else if (e.type === 'scan-none') {
      say('Nothing in scan range — fly closer to a world.', 3);
    } else if (e.type === 'scan-nofuel') {
      say('Not enough fuel to scan — dock at Lantern Gate.', 3);
    } else if (e.type === 'scan-lost') {
      say('Scan lost — hold position inside the ring.', 3);
    } else if (e.type === 'docked') {
      dockThud();
      say(e.payout > 0
        ? `Docked at Lantern Gate — banked ${e.data} data for ${e.payout} credits, tanks full.`
        : 'Docked at Lantern Gate — tanks full.', 5);
      if (allPlanetsCharted(state.world)) {
        state.phase = 'complete';
      }
    } else if (e.type === 'dock-far') {
      say(`Lantern Gate is ${e.dist} km away — fly closer to dock.`, 3);
    } else if (e.type === 'arrived') {
      say('Arrived — press E to scan.', 3);
    }
  }
}

const input = createInput();
bindInput(canvas, input, {
  onKey: (code) => handleKey(state, code, {
    toggleMute: () => {
      toggleMute();
      say(isMuted() ? 'Sound off.' : 'Sound on.', 2);
    },
    restart: () => {
      state = freshState();
      state.phase = 'playing';
    },
  }),
  onClick: (x, y) => handleClick(state, x, y),
});

function step(dt) {
  if (state.phase === 'playing') {
    state.clock += dt;
    updateWorld(state.world, dt);
    const events = [];
    updateShip(state.ship, input, dt, state.world, events);
    if (state.wantScan) {
      state.wantScan = false;
      tryScan(state.ship, state.world, events);
    }
    if (state.wantDock) {
      state.wantDock = false;
      tryDock(state.ship, state.world, state, events);
    }
    handleEvents(events);
    state.charted = chartedCount(state.world);
    state.canScan = !!nearestScannable(state.world, state.ship.x, state.ship.y, SCAN_RANGE);
    const sp = stationPos(state.world);
    state.canDock = !state.ship.docked && Math.hypot(state.ship.x - sp.x, state.ship.y - sp.y) <= DOCK_RANGE;
    if (state.ship.fuel <= 0 && !state.ship.docked) {
      state.phase = 'failed';
      state.failReason = 'fuel';
    } else if (state.clock >= MISSION_SOLS * SOL_SECONDS) {
      state.phase = state.phase === 'complete' ? 'complete' : 'failed';
      state.failReason = 'time';
    }
  }
  render(ctx, state);
}

window.__game = {
  get state() { return state; },
  get world() { return state.world; },
  get ship() { return state.ship; },
  get phase() { return state.phase; },
  restart: () => {
    state = freshState();
    state.phase = 'playing';
  },
};

// Posed scenes render exactly one frame; the live game loops.
if (sceneName) {
  state.charted = chartedCount(state.world);
  state.canScan = !!nearestScannable(state.world, state.ship.x, state.ship.y, SCAN_RANGE);
  const sp = stationPos(state.world);
  state.canDock = !state.ship.docked && Math.hypot(state.ship.x - sp.x, state.ship.y - sp.y) <= DOCK_RANGE;
  render(ctx, state);
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
