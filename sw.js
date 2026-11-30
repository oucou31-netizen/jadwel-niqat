const CACHE_NAME = 'jadwel-niqat-v44';
const PRECACHE_URLS = [
  './',
  './index.html',
  './xlsx.full.min.js',
  './manifest.json',
  './app-logo.png?v=44',
  './app-logo-192.png?v=44',
  './app-logo-512.png?v=44',
  './app-logo.png',
  './app-logo-192.png',
  './app-logo-512.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => {
        if (k !== CACHE_NAME) {
          return caches.delete(k);
        }
      }))
    )
  );
  self.clients.claim();
});

// Network-first for navigation/documents and images so updates appear immediately
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.hostname.includes('generativelanguage.googleapis.com')) return;

  if (event.request.mode === 'navigate' || event.request.destination === 'document' || event.request.destination === 'image') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then(cached => cached || (event.request.destination === 'document' ? caches.match('./index.html') : null)))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      });
    })
  );
});
