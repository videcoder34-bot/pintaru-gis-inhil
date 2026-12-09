/* Service worker PINTARU GIS — hanya meng-cache shell PWA (halaman + manifest + ikon).
   Isi aplikasi (iframe blogspot + Apps Script) lintas origin sehingga TIDAK bisa
   di-cache oleh worker ini; aplikasi tetap butuh internet seperti biasa.
   v22: logo splash kembali tegak (0 derajat) SAAT MENGECIL (42%), atas
   permintaan user 2026-12-03; lainnya sama seperti v21; CACHE naik ke v22.
   v23: transisi splash -> login diganti pil vertikal (naik 0,5 dtk + melebar
   0,5 dtk + crossfade 0,3 dtk) atas permintaan user 2026-12-03, meniru video
   Wise pin 700872760793703010; login tidak lagi naik dari bawah; CACHE naik
   ke v23.
   v24: tutup gelap + lingkaran panah di atas pil DIHAPUS atas permintaan user
   2026-12-03 (setelah tes di HP: bar hitam di atas pil + ikon panah
   mengganggu); pil kini polos berisi gradasi saja; CACHE naik ke v24.
   v25: judul SELAMAT DATANG disamakan ukurannya dengan wordmark (28px),
   wordmark "PINTARU-GIS" -> "PINTARU - GIS" (spasi di sekitar strip),
   dan logo saat geser kanan kini SEJAJAR dengan wordmark (turun 0.5vh ke
   50% tinggi) dengan tepi-kiri ~8px dari huruf S — semua atas permintaan
   user 2026-12-03; CACHE naik ke v25.
   v26: celah tepi-kiri logo ke huruf S jadi 2px saja (jarak geser 31vw ->
   29.5vw, dihitung dari lebar wordmark terukur 198,2px @28px) atas
   permintaan user 2026-12-03 ("ujung kirinya jadikan 2px saja");
   CACHE naik ke v26.
   v27: celah dibedakan per perangkat atas permintaan user 2026-12-03
   ("untuk tampilan hp biar saja 15px, untuk tampilan pc 1px") — HP:
   geser 32.9vw (15px pada layar 391px, dihitung dari lebar wordmark
   terukur); PC (lebar >= 768px): geser 135px tetap (font wordmark sudah
   mentok 34px sehingga lebarnya tetap 240,7px) via definisi ulang
   @keyframes logoSeq di dalam @media; CACHE naik ke v27.
   v28: celah PC 1px -> 2px atas permintaan user 2026-12-03 ("tampilan pc
   jadi 2px") — geser PC 135px -> 136px (120,35 + 2 + 14); celah HP
   tetap 15px; CACHE naik ke v28.
   v29: celah PC 2px -> 8px atas permintaan user 2026-12-03 ("pc jadi 4x")
   — diartikan 4 kali celah PC saat itu (2px) = 8px; geser PC 136px ->
   142px (120,35 + 8 + 14); celah HP tetap 15px; CACHE naik ke v29.
   v30: celah PC 8px -> 4px — KOREKSI atas permintaan user 2026-12-03
   ("4px"): "4x" ternyata berarti 4px, bukan 4 kali; geser PC 142px ->
   138px (120,35 + 4 + 14); celah HP tetap 15px; CACHE naik ke v30.
   v31: celah PC 4px -> 36px — DISAMAKAN dengan jarak vertikal logo di
   atas SELAMAT DATANG atas permintaan user 2026-12-03 ("jarak logo
   kekanan tulisan PINTARU - GIS itu sama dengan jarak logo diatas tulisan
   SELAMAT DATANG, sama nilai px nya"). Terukur di layar user (1920x889):
   bawah logo y 402, puncak huruf y 438 → celah vertikal terlihat 36px;
   geser PC 138px -> 170px (120,35 + 36 + 14); celah HP tetap 15px;
   CACHE naik ke v31.
   Navigasi memakai network-first — PWA yang terpasang selalu mencoba
   mengambil shell terbaru dari jaringan (lalu menyimpannya ke cache); bila
   offline, halaman disajikan dari cache. Tanpa banner/pemberitahuan apa pun.
   v35: share target (POST ./share-target -> IndexedDB -> redirect
   ./?share=1) untuk bagikan file SHP/GeoJSON/KML dari aplikasi lain;
   CACHE naik ke v35.
   v36: accept share_target += application/octet-stream (ZIP dari
   WhatsApp/file manager Android sering ber-MIME itu); CACHE naik v36. */
/* v38: manifest background_color #5140ef, garis putih splash hilang; CACHE naik v38. */
var CACHE = 'pintaru-pwa-v38';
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

// --- Share target (shell v35, 2026-12-09): POST multipart dari menu
// Bagikan Android ke ./share-target. File disimpan ke IndexedDB
// 'pintaru-share' (store 'files') lalu redirect 303 ke ./?share=1;
// halaman shell membaca IndexedDB dan meneruskan file ke aplikasi.
// IndexedDB gagal -> redirect ./?share=gagal (aplikasi tetap terbuka).
function shareSimpanKeIDB_(files) {
  return new Promise(function (resolve, reject) {
    var req = indexedDB.open('pintaru-share', 1);
    req.onupgradeneeded = function () { req.result.createObjectStore('files', { keyPath: 'id' }); };
    req.onsuccess = function () {
      var db = req.result;
      var tx = db.transaction('files', 'readwrite');
      var store = tx.objectStore('files');
      files.forEach(function (f, i) {
        store.put({
          id: Date.now() + '-' + i + '-' + Math.random().toString(36).slice(2, 8),
          name: f.name, type: f.type, buffer: f.buffer, at: Date.now()
        });
      });
      tx.oncomplete = function () { resolve(); };
      tx.onerror = function () { reject(tx.error); };
    };
    req.onerror = function () { reject(req.error); };
  });
}
function shareTargetTangani_(request) {
  return request.formData().then(function (formData) {
    var mentah = formData.getAll('files').filter(function (f) {
      return f && typeof f.arrayBuffer === 'function' && f.name;
    });
    return Promise.all(mentah.map(function (f) {
      return f.arrayBuffer().then(function (buffer) {
        return { name: f.name, type: f.type || '', buffer: buffer };
      });
    }));
  }).then(function (files) {
    return shareSimpanKeIDB_(files);
  }).then(function () {
    return Response.redirect(new URL('./?share=1', self.location.href).href, 303);
  }).catch(function () {
    return Response.redirect(new URL('./?share=gagal', self.location.href).href, 303);
  });
}

self.addEventListener('fetch', function (event) {
  if (event.request.method === 'POST') {
    var urlPost = new URL(event.request.url);
    if (urlPost.origin === self.location.origin && /\/share-target$/.test(urlPost.pathname)) {
      event.respondWith(shareTargetTangani_(event.request));
    }
    return;
  }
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
