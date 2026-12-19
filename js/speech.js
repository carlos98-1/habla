// Text-to-speech (built-in Safari voices) and speech recognition for speaking exercises.
import { S } from './store.js';
import { stripHints } from './text.js';

const synth = window.speechSynthesis;
let voices = [];
function loadVoices() { voices = synth ? synth.getVoices().filter((v) => /^es([-_]|$)/i.test(v.lang)) : []; }
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

export const ttsAvailable = () => !!synth;
export function spanishVoices() { loadVoices(); return voices; }

// Prefer the user's chosen voice, then their accent region, then high-quality Apple voices.
function pickVoice() {
  loadVoices();
  if (S.voice) { const v = voices.find((x) => x.voiceURI === S.voice); if (v) return v; }
  const region = S.accent === 'es-ES' ? /es[-_]ES/i : /es[-_](MX|US|419|AR|CO|CL)/i;
  const pool = voices.filter((v) => region.test(v.lang));
  const list = pool.length ? pool : voices;
  const score = (v) => (/(premium|enhanced|siri)/i.test(v.name) ? 3 : 0) + (/(mónica|monica|paulina|marisol|jorge|juan)/i.test(v.name) ? 1 : 0) + (v.localService ? 1 : 0);
  return [...list].sort((a, b) => score(b) - score(a))[0] || null;
}

let unlocked = false;
// iOS needs the first utterance inside a user gesture.
export function unlockAudio() {
  if (unlocked || !synth) return;
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); unlocked = true; } catch (e) { /* ignore */ }
}

export function speak(text, { slow = false, onend } = {}) {
  if (!synth) { onend && onend(); return; }
  synth.cancel();
  const u = new SpeechSynthesisUtterance(stripHints(text));
  const v = pickVoice();
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = S.accent;
  u.rate = (slow ? 0.6 : 0.95) * (S.rate || 1);
  u.onend = () => onend && onend();
  u.onerror = () => onend && onend();
  // Safari sometimes drops an utterance spoken right after cancel(); a tick fixes it.
  setTimeout(() => synth.speak(u), 30);
}
export const stopSpeaking = () => synth && synth.cancel();

// ---------- Speech recognition ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const sttAvailable = () => !!SR;

export function listen({ onresult, onerror, onend, onstart }) {
  if (!SR) { onerror && onerror('unsupported'); return null; }
  stopSpeaking();
  const r = new SR();
  r.lang = S.accent === 'es-ES' ? 'es-ES' : 'es-MX';
  r.interimResults = true;
  r.maxAlternatives = 5;
  r.continuous = false;
  let final = false;
  r.onstart = () => onstart && onstart();
  r.onresult = (e) => {
    const res = e.results[e.results.length - 1];
    const alts = Array.from(res).map((a) => a.transcript);
    if (res.isFinal) final = true;
    onresult && onresult(alts, res.isFinal);
  };
  r.onerror = (e) => onerror && onerror(e.error || 'error');
  r.onend = () => onend && onend(final);
  try { r.start(); } catch (e) { onerror && onerror('start-failed'); return null; }
  return r;
}
