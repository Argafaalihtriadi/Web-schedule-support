/**
 * =====================================================
 *  GOOGLE APPS SCRIPT — PASTE DI APPS SCRIPT EDITOR
 * =====================================================
 *
 * CARA DEPLOY:
 * 1. Buka Google Sheets Anda
 * 2. Menu: Extensions > Apps Script
 * 3. Hapus kode yang ada, paste seluruh file ini
 * 4. Ganti SHEET_NAME dan SHEET_ID sesuai milik Anda
 * 5. Klik "Deploy" > "New deployment"
 * 6. Pilih type: "Web App"
 * 7. Execute as: "Me"
 * 8. Who has access: "Anyone"
 * 9. Klik Deploy, copy URL-nya
 * 10. Paste URL ke config.js di website Anda
 *
 * FORMAT SHEET1 (baris 1 = header, baris 2+ = data):
 *   Kolom A: date    → Tanggal (format: DD/MM/YYYY, contoh: 25/05/2026)
 *   Kolom B: name    → Nama karyawan
 *   Kolom C: shift   → Kode shift (Sh.1, wfh.2, dst)
 *   Kolom D: time    → Jam kerja (08:00 - 17:00)
 *   Kolom E: status  → ON-DUTY atau OFF atau LIBUR
 *   Kolom F: note    → Catatan (opsional, mis: Libur, Beda Jam)
 *
 * FORMAT SHEET2 — KONTAK WHATSAPP (baris 1 = header, baris 2+ = data):
 *   Kolom A: name    → Nama karyawan (harus sama persis dengan Sheet1)
 *   Kolom B: phone   → Nomor telepon (format: 08xxx atau 628xxx)
 * =====================================================
 */

// ⬇️ GANTI DENGAN ID SHEET ANDA (dari URL Google Sheets)
// Contoh URL: https://docs.google.com/spreadsheets/d/1aBcDeFgH.../edit
// Ambil bagian: 1aBcDeFgH...
const SHEET_ID = "1Aycwt5PBtxRYYk2Zo8cdDrnJsHtpUP_Ak-U_v77Idqs";

// ⬇️ NAMA TAB / SHEET (nama di bagian bawah, default biasanya "Sheet1")
const SHEET_NAME = "Sheet1";

// ⬇️ NAMA TAB KONTAK WHATSAPP (Sheet2 berisi data nama & nomor telepon)
const CONTACTS_SHEET_NAME = "Sheet2";

/**
 * Menangani GET request dan mengembalikan data sebagai JSON
 */
function doGet(e) {
  try {
    const action = e && e.parameter && e.parameter.action;

    // Jika action=contacts, kembalikan data kontak saja
    if (action === "contacts") {
      const contacts = getContactData();
      return ContentService
        .createTextOutput(JSON.stringify(contacts))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // Default: kembalikan data employee + kontak digabung
    const employees = getEmployeeData();
    const contacts = getContactData();

    // Gabungkan nomor telepon ke data employee berdasarkan nama
    const contactMap = {};
    contacts.forEach(function (c) {
      contactMap[c.name.toLowerCase()] = c.phone;
    });

    employees.forEach(function (emp) {
      const key = emp.name.toLowerCase();
      if (contactMap[key]) {
        emp.phone = contactMap[key];
      }
    });

    return ContentService
      .createTextOutput(JSON.stringify(employees))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    const error = { error: true, message: err.message };
    return ContentService
      .createTextOutput(JSON.stringify(error))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Membaca data dari Google Sheet dan mengembalikan array of objects
 * Menyaring baris berdasarkan tanggal hari ini dengan format DD/MM/YYYY (GMT+7)
 */
function getEmployeeData() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    throw new Error(`Sheet "${SHEET_NAME}" tidak ditemukan.`);
  }

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return []; // Tidak ada data

  // Ambil semua data mulai baris 2 (lewati header)
  // Membaca Kolom A (date) sampai F (note) = 6 kolom
  const range = sheet.getRange(2, 1, lastRow - 1, 6);
  const values = range.getValues();

  // Dapatkan tanggal hari ini dalam format dd/MM/yyyy di Waktu Indonesia Barat (GMT+7)
  const todayStr = Utilities.formatDate(new Date(), "Asia/Jakarta", "dd/MM/yyyy");

  const employees = values
    .filter(row => {
      const dateCell = row[0];
      const normalizedRowDate = formatToDDMMYYYY(dateCell);

      // Bandingkan dengan format dd/MM/yyyy hari ini
      return normalizedRowDate === todayStr;
    })
    .filter(row => row[1] !== "") // Skip baris kosong untuk nama
    .map(row => ({
      name: String(row[1] || "").trim(),
      shift: String(row[2] || "").trim(),
      time: String(row[3] || "").trim(),
      status: String(row[4] || "OFF").trim(),
      note: String(row[5] || "").trim(),
    }));

  return employees;
}

/**
 * Mengonversi/menormalisasi sel tanggal dari Google Sheet menjadi format DD/MM/YYYY
 * Sangat tangguh terhadap format sel bertipe Date maupun String dengan aneka pemisah (/, -, .)
 */
function formatToDDMMYYYY(dateCell) {
  if (!dateCell) return "";

  if (dateCell instanceof Date) {
    return Utilities.formatDate(dateCell, "Asia/Jakarta", "dd/MM/yyyy");
  }

  const str = String(dateCell).trim();
  if (!str) return "";

  // Kasus 1: Format DD/MM/YYYY, DD-MM-YYYY, atau DD.MM.YYYY
  const ddmm = str.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
  if (ddmm) {
    const d = String(ddmm[1]).padStart(2, '0');
    const m = String(ddmm[2]).padStart(2, '0');
    const y = ddmm[3];
    return `${d}/${m}/${y}`;
  }

  // Kasus 2: Format YYYY-MM-DD, YYYY/MM/DD, atau YYYY.MM.DD
  const yymm = str.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})$/);
  if (yymm) {
    const y = yymm[1];
    const m = String(yymm[2]).padStart(2, '0');
    const d = String(yymm[3]).padStart(2, '0');
    return `${d}/${m}/${y}`;
  }

  // Kasus 3: Parsing Date umum melalui standar JS
  try {
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) {
      return Utilities.formatDate(parsed, "Asia/Jakarta", "dd/MM/yyyy");
    }
  } catch (e) {
    // Abaikan
  }

  return str; // Fallback nilai asli
}

/**
 * Membaca data kontak (nama & nomor telepon) dari Sheet2
 * Format Sheet2: Kolom A = nama, Kolom B = nomor telepon
 */
function getContactData() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(CONTACTS_SHEET_NAME);

  if (!sheet) {
    // Sheet2 belum ada, kembalikan array kosong (tidak error)
    return [];
  }

  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return []; // Tidak ada data

  // Membaca Kolom A (name) dan B (phone) = 2 kolom
  const range = sheet.getRange(2, 1, lastRow - 1, 2);
  const values = range.getValues();

  return values
    .filter(function (row) { return row[0] !== ""; })
    .map(function (row) {
      let phone = String(row[1] || "").trim();

      // Normalisasi nomor: ganti awalan 0 dengan 62 (kode negara Indonesia)
      if (phone.startsWith("0")) {
        phone = "62" + phone.substring(1);
      }
      // Hapus karakter non-digit (spasi, tanda hubung, dll)
      phone = phone.replace(/\D/g, "");

      return {
        name: String(row[0] || "").trim(),
        phone: phone
      };
    });
}

/**
 * Test function — jalankan ini dari Apps Script untuk cek data
 */
function testGetData() {
  const data = getEmployeeData();
  Logger.log("Employee Data:");
  Logger.log(JSON.stringify(data, null, 2));

  const contacts = getContactData();
  Logger.log("Contact Data:");
  Logger.log(JSON.stringify(contacts, null, 2));
}
