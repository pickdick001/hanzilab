const CACHE_NAME = 'hanzilab-cache-v9';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './privacy.html',
  './data/hsk/hsk1.js',
  './data/hsk/hsk2.js',
  './data/boya/boya-registry.js',
  './data/boya/elem1-u01-05.js',
  './data/boya/elem1-u06-10.js',
  './data/boya/elem1-u11-15.js',
  './data/boya/elem1-u16-20.js',
  './data/boya/elem1-u21-25.js',
  './data/boya/elem1-u26-30.js',
  './data/boya/ls1-u01-05.js',
  './data/boya/ls1-u06-10.js',
  './data/boya/ls1-u11-15.js',
  './data/boya/ls1-u16-20.js',
  './data/boya/ls1-u21-25.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Never intercept Supabase API / auth calls
  if (url.hostname.includes('supabase.co') || url.hostname.includes('google.com')) return;

  // Network-first for HTML pages so live updates arrive immediately when online, with offline fallback
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((m) => m || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first with background refresh for static assets & CDN scripts (offline resilience!)
  if (url.origin === self.location.origin || /(tailwindcss|jsdelivr|unpkg|cdnjs)/.test(url.hostname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const net = fetch(req).then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
  }
});
