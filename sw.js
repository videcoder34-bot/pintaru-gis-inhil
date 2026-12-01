/* Service worker PINTARU GIS — hanya meng-cache shell PWA (halaman + manifest + ikon).
   Isi aplikasi (iframe blogspot + Apps Script) lintas origin sehingga TIDAK bisa
   di-cache oleh worker ini; aplikasi tetap butuh internet seperti biasa. */
var CACHE = 'pintaru-pwa-v4';
var ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './logo-putih.png',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return; // lintas origin: teruskan ke jaringan
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      return cached || fetch(event.request);
    })
  );
});
