# 💰 WealthWise — Full-Stack Expense Tracker

No native compilation required. Works on Windows, Mac, and Linux with just Node.js.

## Quick Start

### 1. Install dependencies
```cmd
npm install
```

### 2. Start the server
```cmd
npm start
```

### 3. Open in browser
Visit **http://localhost:3000**

---

## How data is stored

All data is saved to **`wealthwise-data.json`** in the project root.
This file is created automatically on first run. Back it up to keep your data safe.

---

## Project Structure

```
wealthwise/
├── public/
│   └── index.html           ← Frontend SPA
├── server/
│   ├── index.js             ← Express server
│   ├── db.js                ← JSON file store (no SQLite needed)
│   └── routes/
│       ├── expenses.js
│       ├── categories.js
│       └── settings.js
├── uploads/                 ← Receipt images (auto-created)
├── wealthwise-data.json     ← Your data (auto-created)
└── package.json
```

---

## Dependencies (pure JS, no compilation)

| Package    | Purpose              |
|------------|----------------------|
| `express`  | HTTP server & router |
| `cors`     | Cross-origin support |
| `multer`   | Receipt image upload |

---

## API Endpoints

| Method | Endpoint                   | Description           |
|--------|----------------------------|-----------------------|
| GET    | `/api/expenses`            | List expenses         |
| GET    | `/api/expenses/summary`    | Monthly summary       |
| POST   | `/api/expenses`            | Create expense        |
| PUT    | `/api/expenses/:id`        | Update expense        |
| DELETE | `/api/expenses/:id`        | Delete one expense    |
| DELETE | `/api/expenses`            | Delete ALL expenses   |
| POST   | `/api/expenses/import`     | Bulk CSV import       |
| GET    | `/api/categories`          | List categories       |
| POST   | `/api/categories`          | Add category          |
| DELETE | `/api/categories/:id`      | Delete category       |
| GET    | `/api/settings`            | Get settings          |
| PUT    | `/api/settings`            | Update settings       |
