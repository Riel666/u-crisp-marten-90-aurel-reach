// render.js — everything the player sees: the starfield, the Reach, the
// skiff, and the HUD (fuel, data, credits, sol clock, survey log, hints).
// All drawing is canvas 2D, no images, no network. Buttons are drawn here
// and their hit boxes are exported for input.js.
import { CANVAS_H, CANVAS_W, MISSION_SOLS, SOL_SECONDS, STAR, WORLD_H, WORLD_W } from './config.js';
import { planetPos, stationPos } from './world.js';

export function scanButtonRect() {
  return { x: 1092, y: 692, w: 172, h: 46 };
}

export function dockButtonRect() {
  return { x: 900, y: 692, w: 172, h: 46 };
}

function camera(ship) {
  return {
    x: Math.max(0, Math.min(WORLD_W - CANVAS_W, ship.x - CANVAS_W / 2)),
    y: Math.max(0, Math.min(WORLD_H - CANVAS_H, ship.y - CANVAS_H / 2)),
  };
}

export function worldToScreen(cam, x, y) {
  return { x: x - cam.x, y: y - cam.y };
}

export function screenToWorld(cam, x, y) {
  return { x: x + cam.x, y: y + cam.y };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStarfield(ctx, world, cam) {
  ctx.fillStyle = '#05070f';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  for (const s of world.stars) {
    const sx = s.x - cam.x * 0.6;
    const sy = s.y - cam.y * 0.6;
    const wrapX = ((sx % WORLD_W) + WORLD_W) % WORLD_W;
    const wrapY = ((sy % WORLD_H) + WORLD_H) % WORLD_H;
    const px = wrapX - (WORLD_W - CANVAS_W) * 0.5;
    const py = wrapY - (WORLD_H - CANVAS_H) * 0.5;
    if (px < -4 || px > CANVAS_W + 4 || py < -4 || py > CANVAS_H + 4) continue;
    const tw = 0.55 + 0.45 * Math.sin(world.time * 1.5 + s.tw);
    ctx.globalAlpha = tw;
    ctx.fillStyle = s.warm ? '#ffe8c0' : '#cfe0ff';
    ctx.beginPath();
    ctx.arc(px, py, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx, world, cam) {
  const p = worldToScreen(cam, world.star.x, world.star.y);
  const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 190);
  g.addColorStop(0, 'rgba(255, 214, 130, 0.9)');
  g.addColorStop(0.25, 'rgba(255, 170, 60, 0.35)');
  g.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(p.x, p.y, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(p.x, p.y, world.star.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(p.x - 12, p.y - 12, world.star.radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AUREL', p.x, p.y + world.star.radius + 20);
}

function drawPlanet(ctx, world, cam, planet) {
  const p = planetPos(planet);
  const s = worldToScreen(cam, p.x, p.y);
  if (s.x < -120 || s.x > CANVAS_W + 120 || s.y < -120 || s.y > CANVAS_H + 120) return;
  // Orbit ring.
  ctx.strokeStyle = 'rgba(160, 190, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(worldToScreen(cam, world.star.x, world.star.y).x, worldToScreen(cam, world.star.x, world.star.y).y, planet.orbitR, 0, Math.PI * 2);
  ctx.stroke();
  // Atmosphere glow.
  const g = ctx.createRadialGradient(s.x, s.y, planet.size * 0.7, s.x, s.y, planet.size * 1.9);
  g.addColorStop(0, planet.glow + '55');
  g.addColorStop(1, planet.glow + '00');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(s.x, s.y, planet.size * 1.9, 0, Math.PI * 2);
  ctx.fill();
  // Body + shaded spots.
  ctx.fillStyle = planet.color;
  ctx.beginPath();
  ctx.arc(s.x, s.y, planet.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  for (const spot of planet.spots) {
    const sx = s.x + Math.cos(spot.a) * planet.size * spot.r;
    const sy = s.y + Math.sin(spot.a) * planet.size * spot.r;
    ctx.beginPath();
    ctx.arc(sx, sy, planet.size * spot.s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.beginPath();
  ctx.arc(s.x - planet.size * 0.3, s.y - planet.size * 0.35, planet.size * 0.42, 0, Math.PI * 2);
  ctx.fill();
  // Kestrel's rings.
  if (planet.id === 'kestrel') {
    ctx.strokeStyle = 'rgba(240, 200, 120, 0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, planet.size * 1.7, planet.size * 0.42, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240, 200, 120, 0.35)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, planet.size * 1.95, planet.size * 0.5, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Name + charted mark.
  ctx.fillStyle = '#e8eefc';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(planet.name, s.x, s.y - planet.size - 10);
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText(planet.kind, s.x, s.y + planet.size + 18);
  if (planet.charted) {
    ctx.fillStyle = '#7ce8a0';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText('✓ CHARTED', s.x, s.y - planet.size - 28);
  }
}

function drawStation(ctx, world, cam) {
  const p = stationPos(world);
  const s = worldToScreen(cam, p.x, p.y);
  ctx.strokeStyle = 'rgba(140, 200, 255, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(s.x, s.y, 34, 0, Math.PI * 2);
  ctx.stroke();
  const rot = world.time * 0.4;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(rot);
  ctx.strokeStyle = '#cfe4ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(-26, -8, 52, 16);
  ctx.restore();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(s.x, s.y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8eefc';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN GATE', s.x, s.y - 46);
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('home station · dock to bank data', s.x, s.y + 52);
}

function drawAnomaly(ctx, world, cam, a) {
  const s = worldToScreen(cam, a.x, a.y);
  if (a.id === 'derelict') {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#8a8f96';
    ctx.fillRect(-18, -6, 36, 12);
    ctx.fillStyle = '#c8ccd2';
    ctx.fillRect(6, -3, 14, 6);
    ctx.strokeStyle = '#c8ccd2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, -6);
    ctx.lineTo(-30, -20);
    ctx.stroke();
    ctx.restore();
  } else {
    const g = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, 60);
    g.addColorStop(0, 'rgba(150, 200, 255, 0.8)');
    g.addColorStop(1, 'rgba(150, 200, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cfe4ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8eefc';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(a.name, s.x, s.y - 24);
  if (a.charted) {
    ctx.fillStyle = '#7ce8a0';
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillText('✓ CHARTED', s.x, s.y - 40);
  }
}

function drawShip(ctx, ship, cam, world) {
  const s = worldToScreen(cam, ship.x, ship.y);
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flick = 14 + Math.random() * 8;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-12, 5);
    ctx.lineTo(-12 - flick, 0);
    ctx.lineTo(-12, -5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8f0ff';
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-12, 9);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a90d8';
  ctx.beginPath();
  ctx.arc(2, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Scan pulse around the target.
  if (ship.scanning) {
    const target = ship.scanning.kind === 'planet'
      ? planetPos(ship.scanning.body)
      : { x: ship.scanning.body.x, y: ship.scanning.body.y };
    const ts = worldToScreen(cam, target.x, target.y);
    const edge = ship.scanning.kind === 'planet' ? ship.scanning.body.size : 14;
    const r = edge + 14 + (1 - ship.scanning.progress) * 26;
    ctx.strokeStyle = 'rgba(124, 232, 160, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ts.x, ts.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#7ce8a0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ts.x, ts.y, edge + 10, -Math.PI / 2, -Math.PI / 2 + ship.scanning.progress * Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#7ce8a0';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCANNING…', ts.x, ts.y - edge - 26);
  }
  // Nav target line.
  if (ship.navTarget) {
    const target = ship.navTarget.kind === 'planet'
      ? planetPos(ship.navTarget.body)
      : ship.navTarget.kind === 'station'
        ? stationPos(world)
        : { x: ship.navTarget.body.x, y: ship.navTarget.body.y };
    const t = worldToScreen(cam, target.x, target.y);
    ctx.strokeStyle = 'rgba(255, 217, 138, 0.7)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(t.x, t.y);
    ctx.stroke();
    ctx.setLineDash([]);
    const d = Math.round(Math.hypot(target.x - ship.x, target.y - ship.y));
    ctx.fillStyle = '#ffd98a';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${d} km`, (s.x + t.x) / 2, (s.y + t.y) / 2 - 8);
  }
}

function drawHud(ctx, state) {
  const { ship, world } = state;
  // Top bar.
  ctx.fillStyle = 'rgba(5, 10, 24, 0.82)';
  ctx.fillRect(0, 0, CANVAS_W, 54);
  ctx.fillStyle = '#e8eefc';
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('AUREL REACH', 16, 24);
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Starlight Cartographer · skiff Kitefin', 16, 42);
  // Sol clock.
  const solLeft = Math.max(0, MISSION_SOLS * SOL_SECONDS - state.clock);
  const sol = Math.min(MISSION_SOLS, Math.floor(state.clock / SOL_SECONDS) + 1);
  const mm = Math.floor(solLeft / 60);
  const ss = Math.floor(solLeft % 60);
  ctx.fillStyle = '#e8eefc';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SOL ${sol} / ${MISSION_SOLS}   ${mm}:${String(ss).padStart(2, '0')}`, 640, 26);
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('survey window', 640, 43);
  // Fuel gauge.
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FUEL', 880, 20);
  ctx.fillStyle = '#1c2b45';
  roundRect(ctx, 880, 26, 150, 12, 6);
  ctx.fill();
  const fuelW = Math.max(0, (ship.fuel / 100) * 150);
  ctx.fillStyle = ship.fuel < 25 ? '#ff6b5e' : '#5ec8a0';
  if (fuelW > 0) {
    roundRect(ctx, 880, 26, fuelW, 12, 6);
    ctx.fill();
  }
  ctx.fillStyle = '#e8eefc';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillText(`${Math.round(ship.fuel)}`, 1036, 37);
  // Data / credits / charted.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8eefc';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText(`DATA ${state.data}   ⬡ ${state.credits}   CHARTED ${state.charted} / 8`, 1264, 26);
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`goal ${state.goalCredits} credits`, 1264, 43);
  // Survey log panel.
  ctx.fillStyle = 'rgba(5, 10, 24, 0.78)';
  roundRect(ctx, 984, 66, 280, 252, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160, 190, 255, 0.25)';
  ctx.lineWidth = 1;
  roundRect(ctx, 984, 66, 280, 252, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SURVEY LOG', 1000, 90);
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillText('what was found', 1090, 90);
  const entries = state.log.slice(-7);
  ctx.font = '12px system-ui, sans-serif';
  entries.forEach((e, i) => {
    const y = 112 + i * 28;
    ctx.fillStyle = '#7ce8a0';
    ctx.fillText(`SOL ${e.sol}`, 1000, y);
    ctx.fillStyle = '#dfe8f8';
    const text = e.text.length > 34 ? e.text.slice(0, 34) + '…' : e.text;
    ctx.fillText(text, 1048, y);
  });
  if (entries.length === 0) {
    ctx.fillStyle = '#9fb2d8';
    ctx.fillText('Nothing found yet —', 1000, 112);
    ctx.fillText('fly to a world and scan it (E).', 1000, 130);
  }
  // Buttons.
  const scan = scanButtonRect();
  const dock = dockButtonRect();
  ctx.fillStyle = state.canScan ? '#1f6f4a' : '#22314a';
  roundRect(ctx, scan.x, scan.y, scan.w, scan.h, 8);
  ctx.fill();
  ctx.strokeStyle = state.canScan ? '#7ce8a0' : 'rgba(160, 190, 255, 0.25)';
  roundRect(ctx, scan.x, scan.y, scan.w, scan.h, 8);
  ctx.stroke();
  ctx.fillStyle = state.canScan ? '#eafff2' : '#9fb2d8';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCAN  [E]', scan.x + scan.w / 2, scan.y + 29);
  if (state.canDock) {
    ctx.fillStyle = '#6f4a1f';
    roundRect(ctx, dock.x, dock.y, dock.w, dock.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#ffd98a';
    roundRect(ctx, dock.x, dock.y, dock.w, dock.h, 8);
    ctx.stroke();
    ctx.fillStyle = '#fff3d8';
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText('DOCK  [F]', dock.x + dock.w / 2, dock.y + 29);
  }
  // Bottom hints.
  ctx.fillStyle = 'rgba(5, 10, 24, 0.82)';
  ctx.fillRect(0, CANVAS_H - 40, CANVAS_W, 40);
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('W thrust · A / D steer · S brake · E scan · F dock · click a world to set course · M mute · R restart', CANVAS_W / 2, CANVAS_H - 15);
  // Toast message.
  if (state.toast && state.clock < state.toast.until) {
    ctx.fillStyle = 'rgba(5, 10, 24, 0.85)';
    const w = Math.min(760, ctx.measureText(state.toast.text).width + 48);
    roundRect(ctx, (CANVAS_W - w) / 2, 66, w, 40, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(124, 232, 160, 0.6)';
    roundRect(ctx, (CANVAS_W - w) / 2, 66, w, 40, 8);
    ctx.stroke();
    ctx.fillStyle = '#d8ffe8';
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast.text, CANVAS_W / 2, 92);
  }
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(3, 6, 16, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AUREL REACH', CANVAS_W / 2, 250);
  ctx.fillStyle = '#e8eefc';
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText('Starlight Cartographer', CANVAS_W / 2, 292);
  ctx.fillStyle = '#c8d4ec';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('You are the cartographer of the survey skiff Kitefin. Chart all six worlds', CANVAS_W / 2, 350);
  ctx.fillText('of the Reach, log what you find, and bring the data home to Lantern Gate', CANVAS_W / 2, 376);
  ctx.fillText('before the 12-sol survey window closes. Fuel is the only thing you cannot fake.', CANVAS_W / 2, 402);
  ctx.fillStyle = '#7ce8a0';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText('Click or press Enter to launch', CANVAS_W / 2, 470);
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('W thrust · A / D steer · S brake · E scan · F dock · click a world to set course', CANVAS_W / 2, 516);
}

function drawEnd(ctx, state) {
  ctx.fillStyle = 'rgba(3, 6, 16, 0.78)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const done = state.phase === 'complete';
  ctx.fillStyle = done ? '#7ce8a0' : '#ff9d8a';
  ctx.font = '700 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(done ? 'MISSION COMPLETE' : state.failReason === 'fuel' ? 'OUT OF FUEL' : 'WINDOW CLOSED', CANVAS_W / 2, 300);
  ctx.fillStyle = '#e8eefc';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(
    done
      ? 'The Reach is charted. Every world logged, every discovery brought home.'
      : state.failReason === 'fuel'
        ? 'Kitefin drifts dark. A rescue tug is on its way — the log survives.'
        : 'The survey window closed with worlds still uncharted.',
    CANVAS_W / 2,
    344,
  );
  ctx.fillStyle = '#c8d4ec';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`Charted ${state.charted} of 8 bodies · ${state.log.length} discoveries · ${state.credits} credits banked`, CANVAS_W / 2, 392);
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('Press R to fly again', CANVAS_W / 2, 448);
}

export function render(ctx, state) {
  const { world, ship } = state;
  const cam = camera(ship);
  state.cam = cam;
  drawStarfield(ctx, world, cam);
  drawStar(ctx, world, cam);
  // Belt rocks.
  ctx.fillStyle = '#8a94a8';
  for (const rock of world.belt) {
    const s = worldToScreen(cam, rock.x, rock.y);
    if (s.x < -6 || s.x > CANVAS_W + 6 || s.y < -6 || s.y > CANVAS_H + 6) continue;
    ctx.globalAlpha = rock.shade;
    ctx.beginPath();
    ctx.arc(s.x, s.y, rock.s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const p of world.planets) drawPlanet(ctx, world, cam, p);
  drawStation(ctx, world, cam);
  for (const a of world.anomalies) drawAnomaly(ctx, world, cam, a);
  drawShip(ctx, ship, cam, world);
  drawHud(ctx, state);
  if (state.phase === 'title') drawTitle(ctx);
  if (state.phase === 'complete' || state.phase === 'failed') drawEnd(ctx, state);
}
