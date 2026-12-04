// audio.js — synthesized WebAudio sounds, no audio files: a soft blip for a
// scan, a rising chime for a discovery, a low thud for docking. Mute with M.
let ctx = null;
let muted = false;

function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function scanBlip() {
  tone(660, 0.12, 'sine', 0.06);
  tone(990, 0.18, 'sine', 0.05, 0.09);
}

export function discoveryChime() {
  tone(523, 0.25, 'triangle', 0.09);
  tone(659, 0.25, 'triangle', 0.09, 0.12);
  tone(784, 0.4, 'triangle', 0.09, 0.24);
}

export function dockThud() {
  tone(140, 0.3, 'sine', 0.12);
  tone(90, 0.4, 'sine', 0.1, 0.08);
}

export function thrustTick() {
  tone(220, 0.05, 'square', 0.015);
}
