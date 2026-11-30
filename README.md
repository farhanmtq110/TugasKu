# TugasKu

Aplikasi web untuk mencatat, memantau, dan mengelola daftar tugas kuliah secara praktis. Dibangun menggunakan **TypeScript** dan **Vite** dengan penyimpanan lokal (`localStorage`) sehingga data tugas serta pengaturan profil tetap tersimpan di browser tanpa memerlukan backend.

**Live Demo:** [tugasku.farhance.my.id](https://tugasku.farhance.my.id)

---

## Fitur Utama

- **Dashboard Ringkasan:** Menampilkan sapaan pengguna dinamis, jumlah tugas (total, belum selesai, selesai), bilah progres penyelesaian, serta daftar 3 tugas dengan deadline terdekat.
- **Manajemen Tugas (CRUD):** Tambah, edit, hapus, dan ubah status tugas (*Belum Selesai* / *Selesai*) lengkap dengan judul, mata kuliah, tanggal deadline, dan tingkat prioritas (*Rendah*, *Sedang*, *Tinggi*).
- **Pencarian, Filter & Pengurutan:** Cari tugas berdasarkan judul atau mata kuliah secara *real-time*, filter berdasarkan status, dan urutkan berdasarkan deadline terdekat, prioritas tertinggi, terbaru, atau abjad (A–Z).
- **Agenda Terkelompok:** Mengelompokkan tugas yang belum selesai ke dalam kategori *Terlambat*, *Hari ini*, *7 hari ke depan*, dan *Nanti*.
- **Statistik Visual:** Grafik donat untuk progres keseluruhan dan distribusi prioritas tugas belum selesai, serta grafik cincin progres per mata kuliah.
- **Kalender & Pengingat:** Kalender bulanan interaktif yang menandai tanggal hari ini dan tanggal deadline tugas aktif, dilengkapi daftar pengingat otomatis.
- **Profil Pengguna Dinamis:** Ubah nama pengguna langsung dari panel profil dengan pembaruan sapaan dashboard dan inisial avatar secara *real-time*.
- **Cadangan Data:** Ekspor seluruh daftar tugas ke file `.json` atau reset data dari browser kapan saja.

---

## Teknologi yang Digunakan

- **TypeScript** — Pengetikan statis untuk menjaga keandalan struktur data dan logika aplikasi.
- **Vite** — Bundler dan development server cepat.
- **HTML5 & CSS3** — Tata letak responsif berbasis CSS Grid dan Flexbox dengan variabel tema kustom.
- **Web Storage API (`localStorage`)** — Penyimpanan data tugas dan preferensi nama pengguna di sisi klien.

---

## Struktur Proyek

```text
├── index.html          # Struktur halaman cover, dashboard, form tugas, agenda, statistik, dan tentang
├── src/
│   ├── main.ts         # Logika state, rendering DOM, filter/sort, grafik statistik, dan localStorage
│   └── style.css       # Styling tema, layout responsif, komponen kartu, dan grafik
├── .env.example        # Contoh variabel environment (VITE_APP_NAME, VITE_APP_VERSION)
├── package.json        # Daftar script dan dependensi proyek
└── tsconfig.json       # Konfigurasi compiler TypeScript