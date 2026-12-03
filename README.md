# PINTARU GIS sebagai PWA Android

Paket ini membuat PINTARU GIS bisa dipasang sebagai aplikasi di layar utama
Android (ikon sendiri, dibuka layar penuh tanpa chrome browser), **tanpa
mengubah tampilan atau fitur apa pun** — yang dibuka tetap aplikasi PINTARU
yang sama, lewat shell ini.

## Kenapa perlu shell terpisah

Apps Script tidak bisa menjadi PWA sendiri: file `manifest` dan service
worker harus disajikan dari origin yang sama dengan halaman aplikasi, dan
`/exec` tidak bisa menyajikan file statis semacam itu (isinya pun disajikan
dari domain `googleusercontent.com` yang berbeda). Karena itu PWA ini berupa
**shell statis kecil** (satu folder ini) yang menampilkan PINTARU di dalam
iframe layar penuh.

## Isi paket

| File | Fungsi |
|---|---|
| `index.html` | Shell PWA: iframe layar penuh ke blog PINTARU + layar tunggu gradasi tema login + pendaftaran service worker. |
| `manifest.webmanifest` | Nama, ikon, warna tema (`#5140ef`), `display: standalone` (layar penuh), `start_url` folder ini. |
| `sw.js` | Service worker minimal: meng-cache shell + ikon (syarat prompt install Chrome). |
| `icon-192.png` | Ikon 192x192 (logo resmi PINTARU di atas gradasi login). |
| `icon-512.png` | Ikon 512x512 (logo resmi PINTARU di atas gradasi login). |
| `icon-512-maskable.png` | Ikon 512x512 maskable (logo resmi diperkecil ke zona aman 80% tengah). |
| `pintaru-logo.png` | Logo resmi PINTARU (acuan, tidak dipakai PWA). |

## Cara pasang (pilih satu hosting statis)

Folder ini diunggah apa adanya ke salah satu hosting statis gratis:

1. **GitHub Pages (gratis)** — buat repo, unggah folder ini, aktifkan Pages.
   URL jadinya mis. `https://<user>.github.io/pintaru-pwa/`.
2. **Firebase Hosting (pakai GCP PINTARU GIS yang sudah ada)** — `firebase init
   hosting` di project `pintaru-gis`, deploy folder ini.
3. **Netlify Drop / hosting statis lain** — seret folder ini ke dashboard.

Syarat hosting: menyajikan file apa adanya lewat HTTPS (semuanya sudah HTTPS)
dan `manifest.webmanifest` terjangkau di URL yang sama dengan `index.html`.

## Cara install di HP Android

1. Buka URL shell di Chrome Android.
2. Chrome menampilkan banner/prompt **"Install aplikasi"** (atau lewat menu
   titik tiga → "Install aplikasi" / "Tambahkan ke Layar utama").
3. Ikon PINTARU GIS muncul di layar utama; dibuka layar penuh, tanpa address
   bar.

## Perawatan

- **Deployment baru PINTARU (New deployment):** shell ini **harus ikut
  diperbarui** — ganti `src` iframe di `index.html` ke URL `/exec` baru,
  lalu unggah ulang `index.html` ke repo (dan `sw.js` bila nama cache
  berubah). Alasannya: shell menunjuk langsung ke `/exec`, bukan lewat blog
  — satu lapis iframe saja, karena iframe bersarang ganda (shell → blog →
  `/exec`) terbukti gagal di sebagian browser dengan error "redirected you
  too many times" (tes isolasi 2026-12-01 16:22 WIB: blog dibuka langsung
  memuat login normal, PWA lewat blog gagal 2x). Bila deploy-nya New version
  dari deployment yang sama (URL tidak berubah), tidak ada yang perlu diubah.
- **Iframe blog lama** tetap diperbarui seperti biasa untuk alur KKPR
  (alur itu membuka PINTARU lewat blog, bukan lewat PWA).
- **Login Google:** tombol "Continue with Google" di dalam PWA membuka tab
  browser untuk persetujuan Google (seperti biasa), lalu pengguna kembali ke
  PWA — login selesai lewat polling seperti di browser. Login kata sandi
  sepenuhnya di dalam PWA.
- **Cold start:** muat pertama ~30 detik (Apps Script), layar tunggu shell
  tampil selama itu.

## Batasan yang jujur

- **Bukan offline penuh.** Service worker hanya meng-cache shell + ikon;
  isi aplikasi (iframe blogspot + Apps Script) lintas origin dan tidak bisa
  di-cache — PINTARU tetap butuh internet, sama seperti sekarang.
- **Bukan aplikasi native.** Ini PWA: ikon + layar penuh + splash, tapi
  tetap berjalan di mesin Chrome.
- **iPhone:** file ini juga bisa dipasang di iOS lewat Safari ("Add to Home
  Screen"), tapi tanpa service worker/prompt install seperti di Android.

## Opsi yang lebih ringan (tanpa hosting baru)

Bila tidak mau hosting baru: cukup tambahkan `<link rel="manifest">` di tema
blog lama + sajikan manifest + ikon dari CDN (mis. jsDelivr dari repo GitHub).
Hasilnya: "Tambahkan ke Layar utama" manual dari menu Chrome, dibuka layar
penuh. Bedanya dengan paket ini: tanpa prompt install otomatis dan tanpa
service worker (tanpa cache shell).

## Perubahan 2026-12-02 (permintaan user: butir 1, 2, 3, 5)

- **Pesan offline (butir 1):** bila HP tidak ada internet saat aplikasi
  belum termuat, layar pemuatan menampilkan "Tidak ada koneksi internet" +
  tombol "Coba lagi" (muat ulang halaman). Bila koneksi kembali, halaman
  dimuat ulang otomatis.
- **Tombol Install di Pengaturan (butir 2):** prompt install Chrome hanya
  bisa ditangkap di halaman shell ini, bukan di dalam iframe. Shell
  menyimpan event `beforeinstallprompt`, memberitahu aplikasi lewat
  postMessage (`pintaru-pwa-install-tersedia`), dan memanggil `prompt()`
  saat aplikasi meminta (`pintaru-pwa-install-minta`); hasilnya dikirim
  balik (`pintaru-pwa-install-hasil`). Tombolnya ada di panel Pengaturan
  aplikasi (versi PINTARU v2.9.113bb), tersembunyi bila install tidak
  tersedia (mis. PWA sudah terpasang). Pesan dari aplikasi hanya diterima
  dari origin `*.googleusercontent.com`.
- **Pemberitahuan update (butir 3) — DIHAPUS 2026-12-02 atas permintaan user:** banner "Versi baru PINTARU GIS tersedia." beserta tombol "Muat ulang" / "Nanti" dihapus total dari shell (v16 sempat memperbaiki logikanya, tapi banner tetap muncul berulang di Chrome user — penyebab pasti tidak terbukti; diagnosa terakhir menunjukkan browser sudah sepenuhnya v16 namun banner tetap muncul tiap load segar). Worker baru tetap dipasang diam-diam di latar (skipWaiting saat install) dan berlaku pada pemuatan berikutnya, tanpa pemberitahuan apa pun. Shell tetap memeriksa update tiap kali halaman kembali terlihat.
- **Splash mode gelap (butir 5):** layar pemuatan mengikuti tema gelap HP
  (`prefers-color-scheme: dark`) — latar biru `#5140ef` menjadi navy gelap
  `#0b1220`, teks + logo tetap putih.
- `sw.js` CACHE naik ke `pintaru-pwa-v14`.
- **2026-12-02 ~17:40 WIB (deployment baru v113bb):** iframe shell pindah ke `/exec` deployment baru (`AKfycbxAo521uIdFqybl0YljgiHJy0CNtWqpXFKHBTbDoZJAKjBzYbj_WJQJeAgWtsauX1UqjQ`); `sw.js` CACHE naik ke `pintaru-pwa-v15`.
- Catatan: `theme_color` manifest sudah `#000000` (bar hitam, 2026-12-02);
  dan iframe shell menunjuk LANGSUNG ke `/exec` (bukan lewat blog) sejak
  2026-12-01 — tabel "Isi paket" di atas masih menyebut blog/gradasi lama
  untuk beberapa baris.

- 2026-12-02 ~18:35 WIB (perbaikan banner update, shell v16): "Muat ulang" kini menunggu worker baru mengambil alih (controllerchange, batas 10 detik) sebelum reload — sebelumnya reload buta saat worker masih installing membuat banner muncul lagi; "Nanti" kini diingat per siklus update (sessionStorage) sampai ada update baru; banner hilang sendiri begitu worker baru mengambil alih; sw.js melayani pesan skip-waiting dari shell.
- 2026-12-02 ~19:1x WIB (hapus banner update, shell v17 — atas permintaan user): banner update dihapus total (div + CSS + semua JS updatefound/controllerchange/tombol "Muat ulang"/"Nanti" + listener skip-waiting di sw.js); `sw.js` CACHE naik ke `pintaru-pwa-v17` agar halaman baru tanpa banner tersaji; update worker tetap berjalan diam-diam (skipWaiting saat install, berlaku di pemuatan berikut).
- 2026-12-02 ~21:2x WIB (perbaikan update otomatis PWA terpasang, shell v18 — atas laporan user: PWA di HP Android tidak update sendiri dan update manual pun tidak bisa kecuali uninstall): shell memeriksa sendiri versi sw.js di server (fetch tanpa cache, bandingkan angka versi dengan SHELL_VERSION) dan hanya memanggil reg.update() bila server lebih baru — saat halaman dimuat dan tiap kali halaman kembali terlihat; begitu worker baru mengambil alih, halaman dimuat ulang SEKALI otomatis (guard in-memory; hanya bila halaman sudah dikuasai worker sejak awal); sw.js kini network-first untuk navigasi — halaman selalu mencoba jaringan dulu, menyimpan salinan segar ke cache, dan memakai cache bila offline; `sw.js` CACHE naik ke `pintaru-pwa-v18`. Tetap tanpa banner/notifikasi update apa pun.
- 2026-12-02 ~22:2x WIB (splash mengikuti tema PINTARU, shell v19 — atas permintaan user, membalik keputusan 19:27 WIB "ikuti tema HP"): layar pemuatan TIDAK lagi mengikuti tema gelap device (`@media (prefers-color-scheme: dark)` dihapus); warnanya mengikuti mode gelap/terang PINTARU — gelap `#0b1220`, terang biru `#5140ef` — lewat class `pintaru-gelap` di `<html>`. Aplikasi (v2.9.113bc) melaporkan temanya ke shell lewat postMessage (`pintaru-tema`, mode `gelap`/`terang`) saat dimuat + saat diganti, dan menjawab pertanyaan shell (`pintaru-tema-tanya`); shell menyimpan tema terakhir di localStorage-nya sendiri (`pintaru-tema`) dan menerapkannya sebelum paint (skrip di `<head>`) supaya tidak ada kedipan — tanpa nilai tersimpan, default terang/biru. Pesan tema hanya diterima dari origin `*.googleusercontent.com`, sama seperti jembatan Install. `sw.js` CACHE naik ke `pintaru-pwa-v19`.
- 2026-12-02 ~23:0x WIB (revisi splash persis video referensi, shell v20 — atas permintaan user, pin Pinterest 640144534569745307 "Splash Screen Animation in Figma" oleh Inkitdesigns, pengukuran video 2026-12-02): FONT kini Poppins Bold Italic (terbukti: lebar "Inkitdesigns" 177,8px vs 175px di video pada 28px; huruf WELCOME cocok 5/7 persis), di-host lokal sebagai `fonts/Poppins-BoldItalic.woff2` (57.644 byte, dari TTF resmi google/fonts) dengan `@font-face` (`font-display:block`) + preload, dan ikut di-cache `sw.js` supaya offline tetap jalan. Wordmark "PINTARU-GIS" 28px `clamp(24px, 7.2vw, 34px)` TANPA tracking (lebar "Inkitdesigns" hanya cocok tanpa tracking; dengan tracking 0.06em celah ke logo jadi 6px, bukan 15px), judul "SELAMAT DATANG" 34px `clamp(28px, 8.7vw, 42px)` dengan `letter-spacing: 0.06em`; `line-height: 1.2` untuk keduanya (WELCOME terhitung 184,9px vs 185px video). LOGO dasar tetap 60px, maks 90px (scale 1.5, bukan 1.6), kecil 28px (scale 0.47, bukan 0.5); rotasi mulai -35 derajat (PCA) berputar searah jarum jam sampai +45 derajat saat maks dan TETAP +45 derajat sampai akhir (tidak kembali tegak); pusat logo saat tumbuh/mengecil di 49.5% tinggi layar. TATA LETAK AKHIR: pusat logo kecil 43.5% tinggi, pusat judul 50.0% (top:50% + translateY(-50%)), jarak bawah-logo ke atas-judul 29px, wordmark berpusat di 50% tinggi, saat wordmark tampil logo bergeser ke kanan hingga pusatnya +31vw dari tengah (tepi-kanan wordmark ke tepi-kiri logo 15px). DURASI total 3,3 dtk (bukan 4): logo muncul 4%, maks 27–36%, kecil 42–52%, geser kanan 58–67%, naik ke posisi akhir 76–100%; wordmark fade-in 56%, tahan 58–67%, geser kiri + hilang 67–76%; judul masuk dari kanan 73–76%, lalu menahan layar sambutan sampai iframe termuat. `prefers-reduced-motion` menampilkan keadaan akhir statis. Offline message, jembatan Install, cek-update mandiri, dan tema-splash v19 (`pintaru-gelap` + `pintaru-tema`) TIDAK berubah. `sw.js` CACHE naik ke `pintaru-pwa-v20`.
- 2026-12-03 ~07:40 WIB (logo splash kembali tegak, shell v21 — atas permintaan user: logo tidak kembali tegak seperti splash sebelumnya): logo kini berputar balik dari +45 derajat ke 0 derajat (tegak) saat transisi ke judul (keyframe `logoSeq` 76%) dan tetap tegak sampai akhir, termasuk keadaan akhir statis `prefers-reduced-motion`; seluruh koreografi lain (tumbuh ke +45 derajat, mengecil, geser kanan, posisi, ukuran, font Poppins Bold Italic, durasi 3,3 dtk) TIDAK berubah. `sw.js` CACHE naik ke `pintaru-pwa-v21`.
- 2026-12-03 ~08:27 WIB (logo tegak saat mengecil, shell v22 — koreksi user atas v21: "tegaknya saat mengecil logonya"): logo kini berputar balik dari +45 derajat ke 0 derajat (tegak) BERSAMAAN dengan mengecil (jendela keyframe `logoSeq` 36%→42%: scale 1.5→0.47 + rotate 45°→0°) dan tetap tegak di 52%, 58%, 67%, 76%, 100% serta keadaan akhir statis `prefers-reduced-motion`; hanya +45 derajat saat ukuran maks (27–36%) yang dipertahankan. `sw.js` CACHE naik ke `pintaru-pwa-v22`.

- 2026-12-03 ~10:4x WIB (transisi pil splash -> login, shell v23 — atas permintaan user: "saya mau transisi dari splash screen ke login page seperti ini" https://pin.it/HoYIOftLK — video Wise, pin 700872760793703010, diukur frame-per-frame dari splash_transisi_ref.mp4, 720x720, 60fps; layar HP di video 268x582 px): transisi lama (login naik dari bawah 0,65 dtk + splash memudar 0,4 dtk, v18–v22) DIGANTI pil vertikal. Pengukuran video: splash hijau #93DF65 tahan 0,77 dtk; pil muncul di tepi bawah (lebar 26% layar) lalu NAIK 0,77–1,27 dtk (tepi atas 99% -> ~55% tinggi, ease-out, lebar tetap); MELEBAR 1,27–1,77 dtk (lebar 26% -> 100%, makin cepat/ease-in, tepi atas terus ke 0%); crossfade ke layar berikut 1,77–2,0 dtk (judul terlihat samar di atas gradasi, lalu layar hitam penuh). Pil berisi gradasi marmer pink/biru + tutup gelap di atas + lingkaran hijau berisi panah naik gelap yang ikut naik di atas pil lalu hilang saat melebar. Pemetaan ke PINTARU: pil lebar `min(26vw, 120px)`, naik 0,5 dtk (keyframe pillTinggi_, ease-out) + melebar 0,5 dtk (keyframe pillLebar_, ease-in), total 1,0 dtk; isi pil = gradasi login PINTARU (#6ddcf5 -> #5140ef -> #c9c0ff + radial cyan/violet/lavender); tutup gelap #0b1220 (28px); lingkaran panah biru #5140ef + panah SVG putih (diameter `min(15vw, 64px)`, di bawah tutup dengan tumpang 10px); tutup + panah memudar mulai 70% animasi (keyframe pillAtas_); begitu animasi lebar selesai (animationend pillLebar_) overlay memudar 0,3 dtk memperlihatkan halaman login; pengaman timeout 2.400 ms bila animationend tidak datang; `prefers-reduced-motion` melewati pil (langsung hilang). Iframe sendiri diam (tanpa transform/opacity). Splash/logo/teks/tema (v19–v22), offline message, jembatan Install, dan cek-update mandiri TIDAK berubah. `sw.js` CACHE naik ke `pintaru-pwa-v23`.

- 2026-12-03 ~11:0x WIB (pil tanpa tutup/panah, shell v24 — atas permintaan user setelah tes di HP: "pil itu ada bar hitam diatasnya, tolong hilangkan" + "hilangkan juga icon panah"): tutup gelap #0b1220 di atas pil dan lingkaran biru berisi panah putih DIHAPUS (elemen `.tutup` + `.panah`, aturan CSS-nya, dan keyframe `pillAtas_`); pil kini polos berisi gradasi login saja, tetap naik 0,5 dtk + melebar 0,5 dtk lalu crossfade 0,3 dtk. Lingkaran ikut dihapus karena ia wadah panahnya — kalau hanya panahnya yang dihapus, lingkaran jadi bulatan biru kosong. Live-test v23 sebelumnya (cloud, 10:50–10:52 WIB) membuktikan urutan naik-dulu-kemudian-melebar + tinggi pil 47,4%; v24 hanya menghapus dua elemen itu, mekanisme lain tidak berubah. `sw.js` CACHE naik ke `pintaru-pwa-v24`.

- 2026-12-03 ~13:2x WIB (judul samakan ukuran + wordmark spasi + logo sejajar S, shell v25 — atas permintaan user): (1) judul "SELAMAT DATANG" DISAMAKAN ukurannya dengan wordmark — font-size `clamp(28px, 8.7vw, 42px)` -> `clamp(24px, 7.2vw, 34px)` (28px di HP), tracking 0.06em dipertahankan (lebar "SELAMAT DATANG" 280,0px @28px + tracking, terukur fontTools+PIL); (2) teks wordmark "PINTARU-GIS" -> "PINTARU - GIS" (spasi di sekitar strip; lebar 198,2px @28px, terukur); (3) logo saat geser kanan kini SEJAJAR dengan wordmark — keyframe logoSeq 58%/67% `translate(31vw, 0)` -> `translate(31vw, 0.5vh)` (pusat logo dari 49,5% ke 50% tinggi, sama dengan pusat wordmark) — dan dengan wordmark yang lebih lebar, tepi-kiri logo kini ~8px dari huruf S di ujung kanan wordmark (dulu 15px dari "PINTARU-GIS"); jarak slide tetap +31vw (terukur video). Posisi akhir logo (43,5%) dan durasi 3,3 dtk tidak berubah; jarak bawah-logo ke atas-judul menjadi ~33px (dulu 29px saat judul 34px — judul yang lebih pendek menggeser atas-judul ke bawah 3,6px). `sw.js` CACHE naik ke `pintaru-pwa-v25`.

- 2026-12-03 ~13:3x WIB (celah logo-S jadi 2px, shell v26 — atas permintaan user: "ujung kirinya jadikan 2px saja"): jarak geser logo di logoSeq 58%/67% `translate(31vw, 0.5vh)` -> `translate(29.5vw, 0.5vh)` — dihitung dari lebar wordmark terukur 198,2px @28px: setengah wordmark 99,1px + celah 2px + setengah logo 14px = 115,1px ≈ 29.5vw pada layar 391px (dulu 31vw = celah ~8px). Sejajar vertikal (0.5vh) + teks + ukuran judul dari v25 tidak berubah. `sw.js` CACHE naik ke `pintaru-pwa-v26`. Catatan: tes live v25 di Chrome perangkat dihentikan karena digantikan instruksi ini (jendela tes ditutup); v26 dites live tersendiri sesudah commit.

- 2026-12-03 ~13:3x WIB (celah HP 15px / PC 1px, shell v27 — atas permintaan user: "untuk tampilan hp biar saja 15px, untuk tampilan pc 1px"): celah tepi-kiri logo ke huruf S kini dibedakan per perangkat. HP: geser logoSeq 58%/67% 29.5vw -> 32.9vw (dihitung dari lebar wordmark terukur 198,2px @28px: 99,1 + 15 + 14 = 128,1px ≈ 32.9vw pada layar 391px — kembali ke celah 15px seperti v20–v24). PC (lebar >= 768px): geser 135px tetap via definisi ulang @keyframes logoSeq di dalam @media (min-width: 768px) — font wordmark sudah mentok 34px (7.2vw >= 34px mulai 472px) sehingga lebar wordmark tetap 240,7px dan 135px = 120,35 + 1 + 14; definisi di dalam media query yang cocok menggantikan definisi global. Sejajar vertikal (0.5vh) + teks + ukuran judul dari v25 tidak berubah. `sw.js` CACHE naik ke `pintaru-pwa-v27`. Catatan: tes live v26 di Chrome perangkat dihentikan karena digantikan instruksi ini (jendela tes ditutup); v27 dites live tersendiri di dua lebar jendela (HP ~390px dan PC) sesudah commit.

- 2026-12-03 ~13:4x WIB (celah PC 1px -> 2px, shell v28 — atas permintaan user: "tampilan pc jadi 2px"): geser PC di @media logoSeq 135px -> 136px (120,35 + 2 + 14, dihitung dari lebar wordmark 240,7px @34px). Celah HP tetap 15px (32.9vw). `sw.js` CACHE naik ke `pintaru-pwa-v28`. Catatan: tes live v27 di Chrome perangkat dihentikan karena digantikan instruksi ini (jendela tes ditutup); v28 dites live tersendiri di dua lebar jendela (HP ~390px dan PC) sesudah commit.

- 2026-12-03 ~13:5x WIB (celah PC 2px -> 8px, shell v29 — atas permintaan user: "pc jadi 4x", diartikan 4 kali celah PC saat itu (2px) = 8px; bila maksudnya 4px, geser jadi 138px): geser PC di @media logoSeq 136px -> 142px (120,35 + 8 + 14, dihitung dari lebar wordmark 240,7px @34px). Celah HP tetap 15px (32.9vw). `sw.js` CACHE naik ke `pintaru-pwa-v29`. Catatan: tes live v28 di Chrome perangkat dihentikan karena digantikan instruksi ini (jendela tes ditutup); v29 dites live tersendiri di dua lebar jendela (HP ~390px dan PC) sesudah commit.

- 2026-12-03 ~13:5x WIB (celah PC 8px -> 4px, shell v30 — KOREKSI atas permintaan user: "4px"; "pc jadi 4x" ternyata berarti 4px, bukan 4 kali 2px = 8px seperti yang dibangun di v29): geser PC di @media logoSeq 142px -> 138px (120,35 + 4 + 14, dihitung dari lebar wordmark 240,7px @34px). Celah HP tetap 15px (32.9vw). `sw.js` CACHE naik ke `pintaru-pwa-v30`. Catatan: tes live v29 di Chrome perangkat dihentikan karena digantikan instruksi ini (jendela tes ditutup); v30 dites live tersendiri di dua lebar jendela (HP ~390px dan PC) sesudah commit.

- 2026-12-03 ~14:1x WIB (celah PC = jarak vertikal 36px, shell v31 — atas permintaan user: "jarak logo kekanan tulisan PINTARU - GIS itu sama dengan jarak logo diatas tulisan SELAMAT DATANG, sama nilai px nya"): PENGUKURAN di Chrome perangkat (tugas browser-task:9b8853e4, 7 menit, 1920x889, dua pemuatan posisi identik): bawah logo y 402, atas elemen judul y 431 (turunan, bukan getBoundingClientRect — browser tidak bisa menjalankan JS di halaman), puncak huruf SELAMAT DATANG y 438 → celah vertikal TERLIHAT 36px (kotak elemen 29px). Geser PC 138px -> 170px (120,35 + 36 + 14). Celah HP tetap 15px (32.9vw). Catatan ukur: tinggi jendela sempat 945px lalu 889px selama sesi — angka berlaku untuk 1920x889; celah vertikal = 6,5% tinggi viewport − konstanta, jadi bila jendela berubah jauh, kesamaan perlu dihitung ulang. `sw.js` CACHE naik ke `pintaru-pwa-v31`.

- 2026-12-03 ~18:5x WIB (deployment baru v113be, shell v32 — deployment BARU, bukan New version): iframe shell pindah ke `/exec` deployment baru (`AKfycbwx8N1oFKp-MSGsUZN2Xi2r6euH9pyni0EZ6Wsm8V9R_FXkDIttDJNCYak4oa9b6ul-aw`); tidak ada perubahan splash/desain (v31 sudah dikonfirmasi user "Sudah cocok kok"); `sw.js` CACHE naik ke `pintaru-pwa-v32`.

- 2026-12-03 ~20:5x WIB (teks splash mode gelap biru PINTARU, shell v33 — atas permintaan user: "saat mode gelap, warna teksnya ... biru PINTARU"): aturan baru `html.pintaru-gelap #pintaru-loading .wordmark, .judul { color: #5140ef; }` — hanya kedua teks splash (PINTARU - GIS + SELAMAT DATANG); logo (gambar) dan pesan offline tidak berubah; mode terang tetap putih di atas biru. Kontras terukur #5140ef di #0b1220 = 2,97:1 (di bawah ambang 3:1 teks besar; putih sebelumnya 18,72:1) — teks akan tampak lebih redup dari sebelumnya. `sw.js` CACHE naik ke `pintaru-pwa-v33`.
