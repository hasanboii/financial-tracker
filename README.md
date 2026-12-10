# Financial Tracker

A simple, browser-based app for tracking income and expenses. It shows your total income, total expenses, and current balance, and saves everything in your browser so your data is still there after you close the page.

**Live demo:** https://hasanboii.github.io/financial-tracker/

![Financial Tracker screenshot](screenshot.png)

## Features

- Add income and expense transactions with a description, amount, and category
- Automatic totals for income, expenses, and balance
- Balance turns green when positive and red when negative
- Delete any transaction
- Data is saved automatically using browser local storage

## Built With

- HTML5
- CSS3
- Vanilla JavaScript (no frameworks or libraries)

## Getting Started

1. Clone the repository:

   ```bash
   git clone https://github.com/hasanboii/financial-tracker.git
   ```

2. Open the project folder.
3. Open `index.html` in your browser, or use the Live Server extension in VS Code for automatic reloading.

No installation or build step is needed.

## Project Structure

```
financial-tracker/
├── index.html   # Page layout and structure
├── style.css    # Styling
└── script.js    # Transaction logic and saving
```

## How It Works

Each transaction is stored as an object in a JavaScript array. Whenever a transaction is added or deleted, the app saves the array to `localStorage` and redraws the table and summary cards.

## Roadmap

- Category breakdown with totals
- Monthly view and filter
- Charts for spending by category
- Export transactions to CSV
- Monthly budgets with warnings

## Author

**Hasanboi** - [GitHub](https://github.com/hasanboii)

## License

This project is open source and available under the [MIT License](LICENSE).
