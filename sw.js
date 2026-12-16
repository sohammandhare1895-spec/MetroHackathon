const CACHE_NAME = 'chakkajaam-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './free.html',
  './paid.html',
  './operator.html',
  './css/design-system.css',
  './css/landing.css',
  './css/parking-map.css',
  './js/types.js',
  './js/sheet-engine.js',
  './js/geo-engine.js',
  './js/osm-map.js',
  './js/camera-gallery.js',
  './js/landing-app.js',
  './js/parking-page.js',
  './js/operator-app.js',
  './data/nagpur_free_parking.csv',
  './data/nagpur_paid_free_parking.csv'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
