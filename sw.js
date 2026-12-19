/* BIKER DOGZ — fonctionnement hors ligne et mises à jour */
const VERSION = '20261219130115';
const CORE = 'bdz-core-' + VERSION;
const IMG = 'bdz-img-v2';
const LIB = 'bdz-lib-v1';
const FILES = ['./', 'index.html', 'installer.html', 'app.js', 'fiches.js', 'cards.js', 'engine.js', 'race.js', 'race3d.js', 'scenes.js', 'firebase.js',
  'lib/three.min.js', 'manifest.webmanifest', 'img/logo.webp', 'img/booster.webp', 'img/icon-192.png', 'img/apple-touch-icon.png', 'img/favicon.png',
  'img/m0.webp', 'img/m1.webp', 'img/m2.webp', 'img/m3.webp', 'img/m4.webp', 'img/m5.webp', 'img/m9.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CORE).then(c => Promise.all(FILES.map(f => fetch(f, { cache: 'reload' }).then(r => { if (r.ok) return c.put(f, r); })))));
});
self.addEventListener('message', e => { if (e.data === 'maj') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => (k.startsWith('bdz-core-') && k !== CORE) || (k.startsWith('bdz-img-') && k !== IMG)).map(k => caches.delete(k))))
    .then(() => caches.open(IMG)).then(c => c.keys().then(ks => Promise.all(ks.filter(r => r.url.includes('/img/s/')).map(r => c.delete(r))))) // pilotes de course : toujours la dernière version
    .then(() => self.clients.claim()));
});
const cacheFirst = (name, req) => caches.open(name).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; })));
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.pathname.endsWith('.mp4')) return;
  if (u.origin === location.origin) {
    if (u.pathname.includes('/console/')) return; // console : toujours en ligne, jamais en cache
    if (u.pathname.includes('/img/') && !/icon|favicon|logo|\/m\d/.test(u.pathname)) return e.respondWith(cacheFirst(IMG, req));
    if (req.mode === 'navigate' && /(confidentialite|suppression|testeur)\.html$/.test(u.pathname)) return;
    if (req.mode === 'navigate') return e.respondWith(caches.open(CORE).then(c => c.match(u.pathname.endsWith('installer.html') ? 'installer.html' : 'index.html').then(hit => hit || fetch(req))));
    return e.respondWith(caches.open(CORE).then(c => c.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req))));
  }
  if (u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/')) return e.respondWith(cacheFirst(LIB, req));
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') return e.respondWith(cacheFirst(LIB, req));
});
