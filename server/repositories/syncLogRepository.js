const db = require("../db");

const insertStmt = db.prepare(`
  INSERT INTO sync_log (brand_id, status, message, ran_at)
  VALUES (@brand_id, @status, @message, datetime('now'))
`);

function addLogEntry({ brandId = null, status, message = null }) {
  insertStmt.run({
    brand_id: brandId,
    status,
    message
  });
}

module.exports = {
  addLogEntry
};
