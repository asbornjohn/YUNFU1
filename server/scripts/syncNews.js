require("dotenv").config();
require("../db");

const { syncAllBrands } = require("../services/newsSyncService");

async function main() {
  const results = await syncAllBrands();
  if (results.length === 0) {
    console.log("没有可同步的品牌，请先添加品牌配置。");
    return;
  }

  for (const result of results) {
    if (result.error) {
      console.error(
        `品牌 ${result.brand.name} 同步失败：${result.error.message}`
      );
    } else {
      console.log(
        `品牌 ${result.brand.name} 同步成功，处理 ${result.count} 条，用时 ${result.duration}ms`
      );
    }
  }
}

main().catch((error) => {
  console.error("新闻同步任务失败：", error);
  process.exitCode = 1;
});
