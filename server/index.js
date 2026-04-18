// server/index.js
const express = require('express');
const path    = require('path');
const cors    = require('cors');

const expensesRouter   = require('./routes/expenses');
const categoriesRouter = require('./routes/categories');
const settingsRouter   = require('./routes/settings');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded receipt images
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Serve frontend
app.use(express.static(path.join(__dirname, '../public')));

// API routes
app.use('/api/expenses',   expensesRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/settings',   settingsRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[Error]', err.message);
  res.status(err.status || 500).json({ success: false, error: err.message });
});

app.listen(PORT, () => {
  console.log(`\n✅  WealthWise is running at http://localhost:${PORT}\n`);
});
