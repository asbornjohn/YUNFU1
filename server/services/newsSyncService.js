const dayjs = require("dayjs");
const brandRepository = require("../repositories/brandRepository");
const newsRepository = require("../repositories/newsRepository");
const syncLogRepository = require("../repositories/syncLogRepository");
const { fetchNewsForBrand } = require("./newsFetcher");

async function syncBrand(brand) {
  const start = Date.now();
  try {
    const items = await fetchNewsForBrand(brand);
    const normalised = items
      .map((item) => ({
        ...item,
        published_at: item.published_at
          ? dayjs(item.published_at).toISOString()
          : null
      }))
      .filter((item) => item.title && item.url);

    if (normalised.length === 0) {
      throw new Error("未获取到任何新闻条目");
    }

    newsRepository.saveNewsItems(brand.id, normalised, {
      keep: 60
    });

    const duration = Date.now() - start;
    syncLogRepository.addLogEntry({
      brandId: brand.id,
      status: "success",
      message: `同步 ${normalised.length} 条新闻，用时 ${duration}ms`
    });

    return {
      brand,
      count: normalised.length,
      duration
    };
  } catch (error) {
    syncLogRepository.addLogEntry({
      brandId: brand.id,
      status: "failed",
      message: error.message
    });

    return {
      brand,
      error
    };
  }
}

async function syncAllBrands() {
  const brands = brandRepository.getActiveBrands();
  if (brands.length === 0) {
    return [];
  }

  const results = [];
  for (const brand of brands) {
    /* eslint-disable no-await-in-loop */
    const result = await syncBrand(brand);
    results.push(result);
  }

  return results;
}

module.exports = {
  syncAllBrands,
  syncBrand
};
