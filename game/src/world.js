// world.js — the Aurel Reach itself: star, six planets on slow orbits, the
// Lantern Gate station, an asteroid belt, two anomalies, and the starfield.
// Pure state: no canvas, no input. The same world builds the live game and
// every posed screenshot scene.
import { ANOMALIES, BELT, PLANETS, STAR, STATION, WORLD_H, WORLD_SEED, WORLD_W } from './config.js';
import { mulberry32, range } from './random.js';

export function buildWorld(seed = WORLD_SEED) {
  const rng = mulberry32(seed);
  const planets = PLANETS.map((p) => ({
    ...p,
    angle: p.angle,
    charted: false,
    scanProgress: 0,
    // A seeded shimmer so no two planets look flat.
    spots: Array.from({ length: 5 }, () => ({
      a: range(rng, 0, Math.PI * 2),
      r: range(rng, 0.15, 0.75),
      s: range(rng, 0.12, 0.3),
    })),
  }));
  const belt = Array.from({ length: BELT.rocks }, () => {
    const a = range(rng, 0, Math.PI * 2);
    const r = range(rng, BELT.inner, BELT.outer);
    return {
      x: STAR.x + Math.cos(a) * r,
      y: STAR.y + Math.sin(a) * r,
      s: range(rng, 1.5, 4.5),
      shade: range(rng, 0.35, 0.75),
    };
  });
  const stars = Array.from({ length: 240 }, () => ({
    x: range(rng, 0, WORLD_W),
    y: range(rng, 0, WORLD_H),
    r: range(rng, 0.5, 1.8),
    tw: range(rng, 0, Math.PI * 2),
    warm: rng() < 0.25,
  }));
  const anomalies = ANOMALIES.map((a) => {
    const host = planets.find((p) => p.id === a.near);
    const hp = planetPos(host);
    return { ...a, x: hp.x + a.dx, y: hp.y + a.dy, charted: false };
  });
  return {
    star: { ...STAR },
    planets,
    station: { ...STATION, angle: STATION.angle, charted: false },
    belt,
    stars,
    anomalies,
    time: 0,
  };
}

export function planetPos(planet) {
  return {
    x: STAR.x + Math.cos(planet.angle) * planet.orbitR,
    y: STAR.y + Math.sin(planet.angle) * planet.orbitR,
  };
}

export function stationPos(world) {
  return {
    x: STAR.x + Math.cos(world.station.angle) * STATION.orbitR,
    y: STAR.y + Math.sin(world.station.angle) * STATION.orbitR,
  };
}

export function updateWorld(world, dt) {
  world.time += dt;
  for (const p of world.planets) p.angle += p.speed * dt;
  world.station.angle += STATION.speed * dt;
}

export function chartedCount(world) {
  return world.planets.filter((p) => p.charted).length
    + world.anomalies.filter((a) => a.charted).length;
}

export function allPlanetsCharted(world) {
  return world.planets.every((p) => p.charted);
}

// Nearest scannable body within range of a point, or null.
export function nearestScannable(world, x, y, rangePx) {
  let best = null;
  let bestD = Infinity;
  const consider = (body, kind) => {
    if (body.charted) return;
    const pos = kind === 'planet' ? planetPos(body) : { x: body.x, y: body.y };
    const edge = kind === 'planet' ? body.size : 14;
    const d = Math.hypot(x - pos.x, y - pos.y) - edge;
    if (d < rangePx && d < bestD) {
      bestD = d;
      best = { kind, body, pos, dist: d };
    }
  };
  for (const p of world.planets) consider(p, 'planet');
  for (const a of world.anomalies) consider(a, 'anomaly');
  return best;
}

// A body under a world point (for mouse clicks): generous radius.
export function bodyAt(world, x, y) {
  for (const p of world.planets) {
    const pos = planetPos(p);
    if (Math.hypot(x - pos.x, y - pos.y) < p.size + 26) return { kind: 'planet', body: p, pos };
  }
  const sp = stationPos(world);
  if (Math.hypot(x - sp.x, y - sp.y) < 46) return { kind: 'station', body: world.station, pos: sp };
  for (const a of world.anomalies) {
    if (Math.hypot(x - a.x, y - a.y) < 30) return { kind: 'anomaly', body: a, pos: { x: a.x, y: a.y } };
  }
  return null;
}
