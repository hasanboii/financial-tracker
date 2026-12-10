let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

const form = document.getElementById("form");
const list = document.getElementById("list");

function save() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function formatAmount(value) {
  return value.toFixed(2);
}

function render() {
  list.innerHTML = "";
  let income = 0;
  let expenses = 0;

  transactions.forEach((t, i) => {
    if (t.type === "income") income += t.amount;
    else expenses += t.amount;

    const row = document.createElement("tr");

    const dateCell = document.createElement("td");
    dateCell.textContent = t.date;

    const descCell = document.createElement("td");
    descCell.textContent = t.desc;

    const categoryCell = document.createElement("td");
    categoryCell.textContent = t.category;

    const amountCell = document.createElement("td");
    amountCell.className = t.type;
    amountCell.textContent = `${t.type === "income" ? "+" : "-"}${formatAmount(t.amount)}`;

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
  document.getElementById("income").textContent = formatAmount(income);
  document.getElementById("expenses").textContent = formatAmount(expenses);

  const balanceEl = document.getElementById("balance");
  balanceEl.textContent = formatAmount(balance);
  balanceEl.className = balance >= 0 ? "income" : "expense";
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  transactions.push({
    date: new Date().toISOString().slice(0, 10),
    desc: document.getElementById("desc").value.trim(),
    amount: parseFloat(document.getElementById("amount").value),
    type: document.getElementById("type").value,
    category: document.getElementById("category").value.trim()
  });

  save();
  render();
  form.reset();
});

list.addEventListener("click", (e) => {
  if (e.target.classList.contains("del")) {
    transactions.splice(Number(e.target.dataset.index), 1);
    save();
    render();
  }
});

render();
