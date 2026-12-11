# Financial Tracker

A lightweight, responsive personal finance dashboard built with vanilla HTML, CSS, and JavaScript. Designed for fast daily tracking of income, expenses, and category-level spending habits without external frameworks or backend dependencies.

**Live Demo:** https://hasanboii.github.io/financial-tracker/

![Financial Tracker Screenshot](screenshot.png)

## Features

- **Real-Time Summary Cards:** Automatically calculates total income, expenses, and net balance in Korean Won (`₩`).
- **Interactive Category Breakdown:** Visualizes expense distribution by category with percentage bars and click-to-filter support.
- **Monthly & Search Filtering:** Filter transactions by specific months (`YYYY-MM`) or search live across descriptions and categories.
- **Inline Editing:** Fix typos or update transaction amounts, dates, and categories directly inside the table.
- **CSV Export:** One-click export with UTF-8 BOM support for clean opening in Excel or Google Sheets.
- **Local Persistence:** Automatically saves all entries in `localStorage` with timezone-safe local date handling.

## Tech Stack

- **HTML5:** Semantic structure with `<datalist>` category autocomplete
- **CSS3:** Dark glassmorphism UI (`backdrop-filter`), CSS Grid, and Flexbox
- **JavaScript (ES6+):** DOM manipulation with XSS-safe `textContent` rendering and `localStorage` state management

## Getting Started

1. Clone the repository:
   ```bash
   git clone [https://github.com/hasanboii/financial-tracker.git](https://github.com/hasanboii/financial-tracker.git)