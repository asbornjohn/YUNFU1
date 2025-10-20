const db = require("../db");

const insertStmt = db.prepare(`
  INSERT INTO news_items (brand_id, title, summary, url, published_at, fetched_at, is_pinned)
  VALUES (@brand_id, @title, @summary, @url, @published_at, datetime('now'), @is_pinned)
  ON CONFLICT(brand_id, url) DO UPDATE SET
    title = excluded.title,
    summary = excluded.summary,
    published_at = excluded.published_at,
    fetched_at = datetime('now'),
    is_pinned = COALESCE(news_items.is_pinned, 0)
  RETURNING id
`);

const selectLatestStmt = db.prepare(`
  SELECT news_items.id,
         news_items.brand_id,
         brands.name AS brand_name,
         news_items.title,
         news_items.summary,
         news_items.url,
         news_items.published_at,
         news_items.fetched_at,
         news_items.is_pinned
  FROM news_items
  INNER JOIN brands ON brands.id = news_items.brand_id
  WHERE (brands.is_active = 1)
    AND (:brand_id IS NULL OR news_items.brand_id = :brand_id)
  ORDER BY news_items.is_pinned DESC,
           COALESCE(news_items.published_at, news_items.fetched_at) DESC
  LIMIT :limit
`);

const cleanupStmt = db.prepare(`
  DELETE FROM news_items
  WHERE id IN (
    SELECT id FROM news_items
    WHERE brand_id = @brand_id
    ORDER BY is_pinned ASC,
             COALESCE(published_at, fetched_at) DESC
    LIMIT -1 OFFSET @keep
  )
`);

function saveNewsItems(brandId, items, options = {}) {
  const insertMany = db.transaction((records) => {
    records.forEach((item) => {
      insertStmt.get({
        brand_id: brandId,
        title: item.title,
        summary: item.summary ?? null,
        url: item.url,
        published_at: item.published_at ?? null,
        is_pinned: item.is_pinned ? 1 : 0
      });
    });
  });

  insertMany(items);

  const keep = options.keep ?? 50;
  cleanupStmt.run({ brand_id: brandId, keep });
}

function getLatestNews({ brandId = null, limit = 12 } = {}) {
  return selectLatestStmt.all({
    brand_id: brandId,
    limit
  });
}

module.exports = {
  saveNewsItems,
  getLatestNews
};
