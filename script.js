
"use strict";

// Get HTML elements
const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const incomeDisplay = document.getElementById("total-income");
const expenseDisplay = document.getElementById("total-expenses");
const balanceDisplay = document.getElementById("balance");

const transactionList = document.getElementById("transaction-list");
const emptyState = document.getElementById("empty-state");
const errorMessage = document.getElementById("error-message");

// Load saved transactions from localStorage
let transactions = [];

try {
    const savedTransactions = localStorage.getItem("transactions");

    if (savedTransactions) {
        const parsedTransactions = JSON.parse(savedTransactions);

        if (Array.isArray(parsedTransactions)) {
            transactions = parsedTransactions.filter((item) =>
                item &&
                typeof item.id === "string" &&
                typeof item.description === "string" &&
                Number.isFinite(item.amount) &&
                item.amount > 0 &&
                ["income", "expense"].includes(item.type) &&
                typeof item.category === "string" &&
                typeof item.date === "string"
            );
        }
    }
} catch (error) {
    console.error("Could not load saved transactions:", error);
}

// Set today's date as the default
dateInput.value = new Date().toLocaleDateString("en-CA");

// Format amounts in Indian Rupees
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    }).format(amount);
};

// Save transactions to localStorage
function saveTransactions() {
    try {
        localStorage.setItem(
            "transactions",
            JSON.stringify(transactions)
        );
    } catch (error) {
        console.error("Could not save transactions:", error);
        errorMessage.textContent =
            "Unable to save data. Please check your browser storage.";
    }
}

// Calculate and display summary cards
function updateSummary() {
    const totalIncome = transactions
        .filter((item) => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const totalExpenses = transactions
        .filter((item) => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    const balance = totalIncome - totalExpenses;

    incomeDisplay.textContent = formatCurrency(totalIncome);
    expenseDisplay.textContent = formatCurrency(totalExpenses);
    balanceDisplay.textContent = formatCurrency(balance);
}

// Create a transaction safely
function createTransactionElement(transaction) {
    const li = document.createElement("li");
    li.className = "transaction-item";

    const info = document.createElement("div");
    info.className = "transaction-info";

    const title = document.createElement("h3");
    title.textContent = transaction.description;

    const details = document.createElement("p");
    details.textContent =
        `${transaction.category} • ${transaction.date}`;

    info.append(title, details);

    const right = document.createElement("div");
    right.className = "transaction-right";

    const amount = document.createElement("span");
    const isIncome = transaction.type === "income";

    amount.className = `transaction-amount ${
        isIncome ? "income" : "expense"
    }`;

    amount.textContent =
        `${isIncome ? "+" : "-"}${formatCurrency(transaction.amount)}`;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute(
        "aria-label",
        `Delete ${transaction.description}`
    );

    // Delete the selected transaction
    deleteButton.addEventListener("click", () => {
        transactions = transactions.filter(
            (item) => item.id !== transaction.id
        );

        saveTransactions();
        renderTransactions();
        updateSummary();
    });

    right.append(amount, deleteButton);
    li.append(info, right);

    return li;
}

// Display all transactions
function renderTransactions() {
    transactionList.replaceChildren();

    emptyState.hidden = transactions.length > 0;

    // Show newest transactions first
    const sortedTransactions = [...transactions].sort(
        (a, b) => b.date.localeCompare(a.date) ||
                  b.id.localeCompare(a.id)
    );

    sortedTransactions.forEach((transaction) => {
        const element = createTransactionElement(transaction);
        transactionList.appendChild(element);
    });
}

// Validate and add a transaction
form.addEventListener("submit", (event) => {
    event.preventDefault();
    errorMessage.textContent = "";

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (
        !description ||
        !amountInput.value.trim() ||
        !type ||
        !category ||
        !date
    ) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent =
            "Amount must be a positive number.";
        return;
    }

    const transaction = {
        id: crypto.randomUUID(),
        description,
        amount,
        type,
        category,
        date
    };

    transactions.push(transaction);

    saveTransactions();
    renderTransactions();
    updateSummary();

    // Reset the form for the next entry
    form.reset();
    dateInput.value = new Date().toLocaleDateString("en-CA");
    errorMessage.textContent = "";
});

// Initial display when the page opens
renderTransactions();
updateSummary();
