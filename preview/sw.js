/**
 * FamCare Service Worker - Pure Cache Storage API
 */

const CACHE_NAME = 'famcare-standards-v5';
const ASSETS_TO_CACHE = [
  './index.html',
  './manifest.json',
  './css/tokens.css',
  './css/app.css',
  './js/app.js',
  './js/services/storage.js',
  './js/services/crypto.js',
  './js/services/taskGenerator.js',
  './js/modules/sleepClock.js',
  './js/modules/solidFood.js',
  './js/modules/growthCurve.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request);
    })
  );
});
