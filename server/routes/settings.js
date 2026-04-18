// server/routes/settings.js
const express = require('express');
const router  = express.Router();
const { read, write } = require('../db');

// GET /api/settings
router.get('/', (req, res) => {
  try {
    res.json({ success: true, data: read().settings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/settings
router.put('/', (req, res) => {
  try {
    const db = read();
    const { monthly_budget, dark_mode, currency } = req.body;

    if (monthly_budget !== undefined) db.settings.monthly_budget = parseFloat(monthly_budget) || 0;
    if (dark_mode      !== undefined) db.settings.dark_mode      = dark_mode ? 1 : 0;
    if (currency       !== undefined) db.settings.currency       = currency;

    write(db);
    res.json({ success: true, data: db.settings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
