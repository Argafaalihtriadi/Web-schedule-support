/**
 * =====================================================
 *  ⚠️ JANGAN EDIT FILE INI SECARA LANGSUNG
 * =====================================================
 *
 * Berkas ini di-generate otomatis oleh inject-config.js dari .env
 *
 * Untuk mengubah konfigurasi:
 *  - Lokal (Laragon/PC): Edit berkas .env lalu jalankan:
 *      node inject-config.js
 *  - Netlify/Cloud Hosting: Set Environment Variables di
 *      Site settings > Environment variables
 *
 * FORMAT KOLOM GOOGLE SHEETS (baris pertama = header):
 *   Kolom A: date        → Tanggal (format: DD/MM/YYYY, contoh: 25/05/2026)
 *   Kolom B: name        → Nama karyawan
 *   Kolom C: shift       → Kode shift (Sh.1, wfh.1, dll)
 *   Kolom D: time        → Jam kerja (08:00 - 17:00)
 *   Kolom E: status      → ON-DUTY atau OFF atau LIBUR
 *   Kolom F: note        → Catatan opsional (mis: Libur, Beda Jam)
 *
 * =====================================================
 *
 * CARA MENGGUNAKAN:
 *  1. Salin file ini menjadi config.js:
 *       cp config.example.js config.js
 *  2. Isi nilai konfigurasi di config.js sesuai kebutuhan Anda
 *
 * =====================================================
 */

const CONFIG = {
  // URL Google Apps Script Web App deployment
  // Ganti dengan URL deployment Anda
  SHEET_API_URL: "https://script.google.com/macros/s/YOUR_SCRIPT_ID_HERE/exec",

  // Interval auto-refresh dalam milidetik (default: 5 menit)
  REFRESH_INTERVAL: 5 * 60 * 1000,

  // Nama tim (tampil di header)
  TEAM_NAME: "Your Team Name",

  // Judul halaman
  PAGE_TITLE: "Your Team On-Duty Schedule",
};
