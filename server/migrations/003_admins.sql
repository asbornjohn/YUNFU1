BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO admins (id, username, password_hash, role)
VALUES (
  1,
  'admin',
  '$2b$10$NiyOIig/Hg9psle2VOf4NOvNs26ARH51s4P4yr7eWmFJ9XNZVcf12',
  'admin'
);

COMMIT;
