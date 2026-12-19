// Builds exercise queues for lessons and practice, and turns answers into spaced-repetition grades.
import { UNITS, NODES, ITEMS, FILLS, TIPS, unitById, isItem } from './course.js';
import { S } from './store.js';
import { retrievability } from './srs.js';
import { sttAvailable } from './speech.js';
import { display, tokens, shuffle, stripHints, norm } from './text.js';

const learned = () => Object.keys(S.cards).filter((id) => ITEMS[id] || FILLS[id]);
export const speakingOk = () => S.speakOn && sttAvailable() && Date.now() > (S.speakPausedUntil || 0);

function hardType(item, avoid) {
  if (!isItem(item.id)) return 'fill';
  const opts = [['en2es', 3], ['es2en', 2]];
  if (S.listenOn) opts.push(['listen', 2]);
  if (speakingOk() && item.kind === 'phrase') opts.push(['speak', 1.4]);
  const pool = opts.filter(([t]) => t !== avoid);
  let r = Math.random() * pool.reduce((a, [, w]) => a + w, 0);
  for (const [t, w] of pool) { if ((r -= w) <= 0) return t; }
  return pool[0][0];
}
const ex = (type, id, extra = {}) => ({ type, id, key: Math.random().toString(36).slice(2), ...extra });
const hard = (id, avoid) => ex(hardType(ITEMS[id] || FILLS[id], avoid), id);

// Warm-up: tap-based recognition for brand-new items.
function warm(id) {
  const it = ITEMS[id];
  return it.kind === 'word' ? ex('pick', id, { options: pickOptions(id) }) : ex('bank', id, { tiles: bankTiles(id) });
}
function pickOptions(id) {
  const it = ITEMS[id];
  const u = unitById(it.unit);
  let pool = u.itemIds.filter((x) => x !== id && ITEMS[x].kind === 'word');
  if (pool.length < 2) pool = Object.keys(ITEMS).filter((x) => x !== id && ITEMS[x].kind === 'word');
  const others = shuffle(pool).slice(0, 2).map((x) => display(ITEMS[x].es));
  return shuffle([display(it.es), ...others]);
}
export function tileWords(spec) {
  return display(spec).replace(/[¿¡?!.,;:]/g, '').split(/\s+/).filter(Boolean);
}
function bankTiles(id) {
  const it = ITEMS[id];
  const answer = tileWords(it.es);
  const lower = new Set(answer.map((w) => w.toLowerCase()));
  const u = unitById(it.unit);
  const extra = shuffle(u.itemIds.filter((x) => x !== id).flatMap((x) => tileWords(ITEMS[x].es)))
    .filter((w) => !lower.has(w.toLowerCase()) && (lower.add(w.toLowerCase()), true)).slice(0, Math.min(4, Math.max(2, Math.ceil(answer.length / 2))));
  return shuffle([...answer, ...extra]);
}

// Due reviews from earlier material, most-forgotten first.
function dueReviews(n, exclude = new Set()) {
  const now = Date.now();
  return learned().filter((id) => !exclude.has(id) && S.cards[id].due <= now)
    .sort((a, b) => retrievability(S.cards[a], now) - retrievability(S.cards[b], now)).slice(0, n);
}

export function buildLesson(node) {
  const q = [];
  if (node.tip && TIPS[node.tip]) q.push(ex('tip', node.tip));
  const fresh = node.items.filter((id) => !S.cards[id]);
  const known = node.items.filter((id) => S.cards[id]);
  // Teach in pairs: intro → warm-up for two items, then recall the first.
  const first = {};
  const recall = (id) => { const e = hard(id, null); first[id] = e.type; q.push(e); };
  fresh.forEach((id, i) => {
    q.push(ex('intro', id), warm(id));
    if (i % 2 === 1) { recall(fresh[i - 1]); recall(id); }
  });
  if (fresh.length % 2 === 1) recall(fresh[fresh.length - 1]);
  // Second, different-style recall for every new item, mixed with grammar and old reviews.
  const mix = fresh.map((id) => hard(id, first[id]));
  known.forEach((id) => mix.push(hard(id, null), hard(id, null)));
  node.fills.forEach((id) => mix.push(ex('fill', id)));
  const exclude = new Set([...node.items, ...node.fills]);
  dueReviews(fresh.length ? 2 : 4, exclude).forEach((id) => mix.push(hard(id, null)));
  q.push(...shuffle(mix));
  return { kind: 'lesson', node: node.id, queue: q };
}

export function buildPractice(kind) {
  const now = Date.now();
  let ids = [], q = [];
  const all = learned();
  if (kind === 'review') {
    ids = dueReviews(12);
    if (ids.length < 6) ids = [...ids, ...all.filter((id) => !ids.includes(id))
      .sort((a, b) => retrievability(S.cards[a], now) - retrievability(S.cards[b], now)).slice(0, 10 - ids.length)];
    q = ids.map((id) => hard(id, null));
  } else if (kind === 'mistakes') {
    ids = all.filter((id) => (S.cards[id].wrong || 0) > 0)
      .sort((a, b) => (S.cards[b].lastWrong || 0) - (S.cards[a].lastWrong || 0)).slice(0, 10);
    q = ids.map((id) => hard(id, null));
  } else if (kind === 'listen') {
    ids = shuffle(all.filter((id) => ITEMS[id])).slice(0, 10);
    q = ids.map((id) => ex('listen', id));
  } else if (kind === 'speak') {
    ids = shuffle(all.filter((id) => ITEMS[id] && ITEMS[id].kind === 'phrase')).slice(0, 8);
    q = ids.map((id) => ex('speak', id));
  } else if (kind === 'grammar') {
    ids = shuffle(all.filter((id) => FILLS[id])).slice(0, 10);
    q = ids.map((id) => ex('fill', id));
  }
  return { kind, queue: q };
}

// Test out of a unit: 10 recall questions, need 8.
export function buildUnitTest(unitId) {
  const u = unitById(unitId);
  const pool = shuffle([...u.itemIds.filter((id) => ITEMS[id].kind === 'phrase'), ...u.fillIds]).slice(0, 7);
  const words = shuffle(u.itemIds.filter((id) => ITEMS[id].kind === 'word')).slice(0, 10 - pool.length);
  const q = shuffle([...pool, ...words]).map((id) => ex(FILLS[id] ? 'fill' : 'en2es', id));
  return { kind: 'test', unit: unitId, queue: q, noRequeue: true, pass: 0.8 };
}

// Placement: 3 questions per unit until you miss two in a unit.
export function placementQuestions(unitIndex) {
  const u = UNITS[unitIndex];
  if (!u) return [];
  const phrases = shuffle(u.itemIds.filter((id) => ITEMS[id].kind === 'phrase')).slice(0, 2);
  const extra = shuffle([...u.fillIds, ...u.itemIds.filter((id) => !phrases.includes(id))]).slice(0, 3 - phrases.length);
  return shuffle([...phrases, ...extra]).map((id) => ex(FILLS[id] ? 'fill' : 'en2es', id, { unit: u.id }));
}

// SRS grade from the first attempt at each item in a session.
export function gradeFor(firstOk, wasNew, kinds) {
  if (wasNew) return firstOk ? 3 : 2;
  return firstOk ? 3 : 1;
}

export const answerSpec = (e) => {
  const it = ITEMS[e.id], f = FILLS[e.id];
  if (f) return { spec: f.a, lang: 'es' };
  if (e.type === 'es2en') return { spec: it.en, lang: 'en' };
  return { spec: it.es, lang: 'es' };
};
export { stripHints, tokens, norm };
