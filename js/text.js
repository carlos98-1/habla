// Text handling: answer-string expansion, normalisation, and forgiving-but-honest answer checking.

const PRONOUNS = ['yo', 'tú', 'tu', 'él', 'ella', 'nosotros', 'nosotras', 'vosotros', 'vosotras', 'ellos', 'ellas', 'usted', 'ustedes'];
const ARTICLES = ['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas'];

const CONTRACTIONS = {
  "i'm": 'i am', "you're": 'you are', "he's": 'he is', "she's": 'she is', "it's": 'it is', "we're": 'we are',
  "they're": 'they are', "that's": 'that is', "what's": 'what is', "where's": 'where is', "who's": 'who is',
  "how's": 'how is', "there's": 'there is', "let's": 'let us', "don't": 'do not', "doesn't": 'does not',
  "didn't": 'did not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not',
  "can't": 'cannot', "won't": 'will not', "haven't": 'have not', "hasn't": 'has not', "couldn't": 'could not',
  "shouldn't": 'should not', "wouldn't": 'would not', "i'll": 'i will', "you'll": 'you will', "he'll": 'he will',
  "she'll": 'she will', "we'll": 'we will', "they'll": 'they will', "it'll": 'it will', "i've": 'i have',
  "you've": 'you have', "we've": 'we have', "they've": 'they have', "i'd": 'i would', "you'd": 'you would',
  "mustn't": 'must not', "needn't": 'need not',
};

const NUM_ES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce',
  'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós',
  'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const TENS_ES = { 3: 'treinta', 4: 'cuarenta', 5: 'cincuenta', 6: 'sesenta', 7: 'setenta', 8: 'ochenta', 9: 'noventa' };
export function numToEs(n) {
  if (n < 30) return NUM_ES[n];
  if (n === 100) return 'cien';
  if (n > 100) return String(n);
  const t = Math.floor(n / 10), u = n % 10;
  return u ? `${TENS_ES[t]} y ${NUM_ES[u]}` : TENS_ES[t];
}

// "[a/b] c|d" → ["a c", "b c", "d"]. First result is canonical.
export function expand(spec) {
  const out = [];
  for (const alt of splitTop(spec)) {
    for (const s of expandBrackets(alt.trim())) {
      const clean = s.replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();
      if (clean && !out.includes(clean)) out.push(clean);
      if (out.length > 400) return out;
    }
  }
  return out;
}
function splitTop(spec) {
  const parts = []; let depth = 0, cur = '';
  for (const ch of spec) {
    if (ch === '[') depth++;
    if (ch === ']') depth--;
    if (ch === '|' && depth === 0) { parts.push(cur); cur = ''; } else cur += ch;
  }
  parts.push(cur);
  return parts;
}
function expandBrackets(s) {
  const i = s.indexOf('[');
  if (i < 0) return [s];
  const j = s.indexOf(']', i);
  if (j < 0) return [s.replace('[', '')];
  const opts = s.slice(i + 1, j).split('/');
  const rest = expandBrackets(s.slice(j + 1));
  const res = [];
  for (const o of opts) for (const r of rest) res.push(s.slice(0, i) + o + r);
  return res;
}

// Display form (first expansion) with hints kept.
export const display = (spec) => expand(spec)[0] || '';
// Hints in parentheses, e.g. "(informal)".
export const hintsOf = (s) => (s.match(/\(([^)]*)\)/g) || []).map((h) => h.slice(1, -1));
export const stripHints = (s) => s.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();

export const stripAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function norm(s, lang) {
  let t = stripHints(String(s)).toLowerCase().replace(/[’‘`´]/g, "'");
  if (lang === 'en') {
    t = stripAccents(t);
    t = t.replace(/[a-z]+'[a-z]+/g, (w) => CONTRACTIONS[w] || w);
    t = t.replace(/\bcan not\b/g, 'cannot').replace(/\bthank you\b/g, 'thanks').replace(/\bokay\b/g, 'ok');
  }
  t = t.replace(/[-–—/]/g, ' ').replace(/[^\p{L}\p{N}\s]/gu, '');
  return t.replace(/\s+/g, ' ').trim();
}
export const tokens = (s, lang) => norm(s, lang).split(' ').filter(Boolean);

export function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  // Optimal string alignment distance (a swapped pair of letters counts as one typo).
  const d = Array.from({ length: m + 1 }, (_, i) => { const r = new Array(n + 1).fill(0); r[0] = i; return r; });
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[m][n];
}

// Word-level LCS diff → [{w, op:'same'|'del'|'add'}]: 'del' = in expected but missing, 'add' = extra from user.
export function diff(expected, actual) {
  const a = expected, b = actual, m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--)
    dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) { out.push({ w: a[i], op: 'same' }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) out.push({ w: a[i++], op: 'del' });
    else out.push({ w: b[j++], op: 'add' });
  }
  while (i < m) out.push({ w: a[i++], op: 'del' });
  while (j < n) out.push({ w: b[j++], op: 'add' });
  return out;
}

// Vocabulary sets (filled by course.js) so a "typo" that is really another word is caught.
export const VOCAB = { es: new Set(), en: new Set() };
export function addVocab(lang, spec) {
  for (const s of expand(spec)) for (const t of tokens(s, lang)) VOCAB[lang].add(t);
}
export function finaliseVocab() {
  VOCAB.esBare = new Map();
  for (const w of VOCAB.es) {
    const b = stripAccents(w);
    if (!VOCAB.esBare.has(b)) VOCAB.esBare.set(b, new Set());
    VOCAB.esBare.get(b).add(w);
  }
}

const commonPrefix = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
// Verb forms told apart only by a final stressed vowel: hablo/habló, hable/hablé, comio/comió.
function tenseAccent(w, uw) {
  const acc = /[áéíóú]$/;
  if (!(acc.test(w) || acc.test(uw)) || Math.max(w.length, uw.length) < 5) return false;
  return stripAccents(w) === stripAccents(uw);
}

// Candidate answers for a spec; for Spanish, subject pronouns become optional.
export function candidates(spec, lang) {
  const list = expand(spec);
  if (lang !== 'es') return list;
  const out = [...list];
  for (const c of list) {
    const m = c.match(/^([¿¡]?)(\S+)\s+(.*)$/);
    if (m && PRONOUNS.includes(m[2].toLowerCase())) {
      const rest = m[3];
      out.push(m[1] + rest.charAt(0).toUpperCase() + rest.slice(1));
    }
  }
  return out;
}

/**
 * Check a typed answer.
 * returns { ok, kind: 'perfect'|'accent'|'typo'|'wrong', best, diff, notes[] }
 */
export function check(input, spec, lang, opts = {}) {
  const strict = !!opts.strictAccents;
  const cands = candidates(spec, lang);
  const u = norm(input, lang);
  const uT = u.split(' ').filter(Boolean);
  const res = { ok: false, kind: 'wrong', best: cands[0], diff: null, notes: [] };
  if (!u) { res.diff = diff(tokens(cands[0], lang), []); return res; }

  for (const c of cands) if (norm(c, lang) === u) return { ...res, ok: true, kind: 'perfect', best: c };

  // Accent-only differences (Spanish).
  if (lang === 'es') {
    for (const c of cands) {
      const n = norm(c, lang);
      if (stripAccents(n) !== stripAccents(u)) continue;
      const cT = n.split(' '), notes = [];
      let meaningful = false;
      cT.forEach((w, i) => {
        const uw = uT[i];
        if (uw === w) return;
        if (tenseAccent(w, uw)) { meaningful = true; notes.push(`<b>${uw}</b> and <b>${w}</b> are different verb forms. Here the accent changes the meaning (e.g. hablo = I speak, habló = he spoke).`); }
        else if (VOCAB.es.has(uw) && uw !== w) notes.push(`Careful: <b>${uw}</b> and <b>${w}</b> are different words. The accent matters here.`);
        else notes.push(w.includes('ñ') && !uw.includes('ñ') ? `Watch the ñ: <b>${w}</b> (n and ñ are different letters)` : `Watch the accent: <b>${w}</b>`);
      });
      if (meaningful || strict) return { ...res, best: c, diff: diff(cT, uT), notes };
      return { ...res, ok: true, kind: 'accent', best: c, notes };
    }
  }

  // Small typos, unless the "typo" is itself a real word (e.g. hablo vs habla).
  for (const c of cands) {
    const cT = tokens(c, lang);
    if (cT.length !== uT.length) continue;
    let fine = true; const notes = [];
    for (let i = 0; i < cT.length && fine; i++) {
      const w = cT[i], uw = uT[i];
      if (w === uw) continue;
      const bw = stripAccents(w), bu = stripAccents(uw);
      const d = lev(bw, bu);
      const allowance = bw.length >= 8 ? 2 : bw.length >= 4 ? 1 : 0;
      // In Spanish, a different ending is grammar (hablo/habla, alto/alta), not a typo.
      const endingSwap = lang === 'es' && commonPrefix(bw, bu) >= Math.min(bw.length, bu.length) - 2 && bw.slice(-2) !== bu.slice(-2);
      const isOtherWord = endingSwap || (lang === 'es' ? (VOCAB.esBare && VOCAB.esBare.has(bu) && !VOCAB.esBare.get(bu).has(w)) || VOCAB.es.has(uw) : VOCAB.en.has(uw));
      if (d === 0 && lang === 'es') { if (strict) fine = false; else notes.push(`Watch the accent: <b>${w}</b>`); continue; }
      if (d > allowance || isOtherWord) fine = false;
      else notes.push(`Small typo: <b>${w}</b>`);
    }
    if (fine) return { ...res, ok: true, kind: 'typo', best: c, notes };
  }

  // Wrong: find closest candidate for feedback.
  let best = cands[0], bestD = Infinity;
  for (const c of cands) { const d = lev(norm(c, lang), u); if (d < bestD) { bestD = d; best = c; } }
  const bT = tokens(best, lang);
  res.best = best; res.diff = diff(bT, uT);

  // Specific coaching.
  if (lang === 'es') {
    if (ARTICLES.includes(bT[0]) && bT.slice(1).join(' ') === u) res.notes.push(`Include the article: it tells you the gender. <b>${bT[0]}</b> ${bT.slice(1).join(' ')}`);
    else if (ARTICLES.includes(bT[0]) && ARTICLES.includes(uT[0]) && bT[0] !== uT[0] && bT.slice(1).join(' ') === uT.slice(1).join(' '))
      res.notes.push(`Right word, wrong article: it's <b>${bT[0]}</b> ${bT.slice(1).join(' ')}`);
  }
  return res;
}

// Speech: compare recognised transcript(s) with target; tolerant of accents and numerals.
export function speechScore(transcripts, spec) {
  const targets = candidates(spec, 'es').map((c) => stripAccents(norm(c, 'es')).split(' '));
  let best = { score: 0, heard: transcripts[0] || '', diff: [] };
  for (const raw of transcripts) {
    const said = stripAccents(norm(String(raw).replace(/\d+/g, (d) => numToEs(+d)), 'es')).split(' ').filter(Boolean);
    for (const t of targets) {
      const df = diff(t, said);
      // fuzzy: count near-misses on long words as half-right
      let same = 0;
      const dels = df.filter((x) => x.op === 'del').map((x) => x.w), adds = df.filter((x) => x.op === 'add').map((x) => x.w);
      same = df.filter((x) => x.op === 'same').length;
      for (const d of dels) { const k = adds.findIndex((a) => lev(a, d) <= (d.length > 5 ? 2 : 1)); if (k >= 0) { same += 0.8; adds.splice(k, 1); } }
      const score = same / Math.max(t.length, said.length * 0.85);
      if (score > best.score) best = { score: Math.min(1, score), heard: raw, diff: df };
    }
  }
  return best;
}

export function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
