// server/routes/expenses.js
const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const { read, write, nextId } = require('../db');

// Multer: store receipt images in /uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../../uploads');
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `receipt_${Date.now()}${path.extname(file.originalname)}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Images only'));
    cb(null, true);
  }
});

// Helper: match YYYY-MM to month/year query params
function matchesMonth(dateStr, month, year) {
  if (!month || !year) return true;
  const d = new Date(dateStr + 'T00:00:00');
  return d.getMonth() + 1 === parseInt(month) && d.getFullYear() === parseInt(year);
}

// GET /api/expenses
router.get('/', (req, res) => {
  try {
    const { month, year, category, limit = 100, offset = 0 } = req.query;
    let expenses = read().expenses;

    if (month && year) expenses = expenses.filter(e => matchesMonth(e.date, month, year));
    if (category)      expenses = expenses.filter(e => e.category === category);

    expenses = expenses
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id)
      .slice(parseInt(offset), parseInt(offset) + parseInt(limit));

    res.json({ success: true, data: expenses, count: expenses.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/expenses/summary
router.get('/summary', (req, res) => {
  try {
    const now   = new Date();
    const month = req.query.month || now.getMonth() + 1;
    const year  = req.query.year  || now.getFullYear();

    const db = read();
    const monthly = db.expenses.filter(e => matchesMonth(e.date, month, year));

    const total_spent = monthly.reduce((s, e) => s + e.amount, 0);

    // By category
    const catMap = {};
    monthly.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + e.amount; });
    const by_category = Object.entries(catMap)
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total);

    // Last 7 days
    const dayMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dayMap[d.toISOString().split('T')[0]] = 0;
    }
    db.expenses.forEach(e => {
      if (dayMap.hasOwnProperty(e.date)) dayMap[e.date] += e.amount;
    });
    const last_7_days = Object.entries(dayMap).map(([date, daily_total]) => ({ date, daily_total }));

    res.json({
      success: true,
      data: { total_spent, transaction_count: monthly.length, by_category, last_7_days }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/expenses
router.post('/', upload.single('receipt'), (req, res) => {
  try {
    const { date, amount, description, category } = req.body;
    if (!date || !amount || !description || !category) {
      return res.status(400).json({ success: false, error: 'All fields are required.' });
    }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      return res.status(400).json({ success: false, error: 'Amount must be a positive number.' });
    }

    const db = read();
    const expense = {
      id:          nextId(),
      date,
      amount:      amt,
      description: description.trim(),
      category,
      receipt_url: req.file ? `/uploads/${req.file.filename}` : null,
      created_at:  new Date().toISOString()
    };
    db.expenses.push(expense);
    write(db);

    res.status(201).json({ success: true, data: expense });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/expenses/:id
router.put('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const db = read();
    const idx = db.expenses.findIndex(e => e.id === id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Expense not found.' });

    const { date, amount, description, category } = req.body;
    const exp = db.expenses[idx];
    db.expenses[idx] = {
      ...exp,
      date:        date        || exp.date,
      amount:      amount      ? parseFloat(amount) : exp.amount,
      description: description ? description.trim() : exp.description,
      category:    category    || exp.category
    };
    write(db);
    res.json({ success: true, data: db.expenses[idx] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/expenses/:id
router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const db = read();
    const idx = db.expenses.findIndex(e => e.id === id);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Expense not found.' });

    const [removed] = db.expenses.splice(idx, 1);
    write(db);

    // Remove receipt file if present
    if (removed.receipt_url) {
      const fp = path.join(__dirname, '../../', removed.receipt_url);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    }

    res.json({ success: true, message: 'Expense deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/expenses/import (bulk)
router.post('/import', (req, res) => {
  try {
    const { expenses } = req.body;
    if (!Array.isArray(expenses) || !expenses.length) {
      return res.status(400).json({ success: false, error: 'No valid expenses to import.' });
    }
    const db = read();
    expenses.forEach(row => {
      if (row.date && row.amount && row.description && row.category) {
        db.expenses.push({
          id:          nextId(),
          date:        row.date,
          amount:      parseFloat(row.amount),
          description: String(row.description).trim(),
          category:    row.category,
          receipt_url: null,
          created_at:  new Date().toISOString()
        });
      }
    });
    write(db);
    res.status(201).json({ success: true, message: `${expenses.length} expenses imported.` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
