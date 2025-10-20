require("dotenv").config();
require("./db"); // initialise database

const path = require("path");
const express = require("express");
const cookieSession = require("cookie-session");
const cron = require("node-cron");
const newsRepository = require("./repositories/newsRepository");
const brandRepository = require("./repositories/brandRepository");
const aboutRepository = require("./repositories/aboutRepository");
const contactRepository = require("./repositories/contactRepository");
const { attachUser } = require("./middleware/auth");
const authRouter = require("./routes/authRouter");
const adminRouter = require("./routes/adminRouter");
const { syncAllBrands } = require("./services/newsSyncService");

const app = express();
const PORT = process.env.PORT || 4000;
const NEWS_CRON = process.env.NEWS_CRON || "0 3 * * *"; // 默认每日 03:00
const SESSION_SECRET = process.env.SESSION_SECRET || "change-me-session-secret";

app.use(
  cookieSession({
    name: "yunfu_session",
    keys: [SESSION_SECRET],
    httpOnly: true,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(attachUser);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: Date.now() });
});

app.get("/api/news", (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 12, 50);
  const brandId = req.query.brand ? Number(req.query.brand) : null;

  const items = newsRepository.getLatestNews({
    brandId: Number.isNaN(brandId) ? null : brandId,
    limit
  });

  res.json({ items });
});

app.get("/api/brands", (req, res) => {
  const items = brandRepository.listActiveBrandSummaries();
  res.json({ items });
});

app.get("/api/about", (req, res) => {
  const about = aboutRepository.getAbout();
  res.json({ about });
});

app.get("/api/contact", (req, res) => {
  const contact = contactRepository.getContact();
  res.json({ contact });
});

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);

// 静态资源托管（方便本地一体化预览）
const publicDir = path.join(__dirname, "..");
app.use(express.static(publicDir));

app.use((err, req, res, next) => {
  console.error("API Error:", err);
  res.status(500).json({ error: "服务器发生错误" });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

if (NEWS_CRON !== "disabled") {
  cron.schedule(NEWS_CRON, () => {
    console.log(`[${new Date().toISOString()}] 开始自动同步新闻`);
    syncAllBrands()
      .then((results) => {
        results.forEach((result) => {
          if (result.error) {
            console.warn(
              `品牌 ${result.brand.name} 同步失败: ${result.error.message}`
            );
          } else {
            console.log(
              `品牌 ${result.brand.name} 同步成功，新增 ${result.count} 条，耗时 ${result.duration}ms`
            );
          }
        });
      })
      .catch((error) => {
        console.error("批量同步失败:", error);
      });
  });
}

if (process.env.NEWS_SYNC_ON_START === "1") {
  syncAllBrands()
    .then(() => {
      console.log("启动时已完成一次新闻同步");
    })
    .catch((error) => {
      console.error("启动时新闻同步失败", error);
    });
}
