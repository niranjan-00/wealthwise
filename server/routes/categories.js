// server/routes/categories.js
const express = require('express');
const router  = express.Router();
const { read, write } = require('../db');

// GET /api/categories
router.get('/', (req, res) => {
  try {
    const db = read();
    const categories = db.categories
      .map((name, id) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/categories
router.post('/', (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    if (!name) return res.status(400).json({ success: false, error: 'Category name is required.' });

    const db = read();
    if (db.categories.includes(name)) {
      return res.status(409).json({ success: false, error: 'Category already exists.' });
    }
    db.categories.push(name);
    write(db);
    res.status(201).json({ success: true, data: { id: db.categories.length - 1, name } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/categories/:id  (id = index in array)
router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const db = read();
    if (id < 0 || id >= db.categories.length) {
      return res.status(404).json({ success: false, error: 'Category not found.' });
    }
    const [name] = db.categories.splice(id, 1);
    write(db);
    res.json({ success: true, message: `Category "${name}" deleted.` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
