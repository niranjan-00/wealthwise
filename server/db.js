// server/db.js — Pure JavaScript JSON file store (no native compilation needed)
const fs   = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../data.json');

const DEFAULTS = {
  expenses:   [],
  categories: ['Food', 'Transport', 'Entertainment', 'Utilities', 'Health', 'Shopping', 'Other'],
  settings:   { monthly_budget: 0, dark_mode: 0, currency: 'USD' },
  _nextId:    1
};

// Read the entire database from disk
function read() {
  if (!fs.existsSync(DB_PATH)) {
    write(DEFAULTS);
    return JSON.parse(JSON.stringify(DEFAULTS));
  }
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    write(DEFAULTS);
    return JSON.parse(JSON.stringify(DEFAULTS));
  }
}

// Write the entire database to disk
function write(data) {
  const tmp = DB_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, DB_PATH);
}

// Get the next auto-increment ID
function nextId() {
  const db = read();
  const id = db._nextId || 1;
  db._nextId = id + 1;
  write(db);
  return id;
}

module.exports = { read, write, nextId };
