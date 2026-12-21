# RakitSkill — Katalog Modul Belajar SMA & UTBK-SNBT

**RakitSkill** adalah aplikasi web statis berbasis lokal (*client-side*) untuk membantu siswa SMA Kelas 10–12 merencanakan persiapan **UTBK-SNBT**, **PAS / PAT**, dan **Ujian Sekolah** secara terstruktur tanpa perlu login atau membuat akun.

---

## Fitur Utama

1. **Katalog Silabus Asimetris (12 Modul Terkurasi)**
   - Memuat 12 modul belajar dari `data/modulBelajar.json` secara asinkron via Fetch API.
   - Layout responsif 3 layar: 1 kolom di HP (`375px`), 2 kolom di Tablet (`768px`), dan asimetris di Desktop (`1280px` — 1 kartu prioritas utama + grid 2×2 pendamping + baris lanjutan).
2. **Pencarian Live, Filter Presisi & Pengurutan**
   - **Live Search:** Mencari berdasarkan judul modul, kode subtes, subtes, deskripsi, maupun nama bab.
   - **Filter Subtes:** `Semua`, `Penalaran`, `Literasi`, `Sains`, dan `Soshum`.
   - **Filter Estimasi Durasi:** `Semua`, `< 2 Jam`, `2–3 Jam`, dan `> 3 Jam`.
   - **5 Mode Pengurutan:** Prioritas Utama, Durasi Tercepat, Durasi Terlama, Jumlah Soal Terbanyak, dan Judul A–Z.
3. **Pratinjau Silabus (Bootstrap Modal)**
   - Menampilkan gambar pendukung, ringkasan jumlah bab, jumlah soal, estimasi durasi, tingkat ujian, rincian bab, serta tombol simpan/hapus ke Target Belajar (mendukung tombol `Esc` & *focus trap* bawaan Bootstrap).
4. **Target Belajar (`localStorage` + Bootstrap Offcanvas)**
   - Menambah/menghapus modul ke daftar **Target Saya** dengan badge jumlah dinamis di navbar.
   - Menandai modul selesai melalui checkbox interaktif lengkap dengan *progress bar* persentase lokal.
   - **Ekspor Ringkasan Target (`.txt`)** dan **Reset Target** dengan konfirmasi aman.
   - Pembacaan/penulisan `localStorage` dibungkus `try/catch` agar aman jika JSON browser rusak.
5. **Form Request Modul Baru (Validasi Client-Side)**
   - Validasi input tanpa reload halaman memakai `.is-invalid`, `.invalid-feedback`, dan `aria-invalid` untuk **Nama Lengkap** (min. 3 karakter), **Email Aktif** (format email valid), dan **Target Ujian** (wajib dipilih), serta menyimpan riwayat usulan ke `localStorage`.
6. **Ketahanan 3 State UI (Loading, Empty, Error)**
   - **Loading State:** Skeleton `.placeholder-glow` saat memuat JSON.
   - **Empty State:** Pesan informatif dengan tombol `Reset Semua Filter`.
   - **Error State:** Alert `.alert-danger` dengan tombol `Muat Ulang Data` dan `Pakai Data Cadangan` (`FALLBACK_MODULES`).

---

## Teknologi & Palet Warna

- **HTML5 Semantik:** `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`.
- **Bootstrap 5.3.3 (Offline via `npm` + Sass Theme):**
  - Dikompilasi lokal dari `scss/bootstrap-theme.scss` ke `dist/css/bootstrap.min.css` tanpa CDN.
  - Palet **Frost & Deep Teal**:
    - `#0D7480` (`$primary`) — Aksen utama, CTA, nav aktif, progress bar
    - `#4B5E68` (`$secondary`) — Teks sekunder & tombol outline
    - `#F7F9FA` (`$light`, `$body-bg`) — Latar halaman *Frost*
    - `#ECF0F2` (`$body-secondary-bg`) — Pita pemisah bilah filter
    - `#1F3038` (`$dark`, `$body-color`) — Teks utama & footer
    - `#D5DFE4` (`$border-color`) — Garis batas kartu & komponen
    - `#FFFFFF` (`$card-bg`) — Permukaan kartu, input, modal, dan offcanvas
- **JavaScript ES6 Modular:** `fetch()`, `localStorage`, *event delegation*, dan validasi DOM.

---

## Struktur Proyek

```text
RakitSkill/
├── asset/
│   └── Gemini_Generated_Image_986b861e1f6079e7.png   # Logo navbar RakitSkill
├── data/
│   └── modulBelajar.json                             # Data 12 modul belajar SMA & UTBK-SNBT
├── dist/
│   └── css/
│       └── bootstrap.min.css                         # Hasil kompilasi tema Bootstrap 5.3.3
├── js/
│   ├── main.js                                       # Entry point, event binding, ekspor & modal/offcanvas
│   ├── data.js                                       # Fetch JSON, normalisasi data, & FALLBACK_MODULES
│   ├── state.js                                      # appState, filter/sort, & persistensi localStorage
│   ├── render.js                                     # Render katalog, 3 state UI, modal, & offcanvas
│   └── validation.js                                 # Validasi form request modul client-side
├── scss/
│   └── bootstrap-theme.scss                          # Override variabel tema Bootstrap 5.3.3
├── index.html                                        # Halaman utama 4 section + footer + overlay
├── package.json                                      # Konfigurasi npm & script build:css
└── README.md                                         # Dokumentasi proyek
```

---

## Cara Menjalankan Proyek

### 1. Prasyarat
- Node.js & npm terpasang (untuk mengelola dependensi Bootstrap 5.3.3 dan Sass).
- Server HTTP lokal (misalnya **Live Server** di VS Code atau `npx serve`), **bukan** dibuka langsung via `file://`, agar `<script type="module">` dan `fetch("./data/modulBelajar.json")` berjalan tanpa diblokir CORS browser.

### 2. Instalasi & Build Tema CSS (Opsional jika `node_modules/` & `dist/` sudah ada)
```bash
npm install
npm run build:css
```

### 3. Menjalankan Aplikasi di Browser
- **Via VS Code Live Server:** Klik kanan `index.html` → **Open with Live Server**.
- **Via Terminal:**
  ```bash
  npx serve .
  ```
  Lalu buka alamat lokal yang ditampilkan di browser (mis. `http://localhost:3000`).

> **Mode Cadangan CORS:** Jika halaman dibuka langsung melalui `file://` dan `fetch` gagal, *Error State* akan muncul dengan tombol **Pakai Data Cadangan** untuk memuat `FALLBACK_MODULES` secara lokal.

---

## Tim Pengembang

Hak Cipta 2026 **RakitSkill** — Karya Kelompok 7.
