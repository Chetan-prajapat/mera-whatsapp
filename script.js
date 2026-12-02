const STORAGE_KEYS = {
  THEME: "mera_wa_theme",
  HISTORY: "mera_wa_history",
};

const form = document.getElementById("whatsappForm");
const countryCodeEl = document.getElementById("countryCode");
const phoneEl = document.getElementById("phoneNumber");
const messageEl = document.getElementById("messageInput");
const errorMsg = document.getElementById("errorMsg");
const themeToggle = document.getElementById("themeToggle");
const recentSection = document.getElementById("recentSection");
const recentList = document.getElementById("recentList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

// Initialize theme
function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = saved || (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", theme);
}

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem(STORAGE_KEYS.THEME, next);
});

// Clean phone number & build wa.me URL
function getCleanPhone() {
  return phoneEl.value.replace(/\D/g, "");
}

function buildWhatsAppUrl() {
  const cleanPhone = getCleanPhone();
  if (cleanPhone.length < 5) {
    errorMsg.hidden = false;
    phoneEl.focus();
    return null;
  }
  errorMsg.hidden = true;

  const fullNumber = `${countryCodeEl.value}${cleanPhone}`;
  const text = messageEl.value.trim();
  const baseUrl = `https://wa.me/${fullNumber}`;
  return text ? `${baseUrl}?text=${encodeURIComponent(text)}` : baseUrl;
}

// Recent numbers history
function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY)) || [];
  } catch {
    return [];
  }
}

function saveToHistory(code, number) {
  const entry = { code, number };
  const history = getHistory().filter(
    (item) => !(item.code === code && item.number === number)
  );
  history.unshift(entry);
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history.slice(0, 5)));
  renderHistory();
}

function renderHistory() {
  const history = getHistory();
  if (history.length === 0) {
    recentSection.hidden = true;
    return;
  }
  recentSection.hidden = false;
  recentList.innerHTML = "";
  history.forEach(({ code, number }) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "recent-chip";
    btn.textContent = `+${code} ${number}`;
    btn.addEventListener("click", () => {
      countryCodeEl.value = code;
      phoneEl.value = number;
      errorMsg.hidden = true;
      phoneEl.focus();
    });
    recentList.appendChild(btn);
  });
}

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEYS.HISTORY);
  renderHistory();
});

// Form submit -> open WhatsApp
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const url = buildWhatsAppUrl();
  if (!url) return;

  saveToHistory(countryCodeEl.value, getCleanPhone());
  window.open(url, "_blank", "noopener,noreferrer");
});

// Clear error on input
phoneEl.addEventListener("input", () => {
  if (!errorMsg.hidden && getCleanPhone().length >= 5) {
    errorMsg.hidden = true;
  }
});

initTheme();
renderHistory();
