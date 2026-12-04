// ship.js — the survey skiff Kitefin: thrust and drift, fuel, scanning and
// docking. Pure logic: no canvas, no input. Autopilot steers toward a nav
// target the player picks by clicking a planet on the chart.
import {
  BRAKE_DAMP, CREDITS_PER_DATA, DATA_PER_PLANET, DOCK_RANGE, SCAN_FUEL_COST,
  SCAN_RANGE, SCAN_TIME, SHIP_DRAG, SHIP_MAX_SPEED, SHIP_THRUST, SHIP_TURN,
  START_FUEL, THRUST_FUEL_PER_S,
} from './config.js';
import { nearestScannable, planetPos, stationPos } from './world.js';

export function createShip() {
  const sp = { x: 1200, y: 800 + 180 };
  return {
    x: sp.x + 60,
    y: sp.y + 40,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fuel: START_FUEL,
    thrusting: false,
    braking: false,
    scanning: null, // { kind, body, progress }
    navTarget: null, // { kind, body } — autopilot destination
    docked: false,
  };
}

export function angleTo(ship, x, y) {
  return Math.atan2(y - ship.y, x - ship.x);
}

function angleDiff(a, b) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function updateShip(ship, input, dt, world, events) {
  ship.thrusting = false;
  ship.braking = false;
  if (ship.docked) return;

  // Autopilot: turn toward the nav target and thrust while far away.
  let autoThrust = false;
  if (ship.navTarget) {
    const target = targetPos(ship.navTarget, world);
    const d = Math.hypot(target.x - ship.x, target.y - ship.y);
    const want = angleTo(ship, target.x, target.y);
    const diff = angleDiff(ship.angle, want);
    ship.angle += Math.max(-SHIP_TURN * dt, Math.min(SHIP_TURN * dt, diff));
    if (Math.abs(diff) < 0.5 && d > 90) autoThrust = true;
    if (d < 70) {
      ship.navTarget = null;
      // Autopilot brakes on arrival so the skiff settles near its target
      // instead of drifting past it at full speed.
      ship.vx *= 0.25;
      ship.vy *= 0.25;
      events.push({ type: 'arrived' });
    }
  }

  const left = input.keys.has('KeyA') || input.keys.has('ArrowLeft');
  const right = input.keys.has('KeyD') || input.keys.has('ArrowRight');
  if (left) ship.angle -= SHIP_TURN * dt;
  if (right) ship.angle += SHIP_TURN * dt;
  if (left || right) ship.navTarget = null; // manual steering cancels autopilot

  const thrust = input.keys.has('KeyW') || input.keys.has('ArrowUp') || autoThrust;
  if (thrust && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * SHIP_THRUST * dt;
    ship.vy += Math.sin(ship.angle) * SHIP_THRUST * dt;
    ship.fuel = Math.max(0, ship.fuel - THRUST_FUEL_PER_S * dt);
    ship.thrusting = true;
  }
  if (input.keys.has('KeyS') || input.keys.has('ArrowDown')) {
    ship.vx *= Math.exp(-BRAKE_DAMP * dt);
    ship.vy *= Math.exp(-BRAKE_DAMP * dt);
    ship.braking = true;
  }

  // Gentle drag, then clamp speed.
  const drag = Math.exp(-SHIP_DRAG * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP_MAX_SPEED) {
    ship.vx = (ship.vx / speed) * SHIP_MAX_SPEED;
    ship.vy = (ship.vy / speed) * SHIP_MAX_SPEED;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The Reach has an edge: bounce softly back inside.
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > 2360) { ship.x = 2360; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > 1560) { ship.y = 1560; ship.vy = -Math.abs(ship.vy) * 0.5; }

  // Scanning runs while the ship holds still enough near its target. The
  // survey thrusters hold position during a scan, so a scan that starts in
  // range finishes instead of drifting out of it.
  if (ship.scanning) {
    ship.vx *= Math.exp(-2.5 * dt);
    ship.vy *= Math.exp(-2.5 * dt);
    const s = ship.scanning;
    const pos = s.kind === 'planet' ? planetPos(s.body) : { x: s.body.x, y: s.body.y };
    const edge = s.kind === 'planet' ? s.body.size : 14;
    const d = Math.hypot(ship.x - pos.x, ship.y - pos.y) - edge;
    if (d > SCAN_RANGE + 40) {
      ship.scanning = null;
      events.push({ type: 'scan-lost' });
    } else {
      s.progress += dt / SCAN_TIME;
      if (s.progress >= 1) {
        s.body.charted = true;
        ship.scanning = null;
        events.push({ type: 'discovered', kind: s.kind, body: s.body });
      }
    }
  }
}

function targetPos(target, world) {
  if (target.kind === 'planet') return planetPos(target.body);
  if (target.kind === 'station') return stationPos(world);
  return { x: target.body.x, y: target.body.y };
}

export function tryScan(ship, world, events) {
  if (ship.scanning || ship.docked) return false;
  const near = nearestScannable(world, ship.x, ship.y, SCAN_RANGE);
  if (!near) {
    events.push({ type: 'scan-none' });
    return false;
  }
  if (ship.fuel < SCAN_FUEL_COST) {
    events.push({ type: 'scan-nofuel' });
    return false;
  }
  ship.fuel -= SCAN_FUEL_COST;
  ship.scanning = { kind: near.kind, body: near.body, progress: 0 };
  events.push({ type: 'scan-start', kind: near.kind, body: near.body });
  return true;
}

export function tryDock(ship, world, state, events) {
  if (ship.docked) return false;
  const sp = stationPos(world);
  const d = Math.hypot(ship.x - sp.x, ship.y - sp.y);
  if (d > DOCK_RANGE) {
    events.push({ type: 'dock-far', dist: Math.round(d) });
    return false;
  }
  ship.docked = true;
  ship.vx = 0;
  ship.vy = 0;
  ship.navTarget = null;
  ship.fuel = START_FUEL;
  // Banking survey data at the Gate pays credits.
  const payout = state.data * CREDITS_PER_DATA;
  state.credits += payout;
  events.push({ type: 'docked', payout, data: state.data });
  state.data = 0;
  return true;
}

export function discoveryReward(state, kind) {
  state.data += kind === 'planet' ? DATA_PER_PLANET : 15;
}
