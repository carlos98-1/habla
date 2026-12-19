// The lesson runner: renders each exercise, checks answers, gives coaching feedback, and records progress.
import { ITEMS, FILLS, TIPS, UNITS, unitById, nodeById } from './course.js';
import { S, save, today, myToday, streak, maybeEarnFreeze } from './store.js';
import { review, seed } from './srs.js';
import { check, display, hintsOf, stripHints, esc, speechScore, expand, norm } from './text.js';
import { speak, listen, unlockAudio, stopSpeaking, sttAvailable } from './speech.js';
import { sfx } from './sound.js';
import { ruffles, rufflesSays } from './mascot.js';
import { I } from './icons.js';
import { gradeFor, tileWords, placementQuestions } from './session.js';
import { checkAchievements } from './achievements.js';

const GRADED = new Set(['en2es', 'es2en', 'listen', 'speak', 'fill']);
const PRAISE = ['¡Muy bien!', '¡Perfecto!', '¡Genial!', '¡Eso es!', '¡Excelente!', '¡Bravo!', '¡Fenomenal!'];
const ACCENT_KEYS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

const extra = (id, lang) => ((S.extra || {})[id] || {})[lang] || [];
const withExtra = (spec, id, lang) => [spec, ...extra(id, lang)].join('|');

let st = null, root = null, keyHandler = null;

export function runSession(session, { onExit } = {}) {
  unlockAudio(); sfx.unlock();
  st = {
    ...session, queue: [...session.queue], i: 0, done: 0, first: {}, right: 0, wrong: 0, combo: 0, best: 0,
    start: Date.now(), wasNew: {}, onExit, phase: 'answer', result: null, perUnit: {}, passedUnits: [], newIds: [],
  };
  if (session.kind === 'placement') st.queue = placementQuestions(0), st.unitCursor = 0;
  root = document.createElement('div');
  root.className = 'lesson';
  document.body.appendChild(root);
  document.body.style.overflow = 'hidden';
  keyHandler = onKey;
  window.addEventListener('keydown', keyHandler);
  render();
}

function close(finished) {
  stopSpeaking();
  if (st && st.rec) try { st.rec.abort(); } catch (e) { /* ignore */ }
  window.removeEventListener('keydown', keyHandler);
  root.remove();
  document.body.style.overflow = '';
  const cb = st.onExit; st = null;
  cb && cb(finished);
}

const cur = () => st.queue[st.i];
// Test hook (only with ?debug in the URL).
if (location.search.includes('debug')) window.__habla = { cur: () => st && cur(), st: () => st };
const entryOf = (e) => ITEMS[e.id] || FILLS[e.id];

// ---------------- Rendering ----------------
function render() {
  const e = cur();
  if (!e) return finish();
  st.phase = 'answer'; st.result = null; st.answer = null; st.sel = null;
  const pct = Math.round((st.done / (st.done + st.queue.length - st.i)) * 100);
  root.innerHTML = `
    <div class="lesson-top">
      <button class="icon-btn" data-act="quit" aria-label="Close lesson">${I.x}</button>
      <div class="progress" role="progressbar" aria-valuenow="${pct}"><i style="width:${Math.max(4, pct)}%"></i></div>
      <div class="combo ${st.combo >= 3 ? '' : 'hidden'}" title="Answers in a row">${I.flame}${st.combo}</div>
    </div>
    <div class="lesson-body">${body(e)}</div>
    <div class="lesson-foot"><div class="feedback-slot"></div><div class="inner">${foot(e)}</div></div>`;
  wire(e);
}

function foot(e) {
  if (e.type === 'tip') return `<button class="btn block" data-act="next">Got it</button>`;
  if (e.type === 'intro') return `<button class="btn block" data-act="next">Continue</button>`;
  const skip = st.kind === 'placement' ? `<button class="btn ghost skip" data-act="dunno">I don't know</button>`
    : e.type === 'speak' ? `<button class="btn ghost skip" data-act="nospeak">Can't speak</button>`
    : e.type === 'listen' ? `<button class="btn ghost skip" data-act="nolisten">Can't listen</button>` : '';
  return `${skip}<button class="btn block" data-act="check" disabled>Check</button>`;
}

function speakerBtn(text, slow = false, cls = '') {
  return `<button class="speaker ${slow ? 'slow' : ''} ${cls}" data-say="${esc(text)}" ${slow ? 'data-slow="1"' : ''} aria-label="${slow ? 'Play slowly' : 'Play audio'}">${slow ? I.turtle : I.speaker}</button>`;
}
const accentRow = () => `<div class="accents">${ACCENT_KEYS.map((k) => `<button data-key="${k}" tabindex="-1">${k}</button>`).join('')}</div>`;
const hintChips = (s) => hintsOf(s).map((h) => `<span class="hint-chip">${esc(h)}</span>`).join('');

function body(e) {
  const it = entryOf(e);
  switch (e.type) {
    case 'tip': {
      const t = TIPS[e.id];
      return `<div class="ex-tag">${I.book} Grammar tip</div>
        <div style="margin:14px 0">${rufflesSays("Here's the <i>why</i> before we practise.", 'think', 70)}</div>
        <div class="tip-card"><h2>${esc(t.title)}</h2>${t.html}</div>`;
    }
    case 'intro': {
      const es = display(it.es);
      return `<div class="ex-tag new">${I.sparkle} New ${it.kind === 'word' ? 'word' : 'phrase'}</div>
        <div class="intro-card">
          ${ruffles('wow', 92, 'bob')}
          <div class="row" style="justify-content:center">${speakerBtn(es)}${speakerBtn(es, true)}</div>
          <div class="big-es">${esc(stripHints(es))}</div>
          <div class="en">${esc(display(it.en))}</div>
          ${it.note ? `<div class="note-box">${esc(it.note)}</div>` : ''}
        </div>`;
    }
    case 'pick': {
      const en = display(it.en);
      return `<h1 class="ex-title">Which one means “${esc(stripHints(en))}”? ${hintChips(en)}</h1>
        <div class="choices">${e.options.map((o, k) => `<button class="choice" data-choice="${esc(o)}"><span class="k">${k + 1}</span>${esc(o)}</button>`).join('')}</div>`;
    }
    case 'bank': {
      const en = display(it.en);
      return `<h1 class="ex-title">Build this in Spanish</h1>
        ${rufflesSays(`${esc(stripHints(en))} ${hintChips(en)}`, 'happy', 64)}
        <div class="bank-answer" aria-label="Your answer"></div>
        <div class="bank-pool">${e.tiles.map((w, k) => `<button class="tile" data-tile="${k}">${esc(w)}</button>`).join('')}</div>`;
    }
    case 'en2es': {
      const en = display(it.en);
      return `<h1 class="ex-title">Write this in Spanish</h1>
        ${rufflesSays(`${esc(stripHints(en))} ${hintChips(en)}`, 'happy', 64)}
        <textarea class="answer-input" lang="es" placeholder="Type in Spanish" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>
        ${accentRow()}`;
    }
    case 'es2en': {
      const es = display(it.es);
      return `<h1 class="ex-title">Write this in English</h1>
        <div class="prompt">${speakerBtn(es)}<div class="text">${esc(stripHints(es))}</div></div>
        <textarea class="answer-input" lang="en" placeholder="Type in English" autocapitalize="sentences" autocomplete="off" autocorrect="on" spellcheck="true"></textarea>`;
    }
    case 'listen': {
      const es = display(it.es);
      return `<h1 class="ex-title">Type what you hear</h1>
        <div class="row" style="justify-content:center;margin:8px 0 22px">${speakerBtn(es, false, 'big')}${speakerBtn(es, true)}</div>
        <textarea class="answer-input" lang="es" placeholder="Type in Spanish" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>
        ${accentRow()}`;
    }
    case 'speak': {
      const es = display(it.es);
      return `<h1 class="ex-title">Say this out loud</h1>
        <div class="prompt">${speakerBtn(es)}<div class="text">${esc(stripHints(es))}<div class="muted" style="font-size:15px;font-weight:500">${esc(display(it.en))}</div></div></div>
        <button class="mic" data-act="mic" aria-label="Start speaking">${I.mic}</button>
        <div class="heard" aria-live="polite">Tap the mic and speak</div>`;
    }
    case 'fill': {
      const [a, b] = it.s.split('___');
      return `<h1 class="ex-title">Fill in the blank</h1>
        <div class="fill-sentence">${esc(a)}<input class="answer-input inline" lang="es" style="width:${Math.max(4, expand(it.a)[0].length + 2)}ch" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Missing word">${esc(b)}
        ${it.h ? `<span class="hint-chip">${esc(it.h)}</span>` : ''}</div>
        <p class="muted" style="margin-top:10px">${esc(it.en)}</p>
        ${accentRow()}`;
    }
  }
  return '';
}

function wire(e) {
  const it = entryOf(e);
  const checkBtn = root.querySelector('[data-act="check"]');
  const input = root.querySelector('.answer-input');
  const setReady = (ok) => { if (checkBtn) checkBtn.disabled = !ok; };

  root.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', () => speak(b.dataset.say, { slow: !!b.dataset.slow })));
  root.querySelector('[data-act="quit"]').addEventListener('click', confirmQuit);
  root.querySelectorAll('[data-act="next"]').forEach((b) => b.addEventListener('click', advance));
  if (checkBtn) checkBtn.addEventListener('click', () => submit());
  const dunno = root.querySelector('[data-act="dunno"]');
  if (dunno) dunno.addEventListener('click', () => submit(true));
  const nospeak = root.querySelector('[data-act="nospeak"]');
  if (nospeak) nospeak.addEventListener('click', () => skipSpeaking());
  const nolisten = root.querySelector('[data-act="nolisten"]');
  if (nolisten) nolisten.addEventListener('click', () => skipListening());

  if (input) {
    input.addEventListener('input', () => { st.answer = input.value; setReady(input.value.trim().length > 0); });
    input.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); if (st.phase === 'answer' && input.value.trim()) submit(); } });
    root.querySelectorAll('[data-key]').forEach((b) => b.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      const s = input.selectionStart ?? input.value.length, en = input.selectionEnd ?? s;
      input.value = input.value.slice(0, s) + b.dataset.key + input.value.slice(en);
      input.setSelectionRange(s + 1, s + 1); input.focus();
      input.dispatchEvent(new Event('input'));
    }));
    setTimeout(() => input.focus({ preventScroll: true }), e.type === 'listen' ? 0 : 50);
  }

  if (e.type === 'intro' || e.type === 'listen') { if (S.autoplay || e.type === 'listen') setTimeout(() => speak(display(it.es)), 250); }
  if (e.type === 'tip') { S.seenTips[e.id] = Date.now(); }

  if (e.type === 'pick') {
    root.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => {
      if (st.phase !== 'answer') return;
      root.querySelectorAll('.choice').forEach((x) => x.classList.toggle('sel', x === b));
      st.answer = b.dataset.choice; setReady(true); speak(b.dataset.choice); sfx.tap();
    }));
  }
  if (e.type === 'bank') {
    const ans = root.querySelector('.bank-answer');
    st.order = [];
    const redraw = () => {
      ans.innerHTML = st.order.map((k) => `<button class="tile" data-back="${k}">${esc(e.tiles[k])}</button>`).join('');
      root.querySelectorAll('.bank-pool .tile').forEach((t) => t.classList.toggle('used', st.order.includes(+t.dataset.tile)));
      ans.querySelectorAll('[data-back]').forEach((t) => t.addEventListener('click', () => {
        if (st.phase !== 'answer') return;
        st.order = st.order.filter((k) => k !== +t.dataset.back); sfx.tap(); redraw();
      }));
      st.answer = st.order.map((k) => e.tiles[k]).join(' ');
      setReady(st.order.length > 0);
    };
    root.querySelectorAll('.bank-pool .tile').forEach((t) => t.addEventListener('click', () => {
      if (st.phase !== 'answer') return;
      st.order.push(+t.dataset.tile); sfx.tap(); redraw();
    }));
    redraw();
  }
  if (e.type === 'speak') wireSpeak(e, it);
}

function wireSpeak(e, it) {
  const mic = root.querySelector('.mic'), heard = root.querySelector('.heard');
  if (!sttAvailable()) { heard.textContent = 'Speech recognition isn’t available in this browser.'; return; }
  mic.addEventListener('click', () => {
    if (st.phase !== 'answer') return;
    if (st.rec) { try { st.rec.stop(); } catch (er) { /* ignore */ } return; }
    let alts = [];
    st.rec = listen({
      onstart: () => { mic.classList.add('live'); heard.textContent = 'Listening…'; },
      onresult: (a) => { alts = a; heard.textContent = `“${a[0]}”`; },
      onerror: (err) => {
        mic.classList.remove('live'); st.rec = null;
        heard.textContent = err === 'not-allowed' || err === 'service-not-allowed'
          ? 'Microphone or speech recognition is blocked. Allow it in Settings, or tap “Can’t speak now”.'
          : err === 'no-speech' ? 'I didn’t hear anything. Tap the mic and try again.' : `Couldn’t listen (${err}). Try again.`;
      },
      onend: () => {
        mic.classList.remove('live'); st.rec = null;
        if (!alts.length || st.phase !== 'answer') return;
        const r = speechScore(alts, it.es);
        st.speech = r;
        submit(false, r.score >= 0.72);
      },
    });
  });
}

// ---------------- Checking ----------------
function submit(dontKnow = false, speechOk = null) {
  const e = cur(); if (!e || st.phase !== 'answer') return;
  const it = entryOf(e);
  let res;
  if (dontKnow) res = { ok: false, kind: 'wrong', best: e.type === 'fill' ? expand(it.a)[0] : display(it.es), notes: [] };
  else if (e.type === 'pick') res = { ok: st.answer === display(it.es), kind: 'perfect', best: display(it.es), notes: [] };
  else if (e.type === 'speak') {
    res = { ok: speechOk, kind: speechOk ? 'perfect' : 'wrong', best: display(it.es), notes: [], heard: st.speech && st.speech.heard };
    if (!speechOk) res.notes.push(`I heard: “${esc(st.speech ? st.speech.heard : '')}”. Listen and try again later in this lesson.`);
  } else if (e.type === 'fill') res = check(st.answer || '', withExtra(it.a, e.id, 'es'), 'es', S);
  else if (e.type === 'es2en') res = check(st.answer || '', withExtra(it.en, e.id, 'en'), 'en', S);
  else res = check(st.answer || '', withExtra(it.es, e.id, 'es'), 'es', S);
  st.result = res; st.phase = 'feedback';

  const graded = GRADED.has(e.type);
  if (graded && !(e.id in st.first)) {
    st.first[e.id] = res.ok;
    if (!(e.id in st.wasNew)) st.wasNew[e.id] = !S.cards[e.id];
  }
  if (res.ok) {
    st.combo++; st.best = Math.max(st.best, st.combo);
    if (graded) st.right++;
    if (e.type === 'speak') S.counts.speak++;
    if (e.type === 'listen') S.counts.listen++;
    sfx.good(); if (st.combo > 0 && st.combo % 5 === 0) setTimeout(sfx.combo, 250);
  } else {
    st.combo = 0;
    if (graded) st.wrong++;
    sfx.bad();
    if (!st.noRequeue && st.kind !== 'placement') {
      // It comes back later in this session: mistakes are for learning, not punishment.
      const again = { ...e, key: Math.random().toString(36).slice(2), retry: true };
      if (again.type === 'bank') again.tiles = [...e.tiles];
      const pos = Math.min(st.queue.length, st.i + 3 + Math.floor(Math.random() * 3));
      st.queue.splice(pos, 0, again);
    }
  }
  if (st.kind === 'placement') trackPlacement(e, res.ok);
  showFeedback(e, it, res, dontKnow);
}

function showFeedback(e, it, res, dontKnow) {
  const foot = root.querySelector('.lesson-foot');
  foot.classList.add(res.ok ? 'good' : 'bad');
  root.querySelectorAll('textarea, input, .tile, .choice').forEach((x) => { x.disabled = true; });
  if (e.type === 'pick') root.querySelectorAll('.choice').forEach((b) => {
    if (b.dataset.choice === display(it.es)) b.classList.add('right'); else if (b.classList.contains('sel')) b.classList.add('wrong');
  });
  const r = root.querySelector('.ruffles'); if (r) r.classList.add(res.ok ? 'jump' : 'shake');

  const title = res.ok ? (res.kind === 'perfect' ? pick(PRAISE) : 'Correct, nearly perfect') : dontKnow ? 'Here’s the answer' : 'Not quite';
  const icon = res.ok ? I.check : I.x;
  let ans = '';
  const bestDisplay = e.type === 'fill' ? it.s.replace('___', `<b>${esc(res.best)}</b>`) : esc(stripHints(res.best));
  if (!res.ok) {
    ans = `<div class="ans"><span class="muted">Correct answer:</span> ${bestDisplay}</div>`;
    // Show where it went wrong (only useful when part of the answer was right).
    if (res.diff && st.answer && e.type !== 'fill' && res.diff.some((d) => d.op === 'same'))
      ans += `<div class="ans diff"><span class="muted">Your answer:</span> ${res.diff.map((d) => `<span class="${d.op}">${esc(d.w)}</span>`).join(' ')}</div>`;
  } else if (res.kind !== 'perfect' || (e.type === 'es2en' && norm(res.best, 'en') !== norm(st.answer, 'en'))) {
    ans = `<div class="ans"><span class="muted">${res.kind === 'perfect' ? 'Also correct:' : 'Correct spelling:'}</span> ${bestDisplay}</div>`;
  }
  if (e.type === 'es2en' || e.type === 'en2es' || e.type === 'bank') {
    if (res.ok && e.type !== 'es2en') ans += `<div class="ans muted">${esc(stripHints(display(it.en)))}</div>`;
    if (!res.ok && e.type === 'en2es') ans += '';
  }
  const notes = (res.notes || []).map((n) => `<div class="note">${n}</div>`).join('');
  const why = e.type === 'fill' && it.why ? `<div class="why">${I.book2.replace('<svg', '<svg width="20" height="20" style="flex:none;margin-top:2px"')}<span><b>Why?</b> ${esc(it.why)}</span></div>` : '';
  const comeBack = !res.ok && !st.noRequeue && st.kind !== 'placement' ? `<div class="note">No problem. You'll see this again before the lesson ends.</div>` : '';
  const override = !res.ok && !dontKnow && st.answer && ['en2es', 'es2en', 'fill', 'listen'].includes(e.type)
    ? `<button data-act="override">My answer was correct</button>` : '';
  const replay = ['en2es', 'es2en', 'listen', 'speak', 'bank', 'pick'].includes(e.type) && ITEMS[e.id] ? `<button data-act="hear">Hear it again</button>` : '';

  root.querySelector('.feedback-slot').innerHTML = `<div class="feedback ${res.ok ? 'good' : 'bad'}">
    <h3>${icon.replace('<svg', '<svg width="26" height="26"')}${title}</h3>${ans}${notes}${why}${comeBack}
    <div class="actions">${replay}${override}</div></div>`;
  root.querySelector('.lesson-foot .inner').innerHTML = `<button class="btn block ${res.ok ? 'good' : 'bad'}" data-act="next">Continue</button>`;
  root.querySelector('[data-act="next"]').addEventListener('click', advance);
  const ov = root.querySelector('[data-act="override"]');
  if (ov) ov.addEventListener('click', () => overrideCorrect(e));
  const hr = root.querySelector('[data-act="hear"]');
  if (hr) hr.addEventListener('click', () => speak(display(it.es)));
  const combo = root.querySelector('.combo');
  if (combo) { combo.classList.toggle('hidden', st.combo < 3); combo.innerHTML = `${I.flame}${st.combo}`; if (st.combo >= 3) combo.classList.add('pop'); }
  // Speak the correct Spanish so you hear it either way (not on listening, which you just heard).
  if (ITEMS[e.id] && ['en2es', 'bank', 'pick'].includes(e.type) && S.autoplay) speak(display(it.es));
  root.querySelector('[data-act="next"]').focus({ preventScroll: true });
}

// The learner insists they were right: accept it now and in future (fixes gaps in the answer list).
function overrideCorrect(e) {
  const lang = e.type === 'es2en' ? 'en' : 'es';
  S.extra = S.extra || {};
  S.extra[e.id] = S.extra[e.id] || { es: [], en: [] };
  const clean = st.answer.replace(/[[\]|/]/g, ' ').trim();
  if (clean) S.extra[e.id][lang].push(clean);
  if (st.first[e.id] === false) { st.first[e.id] = true; st.right++; st.wrong--; }
  // Remove the queued retry.
  const k = st.queue.findIndex((x, n) => n > st.i && x.id === e.id && x.retry);
  if (k > 0) st.queue.splice(k, 1);
  save();
  toastIn('Got it. I’ll accept that answer from now on.');
  advance();
}

function advance() {
  const e = cur();
  if (e && e.type !== 'tip' && e.type !== 'intro' && st.phase !== 'feedback' && GRADED.has(e.type)) return;
  stopSpeaking();
  st.done++; st.i++;
  render();
}

function skipSpeaking() {
  S.speakPausedUntil = Date.now() + 60 * 60 * 1000; save();
  const e = cur();
  st.queue = st.queue.map((x, n) => (n >= st.i && x.type === 'speak' ? { ...x, type: 'en2es' } : x));
  toastIn('Speaking paused for an hour.');
  if (st.kind === 'speak') { st.queue = st.queue.slice(0, st.i); }
  render(e);
}
function skipListening() {
  st.queue = st.queue.map((x, n) => (n >= st.i && x.type === 'listen' ? { ...x, type: 'es2en' } : x));
  if (st.kind === 'listen') { st.queue = st.queue.slice(0, st.i); }
  toastIn('Listening skipped for this session.');
  render();
}

function trackPlacement(e, ok) {
  const u = e.unit;
  const p = st.perUnit[u] = st.perUnit[u] || { n: 0, ok: 0 };
  p.n++; if (ok) p.ok++;
  if (p.n === 3) {
    if (p.ok >= 2) {
      st.passedUnits.push(u);
      st.unitCursor++;
      st.queue.push(...placementQuestions(st.unitCursor));
    }
  }
}

function confirmQuit() {
  if (st.kind === 'placement' && st.passedUnits.length) return finish();
  const progress = st.done > 2;
  if (!progress || confirm('Quit this lesson? Your progress in it will be lost.')) close(false);
}

function onKey(ev) {
  if (!st) return;
  if (ev.key === 'Escape') { confirmQuit(); return; }
  const inField = /TEXTAREA|INPUT/.test(document.activeElement && document.activeElement.tagName);
  if (ev.key === 'Enter' && !inField) {
    const b = root.querySelector('[data-act="next"]') || root.querySelector('[data-act="check"]:not(:disabled)') || root.querySelector('[data-act="again"]');
    if (b) { ev.preventDefault(); b.click(); }
  }
  if (!inField && st.phase === 'answer' && /^[1-9]$/.test(ev.key)) {
    const n = +ev.key - 1;
    const c = root.querySelectorAll('.choice')[n] || root.querySelectorAll('.bank-pool .tile:not(.used)')[n];
    if (c) c.click();
  }
}

// ---------------- Finishing ----------------
function finish() {
  const now = Date.now();
  const secs = Math.round((now - st.start) / 1000);
  const graded = Object.keys(st.first);
  const firstRight = graded.filter((id) => st.first[id]).length;
  const acc = graded.length ? firstRight / graded.length : 1;
  let xp = 0, title = 'Lesson complete!', sub = '', mood = 'cheer', passed = true, extraHtml = '';

  if (st.kind === 'placement') return finishPlacement(secs);
  if (st.kind === 'test') {
    passed = acc >= (st.pass || 0.8);
    const u = unitById(st.unit);
    if (passed) {
      S.tested[u.id] = now;
      for (const id of [...u.itemIds, ...u.fillIds]) if (!S.cards[id]) S.cards[id] = seed(now);
      for (const n of u.nodes) if (!S.done[n.id]) S.done[n.id] = { at: now, acc: 1, tested: true };
      xp = 20; title = 'Unit unlocked!'; sub = `You tested out of “${esc(u.title)}”. Those words are now in your reviews so they stay fresh.`;
    } else {
      xp = 5; mood = 'calm'; title = 'Not this time'; sub = `You got ${Math.round(acc * 100)}%. You need 80%. Do the lessons, it'll click.`;
    }
  }
  for (const id of graded) {
    const wasNew = st.wasNew[id];
    if (st.kind === 'test' && wasNew && !passed) continue;
    if (st.kind === 'test' && wasNew && passed) continue; // seeded above
    S.cards[id] = review(S.cards[id], gradeFor(st.first[id], wasNew), now);
    if (!wasNew) S.counts.reviews++;
  }
  if (st.kind === 'lesson') {
    const prev = S.done[st.node];
    S.done[st.node] = { at: now, acc: Math.max(acc, prev ? prev.acc || 0 : 0) };
    xp = 10 + (acc === 1 ? 5 : 0);
    if (acc === 1) S.counts.perfect++;
    title = acc === 1 ? '¡Perfecto!' : 'Lesson complete!';
  } else if (st.kind !== 'test') {
    xp = 10; title = 'Practice complete!';
    if (!graded.length) { xp = 0; title = 'All done'; }
  }

  const wasAlive = today().sessions > 0;
  const d = myToday();
  d.xp += xp; d.secs += secs; d.right += firstRight; d.total += graded.length; d.sessions++;
  save(); // updates the all-device day totals used by streaks
  S._justStudied = true;
  const earned = maybeEarnFreeze();
  const ach = checkAchievements();
  delete S._justStudied;
  save();

  const newWords = graded.filter((id) => st.wasNew[id] && ITEMS[id]).map((id) => stripHints(display(ITEMS[id].es)));
  if (newWords.length && passed && st.kind === 'lesson') extraHtml += `<div class="muted" style="font-size:14px;font-weight:700">NEW IN YOUR MEMORY BANK</div><div class="word-chips">${newWords.map((w) => `<span>${esc(w)}</span>`).join('')}</div>`;
  if (!wasAlive) extraHtml += `<div class="note" style="font-weight:700;color:var(--accent-ink)">${I.flame.replace('<svg', '<svg width="20" height="20" style="vertical-align:-4px"')} ${streak()} day streak!</div>`;
  if (earned) extraHtml += `<div class="note" style="color:var(--teal);font-weight:700">You earned a streak freeze. It protects your streak if you miss a day.</div>`;
  for (const a of ach) extraHtml += `<div class="note" style="color:#B98226;font-weight:800">${I.trophy.replace('<svg', '<svg width="20" height="20" style="vertical-align:-4px"')} Achievement: ${esc(a.name)}</div>`;

  endScreen({ title, sub, mood, xp, acc, secs, extraHtml, celebrate: passed && xp > 0 });
}

function finishPlacement(secs) {
  const now = Date.now();
  for (const uid of st.passedUnits) {
    const u = unitById(uid);
    S.tested[uid] = now;
    for (const id of [...u.itemIds, ...u.fillIds]) if (!S.cards[id]) S.cards[id] = seed(now);
    for (const n of u.nodes) if (!S.done[n.id]) S.done[n.id] = { at: now, acc: 1, tested: true };
  }
  S.placed = true; save();
  const next = UNITS[st.passedUnits.length];
  const title = st.passedUnits.length ? `You placed into Unit ${st.passedUnits.length + 1}` : 'Let’s start at the beginning';
  const sub = st.passedUnits.length
    ? `You already know ${st.passedUnits.length} unit${st.passedUnits.length > 1 ? 's' : ''}. ${next ? `Next up: <b>${esc(next.title)}</b>.` : 'You know everything here. ¡Increíble!'} The skipped material goes into your reviews, so gaps get caught.`
    : 'Unit 1 is a quick refresher, so you’ll fly through what you know.';
  endScreen({ title, sub, mood: st.passedUnits.length ? 'cheer' : 'happy', xp: 0, acc: null, secs, extraHtml: '', celebrate: st.passedUnits.length > 0 });
}

function endScreen({ title, sub, mood, xp, acc, secs, extraHtml, celebrate }) {
  if (celebrate) { sfx.done(); confetti(); }
  const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
  root.innerHTML = `<div class="lesson-body"><div class="end">
    ${ruffles(mood, 150, celebrate ? 'jump' : 'bob')}
    <h1>${title}</h1>${sub ? `<p class="muted" style="max-width:440px">${sub}</p>` : ''}
    <div class="stat-row">
      ${xp ? `<div class="stat-box" style="--c:var(--gold)"><div class="lbl">Total XP</div><div class="val">${I.bolt}${xp}</div></div>` : ''}
      ${acc !== null ? `<div class="stat-box" style="--c:var(--good)"><div class="lbl">${acc === 1 ? 'Amazing' : 'Accuracy'}</div><div class="val">${I.target}${Math.round(acc * 100)}%</div></div>` : ''}
      <div class="stat-box" style="--c:var(--teal)"><div class="lbl">Time</div><div class="val">${I.clock}${mm}:${ss}</div></div>
    </div>
    ${extraHtml}
  </div></div>
  <div class="lesson-foot"><div class="inner"><button class="btn block" data-act="done">Continue</button></div></div>`;
  const b = root.querySelector('[data-act="done"]');
  b.addEventListener('click', () => close(true));
  st.phase = 'end';
  setTimeout(() => b.focus({ preventScroll: true }), 50);
  // Enter on end screen
  root.querySelector('[data-act="done"]').setAttribute('data-act', 'next');
}

function confetti() {
  const box = document.createElement('div'); box.className = 'confetti';
  const colors = ['#E8743B', '#E3A93C', '#3E9B63', '#3A8A8A', '#F2A878', '#8A5CC4'];
  for (let i = 0; i < 80; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
    p.style.animationDelay = Math.random() * 0.4 + 's';
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.appendChild(p);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 4000);
}

export function toastIn(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}
