require("dotenv").config();
require("../db");

const brandRepository = require("../repositories/brandRepository");

const BRANDS = [
  { slug: "biwin", name: "佰维存储", keyword: "佰维存储" },
  { slug: "nexperia", name: "新洁能", keyword: "新洁能 半导体" },
  { slug: "chipone", name: "芯力特", keyword: "芯力特 MCU" },
  { slug: "joulwatt", name: "杰华特", keyword: "杰华特 半导体" },
  { slug: "techtianrun", name: "泰科天润", keyword: "泰科天润 SiC" },
  { slug: "unigroup", name: "紫光同芯", keyword: "紫光同芯 芯片" },
  { slug: "willsemi", name: "维安半导体", keyword: "维安半导体 TVS" },
  { slug: "galaxycore", name: "格科微", keyword: "格科微 传感器" }
];

async function main() {
  BRANDS.forEach((brand) => {
    brandRepository.upsertBrand({
      name: brand.name,
      slug: brand.slug,
      parser: "google-news",
      parser_config: { keyword: brand.keyword },
      is_active: 1
    });
  });

  console.log(`品牌数据初始化完成，共 ${BRANDS.length} 个品牌`);
}

main().catch((error) => {
  console.error("种子数据写入失败：", error);
  process.exitCode = 1;
});
