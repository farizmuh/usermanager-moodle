# Moodle Exam User Generator

![Tampilan Antarmuka Moodle Exam User Generator](assets/preview.png)

> **Aplikasi Web Client-Side (SPA) Modern** untuk memformat dan mengonversi data mentah siswa (Excel/CSV/Paste) menjadi file CSV siap impor (**Bulk Upload Users**) serta Rekap Kartu Login Peserta Ujian Moodle dalam hitungan milidetik.

Aplikasi ini berjalan **100% di sisi browser (client-side)** tanpa server backend atau database eksternal. Semua data aman dan tidak pernah dikirim ke internet luar.

---

## 🚀 Fitur Utama

1. **Tata Letak Dashboard Modern & Terstruktur:**
   - **Baris Konfigurasi Global (3 Kolom Sebaris):** Menata berdampingan secara rapi di bagian atas: (1) Parameter Ujian & Penomoran, (2) Pengaturan Password, dan (3) Email & Pengelompokan Moodle, sehingga seluruh parameter dapat dipantau sekaligus tanpa perlu scroll jauh.
   - **Area Kerja Utama:** Panel Input Siswa di sebelah kiri (Upload File Excel/CSV & Copy-Paste) dan Panel Pratinjau & Ekspor yang luas di sebelah kanan.

2. **Parameter Format Ujian:**
   - **Prefix Kode Ujian:** Default `uji` (bebas diubah).
   - **Kode Jurusan:** Pilihan cepat (`TKJ`, `RPL`, `MM/DKV`, `AKL`, `OTKP`, `TSM`) atau input bebas (otomatis lowercase & tanpa spasi).
   - **Tingkat / Kelas:** Pilihan cepat (`X`, `XI`, `XII`, `X-1`, `XI-1`, dll) atau input bebas (otomatis lowercase & tanpa spasi).
   - **Nomor Awal Absen:** Menentukan nomor urut mulai (default: `1`).
   - **Format Digit Absen (Zero-Padding):** Pilihan 2 digit (`01`, `02`) atau 3 digit (`001`, `002`).
   - **Contoh Hasil Lastname:** `[prefix][jurusan][kelas]_[absen]` (misal: `ujitkjx_01`).

3. **Fleksibilitas Password:**
   - **Mode Utama (Password Seragam):** Admin mengetik password (misal: `Ujian2026*`), seluruh baris siswa di tabel preview langsung diperbarui secara *real-time*.
   - **Show / Hide Password:** Ikon mata untuk menyembunyikan atau melihat teks password.
   - **Checklist Kebijakan Password Moodle:** Indikator non-blokir untuk 8+ karakter, huruf besar, huruf kecil, angka, dan simbol.
   - **Mode Sekunder (Password Acak per Siswa):** Menghasilkan 8 karakter alfanumerik yang mudah dibaca (menghindari karakter ambigu seperti `0`, `O`, `l`, `1`, `I`).

4. **Format Email Unik Mengandung Jurusan & Kelas:**
   - **Pola Default:** `[username].[jurusan].[kelas]@[domain]` (misal: `26-01-10-001.tkj.x@ujian.smk.id`). Menjamin keunikan 100% sekaligus memudahkan identifikasi jurusan dan kelas akun siswa.
   - **Pilihan Pola Lainnya:**
     - `[jurusan][kelas]_[username]@[domain]` (misal: `tkjx_26-01-10-001@ujian.smk.id`)
     - `[username]_[jurusan][kelas]@[domain]` (misal: `26-01-10-001_tkjx@ujian.smk.id`)
     - `[lastname]@[domain]` (misal: `ujitkjx_01@ujian.smk.id`)
     - `[username]@[domain]` (standar tanpa jurusan/kelas)
   - Dilengkapi *Live Sample Badge* yang langsung berubah saat Anda mengganti jurusan, kelas, atau domain.

5. **Metode Input Data Siswa:**
   - **Tab Upload Excel / CSV:** Mendukung drag & drop file `.xlsx`, `.xls`, `.csv`. Dilengkapi tombol **"Download Template Excel (.xlsx)"** dan deteksi kolom otomatis (Kolom 1: Username, Kolom 2: Nama Lengkap).
   - **Tab Copy-Paste:** Textarea untuk menempel data 2 kolom langsung dari Microsoft Excel atau Google Sheets.
   - **Tombol Data Contoh:** Memuat 36 data siswa realistis dalam 1 klik untuk pengujian instan.

6. **Fitur Ekspor & Output:**
   - **Download CSV Moodle (`.csv`):** Menggunakan format UTF-8 dengan BOM dan pemisah koma (`,`), 100% kompatibel dengan menu *Site Administration > Users > Accounts > Upload users*.
   - **Download Rekap Kartu Login (`.xlsx`):** File Excel rapi berisi No Absen, Nama Lengkap, Kode Kelas, Username Login, dan Password untuk pengawas ruang ujian.
   - **Salin Teks CSV:** Salin instan ke clipboard.

---

## 📂 Struktur File

```
usermanager-moodle/
├── assets/
│   └── preview.png  # Tangkapan layar antarmuka aplikasi
├── index.html       # Tampilan antarmuka SPA lengkap dengan Tailwind CSS & Lucide Icons
├── app.js           # Mesin pemrosesan, validasi, dan SheetJS import/export
└── README.md        # Dokumentasi penggunaan aplikasi
```

---

## 🛠️ Cara Menjalankan

Cukup buka file [index.html](file:///f:/koding/usermanager-moodle/index.html) langsung di browser modern apapun (Google Chrome, Microsoft Edge, Mozilla Firefox, dll). Tidak perlu menginstal web server (seperti XAMPP atau Apache) atau dependensi Node.js!

---

## 📖 Panduan Upload ke Moodle

1. Buka Moodle sebagai Administrator.
2. Masuk ke menu: **Site administration** > **Users** > **Accounts** > **Upload users**.
3. Unggah file CSV yang telah diunduh dari aplikasi ini.
4. Atur pengaturan berikut:
   - **CSV delimiter:** `,` (koma)
   - **Encoding:** `UTF-8`
5. Pada bagian **Settings**:
   - **Upload type:** `Add new only, skip existing` (atau `Add new and update existing` jika ingin memperbarui data lama).
   - **New user password:** `Field required in file` (karena password sudah disediakan di file CSV).
6. Klik tombol **Upload users**. Seluruh akun siswa langsung aktif dan siap digunakan untuk ujian!
