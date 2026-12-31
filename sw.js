// Offline support: cache the app shell; serve cache-first, refresh in the background.
// Cache names all start with PREFIX. Cache Storage is shared by every app on this origin
// (e.g. other GitHub Pages projects), so only ever touch caches that are Habla's own.
const PREFIX = 'habla-';
const VERSION = PREFIX + 'v4';
// The folder this app is served from (e.g. /habla/): requests outside it belong to other apps.
const SCOPE = new URL('./', location.href).pathname;
const FILES = ['./', './index.html', './manifest.webmanifest', './css/app.css',
  './js/app.js', './js/lesson.js', './js/session.js', './js/course.js', './js/course-a.js', './js/course-b.js',
  './js/text.js', './js/srs.js', './js/store.js', './js/speech.js', './js/sound.js', './js/mascot.js',
  './js/icons.js', './js/achievements.js', './js/sync.js', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Network first (so updates arrive straight away), falling back to the cache when offline.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(SCOPE)) return;
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    try {
      const res = await fetch(e.request, { cache: 'no-cache' });
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  }));
});
