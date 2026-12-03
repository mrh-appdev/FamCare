/* FamCare Service Worker v4.10.0 — network-first app shell, offline fallback */
const CACHE = 'famcare-v4.10.0';
const LOCAL_CORE = [
  './',
  './index.html',
  './manifest.json',
  './app.js',
  './sw.js',
  './favicon.png',
  './icon-32.png',
  './icon-48.png',
  './icon-192.png',
  './icon-512.png',
  './icon-192-maskable.png',
  './icon-512-maskable.png',
  './apple-touch-icon.png',
  './vendor/react.production.min.js',
  './vendor/react-dom.production.min.js',
  './vendor/tailwindcss.js',
  './wm-childcare.png',
  './wm-illness.png',
  './wm-medicine.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      for (const url of LOCAL_CORE) {
        try { await cache.add(url); } catch (e) { /* optional */ }
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'CLEAR_ALL_CACHES') {
    event.waitUntil(
      caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
    );
  }
});

function isAppShell(url) {
  const p = url.pathname || '';
  const name = p.split('/').pop() || '';
  return (
    name === '' ||
    name === 'index.html' ||
    name === 'app.js' ||
    name === 'sw.js' ||
    name === 'manifest.json' ||
    p.endsWith('/')
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) {
    event.respondWith(
      fetch(req).catch(() => new Response('', { status: 503, statusText: 'Offline' }))
    );
    return;
  }

  const navigate = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  const shell = navigate || isAppShell(url);

  // App shell (HTML + app.js + sw + manifest): network-first so updates apply
  if (shell) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
            // Also store canonical app.js / index keys without query string
            try {
              const clean = url.pathname.endsWith('app.js')
                ? new Request(new URL('./app.js', self.registration.scope).href)
                : null;
              if (clean) {
                caches.open(CACHE).then((c) => c.put(clean, res.clone())).catch(() => {});
              }
            } catch (_) {}
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((c) => {
            if (c) return c;
            if (navigate) return caches.match('./index.html');
            if (url.pathname.endsWith('app.js')) return caches.match('./app.js');
            return new Response('Offline', { status: 503, statusText: 'Offline' });
          })
        )
    );
    return;
  }

  // Static assets (vendor, icons): cache-first with background refresh
  event.respondWith(
    caches.match(req).then((cached) => {
      const refresh = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            caches.open(CACHE).then((c) => c.put(req, res.clone())).catch(() => {});
          }
          return res;
        })
        .catch(() => null);
      if (cached) {
        refresh.catch(() => {});
        return cached;
      }
      return refresh.then(
        (res) => res || new Response('Offline', { status: 503, statusText: 'Offline' })
      );
    })
  );
});
