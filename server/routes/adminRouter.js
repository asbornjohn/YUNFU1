const express = require("express");
const rateLimit = require("express-rate-limit");
const { requireAuth } = require("../middleware/auth");
const aboutRepository = require("../repositories/aboutRepository");
const contactRepository = require("../repositories/contactRepository");
const brandRepository = require("../repositories/brandRepository");
const { syncAllBrands, syncBrand } = require("../services/newsSyncService");

const router = express.Router();

router.use(requireAuth);

const syncLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false
});

router.get("/about", (req, res) => {
  const about = aboutRepository.getAbout();
  res.json({ about });
});

router.put("/about", (req, res) => {
  const { body, mission, vision, timeline, media } = req.body || {};

  let timelineData = [];
  if (Array.isArray(timeline)) {
    timelineData = timeline;
  } else if (typeof timeline === "string" && timeline.trim()) {
    try {
      const parsed = JSON.parse(timeline);
      if (Array.isArray(parsed)) {
        timelineData = parsed;
      }
    } catch (error) {
      return res.status(400).json({ error: "时间轴格式不正确，请提供数组 JSON" });
    }
  }

  aboutRepository.updateAbout({
    body: body ?? "",
    mission: mission ?? "",
    vision: vision ?? "",
    timeline: timelineData
  });

  if (Array.isArray(media)) {
    const cleaned = media
      .filter((item) => item && item.image_url)
      .map((item, index) => ({
        image_url: item.image_url,
        caption: item.caption ?? "",
        sort_order: Number.isFinite(item.sort_order)
          ? item.sort_order
          : index * 10
      }));
    aboutRepository.replaceMedia(cleaned);
  }

  const about = aboutRepository.getAbout();
  res.json({ about });
});

router.get("/contact", (req, res) => {
  const contact = contactRepository.getContact();
  res.json({ contact });
});

router.put("/contact", (req, res) => {
  contactRepository.updateContact(req.body || {});
  const contact = contactRepository.getContact();
  res.json({ contact });
});

router.get("/brands", (req, res) => {
  const brands = brandRepository.listAllBrands().map((item) => ({
    ...item,
    parser_config: (() => {
      try {
        return JSON.parse(item.parser_config || "{}");
      } catch (error) {
        return {};
      }
    })()
  }));
  res.json({ brands });
});

router.post("/brands", (req, res) => {
  const payload = req.body || {};
  if (!payload.name || !payload.slug) {
    return res
      .status(400)
      .json({ error: "请提供品牌名称和唯一标识（slug）" });
  }

  const parserConfig = payload.parser_config ?? {};
  const isActive =
    typeof payload.is_active === "number"
      ? payload.is_active
      : Number(payload.is_active) || 0;

  const result = brandRepository.createBrand({
    name: payload.name,
    slug: payload.slug,
    parser: payload.parser || "google-news",
    parser_config: parserConfig,
    news_feed_url: payload.news_feed_url ?? null,
    is_active: isActive ? 1 : 0
  });

  const brand = brandRepository.getBrandById(result.id);
  res.status(201).json({ brand });
});

router.put("/brands/:id", (req, res) => {
  const brandId = Number(req.params.id);
  if (Number.isNaN(brandId)) {
    return res.status(400).json({ error: "无效的品牌 ID" });
  }

  const existing = brandRepository.getBrandById(brandId);
  if (!existing) {
    return res.status(404).json({ error: "品牌不存在" });
  }

  const payload = req.body || {};
  const parserConfig = payload.parser_config ?? {};

  let isActive = existing.is_active;
  if (typeof payload.is_active === "number") {
    isActive = payload.is_active ? 1 : 0;
  } else if (typeof payload.is_active === "boolean") {
    isActive = payload.is_active ? 1 : 0;
  } else if (typeof payload.is_active === "string" && payload.is_active !== "") {
    isActive = Number(payload.is_active) ? 1 : 0;
  }

  brandRepository.updateBrand({
    id: brandId,
    name: payload.name ?? existing.name,
    parser: payload.parser ?? existing.parser,
    parser_config: parserConfig,
    news_feed_url: payload.news_feed_url ?? existing.news_feed_url,
    is_active: isActive
  });

  const brand = brandRepository.getBrandById(brandId);
  res.json({ brand });
});

router.post("/news/sync", syncLimiter, async (req, res) => {
  const { brandId } = req.body || {};
  try {
    if (brandId) {
      const brand = brandRepository.getBrandById(Number(brandId));
      if (!brand) {
        return res.status(404).json({ error: "品牌不存在" });
      }
      const result = await syncBrand(brand);
      if (result.error) {
        throw result.error;
      }
      return res.json({ ok: true, result });
    }

    const results = await syncAllBrands();
    res.json({ ok: true, results });
  } catch (error) {
    res.status(500).json({ error: error.message || "同步失败" });
  }
});

module.exports = router;
