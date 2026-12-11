// ==========================================
// 1. LICENSE & SANDBOX CONFIGURATION (GUMROAD)
// ==========================================
const GUMROAD_PRODUCT_ID = "M1kFp3kKl5Gaz6U-dl7E8g==";
const GUMROAD_VERIFY_URL = "https://api.gumroad.com/v2/licenses/verify";
const LICENSE_STORAGE_KEY = "fintracker_gumroad_license_v1";
const MAX_DEVICE_USES = 3;

let isUnlocked = false;
let licenseRecord = JSON.parse(localStorage.getItem(LICENSE_STORAGE_KEY)) || null;

function isUzbekistanUser() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return tz === "Asia/Tashkent" || tz === "Asia/Samarkand";
  } catch {
    return false;
  }
}

function buildSampleData() {
  const now = new Date();
  const y = now.getFullYear();
  const mCurr = String(now.getMonth() + 1).padStart(2, "0");
  const prevDate = new Date(y, now.getMonth() - 1, 15);
  const yPrev = prevDate.getFullYear();
  const mPrev = String(prevDate.getMonth() + 1).padStart(2, "0");

  const inUzb = isUzbekistanUser();
  const mult = inUzb ? 12800 : 1;

  return {
    currency: inUzb ? "UZS" : "USD",
    budgets: {
      Housing: 1400 * mult,
      Grocery: 450 * mult,
      Dining: 250 * mult,
      Transportation: 200 * mult
    },
    recurringTemplates: [
      { desc: "Monthly Apartment Rent", amount: 1350 * mult, type: "expense", category: "Housing" },
      { desc: "Client Retainer Payout", amount: 2400 * mult, type: "income", category: "Freelance" }
    ],
    transactions: [
      { date: `${y}-${mCurr}-01`, desc: "Product Design Salary", amount: 4200 * mult, type: "income", category: "Salary" },
      { date: `${y}-${mCurr}-02`, desc: "Monthly Apartment Rent", amount: 1350 * mult, type: "expense", category: "Housing" },
      { date: `${y}-${mCurr}-04`, desc: "Weekly Supermarket Haul", amount: (inUzb ? 168 : 168.5) * mult, type: "expense", category: "Grocery" },
      { date: `${y}-${mCurr}-06`, desc: "Metro Pass & Fuel", amount: 84 * mult, type: "expense", category: "Transportation" },
      { date: `${y}-${mCurr}-08`, desc: "Dinner with Team", amount: 112 * mult, type: "expense", category: "Dining" },
      { date: `${y}-${mCurr}-10`, desc: "Fresh Produce & Groceries", amount: 215 * mult, type: "expense", category: "Grocery" },
      { date: `${y}-${mCurr}-11`, desc: "UI Audit Consulting", amount: 950 * mult, type: "income", category: "Freelance" },
      { date: `${yPrev}-${mPrev}-01`, desc: "Product Design Salary", amount: 4200 * mult, type: "income", category: "Salary" },
      { date: `${yPrev}-${mPrev}-02`, desc: "Monthly Apartment Rent", amount: 1350 * mult, type: "expense", category: "Housing" },
      { date: `${yPrev}-${mPrev}-12`, desc: "Groceries & Household", amount: 390 * mult, type: "expense", category: "Grocery" },
      { date: `${yPrev}-${mPrev}-19`, desc: "Intercity Transit", amount: 240 * mult, type: "expense", category: "Transportation" }
    ]
  };
}

const initialSample = buildSampleData();
let transactions = licenseRecord ? JSON.parse(localStorage.getItem("transactions")) || [] : initialSample.transactions;
let budgets = licenseRecord ? JSON.parse(localStorage.getItem("budgets")) || {} : initialSample.budgets;
let recurringTemplates = licenseRecord ? JSON.parse(localStorage.getItem("recurringTemplates")) || [] : initialSample.recurringTemplates;
let currency = licenseRecord ? localStorage.getItem("currency") || "USD" : initialSample.currency;

let activeCategory = null;
let activeMonth = new Date().toISOString().slice(0, 7);
let searchQuery = "";
let editingIndex = null;
let lastDeleted = null;
let toastTimer = null;
let trendChartInstance = null;
let categoryChartInstance = null;
let deferredInstallPrompt = null;

const CURRENCY_CONFIG = {
  USD: { symbol: "$", decimals: 2, suffix: false },
  KRW: { symbol: "₩", decimals: 0, suffix: false },
  EUR: { symbol: "€", decimals: 2, suffix: false },
  UZS: { symbol: " so'm", decimals: 0, suffix: true }
};

const CHART_PALETTE = [
  "#38bdf8",
  "#34d399",
  "#fbbf24",
  "#a78bfa",
  "#f472b6",
  "#fb923c",
  "#2dd4bf"
];

// DOM Elements — Landing Page & View Switcher
const landingView = document.getElementById("landing-view");
const appView = document.getElementById("app-view");
const backToLandingBtn = document.getElementById("back-to-landing");
const lpHeroUnlockBtn = document.getElementById("lp-hero-unlock-btn");
const lpPricingActivateBtn = document.getElementById("lp-pricing-activate-btn");

// DOM Elements — App Workspace
const sandboxBanner = document.getElementById("sandbox-banner");
const proBadge = document.getElementById("pro-badge");
const openUnlockModalBtn = document.getElementById("open-unlock-modal");
const unlockModal = document.getElementById("unlock-modal");
const closeModalBtn = document.getElementById("close-modal");
const licenseForm = document.getElementById("license-form");
const licenseKeyInput = document.getElementById("license-key-input");
const activateBtn = document.getElementById("activate-btn");
const licenseError = document.getElementById("license-error");
const wipeDataBtn = document.getElementById("wipe-data-btn");

const form = document.getElementById("form");
const dateInput = document.getElementById("date");
const list = document.getElementById("list");
const breakdownList = document.getElementById("breakdown-list");
const clearFilterBtn = document.getElementById("clear-filter");
const monthFilter = document.getElementById("month-filter");
const searchInput = document.getElementById("search-input");
const currencySelect = document.getElementById("currency-select");
const exportCsvBtn = document.getElementById("export-csv");
const backupJsonBtn = document.getElementById("backup-json");
const restoreJsonBtn = document.getElementById("restore-json");
const restoreFileInput = document.getElementById("restore-file");
const toggleBudgetsBtn = document.getElementById("toggle-budgets");
const budgetEditor = document.getElementById("budget-editor");
const budgetInputs = document.getElementById("budget-inputs");
const saveBudgetsBtn = document.getElementById("save-budgets");
const recurringSection = document.getElementById("recurring-section");
const recurringList = document.getElementById("recurring-list");
const toast = document.getElementById("toast");
const toastMsg = document.getElementById("toast-msg");
const undoBtn = document.getElementById("undo-btn");
const installAppBtn = document.getElementById("install-app");
const chartsSection = document.getElementById("charts-section");
const trendSubtitle = document.getElementById("trend-subtitle");

currencySelect.value = currency;

// ==========================================
// VIEW NAVIGATION (LANDING <-> WORKSPACE)
// ==========================================
function showAppView() {
  landingView.hidden = true;
  appView.hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });
  render();
}

function showLandingView() {
  appView.hidden = true;
  landingView.hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });
}

document.querySelectorAll(".launch-demo-btn").forEach((btn) => {
  btn.addEventListener("click", () => showAppView());
});

backToLandingBtn.addEventListener("click", () => showLandingView());
lpHeroUnlockBtn.addEventListener("click", () => openUnlockModal());
lpPricingActivateBtn.addEventListener("click", () => openUnlockModal());

// ==========================================
// 2. ANTI-BYPASS LICENSE VERIFICATION (GUMROAD)
// ==========================================
function applyUnlockUI() {
  sandboxBanner.hidden = isUnlocked;
  proBadge.hidden = !isUnlocked;
  document.querySelectorAll(".lock-icon").forEach((el) => {
    el.hidden = isUnlocked;
  });
}

function openUnlockModal(reasonText) {
  licenseError.hidden = true;
  if (reasonText) {
    licenseError.textContent = reasonText;
    licenseError.hidden = false;
  }
  unlockModal.hidden = false;
  licenseKeyInput.focus();
}

async function activateLicense(key) {
  activateBtn.disabled = true;
  activateBtn.textContent = "Verifying...";
  licenseError.hidden = true;

  try {
    const res = await fetch(GUMROAD_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        product_id: GUMROAD_PRODUCT_ID,
        license_key: key,
        increment_uses_count: "true"
      })
    });

    const data = await res.json();

    if (
      data.success &&
      !data.purchase?.refunded &&
      !data.purchase?.chargebacked &&
      data.uses <= MAX_DEVICE_USES
    ) {
      isUnlocked = true;
      licenseRecord = {
        key,
        purchaseId: data.purchase.id,
        verifiedAt: Date.now()
      };
      localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(licenseRecord));
      saveAll();
      applyUnlockUI();
      unlockModal.hidden = true;
      showAppView();
      showToast("Workspace unlocked! Permanent saving enabled.");
    } else if (data.success && data.uses > MAX_DEVICE_USES) {
      throw new Error(`Activation limit (${MAX_DEVICE_USES} devices) reached for this key.`);
    } else {
      throw new Error(data.message || "Invalid or refunded license key.");
    }
  } catch (err) {
    licenseError.textContent = err.message || "Could not verify key. Check your connection.";
    licenseError.hidden = false;
  } finally {
    activateBtn.disabled = false;
    activateBtn.textContent = "Activate";
  }
}

async function reverifyExistingLicense() {
  if (!licenseRecord?.key || !licenseRecord?.purchaseId) {
    isUnlocked = false;
    applyUnlockUI();
    showLandingView();
    return;
  }

  // Returning PRO user: jump straight into workspace
  showAppView();

  const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
  if (Date.now() - licenseRecord.verifiedAt < SEVEN_DAYS) {
    isUnlocked = true;
    applyUnlockUI();
  }

  try {
    const res = await fetch(GUMROAD_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        product_id: GUMROAD_PRODUCT_ID,
        license_key: licenseRecord.key,
        increment_uses_count: "false"
      })
    });
    const data = await res.json();

    if (data.success && !data.purchase?.refunded && !data.purchase?.chargebacked) {
      isUnlocked = true;
      licenseRecord.verifiedAt = Date.now();
      localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(licenseRecord));
    } else {
      isUnlocked = false;
      localStorage.removeItem(LICENSE_STORAGE_KEY);
    }
  } catch {
    // Keep offline grace state if network is unavailable
  }

  applyUnlockUI();
}

// ==========================================
// 3. PERSISTENCE (GATED IN SANDBOX MODE)
// ==========================================
function saveAll() {
  if (!isUnlocked) return;
  localStorage.setItem("transactions", JSON.stringify(transactions));
  localStorage.setItem("budgets", JSON.stringify(budgets));
  localStorage.setItem("recurringTemplates", JSON.stringify(recurringTemplates));
  localStorage.setItem("currency", currency);
}

// ==========================================
// 4. PWA & APP CORE
// ==========================================
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  installAppBtn.hidden = false;
});

installAppBtn.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installAppBtn.hidden = true;
});

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now - offset).toISOString().slice(0, 10);
}

dateInput.value = getLocalDate();

function formatCurrency(value) {
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.USD;
  const formatted = Number(value).toLocaleString(undefined, {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals
  });
  return cfg.suffix ? `${formatted}${cfg.symbol}` : `${cfg.symbol}${formatted}`;
}

function normalizeCategory(raw) {
  const clean = raw.trim();
  if (!clean) return "Uncategorized";
  return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
}

function showToast(message, showUndo = false) {
  toastMsg.textContent = message;
  undoBtn.hidden = !showUndo;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
    lastDeleted = null;
  }, 5000);
}

function updateMonthOptions() {
  const months = [...new Set(transactions.map((t) => t.date.slice(0, 7)))].sort().reverse();

  monthFilter.innerHTML = '<option value="all">All Months</option>';
  months.forEach((m) => {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    monthFilter.appendChild(opt);
  });

  if (months.includes(activeMonth)) {
    monthFilter.value = activeMonth;
  } else {
    activeMonth = "all";
    monthFilter.value = "all";
  }
}

function renderCharts(monthFiltered, categoryTotals) {
  if (typeof Chart === "undefined") {
    chartsSection.hidden = true;
    return;
  }
  chartsSection.hidden = false;

  const sliceLen = activeMonth === "all" ? 7 : 10;
  trendSubtitle.textContent =
    activeMonth === "all" ? "Monthly Income vs. Expenses" : `Daily Cash Flow (${activeMonth})`;

  const buckets = {};
  monthFiltered.forEach((t) => {
    const key = t.date.slice(0, sliceLen);
    if (!buckets[key]) buckets[key] = { income: 0, expense: 0 };
    if (t.type === "income") {
      buckets[key].income += t.amount;
    } else {
      buckets[key].expense += t.amount;
    }
  });

  const sortedKeys = Object.keys(buckets).sort();
  const labels = sortedKeys.map((k) => (activeMonth === "all" ? k : k.slice(5)));
  const incomeData = sortedKeys.map((k) => buckets[k].income);
  const expenseData = sortedKeys.map((k) => buckets[k].expense);

  if (trendChartInstance) trendChartInstance.destroy();
  const trendCtx = document.getElementById("trend-chart").getContext("2d");
  trendChartInstance = new Chart(trendCtx, {
    type: "bar",
    data: {
      labels: labels.length ? labels : ["No data"],
      datasets: [
        {
          label: "Income",
          data: incomeData.length ? incomeData : [0],
          backgroundColor: "rgba(52, 211, 153, 0.78)",
          borderRadius: 6,
          maxBarThickness: 28
        },
        {
          label: "Expenses",
          data: expenseData.length ? expenseData : [0],
          backgroundColor: "rgba(248, 113, 113, 0.78)",
          borderRadius: 6,
          maxBarThickness: 28
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: "#cbd5e1", boxWidth: 12, font: { size: 11 } }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`
          }
        }
      },
      scales: {
        x: {
          ticks: { color: "#94a3b8", font: { size: 11 } },
          grid: { display: false }
        },
        y: {
          beginAtZero: true,
          ticks: {
            color: "#94a3b8",
            font: { size: 11 },
            callback: (val) => formatCurrency(val)
          },
          grid: { color: "rgba(255, 255, 255, 0.06)" }
        }
      }
    }
  });

  const catEntries = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  const hasExpenses = catEntries.length > 0;

  if (categoryChartInstance) categoryChartInstance.destroy();
  const catCtx = document.getElementById("category-chart").getContext("2d");
  categoryChartInstance = new Chart(catCtx, {
    type: "doughnut",
    data: {
      labels: hasExpenses ? catEntries.map(([cat]) => cat) : ["No Expenses"],
      datasets: [
        {
          data: hasExpenses ? catEntries.map(([, val]) => val) : [1],
          backgroundColor: hasExpenses
            ? catEntries.map((_, i) => CHART_PALETTE[i % CHART_PALETTE.length])
            : ["rgba(255, 255, 255, 0.08)"],
          borderWidth: 0,
          hoverOffset: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "66%",
      plugins: {
        legend: {
          position: "right",
          labels: { color: "#cbd5e1", boxWidth: 11, font: { size: 11 } }
        },
        tooltip: {
          enabled: hasExpenses,
          callbacks: {
            label: (ctx) => `${ctx.label}: ${formatCurrency(ctx.parsed)}`
          }
        }
      }
    }
  });
}

function renderRecurring() {
  recurringList.innerHTML = "";
  recurringSection.hidden = recurringTemplates.length === 0;

  recurringTemplates.forEach((tpl, idx) => {
    const chip = document.createElement("div");
    chip.className = "rec-chip";
    chip.dataset.index = idx;

    const label = document.createElement("span");
    const sign = tpl.type === "income" ? "+" : "-";
    label.textContent = `${tpl.desc} (${sign}${formatCurrency(tpl.amount)})`;

    const removeBtn = document.createElement("span");
    removeBtn.className = "rec-remove";
    removeBtn.dataset.remove = idx;
    removeBtn.title = "Remove template";
    removeBtn.textContent = "×";

    chip.append(label, removeBtn);
    recurringList.appendChild(chip);
  });
}

function renderBudgetEditor() {
  budgetInputs.innerHTML = "";
  const categories = new Set([
    ...Object.keys(budgets),
    ...transactions.filter((t) => t.type === "expense").map((t) => normalizeCategory(t.category))
  ]);

  if (categories.size === 0) {
    const p = document.createElement("p");
    p.className = "empty-state";
    p.textContent = "Add at least one expense category first to set a monthly budget.";
    budgetInputs.appendChild(p);
    return;
  }

  [...categories].sort().forEach((cat) => {
    const field = document.createElement("div");
    field.className = "budget-field";

    const label = document.createElement("label");
    label.textContent = cat;

    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.step = "any";
    input.dataset.category = cat;
    input.placeholder = "No limit";
    input.value = budgets[cat] || "";

    field.append(label, input);
    budgetInputs.appendChild(field);
  });
}

function renderBreakdown(monthFiltered, totalExpenses) {
  breakdownList.innerHTML = "";
  clearFilterBtn.hidden = activeCategory === null;

  const totals = {};
  monthFiltered.forEach((t) => {
    if (t.type === "expense") {
      const cat = normalizeCategory(t.category);
      totals[cat] = (totals[cat] || 0) + t.amount;
    }
  });

  renderCharts(monthFiltered, totals);

  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Add an expense to see your category breakdown.";
    breakdownList.appendChild(empty);
    return;
  }

  entries.forEach(([category, amount]) => {
    const limit = budgets[category] || 0;
    const sharePct = totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0;

    let barPct = sharePct;
    let statusClass = "";
    let budgetLabel = "";

    if (limit > 0) {
      const usedPct = Math.round((amount / limit) * 100);
      barPct = Math.min(usedPct, 100);
      if (usedPct >= 100) {
        statusClass = "over";
        budgetLabel = `• Over ${formatCurrency(limit)} limit (${usedPct}%)`;
      } else if (usedPct >= 80) {
        statusClass = "warn";
        budgetLabel = `• ${usedPct}% of ${formatCurrency(limit)} limit`;
      } else {
        budgetLabel = `• ${usedPct}% of ${formatCurrency(limit)} limit`;
      }
    }

    const item = document.createElement("div");
    item.className = "breakdown-item" + (activeCategory === category ? " active" : "");
    item.dataset.category = category;

    const meta = document.createElement("div");
    meta.className = "breakdown-meta";

    const leftWrap = document.createElement("span");
    leftWrap.textContent = category;

    if (budgetLabel) {
      const tag = document.createElement("span");
      tag.className = `budget-tag ${statusClass}`.trim();
      tag.textContent = budgetLabel;
      leftWrap.appendChild(tag);
    }

    const valueSpan = document.createElement("span");
    valueSpan.textContent = `${formatCurrency(amount)} (${sharePct}%)`;

    meta.append(leftWrap, valueSpan);

    const track = document.createElement("div");
    track.className = "bar-track";

    const fill = document.createElement("div");
    fill.className = `bar-fill ${statusClass}`.trim();
    fill.style.width = `${barPct}%`;

    track.appendChild(fill);
    item.append(meta, track);
    breakdownList.appendChild(item);
  });
}

function render() {
  updateMonthOptions();
  renderRecurring();
  list.innerHTML = "";

  const indexed = transactions
    .map((t, originalIndex) => ({ ...t, originalIndex }))
    .sort((a, b) => b.date.localeCompare(a.date));

  const monthFiltered = indexed.filter(
    (t) => activeMonth === "all" || t.date.startsWith(activeMonth)
  );

  let income = 0;
  let expenses = 0;

  monthFiltered.forEach((t) => {
    if (t.type === "income") {
      income += t.amount;
    } else {
      expenses += t.amount;
    }
  });

  renderBreakdown(monthFiltered, expenses);

  const visibleRows = monthFiltered.filter((t) => {
    const cat = normalizeCategory(t.category);
    if (activeCategory && cat !== activeCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return t.desc.toLowerCase().includes(q) || cat.toLowerCase().includes(q);
    }
    return true;
  });

  if (visibleRows.length === 0) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 5;
    emptyCell.className = "empty-state";
    emptyCell.textContent = "No transactions yet. Add your first income or expense above.";
    emptyRow.appendChild(emptyCell);
    list.appendChild(emptyRow);
  }

  visibleRows.forEach((t) => {
    const cat = normalizeCategory(t.category);
    const row = document.createElement("tr");

    if (editingIndex === t.originalIndex) {
      const dateTd = document.createElement("td");
      const dateEdit = document.createElement("input");
      dateEdit.type = "date";
      dateEdit.className = "inline-input edit-date";
      dateEdit.value = t.date;
      dateTd.appendChild(dateEdit);

      const descTd = document.createElement("td");
      const descEdit = document.createElement("input");
      descEdit.className = "inline-input edit-desc";
      descEdit.value = t.desc;
      descTd.appendChild(descEdit);

      const catTd = document.createElement("td");
      const catEdit = document.createElement("input");
      catEdit.className = "inline-input edit-cat";
      catEdit.value = cat;
      catTd.appendChild(catEdit);

      const amountTd = document.createElement("td");
      const group = document.createElement("div");
      group.className = "inline-amount-group";

      const typeEdit = document.createElement("select");
      typeEdit.className = "inline-input edit-type";
      typeEdit.innerHTML = `
        <option value="expense" ${t.type === "expense" ? "selected" : ""}>-</option>
        <option value="income" ${t.type === "income" ? "selected" : ""}>+</option>
      `;

      const amountEdit = document.createElement("input");
      amountEdit.type = "number";
      amountEdit.step = "any";
      amountEdit.min = "0.01";
      amountEdit.className = "inline-input edit-amount";
      amountEdit.value = t.amount;

      group.append(typeEdit, amountEdit);
      amountTd.appendChild(group);

      const actionTd = document.createElement("td");
      const actionBox = document.createElement("div");
      actionBox.className = "row-actions";

      const saveBtn = document.createElement("button");
      saveBtn.className = "icon-btn save-btn";
      saveBtn.dataset.index = t.originalIndex;
      saveBtn.title = "Save";
      saveBtn.textContent = "✓";

      const cancelBtn = document.createElement("button");
      cancelBtn.className = "icon-btn cancel-btn";
      cancelBtn.title = "Cancel";
      cancelBtn.textContent = "↩";

      actionBox.append(saveBtn, cancelBtn);
      actionTd.appendChild(actionBox);

      row.append(dateTd, descTd, catTd, amountTd, actionTd);
      list.appendChild(row);
      return;
    }

    const dateCell = document.createElement("td");
    dateCell.textContent = t.date;

    const descCell = document.createElement("td");
    descCell.textContent = t.desc;

    const categoryCell = document.createElement("td");
    categoryCell.textContent = cat;

    const amountCell = document.createElement("td");
    amountCell.className = t.type;
    amountCell.textContent = `${t.type === "income" ? "+" : "-"}${formatCurrency(t.amount)}`;

    const actionCell = document.createElement("td");
    const actionBox = document.createElement("div");
    actionBox.className = "row-actions";

    const editButton = document.createElement("button");
    editButton.className = "icon-btn edit-btn";
    editButton.dataset.index = t.originalIndex;
    editButton.title = "Edit";
    editButton.textContent = "✎";

    const deleteButton = document.createElement("button");
    deleteButton.className = "icon-btn del";
    deleteButton.dataset.index = t.originalIndex;
    deleteButton.title = "Delete";
    deleteButton.textContent = "✕";

    actionBox.append(editButton, deleteButton);
    actionCell.appendChild(actionBox);

    row.append(dateCell, descCell, categoryCell, amountCell, actionCell);
    list.appendChild(row);
  });

  const balance = income - expenses;
  document.getElementById("income").textContent = formatCurrency(income);
  document.getElementById("expenses").textContent = formatCurrency(expenses);

  const balanceEl = document.getElementById("balance");
  balanceEl.textContent = formatCurrency(balance);
  balanceEl.className = balance >= 0 ? "income" : "expense";
}

// ==========================================
// 5. EVENT LISTENERS (SANDBOX + UNLOCKED)
// ==========================================
openUnlockModalBtn.addEventListener("click", () => openUnlockModal());
closeModalBtn.addEventListener("click", () => (unlockModal.hidden = true));
unlockModal.addEventListener("click", (e) => {
  if (e.target === unlockModal) unlockModal.hidden = true;
});

licenseForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const key = licenseKeyInput.value.trim();
  if (key) activateLicense(key);
});

wipeDataBtn.addEventListener("click", () => {
  if (!isUnlocked) {
    openUnlockModal("Unlock your workspace to clear sample data and save your own ledger.");
    return;
  }
  if (confirm("Clear all sample/existing transactions and start with a clean slate?")) {
    transactions = [];
    budgets = {};
    recurringTemplates = [];
    activeCategory = null;
    activeMonth = "all";
    saveAll();
    render();
    showToast("Workspace cleared — ready for your real data.");
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const entry = {
    date: dateInput.value || getLocalDate(),
    desc: document.getElementById("desc").value.trim(),
    amount: parseFloat(document.getElementById("amount").value),
    type: document.getElementById("type").value,
    category: normalizeCategory(document.getElementById("category").value)
  };

  transactions.push(entry);

  if (document.getElementById("is-recurring").checked) {
    recurringTemplates.push({
      desc: entry.desc,
      amount: entry.amount,
      type: entry.type,
      category: entry.category
    });
  }

  saveAll();
  render();
  form.reset();
  dateInput.value = getLocalDate();
});

recurringList.addEventListener("click", (e) => {
  const removeIdx = e.target.dataset.remove;
  if (removeIdx !== undefined) {
    recurringTemplates.splice(Number(removeIdx), 1);
    saveAll();
    render();
    return;
  }

  const chip = e.target.closest(".rec-chip");
  if (!chip) return;
  const tpl = recurringTemplates[Number(chip.dataset.index)];
  if (!tpl) return;

  transactions.push({
    date: getLocalDate(),
    desc: tpl.desc,
    amount: tpl.amount,
    type: tpl.type,
    category: tpl.category
  });
  saveAll();
  render();
});

toggleBudgetsBtn.addEventListener("click", () => {
  budgetEditor.hidden = !budgetEditor.hidden;
  if (!budgetEditor.hidden) renderBudgetEditor();
});

saveBudgetsBtn.addEventListener("click", () => {
  const inputs = budgetInputs.querySelectorAll("input");
  const updated = {};
  inputs.forEach((inp) => {
    const val = parseFloat(inp.value);
    if (!isNaN(val) && val > 0) {
      updated[inp.dataset.category] = val;
    }
  });
  budgets = updated;
  budgetEditor.hidden = true;
  saveAll();
  render();
});

currencySelect.addEventListener("change", (e) => {
  currency = e.target.value;
  saveAll();
  render();
});

monthFilter.addEventListener("change", (e) => {
  activeMonth = e.target.value;
  activeCategory = null;
  editingIndex = null;
  render();
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.trim();
  render();
});

breakdownList.addEventListener("click", (e) => {
  const item = e.target.closest(".breakdown-item");
  if (!item) return;

  const clicked = item.dataset.category;
  activeCategory = activeCategory === clicked ? null : clicked;
  render();
});

clearFilterBtn.addEventListener("click", () => {
  activeCategory = null;
  render();
});

list.addEventListener("click", (e) => {
  const target = e.target;

  if (target.classList.contains("edit-btn")) {
    editingIndex = Number(target.dataset.index);
    render();
    return;
  }

  if (target.classList.contains("cancel-btn")) {
    editingIndex = null;
    render();
    return;
  }

  if (target.classList.contains("save-btn")) {
    const idx = Number(target.dataset.index);
    const row = target.closest("tr");
    const newDate = row.querySelector(".edit-date").value;
    const newDesc = row.querySelector(".edit-desc").value.trim();
    const newCat = row.querySelector(".edit-cat").value.trim();
    const newType = row.querySelector(".edit-type").value;
    const newAmount = parseFloat(row.querySelector(".edit-amount").value);

    if (newDesc && newCat && !isNaN(newAmount) && newAmount > 0) {
      transactions[idx] = {
        date: newDate || transactions[idx].date,
        desc: newDesc,
        category: normalizeCategory(newCat),
        type: newType,
        amount: newAmount
      };
      editingIndex = null;
      saveAll();
      render();
    }
    return;
  }

  if (target.classList.contains("del")) {
    const idx = Number(target.dataset.index);
    if (editingIndex === idx) editingIndex = null;
    const [removed] = transactions.splice(idx, 1);
    lastDeleted = { item: removed, index: idx };
    saveAll();
    render();
    showToast(`Deleted "${removed.desc}"`, true);
  }
});

undoBtn.addEventListener("click", () => {
  if (!lastDeleted) return;
  transactions.splice(lastDeleted.index, 0, lastDeleted.item);
  lastDeleted = null;
  toast.hidden = true;
  clearTimeout(toastTimer);
  saveAll();
  render();
});

exportCsvBtn.addEventListener("click", () => {
  if (!isUnlocked) {
    openUnlockModal("CSV export is included in the Personal License.");
    return;
  }
  if (transactions.length === 0) return;

  const header = ["Date", "Description", "Category", "Type", "Amount", "Currency"];
  const rows = transactions.map((t) => [
    t.date,
    `"${t.desc.replace(/"/g, '""')}"`,
    `"${normalizeCategory(t.category).replace(/"/g, '""')}"`,
    t.type,
    t.amount,
    currency
  ]);

  const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `financial-tracker-${getLocalDate()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
});

backupJsonBtn.addEventListener("click", () => {
  if (!isUnlocked) {
    openUnlockModal("JSON backup & restore is included in the Personal License.");
    return;
  }
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    currency,
    budgets,
    recurringTemplates,
    transactions
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `financial-tracker-backup-${getLocalDate()}.json`;
  link.click();
  URL.revokeObjectURL(url);
});

restoreJsonBtn.addEventListener("click", () => {
  if (!isUnlocked) {
    openUnlockModal("JSON backup & restore is included in the Personal License.");
    return;
  }
  restoreFileInput.click();
});

restoreFileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (evt) => {
    try {
      const data = JSON.parse(evt.target.result);
      if (Array.isArray(data.transactions)) {
        transactions = data.transactions;
        budgets = data.budgets || {};
        recurringTemplates = data.recurringTemplates || [];
        if (data.currency && CURRENCY_CONFIG[data.currency]) {
          currency = data.currency;
          currencySelect.value = currency;
        }
        saveAll();
        render();
        showToast("Backup restored successfully");
      }
    } catch {
      alert("Invalid backup file.");
    }
    restoreFileInput.value = "";
  };
  reader.readAsText(file);
});

// Initialize app
applyUnlockUI();
render();
reverifyExistingLicense();