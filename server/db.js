const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const DATA_DIR = path.join(__dirname, "..", "data");
const DB_PATH = path.join(DATA_DIR, "app.db");
const MIGRATIONS_DIR = path.join(__dirname, "migrations");

function ensureDirectories() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadMigrations(db) {
  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  files.forEach((file) => {
    const migration = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf-8");
    db.exec(migration);
  });
}

ensureDirectories();

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

loadMigrations(db);

module.exports = db;
