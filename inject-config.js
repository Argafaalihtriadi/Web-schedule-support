const fs = require('fs');
const path = require('path');

// Mengambil nilai dari Environment Variables sistem (untuk Netlify/Vercel/dll)
let sheetApiUrl = process.env.SHEET_API_URL || "";
let teamName = process.env.TEAM_NAME || "";
let pageTitle = process.env.PAGE_TITLE || "";

// Membaca berkas .env lokal jika tersedia (untuk development lokal)
try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const lines = envContent.split(/\r?\n/);
    lines.forEach(line => {
      const trimmed = line.trim();
      // Lewati baris komentar atau baris kosong
      if (trimmed.startsWith('#') || !trimmed.includes('=')) return;

      const delimiterIndex = trimmed.indexOf('=');
      const key = trimmed.substring(0, delimiterIndex).trim();
      let value = trimmed.substring(delimiterIndex + 1).trim();

      // Bersihkan tanda kutip luar jika ada
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.substring(1, value.length - 1);
      }

      if (key === 'SHEET_API_URL') sheetApiUrl = value;
      if (key === 'TEAM_NAME') teamName = value;
      if (key === 'PAGE_TITLE') pageTitle = value;
    });
  }
} catch (e) {
  console.log("Catatan: Tidak dapat memproses .env secara lokal:", e.message);
}

// Gunakan nilai default/fallback jika variabel kosong
if (!sheetApiUrl) {
  sheetApiUrl = "YOUR_SCRIPT_ID_HERE";
}
if (!teamName) {
  teamName = "Dc Support Team";
}
if (!pageTitle) {
  pageTitle = "Dc Support Team On-Duty";
}

// Menyusun konten berkas config.js dinamis
const configContent = `/**
 * =====================================================
 *  KONFIGURASI OTOMATIS — JANGAN EDIT FILE INI SECARA MANUAL
 *  Berkas ini di-generate otomatis oleh inject-config.js dari Environment Variables
 * =====================================================
 */

const CONFIG = {
  // URL Google Apps Script Web App deployment
  SHEET_API_URL: "${sheetApiUrl.replace(/"/g, '\\"')}",

  // Interval auto-refresh dalam milidetik (default: 5 menit)
  REFRESH_INTERVAL: 5 * 60 * 1000,

  // Nama tim (tampil di header)
  TEAM_NAME: "${teamName.replace(/"/g, '\\"')}",

  // Judul halaman
  PAGE_TITLE: "${pageTitle.replace(/"/g, '\\"')}",
};
`;

try {
  fs.writeFileSync(path.join(__dirname, 'config.js'), configContent, 'utf8');
  console.log("✅ Berkas config.js berhasil dibuat dengan aman!");
} catch (err) {
  console.error("❌ Gagal menulis berkas config.js:", err.message);
  process.exit(1);
}
