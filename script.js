let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let activeCategory = null;

const form = document.getElementById("form");
const list = document.getElementById("list");
const breakdownList = document.getElementById("breakdown-list");
const clearFilterBtn = document.getElementById("clear-filter");

function save() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now - offset).toISOString().slice(0, 10);
}

function formatCurrency(value) {
  return "₩" + Math.round(value).toLocaleString();
}

function normalizeCategory(raw) {
  const clean = raw.trim();
  if (!clean) return "Uncategorized";
  return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
}

function renderBreakdown(totalExpenses) {
  breakdownList.innerHTML = "";
  clearFilterBtn.hidden = activeCategory === null;

  const totals = {};
  transactions.forEach((t) => {
    if (t.type === "expense") {
      const cat = normalizeCategory(t.category);
      totals[cat] = (totals[cat] || 0) + t.amount;
    }
  });

  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Add an expense to see your category breakdown.";
    breakdownList.appendChild(empty);
    return;
  }

  entries.forEach(([category, amount]) => {
    const pct = totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0;

    const item = document.createElement("div");
    item.className = "breakdown-item" + (activeCategory === category ? " active" : "");
    item.dataset.category = category;

    const meta = document.createElement("div");
    meta.className = "breakdown-meta";

    const nameSpan = document.createElement("span");
    nameSpan.textContent = category;

    const valueSpan = document.createElement("span");
    valueSpan.textContent = `${formatCurrency(amount)} (${pct}%)`;

    meta.append(nameSpan, valueSpan);

    const track = document.createElement("div");
    track.className = "bar-track";

    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = `${pct}%`;

    track.appendChild(fill);
    item.append(meta, track);
    breakdownList.appendChild(item);
  });
}

function render() {
  list.innerHTML = "";
  let income = 0;
  let expenses = 0;

  transactions.forEach((t) => {
    if (t.type === "income") {
      income += t.amount;
    } else {
      expenses += t.amount;
    }
  });

  renderBreakdown(expenses);

  transactions.forEach((t, i) => {
    const cat = normalizeCategory(t.category);
    if (activeCategory && cat !== activeCategory) return;

    const row = document.createElement("tr");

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
    const deleteButton = document.createElement("button");
    deleteButton.className = "del";
    deleteButton.dataset.index = i;
    deleteButton.textContent = "✕";
    actionCell.appendChild(deleteButton);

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

form.addEventListener("submit", (e) => {
  e.preventDefault();

  transactions.push({
    date: getLocalDate(),
    desc: document.getElementById("desc").value.trim(),
    amount: parseFloat(document.getElementById("amount").value),
    type: document.getElementById("type").value,
    category: normalizeCategory(document.getElementById("category").value)
  });

  save();
  render();
  form.reset();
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
  if (e.target.classList.contains("del")) {
    transactions.splice(Number(e.target.dataset.index), 1);
    save();
    render();
  }
});

render();
