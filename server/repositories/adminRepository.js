const db = require("../db");

const findByUsernameStmt = db.prepare(`
  SELECT id, username, password_hash, role
  FROM admins
  WHERE username = ?
`);

const updatePasswordStmt = db.prepare(`
  UPDATE admins
  SET password_hash = @password_hash,
      updated_at = datetime('now')
  WHERE id = @id
`);

function findByUsername(username) {
  return findByUsernameStmt.get(username);
}

function updatePassword(id, passwordHash) {
  updatePasswordStmt.run({ id, password_hash: passwordHash });
}

module.exports = {
  findByUsername,
  updatePassword
};
