// Progress storage (localStorage), streaks, achievements bookkeeping, and backup export/import/merge.

const KEY = 'habla.v1';
export const dayKey = (t = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d + n).getTime()); };

const DEFAULTS = () => ({
  v: 1, created: Date.now(), updated: Date.now(), onboarded: false, name: '',
  goal: 20, accent: 'es-ES', voice: '', rate: 1, speakOn: true, listenOn: true, sfx: true, autoplay: true,
  strictAccents: false, theme: 'auto', speakPausedUntil: 0,
  done: {},       // lessonId → { at, acc }
  tested: {},     // unitId → ts (tested out)
  cards: {},      // itemId → FSRS card
  days: {},       // 'YYYY-MM-DD' → { xp, secs, right, total, sessions }
  frozen: [],     // days covered by a streak freeze
  freezes: 1, freezeMilestones: [],
  ach: {},        // achievementId → ts
  counts: { speak: 0, listen: 0, reviews: 0, perfect: 0 },
  seenTips: {},
  deviceId: Math.random().toString(36).slice(2, 10),
  parts: {},      // 'YYYY-MM-DD' → deviceId → { xp, secs, right, total, sessions } (days = sum of parts)
  extra: {},      // itemId → answers the learner taught Habla to accept
  sync: null,     // { gistId, token, last } (this device only, never exported)
});
const FIELDS = ['xp', 'secs', 'right', 'total', 'sessions'];

// Older saves only had S.days: treat that as this device's share.
function migrate(st) {
  if (st && Object.keys(st.days || {}).length && !Object.keys(st.parts || {}).length)
    for (const [k, d] of Object.entries(st.days)) st.parts[k] = { [st.deviceId]: { ...d } };
  return st;
}
function recomputeDays() {
  const days = {};
  for (const [k, devs] of Object.entries(S.parts)) {
    const sum = { xp: 0, secs: 0, right: 0, total: 0, sessions: 0 };
    for (const d of Object.values(devs)) for (const f of FIELDS) sum[f] += d[f] || 0;
    days[k] = sum;
  }
  S.days = days;
}

export let S = migrate(loadLocal()) || DEFAULTS();

// Progress is written to BOTH localStorage and IndexedDB. Safari Home Screen / Dock web apps can drop
// recent localStorage writes when the app is closed; IndexedDB transactions are committed to disk.
function loadLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS(), ...JSON.parse(raw) };
  } catch (e) { console.warn('load failed', e); }
  return null;
}
let dbp = null;
function db() {
  if (!dbp) dbp = new Promise((res, rej) => {
    if (!('indexedDB' in window)) return rej(new Error('no idb'));
    const r = indexedDB.open('habla', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function idbGet() {
  const d = await db();
  return new Promise((res, rej) => { const q = d.transaction('kv').objectStore('kv').get(KEY); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
}
async function idbSet(json) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction('kv', 'readwrite', { durability: 'strict' });
    t.objectStore('kv').put(json, KEY);
    t.oncomplete = () => res(); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });
}
export let lastSaved = 0;
// Call once at startup: picks whichever copy is newest.
export async function init() {
  try {
    const raw = await Promise.race([idbGet(), new Promise((r) => setTimeout(() => r(null), 1500))]);
    if (raw) {
      const fromDb = migrate({ ...DEFAULTS(), ...JSON.parse(raw) });
      const local = loadLocal();
      if (!local || (fromDb.updated || 0) > (local.updated || 0)) S = fromDb;
    }
  } catch (e) { console.warn('idb load failed', e); }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* ignore */ }
  // Re-save so both stores hold the same, newest copy.
  if (S.onboarded) write();
}
function write() {
  const json = JSON.stringify(S);
  try { localStorage.setItem(KEY, json); } catch (e) { console.warn('save failed', e); }
  idbSet(json).then(() => { lastSaved = Date.now(); }).catch((e) => console.warn('idb save failed', e));
}
export function save() { S.updated = Date.now(); recomputeDays(); write(); }
// Flush when the app is hidden or closed (iOS rarely fires unload).
const flush = () => { if (S.onboarded) write(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
window.addEventListener('pagehide', flush);
export function reset() { S = DEFAULTS(); save(); }

// Today's totals across all devices (read only).
export function today() {
  return S.days[dayKey()] || { xp: 0, secs: 0, right: 0, total: 0, sessions: 0 };
}
// This device's share of today (the one to add to). Call save() afterwards.
export function myToday() {
  const k = dayKey();
  S.parts[k] = S.parts[k] || {};
  return (S.parts[k][S.deviceId] = S.parts[k][S.deviceId] || { xp: 0, secs: 0, right: 0, total: 0, sessions: 0 });
}

// Streak: consecutive days with a session (or a freeze), ending today or yesterday.
export function streak() {
  const t = dayKey();
  const active = (k) => (S.days[k] && S.days[k].sessions > 0) || S.frozen.includes(k);
  let k = active(t) ? t : addDays(t, -1), n = 0;
  while (active(k)) { n++; k = addDays(k, -1); }
  return n;
}
export const streakAlive = () => { const d = S.days[dayKey()]; return !!(d && d.sessions > 0); };

// On launch: spend freezes to cover missed days (only if the streak would otherwise break).
export function applyFreezes() {
  const keys = Object.keys(S.days).filter((k) => S.days[k].sessions > 0).sort();
  if (!keys.length) return 0;
  const last = keys[keys.length - 1], t = dayKey();
  const gap = [];
  for (let k = addDays(last, 1); k < t; k = addDays(k, 1)) if (!S.frozen.includes(k)) gap.push(k);
  if (!gap.length || gap.length > S.freezes) return 0;
  S.frozen.push(...gap); S.freezes -= gap.length; save();
  return gap.length;
}

// Earn a freeze every 7-day milestone (max 2 held).
export function maybeEarnFreeze() {
  const s = streak();
  if (s > 0 && s % 7 === 0 && !S.freezeMilestones.includes(dayKey())) {
    S.freezeMilestones.push(dayKey());
    if (S.freezes < 2) { S.freezes++; return true; }
  }
  return false;
}

export function totalXP() { return Object.values(S.days).reduce((a, d) => a + (d.xp || 0), 0); }

// ---------- Backup ----------
export function exportJSON() { const { sync, ...rest } = S; return JSON.stringify({ app: 'habla', ...rest }); }

async function gz(str) {
  if (!('CompressionStream' in window)) return null;
  const cs = new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'));
  return new Uint8Array(await new Response(cs).arrayBuffer());
}
async function gunzip(bytes) {
  const ds = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(ds).text();
}
const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function exportCode() {
  const json = exportJSON();
  const z = await gz(json);
  return z ? 'HABLA1:' + b64(z) : 'HABLA0:' + btoa(unescape(encodeURIComponent(json)));
}
export async function parseBackup(text) {
  text = text.trim();
  let json;
  if (text.startsWith('HABLA1:')) json = await gunzip(unb64(text.slice(7).replace(/\s/g, '')));
  else if (text.startsWith('HABLA0:')) json = decodeURIComponent(escape(atob(text.slice(7).replace(/\s/g, ''))));
  else json = text;
  const data = JSON.parse(json);
  if (data.app !== 'habla' || !data.cards) throw new Error('This doesn\'t look like a Habla backup.');
  return data;
}

// Merge another device's progress into this one: newest review wins per card, days take the max of each field.
export function merge(other) {
  const o = { ...DEFAULTS(), ...other };
  for (const [id, c] of Object.entries(o.cards)) {
    const mine = S.cards[id];
    if (!mine || (c.last || 0) > (mine.last || 0)) S.cards[id] = c;
  }
  migrate(o);
  // Each device's daily numbers only grow, so take the max per device, then sum across devices.
  for (const [k, devs] of Object.entries(o.parts)) {
    S.parts[k] = S.parts[k] || {};
    for (const [dev, d] of Object.entries(devs)) {
      const m = S.parts[k][dev] || {};
      S.parts[k][dev] = Object.fromEntries(FIELDS.map((f) => [f, Math.max(m[f] || 0, d[f] || 0)]));
    }
  }
  for (const [id, langs] of Object.entries(o.extra || {})) {
    const m = S.extra[id] = S.extra[id] || { es: [], en: [] };
    for (const l of ['es', 'en']) m[l] = [...new Set([...(m[l] || []), ...((langs || {})[l] || [])])];
  }
  for (const [id, v] of Object.entries(o.done)) if (!S.done[id] || (v.acc || 0) > (S.done[id].acc || 0)) S.done[id] = v;
  Object.assign(S.tested, o.tested);
  for (const [id, t] of Object.entries(o.ach)) if (!S.ach[id]) S.ach[id] = t;
  S.frozen = [...new Set([...S.frozen, ...o.frozen])];
  S.freezeMilestones = [...new Set([...S.freezeMilestones, ...o.freezeMilestones])];
  S.freezes = Math.max(S.freezes, o.freezes);
  for (const f of Object.keys(S.counts)) S.counts[f] = Math.max(S.counts[f] || 0, (o.counts || {})[f] || 0);
  Object.assign(S.seenTips, o.seenTips);
  if (!S.name && o.name) S.name = o.name;
  S.onboarded = S.onboarded || o.onboarded;
  save();
}
export function replaceWith(other) {
  const keep = { deviceId: S.deviceId, sync: S.sync };
  S = migrate({ ...DEFAULTS(), ...other, ...keep }); delete S.app; save();
}
// Did the other copy contain anything this device doesn't have yet? (used to decide whether to re-render)
export const fingerprint = () => `${Object.keys(S.cards).length}:${Object.values(S.cards).reduce((a, c) => a + (c.last || 0), 0)}:${JSON.stringify(S.days[dayKey()] || {})}`;
