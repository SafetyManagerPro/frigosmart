// Service worker: network-first con fallback su cache, così l'app si apre anche offline
// e non resta mai ferma su una versione vecchia del codice.
// Per rilasciare un aggiornamento: incrementa VERSION. Gli utenti vedranno l'avviso "Nuova versione disponibile".
const VERSION = '1.7.0';
const CACHE = 'frigosmart-' + VERSION;
const SHELL = [
  './', './index.html', './css/styles.css', './manifest.webmanifest',
  './js/core.js', './js/normalize.js', './js/ui.js', './js/inventory.js', './js/recipes-data.js', './js/recipes.js', './js/library.js', './js/scanner.js', './js/gemini.js',
  './js/menu.js', './js/shopping.js', './js/saved.js', './js/main.js',
  './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
});

// L'aggiornamento si attiva solo quando l'utente preme "Aggiorna" nell'app
self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Mai in cache le chiamate a Gemini (contengono la chiave e risposte dinamiche)
  if (url.hostname === 'generativelanguage.googleapis.com') return;
  e.respondWith(
    fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});
