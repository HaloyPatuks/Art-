// Garde l'application disponible sans internet.
const NOM = 'haureva-dessin-v1';
const PAGE = new URL('./', self.location).href;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(NOM).then(c => c.add(new Request(PAGE, { cache: 'reload' }))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('haureva-dessin-') && k !== NOM).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// En ligne : la dernière version. Hors ligne : la copie gardée.
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok) { const copie = r.clone(); e.waitUntil(caches.open(NOM).then(c => c.put(PAGE, copie))); }
        return r;
      })
      .catch(() => caches.match(PAGE))
  );
});
