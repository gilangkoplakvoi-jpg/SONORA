# SONORA — Your Music, Your World

SONORA adalah prototipe frontend pemutar musik dengan tema hitam dan merah maroon.

## Menjalankan di komputer
1. Install Node.js versi LTS.
2. Ekstrak folder `SONORA`.
3. Buka terminal di folder tersebut.
4. Jalankan:
   ```bash
   npm install
   npm run dev
   ```
5. Buka alamat lokal yang muncul di terminal (biasanya `http://localhost:5173`).

## Fitur preview
- Tampilan responsif untuk desktop dan ponsel.
- Tambah dan putar file audio milik sendiri.
- Play/pause, sebelumnya/berikutnya, progress, volume.
- Mode acak dan ulangi.
- Favorit dan pembuatan playlist (sementara di memori browser).

## Batasan saat ini
Ini masih prototipe frontend. Belum ada login, sinkronisasi antarperangkat, backend/database, katalog streaming berlisensi, atau aplikasi Android. Daftar dan favorit belum tersimpan permanen. File audio lokal tidak diunggah ke server.

## Struktur
- `index.html`: kerangka halaman.
- `src/css/style.css`: seluruh tampilan.
- `src/js/app.js`: interaksi antarmuka.
- `src/js/player.js`: logika pemutar.
- `src/js/library.js`: fondasi pengelolaan koleksi.


## Sumber musik gabungan (v0.4)
- Tab YouTube menerima URL atau ID video dan memutarnya lewat YouTube embedded player resmi.
- Tab Music Catalog adalah titik integrasi untuk penyedia musik berlisensi (contoh kandidat: Jamendo).
- Tidak ada pengunduhan/ekstraksi audio YouTube. Embedded player mengikuti aturan YouTube, termasuk iklan dan batasan pemutaran latar belakang.
- Integrasi katalog Jamendo belum aktif. Sebelum diaktifkan, periksa lisensi setiap rekaman, atribusi, dan izin penggunaan aplikasi; ketentuan API Jamendo membatasi penggunaan komersial tanpa menghubungi tim lisensi.

## Pengembangan selanjutnya
Tambahkan backend (misalnya Next.js API routes) untuk menyimpan konfigurasi rahasia dan memanggil penyedia katalog dengan aman. Jangan menaruh kredensial rahasia di file JavaScript frontend.
