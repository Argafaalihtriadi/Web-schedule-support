/**
 * app.js — Logsupport On-Duty Dashboard
 * Reads employee schedule from Google Sheets via Apps Script Web App
 * Real-time shift tracking & LIBUR flag support
 */

// ===== STATE =====
let allEmployees = [];
let currentFilter = "all";
let lastRenderedMinute = -1;

// ===== DOM REFS =====
const grid = document.getElementById("cards-grid");
const loadingState = document.getElementById("loading-state");
const errorState = document.getElementById("error-state");
const errorMsg = document.getElementById("error-msg");
const statOn = document.getElementById("stat-on");
const statOff = document.getElementById("stat-off");
const statLibur = document.getElementById("stat-libur");
const statTotal = document.getElementById("stat-total");
const lastUpdated = document.getElementById("last-updated");
const btnRefresh = document.getElementById("btn-refresh");

// ===== DATETIME CLOCK =====
function updateClock() {
  const now = new Date();
  const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const d = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
  const t = `${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;
  document.getElementById("datetime").textContent = `${d} pukul ${t}`;

  // Re-evaluate shift statuses every minute on the dot (real-time auto transition)
  const currentMinute = now.getMinutes();
  if (currentMinute !== lastRenderedMinute) {
    lastRenderedMinute = currentMinute;
    if (allEmployees.length > 0) {
      renderCards(allEmployees);
      updateStats(allEmployees);
    }
  }
}
setInterval(updateClock, 1000);
updateClock();

// ===== SHIFT LOGIC FUNCTIONS =====

/**
 * Normalizes a status string to lowercase and removes spaces
 */
function normalizeStatus(status) {
  if (!status) return "off";
  return status.toLowerCase().replace(/\s/g, "-").trim();
}

/**
 * Checks if current local time is within shift time range.
 * Supports cross-midnight shifts (e.g. 23:00 - 08:00).
 */
function checkIfTimeInRange(timeStr) {
  if (!timeStr) return false;

  // Match pattern like 08:00 - 17:00, 08.00-17.00, etc.
  const timeRegex = /(\d{1,2})[:.](\d{2})\s*-\s*(\d{1,2})[:.](\d{2})/;
  const match = timeStr.match(timeRegex);
  if (!match) return false;

  const startHour = parseInt(match[1], 10);
  const startMin = parseInt(match[2], 10);
  const endHour = parseInt(match[3], 10);
  const endMin = parseInt(match[4], 10);

  const now = new Date();
  const curHour = now.getHours();
  const curMin = now.getMinutes();

  const startM = startHour * 60 + startMin;
  const endM = endHour * 60 + endMin;
  const curM = curHour * 60 + curMin;

  if (endM > startM) {
    // Normal day shift
    return curM >= startM && curM < endM;
  } else if (endM < startM) {
    // Overnight shift crossing midnight
    return curM >= startM || curM < endM;
  } else {
    // Equal start and end times (treat as ON-DUTY for 24h setup)
    return true;
  }
}

/**
 * Resolves the active dynamic status of an employee
 */
function getStatus(emp) {
  const sheetStatus = normalizeStatus(emp.status);

  // If the sheet status is explicitly set to LIBUR, it overrides everything and has no auto changes
  if (sheetStatus === "libur") {
    return "libur";
  }

  // If there is shift working time specified, compute status dynamically based on current local time
  if (emp.time) {
    const isNowOnDuty = checkIfTimeInRange(emp.time);
    return isNowOnDuty ? "on-duty" : "off";
  }

  // Fallback to sheet status if no time is specified
  return sheetStatus === "on-duty" ? "on-duty" : "off";
}

// ===== LOAD DATA =====
async function loadData() {
  showLoading(true);
  hideError();

  try {
    // Cek apakah URL sudah dikonfigurasi
    if (CONFIG.SHEET_API_URL.includes("YOUR_SCRIPT_ID_HERE")) {
      // Mode demo: gunakan data dummy
      allEmployees = getDemoData();
      renderCards(allEmployees);
      updateStats(allEmployees);
      setLastUpdated();
      showLoading(false);
      return;
    }

    const url = `${CONFIG.SHEET_API_URL}?t=${Date.now()}`; // cache buster
    const res = await fetch(url);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (data && data.error) {
      throw new Error(data.message || "Terjadi kesalahan pada Google Apps Script.");
    }

    if (!Array.isArray(data)) throw new Error("Format data tidak valid.");

    allEmployees = data;
    renderCards(allEmployees);
    updateStats(allEmployees);
    setLastUpdated();
    showLoading(false);

  } catch (err) {
    showLoading(false);
    showError(`Gagal memuat data: ${err.message}`);
    console.error(err);
  }
}

// ===== RENDER CARDS =====
function renderCards(employees) {
  grid.innerHTML = "";
  const filtered = filterEmployees(employees);

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--text-muted);font-size:15px;">Tidak ada data untuk filter ini.</div>`;
    return;
  }

  filtered.forEach((emp, i) => {
    const status = getStatus(emp);
    const isOn = status === "on-duty";
    const isLibur = status === "libur";

    const card = document.createElement("div");
    card.className = `card ${isOn ? "on-duty" : (isLibur ? "libur" : "")}`;
    card.style.animationDelay = `${i * 50}ms`;
    card.dataset.status = status;

    const noteHtml = emp.note
      ? `<span class="card-shift">${emp.shift}${emp.note ? ` <span style="color:var(--text-muted);font-weight:400;">(${emp.note})</span>` : ""}</span>`
      : `<span class="card-shift">${emp.shift || "—"}</span>`;

    let badgeClass = "badge-off";
    let badgeText = "OFF";

    if (isOn) {
      badgeClass = "badge-on";
      badgeText = "ON-DUTY";
    } else if (isLibur) {
      badgeClass = "badge-libur";
      badgeText = "LIBUR";
    }

    card.innerHTML = `
      <div class="card-header">
        <span class="card-name">${escapeHtml(emp.name)}</span>
        ${emp.time ? `<span class="card-time">${escapeHtml(emp.time)}</span>` : ""}
      </div>
      ${noteHtml}
      <span class="card-badge ${badgeClass}">
        ${badgeText}
      </span>
    `;
    grid.appendChild(card);
  });
}

// ===== FILTER =====
function filterEmployees(employees) {
  if (currentFilter === "all") return employees;
  return employees.filter(emp => {
    const status = getStatus(emp);
    if (currentFilter === "on") return status === "on-duty";
    if (currentFilter === "off") return status === "off";
    if (currentFilter === "libur") return status === "libur";
    return false;
  });
}

// Filter buttons click handler
document.querySelectorAll(".btn-filter").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".btn-filter").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderCards(allEmployees);
  });
});

// ===== STATS =====
function updateStats(employees) {
  let on = 0;
  let off = 0;
  let libur = 0;

  employees.forEach(emp => {
    const status = getStatus(emp);
    if (status === "on-duty") {
      on++;
    } else if (status === "libur") {
      libur++;
    } else {
      off++;
    }
  });

  statOn.textContent = on;
  statOff.textContent = off;
  if (statLibur) statLibur.textContent = libur;
  statTotal.textContent = employees.length;
}

// ===== UI HELPERS =====
function showLoading(show) {
  loadingState.classList.toggle("hidden", !show);
}
function showError(msg) {
  errorMsg.textContent = msg;
  errorState.classList.remove("hidden");
}
function hideError() {
  errorState.classList.add("hidden");
}
function setLastUpdated() {
  const now = new Date();
  const t = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  lastUpdated.textContent = `Update terakhir: ${t}`;
}
function escapeHtml(str) {
  if (!str) return "";
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// ===== REFRESH BUTTON =====
btnRefresh.addEventListener("click", () => {
  btnRefresh.querySelector("svg").style.transform = "rotate(360deg)";
  setTimeout(() => { btnRefresh.querySelector("svg").style.transform = ""; }, 500);
  loadData();
});

// ===== AUTO REFRESH =====
setInterval(loadData, CONFIG.REFRESH_INTERVAL);

// ===== DEMO DATA (saat SHEET_API_URL belum dikonfigurasi) =====
function getDemoData() {
  return [
    { name: "Arga (Demo Shift 1)", shift: "Sh.1", time: "06:00 - 14:00", status: "ON-DUTY", note: "" },
    { name: "Budi (Demo Shift 2)", shift: "Sh.2", time: "14:00 - 22:00", status: "OFF", note: "" },
    { name: "Desman (Demo Shift 3)", shift: "Sh.3", time: "22:00 - 06:00", status: "OFF", note: "" },
    { name: "Nicho Wiji", shift: "Sh.1", time: "08:00 - 17:00", status: "ON-DUTY", note: "" },
    { name: "Made Strada", shift: "Sh.1", time: "08:00 - 17:00", status: "ON-DUTY", note: "" },
    { name: "Imam (Libur Sheet)", shift: "", time: "", status: "LIBUR", note: "Input Gsheet" },
    { name: "Christian Gunawan", shift: "wfh.1", time: "08:00 - 16:00", status: "ON-DUTY", note: "" },
    { name: "Silbiano", shift: "wfh.3", time: "23:00 - 08:00", status: "OFF", note: "" },
    { name: "Bernardius Oddie", shift: "wfh.2", time: "16:00 - 23:00", status: "OFF", note: "" },
  ];
}

// ===== INIT =====
document.title = CONFIG.PAGE_TITLE;
loadData();
