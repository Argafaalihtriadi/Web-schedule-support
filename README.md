# 📋 Web Schedule On-Duty

Dashboard real-time untuk menampilkan jadwal on-duty tim, diambil langsung dari **Google Sheets** melalui **Google Apps Script**. Status shift (ON-DUTY / OFF / LIBUR) dihitung otomatis berdasarkan jam kerja saat ini.

![HTML](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Google Sheets](https://img.shields.io/badge/Google%20Sheets-34A853?style=flat&logo=google-sheets&logoColor=white)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=flat&logo=netlify&logoColor=white)

---

## ✨ Fitur

- 🔴 **Live indicator** — indikator real-time di header
- ⏱️ **Status otomatis** — ON-DUTY / OFF dihitung dari jam shift saat ini, mendukung shift lintas tengah malam
- 🏖️ **Status LIBUR** — override langsung dari Google Sheets
- 🔍 **Filter cepat** — tampilkan semua, ON-DUTY, OFF, atau LIBUR
- 📊 **Statistik ringkasan** — jumlah ON-DUTY, OFF, LIBUR, dan total karyawan
- 🔄 **Auto-refresh** — data diperbarui otomatis setiap 5 menit
- 📱 **Responsive** — tampilan optimal di desktop maupun mobile
- 🎨 **Modern UI** — dark theme dengan animasi halus
- 💬 **Tombol WhatsApp** — tombol chat langsung ke WhatsApp muncul di kartu karyawan jika nomor telepon tersedia

---

## 📁 Struktur Proyek

```
WebScheduleOnDuty/
├── index.html            # Halaman utama
├── style.css             # Stylesheet (dark theme, responsive)
├── app.js                # Logika aplikasi (fetch, render, filter, clock, WhatsApp)
├── config.js             # ⚠️ Konfigurasi (auto-generated, di-gitignore)
├── config.example.js     # Template konfigurasi (aman di-commit)
├── inject-config.js      # Script Node.js: generate config.js dari .env
├── google-apps-script.js # Kode Apps Script (paste di Google Sheets)
├── .env                  # ⚠️ Environment variables lokal (di-gitignore)
├── .env.example          # Template environment variables
├── netlify.toml          # Konfigurasi deployment Netlify
└── .gitignore
```

---

## 🚀 Cara Memulai

### Prasyarat

- [Node.js](https://nodejs.org/) (untuk generate `config.js`)
- Akun Google dengan akses ke Google Sheets
- *(Opsional)* Akun [Netlify](https://www.netlify.com/) untuk hosting

### 1. Clone Repository

```bash
git clone https://github.com/username/WebScheduleOnDuty.git
cd WebScheduleOnDuty
```

### 2. Siapkan Google Sheets

Buat Google Sheets baru dengan **dua sheet tab**:

#### Sheet1 — Data Jadwal

Format header di **baris pertama Sheet1**:

| Kolom | Header   | Contoh Isi         | Keterangan                       |
|-------|----------|--------------------|---------------------------------|
| A     | `date`   | `25/05/2026`       | Tanggal (format: DD/MM/YYYY)    |
| B     | `name`   | `John Doe`         | Nama karyawan                   |
| C     | `shift`  | `Sh.1`             | Kode shift (Sh.1, wfh.1, dll)  |
| D     | `time`   | `08:00 - 17:00`    | Jam kerja                       |
| E     | `status` | `ON-DUTY`          | ON-DUTY / OFF / LIBUR           |
| F     | `note`   | `Beda Jam`         | Catatan opsional                |

#### Sheet2 — Kontak WhatsApp *(Opsional)*

Format header di **baris pertama Sheet2**:

| Kolom | Header  | Contoh Isi       | Keterangan                                    |
|-------|---------|------------------|-----------------------------------------------|
| A     | `name`  | `John Doe`       | Nama karyawan (harus sama persis dengan Sheet1) |
| B     | `phone` | `081234567890`   | Nomor telepon (format `08xxx` atau `628xxx`)  |

> 💡 **Tips:** Sheet2 bersifat opsional. Jika tidak ada atau nama tidak cocok, tombol WhatsApp tidak akan muncul di kartu karyawan tersebut.

### 3. Deploy Google Apps Script

1. Buka Google Sheets → menu **Extensions > Apps Script**
2. Hapus kode yang ada, paste isi dari [`google-apps-script.js`](google-apps-script.js)
3. Ganti nilai `SHEET_ID`, `SHEET_NAME`, dan `CONTACTS_SHEET_NAME` sesuai milik Anda:
   ```js
   const SHEET_ID = "ID_SHEETS_ANDA";       // dari URL Google Sheets
   const SHEET_NAME = "Sheet1";              // tab jadwal
   const CONTACTS_SHEET_NAME = "Sheet2";    // tab kontak WhatsApp
   ```
4. Klik **Deploy > New deployment**
5. Pilih type: **Web App**
6. Execute as: **Me**, Who has access: **Anyone**
7. Klik **Deploy**, salin URL yang diberikan

### 4. Konfigurasi Lokal

Salin file environment dan konfigurasi:

```bash
cp .env.example .env
cp config.example.js config.js
```

Edit file `.env` dan isi dengan URL deployment Anda:

```env
SHEET_API_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
TEAM_NAME=Nama Tim Anda
PAGE_TITLE=Judul Halaman Anda
```

Generate `config.js` dari `.env`:

```bash
node inject-config.js
```

> ✅ File `config.js` akan di-generate otomatis. **Jangan edit `config.js` secara manual.**

### 5. Jalankan Lokal

Buka `index.html` di browser, atau gunakan local server seperti:

- **Laragon** — letakkan folder di `C:\laragon\www\` lalu akses via `http://localhost/WebScheduleOnDuty`
- **VS Code Live Server** — klik kanan `index.html` > *Open with Live Server*
- **Python** — `python -m http.server 8080`

---

## ☁️ Deploy ke Netlify

### Melalui Git (Recommended)

1. Push repository ke GitHub/GitLab
2. Login ke [Netlify](https://app.netlify.com/)
3. Klik **"Add new site" > "Import an existing project"**
4. Pilih repository Anda
5. Set **Environment Variables** di Netlify:
   - `SHEET_API_URL` = URL Apps Script deployment Anda
   - `TEAM_NAME` = Nama tim
   - `PAGE_TITLE` = Judul halaman
6. Build command dan publish directory sudah dikonfigurasi di [`netlify.toml`](netlify.toml)

### Melalui Netlify CLI

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod
```

---

## ⚙️ Konfigurasi

| Variable           | Keterangan                        | Default                        |
|--------------------|-----------------------------------|--------------------------------|
| `SHEET_API_URL`    | URL Google Apps Script Web App    | *(wajib diisi)*                |
| `TEAM_NAME`        | Nama tim di header                | `Dc Support Team`             |
| `PAGE_TITLE`       | Judul tab browser                 | `Dc Support Team On-Duty`     |
| `REFRESH_INTERVAL` | Interval auto-refresh (ms)        | `300000` (5 menit)            |

---

## 💬 Fitur WhatsApp

Tombol WhatsApp akan muncul di pojok kanan bawah setiap kartu karyawan, **hanya jika nomor telepon tersedia** di Sheet2.

### Cara Kerja

```
Google Sheets Sheet2 (Kontak)
    [name, phone]
          │
          ▼
    Apps Script (doGet)
    → Baca Sheet1 (jadwal) + Sheet2 (kontak)
    → Gabungkan data berdasarkan nama
    → Kembalikan JSON dengan field `phone`
          │
          ▼
    Dashboard (Browser)
    → Jika emp.phone ada → tampilkan tombol WA
    → Klik tombol → buka wa.me/628xxx di tab baru
```

### Format Nomor Telepon

Nomor akan dinormalisasi secara otomatis:

| Input di Sheet2    | Dikirim ke wa.me |
|--------------------|-----------------|
| `081234567890`     | `6281234567890` |
| `6281234567890`    | `6281234567890` |
| `+6281234567890`   | `6281234567890` |

### Endpoint Tambahan Apps Script

```
GET {SHEET_API_URL}                → Data jadwal + nomor telepon (default)
GET {SHEET_API_URL}?action=contacts → Hanya data kontak saja
```

---

## 🔄 Cara Kerja

```
Google Sheets  ──►  Apps Script (Web App)  ──►  Dashboard (Browser)
    [Data]              [API JSON]               [Render Cards]
```

1. **Google Sheets** menyimpan data jadwal shift (Sheet1) dan kontak WhatsApp (Sheet2)
2. **Google Apps Script** membaca Sheet1, memfilter berdasarkan tanggal hari ini (GMT+7), menggabungkan nomor telepon dari Sheet2, lalu mengembalikan data sebagai JSON
3. **Dashboard** mengambil data via `fetch()`, menghitung status shift secara real-time berdasarkan jam saat ini, dan merender kartu karyawan beserta tombol WhatsApp
4. Setiap **1 menit**, status ON-DUTY/OFF dievaluasi ulang otomatis tanpa perlu refresh manual
5. Setiap **5 menit**, data di-fetch ulang dari Google Sheets

---

## 🛡️ Keamanan

File-file berikut **tidak di-track oleh Git** karena mengandung data sensitif:

- `.env` — berisi URL API dan konfigurasi
- `config.js` — di-generate dari `.env`

Gunakan `.env.example` dan `config.example.js` sebagai referensi.

---

## 📝 Lisensi

Proyek ini dibuat untuk keperluan internal tim. Silakan sesuaikan dengan kebutuhan Anda dengan baik.
