// input.js — keyboard and mouse become actions. Keys are tracked in a Set;
// clicks are translated to world coordinates through the camera and either
// hit a HUD button, pick a nav target, or (on the title screen) launch.
import { CANVAS_H, CANVAS_W } from './config.js';
import { bodyAt } from './world.js';
import { dockButtonRect, scanButtonRect, screenToWorld } from './render.js';

export function createInput() {
  return { keys: new Set(), mouse: { x: 0, y: 0 }, clicked: null };
}

export function bindInput(canvas, input, hooks) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    input.keys.add(e.code);
    hooks.onKey(e.code);
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.code));
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = e.clientX - r.left;
    input.mouse.y = e.clientY - r.top;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    input.mouse.x = x;
    input.mouse.y = y;
    hooks.onClick(x, y);
  });
  window.addEventListener('blur', () => input.keys.clear());
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// Handle one click for the current phase. Returns nothing; calls hooks.
export function handleClick(state, x, y) {
  if (state.phase === 'title') {
    state.phase = 'playing';
    return;
  }
  if (state.phase !== 'playing') return;
  if (inRect(x, y, scanButtonRect())) {
    state.wantScan = true;
    return;
  }
  if (state.canDock && inRect(x, y, dockButtonRect())) {
    state.wantDock = true;
    return;
  }
  const w = screenToWorld(state.cam, x, y);
  const hit = bodyAt(state.world, w.x, w.y);
  if (hit) {
    state.ship.navTarget = { kind: hit.kind, body: hit.body };
    state.toast = { text: `Course set: ${hit.body.name}`, until: state.clock + 3 };
  } else {
    // Clicking empty space clears the course.
    state.ship.navTarget = null;
  }
}

export function handleKey(state, code, actions) {
  if (code === 'KeyM') {
    actions.toggleMute();
    return;
  }
  if (code === 'KeyR' && state.phase !== 'title') {
    actions.restart();
    return;
  }
  if (state.phase === 'title' && (code === 'Enter' || code === 'Space')) {
    state.phase = 'playing';
    return;
  }
  if (state.phase !== 'playing') return;
  if (code === 'KeyE') state.wantScan = true;
  if (code === 'KeyF') state.wantDock = true;
}
