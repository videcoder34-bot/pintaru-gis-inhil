/* Service worker PINTARU GIS — hanya meng-cache shell PWA (halaman + manifest + ikon).
   Isi aplikasi (iframe blogspot + Apps Script) lintas origin sehingga TIDAK bisa
   di-cache oleh worker ini; aplikasi tetap butuh internet seperti biasa.
   v20: revisi splash persis video referensi (font Poppins Bold Italic +
   animasi 3,3 dtk, logo tetap +45 derajat); CACHE naik ke v20.
   Navigasi memakai network-first — PWA yang terpasang selalu mencoba
   mengambil shell terbaru dari jaringan (lalu menyimpannya ke cache); bila
   offline, halaman disajikan dari cache. Tanpa banner/pemberitahuan apa pun. */
var CACHE = 'pintaru-pwa-v20';
var ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './logo.png',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png',
  './fonts/Poppins-BoldItalic.woff2'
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
  // Navigasi (buka/muat ulang halaman): utamakan jaringan supaya shell yang
  // tampil selalu yang terbaru; salinan segar disimpan ke cache, dan bila
  // jaringan gagal (offline) halaman disajikan dari cache.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).then(function (resp) {
        if (!resp || !resp.ok) return resp;
        var salinan = resp.clone();
        return caches.open(CACHE).then(function (cache) {
          return cache.put(event.request, salinan).then(function () { return resp; }).catch(function () { return resp; });
        });
      }).catch(function () {
        return caches.match(event.request);
      })
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      return cached || fetch(event.request);
    })
  );
});
