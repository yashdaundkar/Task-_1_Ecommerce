// db.js
// A tiny file-based "database" using a JSON file.
// This keeps the project dependency-free (no MySQL/Mongo/SQLite driver needed)
// which makes it easy to run for a college project. Swap this out for a real
// database later if you want (Django ORM / Mongoose / Sequelize etc).

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'db.json');

function readDB() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

module.exports = { readDB, writeDB };
