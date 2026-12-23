/* Offline: the app's files are cached on first load; your data lives in the phone's storage, not here. */
const CACHE = 'liftledger-v3.4.0';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;      // Microsoft sign-in, OneDrive, Open Food Facts: always live
  // app files: network first (so updates arrive), cache when offline
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});

/* tapping a notification opens (or focuses) the app on the right tab */
self.addEventListener('notificationclick', e => {
  e.notification.close(); const tab = (e.notification.data || {}).tab || 'home';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { c.postMessage({ type: 'tab', tab }); return c.focus(); }
    return self.clients.openWindow('./?tab=' + tab);
  }));
});
