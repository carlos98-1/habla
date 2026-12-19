// Tiny synthesised sound effects (no audio files needed).
import { S } from './store.js';

let ctx;
function ac() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, start, dur, type = 'sine', vol = 0.18) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  const t = c.currentTime + start;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
export const sfx = {
  unlock() { ac(); },
  good() { if (!S.sfx) return; tone(784, 0, 0.12, 'triangle'); tone(1175, 0.08, 0.22, 'triangle'); },
  bad() { if (!S.sfx) return; tone(220, 0, 0.16, 'sine', 0.14); tone(185, 0.1, 0.22, 'sine', 0.12); },
  tap() { if (!S.sfx) return; tone(660, 0, 0.05, 'sine', 0.06); },
  done() { if (!S.sfx) return; [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.16)); },
  combo() { if (!S.sfx) return; tone(988, 0, 0.08, 'triangle', 0.12); tone(1319, 0.06, 0.14, 'triangle', 0.12); },
};
