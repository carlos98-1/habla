// Habla: app shell, routing and screens.
import { UNITS, NODES, ITEMS, FILLS, TIPS, unitById, nodeById } from './course.js';
import { S, save, init, lastSaved, reset, streak, streakAlive, applyFreezes, today, totalXP, dayKey, exportJSON, exportCode, parseBackup, merge, replaceWith } from './store.js';
import { retrievability, mastered } from './srs.js';
import { display, stripHints, esc } from './text.js';
import { speak, spanishVoices, unlockAudio, sttAvailable, ttsAvailable } from './speech.js';
import { ruffles, rufflesSays, faceSVG } from './mascot.js';
import { I } from './icons.js';
import { buildLesson, buildPractice, buildUnitTest, speakingOk } from './session.js';
import { runSession, toastIn } from './lesson.js';
import { ACH } from './achievements.js';
import { connect, disconnect, syncNow, isConnected, connectCode, TOKEN_URL } from './sync.js';

const app = document.getElementById('app');
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const isStandalone = () => window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// ---------- Derived progress ----------
const nodeDone = (n) => !!S.done[n.id];
const unitDone = (u) => !!S.tested[u.id] || u.nodes.every(nodeDone);
const frontier = () => { const n = NODES.find((x) => !nodeDone(x)); return n ? n.index : NODES.length; };
const learnedIds = () => Object.keys(S.cards).filter((id) => ITEMS[id] || FILLS[id]);
const dueIds = () => { const now = Date.now(); return learnedIds().filter((id) => S.cards[id].due <= now); };
function unitStrength(u) {
  const ids = [...u.itemIds, ...u.fillIds].filter((id) => S.cards[id]);
  if (!ids.length) return null;
  return ids.reduce((a, id) => a + retrievability(S.cards[id]), 0) / ids.length;
}

function applyTheme() {
  const t = S.theme === 'auto' ? '' : S.theme;
  if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
}

// ---------- Router ----------
function route() {
  applyTheme();
  if (!S.onboarded) return onboarding();
  const [, page = 'learn', arg] = location.hash.split('/');
  if (!$('.shell')) shell();
  if (route.page !== page) { window.scrollTo(0, 0); route.page = page; }
  const view = $('#view');
  $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.page === page));
  ({ learn: learnView, practice: practiceView, stats: statsView, me: meView }[page] || learnView)(view, arg);
  topbar(); side();
}
window.addEventListener('hashchange', route);

function shell() {
  app.innerHTML = `<div class="shell">
    <nav class="tabs" aria-label="Main">
      <div class="brand">${miniLogo()}habla</div>
      ${tab('learn', 'Learn', I.learn)}${tab('practice', 'Practice', I.practice)}${tab('stats', 'Stats', I.stats)}${tab('me', 'Me', I.me)}
    </nav>
    <div class="main-col">
      <header class="topbar"></header>
      <main class="view" id="view"></main>
    </div>
    <aside class="side"></aside>
  </div>`;
}
const tab = (p, label, icon) => `<a class="tab" href="#/${p}" data-page="${p}">${icon}<span>${label}</span></a>`;
const miniLogo = () => `<svg viewBox="0 0 200 200" width="34" height="34">${faceSVG('happy')}</svg>`;

function goalPct() { return Math.min(100, Math.round((today().xp / S.goal) * 100)); }
function topbar() {
  const tb = $('.topbar'); if (!tb) return;
  const s = streak();
  tb.innerHTML = `<div class="brand">${miniLogo()}habla</div>
    <div class="pills">
      <span class="pill ${streakAlive() ? 'on' : ''}" title="Day streak">${I.flame}${s}</span>
      <span class="pill ice" title="Streak freezes">${I.ice}${S.freezes}</span>
      <a class="pill" href="#/stats" title="Daily goal"><span class="ring small" style="--p:${goalPct()}"><span></span></span>${today().xp}/${S.goal}</a>
    </div>`;
}
function side() {
  const el = $('.side'); if (!el) return;
  const due = dueIds().length;
  el.innerHTML = `
    <div class="card"><div class="row">
      <div class="ring" style="--p:${goalPct()}"><span>${goalPct()}%</span></div>
      <div class="grow"><h3>Daily goal</h3><div class="muted">${today().xp} of ${S.goal} XP today</div></div></div></div>
    <div class="card"><div class="row">
      <span style="color:${streakAlive() ? 'var(--accent)' : 'var(--muted)'};width:40px">${I.flame}</span>
      <div class="grow"><h3>${streak()} day streak</h3><div class="muted">${streakAlive() ? 'Done for today. ¡Bien hecho!' : 'One session keeps it going.'}</div>
      <div class="muted" style="font-size:14px;margin-top:4px">${S.freezes} streak freeze${S.freezes === 1 ? '' : 's'} saved</div></div></div></div>
    ${due ? `<div class="card practice-hero"><div class="grow"><h3>${due} to review</h3><p class="muted" style="margin:0 0 10px">These are fading from memory. A quick review locks them in.</p>
      <button class="btn small" data-go="review">Review now</button></div></div>` : ''}
    <div class="card">${rufflesSays(tipOfDay(), 'happy', 56)}</div>`;
  $$('[data-go="review"]', el).forEach((b) => b.addEventListener('click', () => start(buildPractice('review'))));
}
function tipOfDay() {
  const tips = ['Say answers out loud as you type them. It doubles the memory hooks.', 'Mistakes aren’t punished here. They’re how the app learns what to show you.',
    'Little and often beats cramming. Five minutes a day is plenty.', 'Tap “My answer was correct” if Habla misses a valid answer. I’ll remember it.',
    'The Guidebook on each unit explains the grammar any time you need it.', '¡Ánimo! You’re doing better than you think.'];
  return tips[new Date().getDate() % tips.length];
}

function start(session, after) {
  if (!session.queue.length && session.kind !== 'placement') { toastIn('Nothing to practise here yet. Do a lesson first!'); return; }
  runSession(session, { onExit: () => { route(); after && after(); syncAndRefresh(); } });
}

// ---------- Learn ----------
const OFFS = [0, 52, 78, 52, 0, -52, -78, -52];
function learnView(view) {
  const fr = frontier();
  const due = dueIds().length;
  let html = '';
  if (!isStandalone()) html += installCard();
  if (due >= 5) html += `<div class="card practice-hero" style="margin-bottom:18px"><div>${ruffles('think', 64, 'bob')}</div><div class="grow">
      <h3>${due} words are fading</h3><p class="muted" style="margin:0 0 10px">Review them now, right before you'd forget. That's when practice works best.</p>
      <button class="btn small" data-go="review">Review · 2 min</button></div></div>`;
  let k = 0;
  for (const u of UNITS) {
    const first = u.nodes[0].index;
    const reached = first <= fr || unitDone(u);
    const done = unitDone(u);
    const str = unitStrength(u);
    html += `<section class="unit" id="${u.id}">
      <div class="unit-head ${done ? 'done' : reached ? '' : 'locked'}">
        <div class="grow">
          <div class="kicker">Unit ${u.index + 1} · ${esc(u.es)}</div>
          <h2>${esc(u.title)}</h2><p>${esc(u.blurb)}</p>
          ${str !== null ? `<div class="strength" title="Average memory strength"><span>Memory</span><span class="bar"><i style="width:${Math.round(str * 100)}%"></i></span><span>${Math.round(str * 100)}%</span></div>` : ''}
        </div>
        <button class="guide-btn" data-guide="${u.id}" aria-label="Open guidebook">${I.book}</button>
      </div>
      <div class="path">`;
    for (const n of u.nodes) {
      const state = nodeDone(n) ? 'done' : n.index === fr ? 'current' : n.index < fr ? 'done' : 'locked';
      const off = OFFS[k++ % OFFS.length];
      html += `<div class="node-wrap" style="transform:translateX(${off}px)">
        ${state === 'current' ? `<div class="start-tag">START</div>` : ''}
        <button class="node ${state}" data-node="${n.id}" aria-label="${esc(n.title)}">${state === 'done' ? I.check : state === 'locked' ? I.lock : I.star}</button>
        ${state === 'current' ? `<div class="path-mascot" style="top:-4px;${off > 0 ? 'right:100px' : 'left:100px'}">${ruffles('happy', 84, 'bob')}</div>` : ''}
      </div>`;
    }
    const tstate = done ? 'done' : reached && u.nodes.every(nodeDone) ? 'current' : 'locked';
    const off = OFFS[k++ % OFFS.length];
    html += `<div class="node-wrap" style="transform:translateX(${off}px)"><button class="node test ${tstate}" data-test="${u.id}" aria-label="Unit review">${I.trophy}</button></div>`;
    html += `</div></section>`;
  }
  html += `<div style="text-align:center;padding:20px">${ruffles('calm', 90)}<p class="muted">More units coming soon.</p></div>`;
  view.innerHTML = html;

  $$('[data-go="review"]', view).forEach((b) => b.addEventListener('click', () => start(buildPractice('review'))));
  $$('[data-guide]', view).forEach((b) => b.addEventListener('click', () => guidebook(unitById(b.dataset.guide))));
  $$('[data-node]', view).forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); nodePopover(b, nodeById(b.dataset.node)); }));
  $$('[data-test]', view).forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); testPopover(b, unitById(b.dataset.test)); }));
  $$('[data-install]', view).forEach((b) => b.addEventListener('click', installHelp));
  // Scroll the current lesson into view.
  const curNode = $('.node.current', view);
  if (curNode && learnView.scrolledTo !== fr) { learnView.scrolledTo = fr; setTimeout(() => curNode.scrollIntoView({ block: 'center' }), 60); }
}

function closePopovers() { $$('.popover').forEach((p) => p.remove()); $$('.node-wrap.raised').forEach((w) => w.classList.remove('raised')); }
document.addEventListener('click', (e) => { if (!e.target.closest('.popover')) closePopovers(); });

function nodePopover(btn, n) {
  closePopovers();
  const fr = frontier();
  const done = nodeDone(n) || n.index < fr;
  const locked = !done && n.index > fr;
  const fresh = n.items.filter((id) => !S.cards[id]).length;
  const u = unitById(n.unit);
  const pos = u.nodes.indexOf(n) + 1;
  const p = document.createElement('div');
  p.className = `popover ${locked ? 'locked' : done ? 'done' : ''}`;
  p.innerHTML = `<h3>${esc(n.title)}${n.parts > 1 ? ` · Part ${n.part}` : ''}</h3>
    <p>${locked ? 'Finish the lessons before this one, or test out of the unit with the trophy.' : done ? `Lesson ${pos} of ${u.nodes.length}. Replay it to strengthen these words.` : `Lesson ${pos} of ${u.nodes.length} · ${fresh} new ${fresh === 1 ? 'item' : 'items'}${n.fills.length ? ' + grammar' : ''}`}</p>
    <button class="btn block" ${locked ? 'disabled' : ''}>${locked ? 'Locked' : done ? 'Practise again +10 XP' : 'Start +10 XP'}</button>`;
  btn.parentElement.appendChild(p); btn.parentElement.classList.add('raised');
  const b = $('button', p);
  if (!locked) b.addEventListener('click', () => { closePopovers(); start(buildLesson(n)); });
}
function testPopover(btn, u) {
  closePopovers();
  const done = unitDone(u);
  const p = document.createElement('div');
  p.className = `popover ${done ? 'done' : ''}`;
  const allLessons = u.nodes.every(nodeDone);
  p.innerHTML = `<h3>${done ? 'Unit review' : allLessons ? 'Unit checkpoint' : 'Jump ahead?'}</h3>
    <p>${done ? 'A 10-question challenge on this whole unit.' : allLessons ? 'Prove it: 10 questions, 80% to pass.' : `Already know “${esc(u.title)}”? Score 80% on 10 questions to skip it. No penalty if you don’t.`}</p>
    <button class="btn block">${done ? 'Start review' : allLessons ? 'Start checkpoint' : 'Test out'}</button>`;
  btn.parentElement.appendChild(p); btn.parentElement.classList.add('raised');
  $('button', p).addEventListener('click', () => { closePopovers(); start(buildUnitTest(u.id)); });
}

function sheet(html, onMount) {
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet" role="dialog">${html}</div>`;
  bg.addEventListener('click', (e) => { if (e.target === bg) bg.remove(); });
  document.body.appendChild(bg);
  $$('[data-close]', bg).forEach((b) => b.addEventListener('click', () => bg.remove()));
  onMount && onMount(bg);
  return bg;
}

function guidebook(u) {
  const tips = (u.tips || []).map((t) => `<div class="tip-card" style="margin-bottom:14px"><h2>${esc(t.title)}</h2>${t.html}</div>`).join('');
  const words = u.itemIds.map((id) => wordRow(id)).join('');
  sheet(`<div class="row" style="margin-bottom:12px"><div class="grow"><div class="muted" style="font-weight:800;font-size:13px;letter-spacing:.08em">UNIT ${u.index + 1} GUIDEBOOK</div><h2>${esc(u.title)}</h2></div>
    <button class="icon-btn" data-close aria-label="Close">${I.x}</button></div>
    ${tips}<div class="section-title">Key phrases</div><div class="card words">${words}</div>`, wireWordRows);
}
function wordRow(id) {
  const it = ITEMS[id]; const c = S.cards[id];
  const r = c ? retrievability(c) : 0;
  return `<button class="word-row" data-say="${esc(display(it.es))}">
    <span style="color:var(--teal);width:22px;flex:none">${I.speaker}</span>
    <span class="grow"><span class="w">${esc(stripHints(display(it.es)))}</span><br><span class="m">${esc(display(it.en))}</span></span>
    ${c ? `<span class="meter" title="Memory ${Math.round(r * 100)}%"><i style="width:${Math.round(r * 100)}%"></i></span>` : '<span class="muted" style="font-size:12px">new</span>'}</button>`;
}
function wireWordRows(el) { $$('[data-say]', el).forEach((b) => b.addEventListener('click', () => { unlockAudio(); speak(b.dataset.say); })); }

function installCard() {
  if (S.hideInstall) return '';
  return `<div class="card" style="margin-bottom:18px"><div class="row"><div>${ruffles('wow', 56)}</div><div class="grow">
    <h3>Install Habla</h3><p class="muted" style="margin:0">Add it to your ${isIOS() ? 'Home Screen' : 'Dock'} for full-screen, offline learning.</p></div>
    <button class="btn small ghost" data-install>How</button></div></div>`;
}
function installHelp() {
  const steps = isIOS()
    ? '<ol><li>Tap the <b>Share</b> button in Safari (square with an arrow).</li><li>Scroll and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Habla now opens full-screen, like an app, and works offline.</li></ol>'
    : '<ol><li>In Safari on your Mac, open the <b>File</b> menu (or the Share button).</li><li>Choose <b>Add to Dock…</b></li><li>Habla opens in its own window and works offline.</li></ol>';
  sheet(`<div class="row"><h2 class="grow">Install Habla</h2><button class="icon-btn" data-close>${I.x}</button></div>
    <div style="margin:12px 0">${steps}</div><p class="muted">Turn on <b>Me → Sync across devices</b> to keep your Mac and iPhone in step automatically.</p>
    <button class="btn block ghost" data-hide>Don’t show this card again</button>`, (el) => {
    $('[data-hide]', el).addEventListener('click', () => { S.hideInstall = true; save(); el.remove(); route(); });
  });
}

// ---------- Practice ----------
function practiceView(view) {
  const due = dueIds().length;
  const learned = learnedIds();
  const mistakes = learned.filter((id) => (S.cards[id].wrong || 0) > 0).length;
  const phrases = learned.filter((id) => ITEMS[id] && ITEMS[id].kind === 'phrase').length;
  const fills = learned.filter((id) => FILLS[id]).length;
  view.innerHTML = `<h1 class="page-title">Practice</h1>
    <div class="card practice-hero"><div>${ruffles(due ? 'think' : 'happy', 80, 'bob')}</div><div class="grow">
      <h3>Smart review</h3>
      <p class="muted" style="margin:0 0 10px">${due ? `${due} item${due === 1 ? '' : 's'} due. Habla picks what you're closest to forgetting.` : learned.length ? 'Nothing due. You can still strengthen your weakest words.' : 'Finish a lesson and your reviews will appear here.'}</p>
      <button class="btn small" data-p="review" ${learned.length ? '' : 'disabled'}>Start review</button></div></div>
    <div class="section-title">Focused drills</div>
    <div class="tile-grid">
      ${ptile('mistakes', 'Mistakes', `${mistakes} to fix`, I.redo, '--c:var(--bad);--c-soft:var(--bad-soft)', !mistakes)}
      ${ptile('grammar', 'Grammar', `${fills} patterns`, I.book2, '--c:#8A5CC4;--c-soft:color-mix(in srgb,#8A5CC4 14%,transparent)', !fills)}
      ${ptile('listen', 'Listening', 'Type what you hear', I.headphones, '--c:var(--teal);--c-soft:var(--teal-soft)', !learned.length || !ttsAvailable())}
      ${ptile('speak', 'Speaking', sttAvailable() ? 'Say it out loud' : 'Not supported here', I.mic, '--c:var(--accent);--c-soft:var(--accent-soft)', !phrases || !sttAvailable())}
    </div>
    <div class="section-title">Your words (${learned.filter((id) => ITEMS[id]).length})</div>
    <input class="search" placeholder="Search Spanish or English" type="search" aria-label="Search words">
    <div class="card words" id="wordlist"></div>`;
  $$('[data-p]', view).forEach((b) => b.addEventListener('click', () => start(buildPractice(b.dataset.p))));
  const list = $('#wordlist', view);
  const items = learned.filter((id) => ITEMS[id]).sort((a, b) => retrievability(S.cards[a]) - retrievability(S.cards[b]));
  const draw = (q = '') => {
    const ql = q.toLowerCase().trim();
    const rows = items.filter((id) => !ql || (ITEMS[id].es + ' ' + ITEMS[id].en).toLowerCase().includes(ql)).slice(0, 200);
    list.innerHTML = rows.length ? rows.map(wordRow).join('') : `<p class="muted" style="margin:6px">${items.length ? 'No matches.' : 'Words you learn show up here, weakest first, with a memory meter.'}</p>`;
    wireWordRows(list);
  };
  draw();
  $('.search', view).addEventListener('input', (e) => draw(e.target.value));
}
const ptile = (k, t, sub, icon, style, disabled) => `<button class="ptile" data-p="${k}" style="${style}" ${disabled ? 'disabled' : ''}><span class="ic">${icon}</span><b>${t}</b><small>${sub}</small></button>`;

// ---------- Stats ----------
function lastDays(n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) { const t = new Date(); t.setDate(t.getDate() - i); out.push(dayKey(t.getTime())); }
  return out;
}
function statsView(view) {
  const learned = learnedIds().filter((id) => ITEMS[id]);
  const mast = learned.filter((id) => mastered(S.cards[id])).length;
  const week = lastDays(7).map((k) => S.days[k] || { xp: 0, secs: 0, right: 0, total: 0 });
  const acc = week.reduce((a, d) => a + d.total, 0) ? Math.round(week.reduce((a, d) => a + d.right, 0) / week.reduce((a, d) => a + d.total, 0) * 100) : null;
  const mins = Math.round(week.reduce((a, d) => a + d.secs, 0) / 60);
  const now = Date.now(), DAY = 864e5;
  const allL = learnedIds();
  const dueToday = allL.filter((id) => S.cards[id].due <= now + (new Date().setHours(23, 59, 59) - now)).length;
  const dueWeek = allL.filter((id) => S.cards[id].due <= now + 7 * DAY).length;
  // Memory buckets by stability.
  const buckets = [['Learning', (c) => c.s < 3], ['Familiar', (c) => c.s >= 3 && c.s < 10], ['Strong', (c) => c.s >= 10 && c.s < 21], ['Mastered', (c) => c.s >= 21]]
    .map(([l, f]) => [l, allL.filter((id) => f(S.cards[id])).length]);
  const weakest = allL.filter((id) => ITEMS[id] && (S.cards[id].wrong || 0) > 0)
    .sort((a, b) => ((S.cards[b].wrong || 0) - (S.cards[a].wrong || 0)) || (retrievability(S.cards[a]) - retrievability(S.cards[b]))).slice(0, 6);

  view.innerHTML = `<h1 class="page-title">Your progress</h1>
    <div class="kpis">
      ${kpi(I.flame, streak(), 'Day streak', 'var(--accent)')}
      ${kpi(I.bolt, totalXP().toLocaleString(), 'Total XP', 'var(--gold)')}
      ${kpi(I.book2, learned.length, 'Words & phrases', 'var(--teal)')}
      ${kpi(I.brain, mast, 'Mastered', '#8A5CC4')}
      ${kpi(I.target, acc === null ? '–' : acc + '%', 'First-try accuracy (7d)', 'var(--good)')}
      ${kpi(I.clock, mins, 'Minutes this week', 'var(--muted)')}
    </div>
    <div class="section-title">XP this week</div>
    <div class="card chart-wrap" id="xpchart">${xpChart(week, Math.min(600, Math.max(300, (view.clientWidth || 360) - 70)))}</div>
    <div class="section-title">Last 12 weeks</div>
    <div class="card">${heatmap()}<div class="muted heat-info" style="font-size:13px;margin-top:8px;min-height:18px"></div></div>
    <div class="section-title">Memory</div>
    <div class="card">${memoryBar(buckets)}
      <div class="row" style="margin-top:14px;font-size:15px"><span class="grow">Reviews due today</span><b>${dueToday}</b></div>
      <div class="row" style="font-size:15px"><span class="grow">Due in the next 7 days</span><b>${dueWeek}</b></div></div>
    ${weakest.length ? `<div class="section-title">Trickiest for you</div><div class="card words">${weakest.map(wordRow).join('')}</div>
      <button class="btn block ghost" style="margin-top:14px" data-p="mistakes">Practise these</button>` : ''}`;
  wireWordRows(view);
  $$('[data-p]', view).forEach((b) => b.addEventListener('click', () => start(buildPractice(b.dataset.p))));
  wireChartTips(view);
}
const kpi = (icon, v, l, c) => `<div class="kpi"><span class="ic" style="color:${c}">${icon}</span><div><div class="v">${v}</div><div class="l">${l}</div></div></div>`;

function xpChart(week, W = 600) {
  const H = Math.round(W * 0.5), pad = { l: 34, r: 8, t: 14, b: 26 };
  const max = Math.max(S.goal * 1.25, ...week.map((d) => d.xp), 10);
  const step = max > 80 ? 40 : max > 40 ? 20 : 10;
  const top = Math.ceil(max / step) * step;
  const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - v / top);
  const keys = lastDays(7);
  const bw = (W - pad.l - pad.r) / 7;
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  let g = '';
  for (let v = 0; v <= top; v += step) g += `<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
  g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(S.goal)}" y2="${y(S.goal)}" stroke="var(--muted)" stroke-dasharray="4 4" stroke-width="1.5"/><text x="${pad.l + 4}" y="${y(S.goal) - 6}">daily goal</text>`;
  week.forEach((d, i) => {
    const x = pad.l + i * bw + bw * 0.2, w = bw * 0.6, h = Math.max(0, y(0) - y(d.xp));
    const r = Math.min(4, h / 2, w / 2);
    const dt = new Date(keys[i] + 'T12:00');
    const label = dt.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    const path = h > 0 ? `M${x},${y(0)} V${y(d.xp) + r} q0,-${r} ${r},-${r} h${w - 2 * r} q${r},0 ${r},${r} V${y(0)} Z` : '';
    g += `<g data-tip="${label}: ${d.xp} XP" data-x="${(x + w / 2) / W}" data-y="${y(d.xp) / H}">
      <rect class="hit" x="${pad.l + i * bw}" y="${pad.t}" width="${bw}" height="${H - pad.t}"/>
      ${path ? `<path class="bar ${i === 6 ? 'today' : ''}" d="${path}"/>` : ''}
      <text x="${x + w / 2}" y="${H - 6}" text-anchor="middle" ${i === 6 ? 'style="font-weight:800;fill:var(--text)"' : ''}>${days[dt.getDay()]}</text>
      ${i === 6 && d.xp ? `<text x="${x + w / 2}" y="${y(d.xp) - 6}" text-anchor="middle" style="font-weight:800;fill:var(--text)">${d.xp}</text>` : ''}</g>`;
  });
  g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(0)}" y2="${y(0)}" stroke="var(--muted)" stroke-width="1.5"/>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="XP earned per day over the last 7 days: ${week.map((d) => d.xp).join(', ')}">${g}</svg><div class="tooltip"></div>`;
}
function wireChartTips(view) {
  const wrap = $('#xpchart', view); if (!wrap) return;
  const tip = $('.tooltip', wrap), svg = $('svg', wrap);
  $$('g[data-tip]', wrap).forEach((g) => {
    const show = () => {
      const r = svg.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      tip.textContent = g.dataset.tip;
      tip.style.left = (r.left - wr.left + r.width * +g.dataset.x) + 'px';
      tip.style.top = (r.top - wr.top + r.height * +g.dataset.y) + 'px';
      tip.classList.add('show');
    };
    g.addEventListener('pointerenter', show); g.addEventListener('click', show);
    g.addEventListener('pointerleave', () => tip.classList.remove('show'));
  });
  const info = $('.heat-info', view);
  $$('.heat i', view).forEach((c) => {
    const f = () => { info.textContent = c.dataset.t; };
    c.addEventListener('pointerenter', f); c.addEventListener('click', f);
  });
}
function heatmap() {
  const days = 84;
  const t = new Date(); const end = new Date(t); end.setDate(t.getDate() + (6 - t.getDay()));
  const cells = [];
  for (let i = days - 1 + (6 - t.getDay()); i >= 0; i--) {
    const d = new Date(end); d.setDate(end.getDate() - i);
    const k = dayKey(d.getTime()), rec = S.days[k];
    const future = d > t;
    const xp = rec ? rec.xp : 0;
    const l = future ? -1 : !xp ? 0 : xp < S.goal / 2 ? 1 : xp < S.goal ? 2 : xp < S.goal * 2 ? 3 : 4;
    const frozen = S.frozen.includes(k);
    const label = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    cells.push(`<i data-l="${l}" class="${frozen ? 'frozen' : ''}" style="${future ? 'opacity:.25' : ''}" data-t="${label}: ${frozen ? 'streak freeze used' : xp + ' XP'}"></i>`);
  }
  return `<div class="heat" role="img" aria-label="Activity calendar for the last 12 weeks">${cells.join('')}</div>
    <div class="legend">Less <i style="background:var(--heat0)"></i><i style="background:var(--heat1)"></i><i style="background:var(--heat2)"></i><i style="background:var(--heat3)"></i><i style="background:var(--heat4)"></i> More · <i style="background:var(--teal-soft);outline:2px solid var(--teal);outline-offset:-2px"></i> Freeze</div>`;
}
function memoryBar(b) {
  const total = b.reduce((a, [, n]) => a + n, 0);
  if (!total) return `<p class="muted" style="margin:0">Your memory chart appears after your first lesson.</p>`;
  const cols = ['var(--heat1)', 'var(--heat2)', 'var(--heat3)', 'var(--heat4)'];
  return `<div style="display:flex;gap:2px;height:18px;border-radius:6px;overflow:hidden" role="img" aria-label="${b.map(([l, n]) => `${l}: ${n}`).join(', ')}">
    ${b.map(([l, n], i) => n ? `<div title="${l}: ${n}" style="flex:${n};background:${cols[i]}"></div>` : '').join('')}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;margin-top:12px;font-size:14px">
    ${b.map(([l, n], i) => `<div class="row" style="gap:8px"><i style="width:12px;height:12px;border-radius:3px;background:${cols[i]};flex:none"></i><span class="grow">${l}</span><b>${n}</b></div>`).join('')}</div>
    <p class="muted" style="font-size:13px;margin:10px 0 0">Mastered = you'd still remember it in 3+ weeks.</p>`;
}

// ---------- Me ----------
function meView(view) {
  const voices = spanishVoices();
  const days = Object.keys(S.days).length;
  view.innerHTML = `
    <div class="card" style="text-align:center">${ruffles('happy', 110, 'bob')}
      <h2 style="margin-top:6px">${S.name ? esc(S.name) : '¡Hola!'}</h2>
      <p class="muted" style="margin:0">Learning Spanish since ${new Date(S.created).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })} · ${days} day${days === 1 ? '' : 's'} studied</p></div>
    <div class="section-title">Achievements (${Object.keys(S.ach).length}/${ACH.length})</div>
    <div class="card ach-grid">${ACH.map((a) => `<div class="ach ${S.ach[a.id] ? '' : 'locked'}" title="${esc(a.desc)}"><div class="badge">${I[a.icon]}</div><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></div>`).join('')}</div>

    <div class="section-title">Learning</div>
    <div class="card">
      ${setting('Daily goal', 'XP per day (a lesson ≈ 10–15 XP)', seg('goal', [[10, 'Casual'], [20, 'Regular'], [30, 'Serious'], [50, 'Intense']]))}
      ${setting('Spanish accent', 'Which voice and pronunciation you hear', seg('accent', [['es-ES', 'Spain'], ['es-MX', 'Latin Am.']]))}
      ${setting('Voice', voices.length ? `${voices.length} Spanish voice${voices.length === 1 ? '' : 's'} on this device` : 'No Spanish voices found. Download one in your device’s Spoken Content settings', `<div class="row" style="gap:6px"><select class="sel" data-voice><option value="">Automatic</option>${voices.map((v) => `<option value="${esc(v.voiceURI)}" ${S.voice === v.voiceURI ? 'selected' : ''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select><button class="icon-btn" data-test-voice aria-label="Test voice">${I.speaker}</button></div>`)}
      ${setting('Speech speed', '', seg('rate', [[0.8, 'Slower'], [1, 'Normal']]))}
      ${setting('Speaking exercises', sttAvailable() ? (speakingOk() || !S.speakOn ? 'Uses your mic and Safari’s speech recognition' : 'Paused for now. Turn off and on to resume') : 'Not supported in this browser', toggle('speakOn'))}
      ${setting('Listening exercises', 'Type what you hear', toggle('listenOn'))}
      ${setting('Strict accents', 'Count missing accents as mistakes (verb tense accents always count)', toggle('strictAccents'))}
      ${setting('Auto-play audio', 'Hear Spanish automatically', toggle('autoplay'))}
      ${setting('Sound effects', '', toggle('sfx'))}
      ${setting('Appearance', '', seg('theme', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]))}
      ${setting('Your name', '', `<input class="sel" data-name value="${esc(S.name || '')}" placeholder="Optional" style="width:150px">`)}
    </div>

    <div class="section-title">Sync across devices</div>
    <div class="card" id="sync-card">${syncCard()}</div>

    <div class="section-title">Backup</div>
    <div class="card">
      <p class="muted" style="font-size:15px">Save a copy of your progress, or move it by hand. <b>Merge</b> combines both copies, keeping the most recent review of every word.</p>
      <p style="font-size:14px;font-weight:700;color:var(--good-ink)">✓ Progress saved on this device${S.updated ? ` · last saved ${new Date(S.updated).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}` : ''}</p>
      <div class="row" style="flex-wrap:wrap;gap:10px">
        <button class="btn small" data-export-file>${navigator.canShare ? 'Share file' : 'Download file'}</button>
        <button class="btn small ghost" data-export-code>Copy code</button>
        <button class="btn small ghost" data-import>Import</button>
      </div>
    </div>

    <div class="section-title">More</div>
    <div class="card">
      ${setting('Find my level', 'Retake the placement test', `<button class="btn small ghost" data-placement>Start</button>`)}
      ${setting('Install as an app', isStandalone() ? 'Installed ✓' : 'Full-screen and offline', `<button class="btn small ghost" data-install>How</button>`)}
      ${setting('Reset progress', 'Erase everything on this device', `<button class="btn small bad" data-reset>Reset</button>`)}
    </div>
    <p class="muted" style="text-align:center;font-size:13px;margin-top:20px">Habla · made with Ruffles 🧡 · works offline</p>`;

  $$('[data-seg]', view).forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.seg; let v = b.dataset.v; if (!isNaN(+v) && k !== 'accent' && k !== 'theme') v = +v;
    S[k] = v; if (k === 'accent') S.voice = ''; save(); route();
    if (k === 'accent' || k === 'rate') setTimeout(() => speak('¡Hola! Me llamo Ruffles.'), 100);
  }));
  $$('[data-toggle]', view).forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.toggle; S[k] = !S[k]; if (k === 'speakOn' && S[k]) S.speakPausedUntil = 0; save(); route();
  }));
  $('[data-voice]', view).addEventListener('change', (e) => { S.voice = e.target.value; save(); speak('¡Hola! ¿Qué tal?'); });
  $('[data-test-voice]', view).addEventListener('click', () => { unlockAudio(); speak('¡Hola! Me llamo Ruffles. ¿Y tú?'); });
  $('[data-name]', view).addEventListener('change', (e) => { S.name = e.target.value.trim(); save(); route(); });
  wireSyncCard(view);
  $('[data-export-file]', view).addEventListener('click', exportFile);
  $('[data-export-code]', view).addEventListener('click', exportCodeUI);
  $('[data-import]', view).addEventListener('click', importUI);
  $('[data-placement]', view).addEventListener('click', () => start({ kind: 'placement', queue: [] }));
  $('[data-install]', view).addEventListener('click', installHelp);
  $('[data-reset]', view).addEventListener('click', () => {
    if (confirm('Erase all progress on this device? This can’t be undone (export a backup first if unsure).')) { reset(); location.hash = '#/learn'; route(); }
  });
}
const setting = (l, sub, ctl) => `<div class="setting"><div class="l">${l}${sub ? `<small>${sub}</small>` : ''}</div>${ctl}</div>`;
const seg = (k, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-seg="${k}" data-v="${v}" class="${String(S[k]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const toggle = (k) => `<button class="switch ${S[k] ? 'on' : ''}" data-toggle="${k}" role="switch" aria-checked="${!!S[k]}"></button>`;

async function exportFile() {
  const name = `habla-backup-${dayKey()}.json`;
  const file = new File([exportJSON()], name, { type: 'application/json' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Habla backup' }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function exportCodeUI() {
  const code = await exportCode();
  let copied = false;
  try { await navigator.clipboard.writeText(code); copied = true; } catch (e) { /* show it instead */ }
  sheet(`<div class="row"><h2 class="grow">Sync code</h2><button class="icon-btn" data-close>${I.x}</button></div>
    <p class="muted">${copied ? 'Copied! ' : ''}Paste this into <b>Me → Import</b> on your other device (Universal Clipboard works between Mac and iPhone).</p>
    <textarea class="code" readonly>${esc(code)}</textarea>`, (el) => { const t = $('textarea', el); t.addEventListener('focus', () => t.select()); });
}
function importUI() {
  sheet(`<div class="row"><h2 class="grow">Import progress</h2><button class="icon-btn" data-close>${I.x}</button></div>
    <p class="muted">Paste a sync code, or choose a backup file.</p>
    <textarea class="code" placeholder="HABLA1:…" data-code></textarea>
    <div class="row" style="margin:10px 0 16px"><label class="btn small ghost">Choose file<input type="file" accept=".json,application/json" hidden data-file></label><span class="muted grow" data-fname style="font-size:14px"></span></div>
    <div class="row" style="gap:10px"><button class="btn block" data-merge>Merge</button><button class="btn block ghost" data-replace>Replace</button></div>
    <p class="muted" style="font-size:13px;margin-top:10px"><b>Merge</b> keeps the best of both devices. <b>Replace</b> overwrites this device.</p>`, (el) => {
    let text = '';
    $('[data-file]', el).addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) { text = await f.text(); $('[data-fname]', el).textContent = f.name; } });
    const go = async (mode) => {
      try {
        const data = await parseBackup(text || $('[data-code]', el).value);
        if (mode === 'merge') merge(data); else { if (!confirm('Replace all progress on this device?')) return; replaceWith(data); }
        el.remove(); toastIn(mode === 'merge' ? 'Progress merged ✓' : 'Progress replaced ✓'); route();
      } catch (e) { toastIn(e.message || 'That code didn’t work. Check you copied all of it.'); }
    };
    $('[data-merge]', el).addEventListener('click', () => go('merge'));
    $('[data-replace]', el).addEventListener('click', () => go('replace'));
  });
}

// ---------- Sync ----------
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(t).toLocaleDateString(); };
function syncCard() {
  if (isConnected()) {
    const err = S.sync.error;
    return `<div class="row">${ruffles(err ? 'think' : 'happy', 56)}<div class="grow">
        <h3>${err ? 'Sync needs attention' : 'Syncing is on'}</h3>
        <p class="muted" style="margin:0;font-size:14px">${err ? esc(err) : `Your progress is shared between your devices through your GitHub account. Last synced ${S.sync.last ? ago(S.sync.last) : 'never'}.`}</p></div></div>
      <div class="row" style="flex-wrap:wrap;gap:10px;margin-top:14px">
        <button class="btn small" data-sync-now>Sync now</button>
        <button class="btn small ghost" data-sync-code>Add another device</button>
        <button class="btn small ghost" data-sync-off>Turn off</button></div>`;
  }
  return `<p style="font-size:15px;margin-bottom:10px">Keep your Mac and iPhone in step automatically. Habla saves your progress to a <b>secret Gist</b> on your GitHub account (only you have the link) and syncs whenever you open the app or finish a lesson.</p>
    <ol style="font-size:15px;padding-left:20px;margin:0 0 12px">
      <li><a href="${TOKEN_URL}" target="_blank" rel="noopener" style="color:var(--accent-ink);font-weight:700">Create a GitHub token</a>. The “gist” box is already ticked. Set <b>Expiration</b> to <i>No expiration</i>, then click <b>Generate token</b> and copy it.</li>
      <li>Paste it below and tap <b>Connect</b>.</li>
      <li>On your other device, tap <b>Connect</b> here too and paste the same token (or the code from “Add another device”).</li></ol>
    <input class="text-input" data-sync-token placeholder="ghp_… or HABLASYNC:…" autocomplete="off" autocapitalize="off" spellcheck="false" style="font-size:16px">
    <button class="btn block" data-sync-connect style="margin-top:12px">Connect</button>`;
}
function wireSyncCard(root) {
  const card = $('#sync-card', root); if (!card) return;
  const redraw = () => { card.innerHTML = syncCard(); wireSyncCard(root); };
  const c = $('[data-sync-connect]', card);
  if (c) c.addEventListener('click', async () => {
    c.disabled = true; c.textContent = 'Connecting…';
    try { await connect($('[data-sync-token]', card).value); toastIn('Sync is on ✓'); route(); }
    catch (e) { toastIn(e.message); c.disabled = false; c.textContent = 'Connect'; }
  });
  const n = $('[data-sync-now]', card);
  if (n) n.addEventListener('click', async () => { n.disabled = true; n.textContent = 'Syncing…'; await syncNow(); route(); });
  const code = $('[data-sync-code]', card);
  if (code) code.addEventListener('click', async () => {
    const t = connectCode(); let copied = false;
    try { await navigator.clipboard.writeText(t); copied = true; } catch (e) { /* show it */ }
    sheet(`<div class="row"><h2 class="grow">Add another device</h2><button class="icon-btn" data-close>${I.x}</button></div>
      <p class="muted">${copied ? 'Copied! ' : ''}On your other device open Habla → <b>Me → Sync across devices</b> (or “I already use Habla” on the welcome screen) and paste this. Keep it private: it works like a password for your sync file.</p>
      <textarea class="code" readonly>${esc(t)}</textarea>`, (el) => { const ta = $('textarea', el); ta.addEventListener('focus', () => ta.select()); });
  });
  const off = $('[data-sync-off]', card);
  if (off) off.addEventListener('click', () => { if (confirm('Turn off sync on this device? Your progress stays here and on GitHub.')) { disconnect(); redraw(); } });
}
async function syncAndRefresh() {
  if (!isConnected()) return;
  const changed = await syncNow();
  if ((changed || $('#sync-card')) && !$('.lesson') && S.onboarded) route();
}
function joinExisting() {
  sheet(`<div class="row"><h2 class="grow">Sync from your other device</h2><button class="icon-btn" data-close>${I.x}</button></div>
    <p class="muted">On the device you already use, open <b>Me → Sync across devices → Add another device</b> and copy the code. Then paste it here (your GitHub token works too).</p>
    <input class="text-input" data-join-input placeholder="HABLASYNC:… or ghp_…" autocomplete="off" autocapitalize="off" spellcheck="false" style="font-size:16px">
    <button class="btn block" data-join-go style="margin-top:12px">Connect</button>`, (el) => {
    const b = $('[data-join-go]', el);
    b.addEventListener('click', async () => {
      b.disabled = true; b.textContent = 'Connecting…';
      try {
        await connect($('[data-join-input]', el).value);
        el.remove();
        if (S.onboarded) { location.hash = '#/learn'; route(); toastIn('Welcome back! Your progress is here ✓'); }
        else toastIn('Connected, but no progress was found yet. Let’s set up.');
      } catch (e) { toastIn(e.message); b.disabled = false; b.textContent = 'Connect'; }
    });
  });
}

// ---------- Onboarding ----------
let ob = { step: 0 };
function onboarding() {
  const steps = [obWelcome, obName, obGoal, obAccent, obStart];
  app.innerHTML = `<div class="onb"><div class="dots">${steps.map((_, i) => `<i class="${i === ob.step ? 'on' : ''}"></i>`).join('')}</div><div class="content"></div><div class="actions"></div></div>`;
  steps[ob.step]($('.onb .content'), $('.onb .actions'));
}
const next = () => { ob.step++; save(); onboarding(); };
function obWelcome(c, a) {
  c.innerHTML = `<div style="text-align:center">${ruffles('happy', 170, 'bob')}</div>
    <h1 style="text-align:center">¡Hola! I'm Ruffles.</h1>
    <p class="lead" style="text-align:center">I'll help you actually <b>speak</b> Spanish. I explain the grammar, I never lock you out for mistakes, and I bring words back right before you'd forget them.</p>`;
  a.innerHTML = `<button class="btn block">Get started</button><button class="link" data-join style="display:block;margin:14px auto 0">I already use Habla on another device</button>`;
  $('.btn', a).addEventListener('click', () => { unlockAudio(); next(); });
  $('[data-join]', a).addEventListener('click', joinExisting);
}
function obName(c, a) {
  c.innerHTML = `${rufflesSays('What should I call you?', 'happy', 80)}<input class="text-input" placeholder="Your name (optional)" value="${esc(S.name || '')}" autocomplete="given-name">`;
  a.innerHTML = `<button class="btn block">Continue</button>`;
  const inp = $('input', c); inp.focus();
  const go = () => { S.name = inp.value.trim(); next(); };
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  $('button', a).addEventListener('click', go);
}
function obGoal(c, a) {
  const opts = [[10, 'Casual', '5 min a day'], [20, 'Regular', '10 min a day'], [30, 'Serious', '15 min a day'], [50, 'Intense', '20+ min a day']];
  c.innerHTML = `${rufflesSays(`${S.name ? esc(S.name) + ', how' : 'How'} much time do you have each day?`, 'think', 80)}
    <div class="opt-list">${opts.map(([v, t, s]) => `<button class="opt ${S.goal === v ? 'sel' : ''}" data-v="${v}"><div><b>${t}</b><small>${s}</small></div><span class="tag">${v} XP</span></button>`).join('')}</div>`;
  a.innerHTML = `<button class="btn block">Continue</button>`;
  $$('.opt', c).forEach((b) => b.addEventListener('click', () => { S.goal = +b.dataset.v; $$('.opt', c).forEach((x) => x.classList.toggle('sel', x === b)); }));
  $('button', a).addEventListener('click', next);
}
function obAccent(c, a) {
  c.innerHTML = `${rufflesSays('Which Spanish do you want to hear?', 'happy', 80)}
    <div class="opt-list">
      <button class="opt ${S.accent === 'es-ES' ? 'sel' : ''}" data-v="es-ES"><div><b>Spain</b><small>Castilian accent, uses vosotros</small></div></button>
      <button class="opt ${S.accent !== 'es-ES' ? 'sel' : ''}" data-v="es-MX"><div><b>Latin America</b><small>Mexican accent, used across the Americas</small></div></button>
    </div><p class="muted" style="font-size:14px">Tap one to hear it. You can change this any time.</p>`;
  a.innerHTML = `<button class="btn block">Continue</button>`;
  $$('.opt', c).forEach((b) => b.addEventListener('click', () => {
    S.accent = b.dataset.v; S.voice = ''; $$('.opt', c).forEach((x) => x.classList.toggle('sel', x === b));
    unlockAudio(); speak('¡Hola! Me llamo Ruffles. ¿Cómo estás?');
  }));
  $('button', a).addEventListener('click', next);
}
function obStart(c, a) {
  c.innerHTML = `${rufflesSays('You know some Spanish already. Want me to find your level?', 'wow', 80)}
    <div class="opt-list">
      <button class="opt sel" data-v="place"><div><b>Find my level</b><small>A short placement test (about 5 minutes). Skips what you know.</small></div></button>
      <button class="opt" data-v="begin"><div><b>Start from the beginning</b><small>A quick refresher of the basics first.</small></div></button>
    </div>`;
  a.innerHTML = `<button class="btn block">Let's go</button>`;
  let choice = 'place';
  $$('.opt', c).forEach((b) => b.addEventListener('click', () => { choice = b.dataset.v; $$('.opt', c).forEach((x) => x.classList.toggle('sel', x === b)); }));
  $('button', a).addEventListener('click', () => {
    S.onboarded = true; save();
    location.hash = '#/learn';
    app.innerHTML = '';
    route();
    if (choice === 'place') start({ kind: 'placement', queue: [] });
  });
}

// ---------- Boot ----------
await init();
const froze = applyFreezes();
route();
if (froze) setTimeout(() => toastIn(`A streak freeze saved your ${streak()}-day streak ❄️`), 600);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { syncNow(); return; }
  if (!$('.lesson') && S.onboarded) route();
  syncAndRefresh();
});
window.addEventListener('online', syncAndRefresh);
syncAndRefresh();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  // When a new version installs, reload once so it's used straight away (not on the next launch).
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded && !document.querySelector('.lesson')) { reloaded = true; location.reload(); }
  });
  navigator.serviceWorker.register('./sw.js').then((r) => r.update()).catch(() => { /* offline support unavailable */ });
}
