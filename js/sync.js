// Automatic sync between devices through a secret GitHub Gist (personal use; no server of our own).
// Each sync: download the gist → merge it in (newest review of every word wins) → upload the result.
import { S, save, merge, exportJSON, fingerprint } from './store.js';

const API = 'https://api.github.com';
const FILE = 'habla-progress.json';
export const TOKEN_URL = 'https://github.com/settings/tokens/new?scopes=gist&description=Habla%20sync';

async function gh(path, opts = {}, token = S.sync && S.sync.token) {
  const r = await fetch(API + path, {
    ...opts, cache: 'no-store',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  if (!r.ok) {
    const e = new Error(r.status === 401 ? 'GitHub rejected the token. It may have expired or been deleted. Paste a new one.'
      : r.status === 403 ? 'This token isn’t allowed to use Gists. Create one with the “gist” box ticked.'
      : r.status === 404 ? 'The sync file wasn’t found on GitHub. Disconnect and connect again.'
      : `GitHub error ${r.status}`);
    e.status = r.status; throw e;
  }
  return r.status === 204 ? null : r.json();
}

export const isConnected = () => !!(S.sync && S.sync.gistId);

// Accepts a raw token, or a connect code copied from the other device.
export async function connect(input) {
  input = input.trim();
  let token = input, gistId = null;
  if (input.startsWith('HABLASYNC:')) {
    try { const o = JSON.parse(atob(input.slice(10))); token = o.t; gistId = o.g; } catch (e) { throw new Error('That connect code is incomplete. Copy it again.'); }
  }
  if (!token) throw new Error('Paste your GitHub token first.');
  try {
    if (!gistId) {
      const list = await gh('/gists?per_page=100', {}, token);
      const found = list.find((g) => g.files && g.files[FILE]);
      if (found) gistId = found.id;
    }
    if (!gistId) {
      const g = await gh('/gists', { method: 'POST', body: JSON.stringify({ description: 'Habla progress sync (managed by the Habla app)', public: false, files: { [FILE]: { content: exportJSON() } } }) }, token);
      gistId = g.id;
    } else {
      await gh(`/gists/${gistId}`, {}, token); // check access
    }
  } catch (e) {
    if (e instanceof TypeError) throw new Error('Couldn’t reach GitHub. Check your internet connection.');
    throw e;
  }
  S.sync = { token, gistId, last: 0, error: null };
  save();
  return syncNow();
}

export function disconnect() { S.sync = null; save(); }
export const connectCode = () => 'HABLASYNC:' + btoa(JSON.stringify({ t: S.sync.token, g: S.sync.gistId }));

let running = null, again = false;
// Resolves to true if anything new arrived from the other device.
export function syncNow() {
  if (!isConnected()) return Promise.resolve(false);
  if (!navigator.onLine) return Promise.resolve(false);
  if (running) { again = true; return running; }
  running = (async () => {
    const before = fingerprint();
    try {
      const g = await gh(`/gists/${S.sync.gistId}`);
      const f = g.files && g.files[FILE];
      let content = f && f.content;
      if (f && f.truncated) content = await (await fetch(f.raw_url, { cache: 'no-store' })).text();
      if (content) merge(JSON.parse(content));
      await gh(`/gists/${S.sync.gistId}`, { method: 'PATCH', body: JSON.stringify({ files: { [FILE]: { content: exportJSON() } } }) });
      if (S.sync) { S.sync.last = Date.now(); S.sync.error = null; save(); }
    } catch (e) {
      if (S.sync) { S.sync.error = e instanceof TypeError ? 'Offline. Will sync when you’re back online.' : e.message; save(); }
    }
    return fingerprint() !== before;
  })().finally(() => { running = null; if (again) { again = false; syncNow(); } });
  return running;
}
