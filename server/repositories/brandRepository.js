const db = require("../db");

const selectActiveStmt = db.prepare(`
  SELECT id, name, slug, parser, parser_config, news_feed_url
  FROM brands
  WHERE is_active = 1
  ORDER BY id ASC
`);

const selectActiveSummaryStmt = db.prepare(`
  SELECT id, name
  FROM brands
  WHERE is_active = 1
  ORDER BY name COLLATE NOCASE ASC
`);

const selectAllStmt = db.prepare(`
  SELECT id, name, slug, parser, parser_config, news_feed_url, is_active
  FROM brands
  ORDER BY id ASC
`);

const selectByIdStmt = db.prepare(`
  SELECT id, name, slug, parser, parser_config, news_feed_url, is_active
  FROM brands
  WHERE id = ?
`);

const insertBrandStmt = db.prepare(`
  INSERT INTO brands (name, slug, parser, parser_config, news_feed_url, is_active)
  VALUES (@name, @slug, @parser, @parser_config, @news_feed_url, @is_active)
  RETURNING id
`);

const updateBrandStmt = db.prepare(`
  UPDATE brands
  SET
    name = @name,
    parser = @parser,
    parser_config = @parser_config,
    news_feed_url = @news_feed_url,
    is_active = @is_active,
    updated_at = datetime('now')
  WHERE id = @id
`);

const upsertStmt = db.prepare(`
  INSERT INTO brands (name, slug, parser, parser_config, news_feed_url, is_active)
  VALUES (@name, @slug, @parser, @parser_config, @news_feed_url, @is_active)
  ON CONFLICT(slug) DO UPDATE SET
    name = excluded.name,
    parser = excluded.parser,
    parser_config = excluded.parser_config,
    news_feed_url = excluded.news_feed_url,
    is_active = excluded.is_active,
    updated_at = datetime('now')
  RETURNING id
`);

function getActiveBrands() {
  return selectActiveStmt.all();
}

function listActiveBrandSummaries() {
  return selectActiveSummaryStmt.all();
}

function listAllBrands() {
  return selectAllStmt.all();
}

function getBrandById(id) {
  return selectByIdStmt.get(id);
}

function createBrand(brand) {
  return insertBrandStmt.get({
    name: brand.name,
    slug: brand.slug,
    parser: brand.parser ?? "google-news",
    parser_config: JSON.stringify(brand.parser_config ?? {}),
    news_feed_url: brand.news_feed_url ?? null,
    is_active: brand.is_active ?? 1
  });
}

function updateBrand(brand) {
  return updateBrandStmt.run({
    id: brand.id,
    name: brand.name,
    parser: brand.parser ?? "google-news",
    parser_config: JSON.stringify(brand.parser_config ?? {}),
    news_feed_url: brand.news_feed_url ?? null,
    is_active: brand.is_active ?? 1
  });
}

function upsertBrand(brand) {
  return upsertStmt.get({
    name: brand.name,
    slug: brand.slug,
    parser: brand.parser ?? "google-news",
    parser_config: JSON.stringify(brand.parser_config ?? {}),
    news_feed_url: brand.news_feed_url ?? null,
    is_active: brand.is_active ?? 1
  });
}

module.exports = {
  getActiveBrands,
  listActiveBrandSummaries,
  listAllBrands,
  getBrandById,
  createBrand,
  updateBrand,
  upsertBrand
};

