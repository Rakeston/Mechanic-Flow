/**
 * Service worker: makes Mechanic-Flow installable and usable offline.
 *
 * Static pages and assets are cached first (stale-while-revalidate); API calls
 * always go to the network so prices, bids, GPS frames and chat stay live. If a
 * navigation fails offline we serve the cached shell for that page.
 */
const VERSION = 'mf-v1';
const SHELL = [
  '/',
  '/app.html',
  '/careers.html',
  '/cities.html',
  '/styles.css',
  '/js/site.js',
  '/js/app.js',
  '/js/careers.js',
  '/js/cities.js',
  '/js/i18n.js',
  '/js/banners.js',
  '/js/livemaps.js',
  '/js/terms.js',
  '/js/pwa.js',
  '/js/api.js',
  '/js/clock.js',
  '/i18n/en.js',
  '/i18n/es.js',
  '/i18n/fr.js',
  '/i18n/ar.js',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(SHELL).catch(() => undefined))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Live data is never served from cache.
  if (url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match(request).then((hit) => hit || caches.match('/'))),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
