// 产品中心：品牌数据与页面逻辑
(function () {
  const STORE_KEYS = {
    favorites: "products:favorites",
    recent: "products:recent"
  };

  const storage =
    typeof PrefStorage !== "undefined"
      ? PrefStorage
      : typeof Storage !== "undefined"
        ? Storage
        : {
            load: () => [],
            save: () => {},
            toggleItem: () => [],
            addRecent: () => []
          };

  const PAGE_SIZE = 6;

  const products = [
    {
      id: "biwin-storage",
      name: "佰维存储 BIWIN",
      category: "存储芯片",
      series: "全球存储方案",
      website: "https://www.biwin.com.cn/",
      summary:
        "佰维存储提供消费级与工业级 SSD、eMMC、UFS 以及 DRAM 模组，具备封测和固件定制能力，可满足数据中心、工业控制及车载等场景的可靠性要求。",
      highlights: [
        "SSD / eMMC / UFS / SPI NAND 等产品线覆盖消费、工业与车规等级",
        "自有 SMT 与封测平台，提供批量一致性与长期供货保障",
        "固件定制、寿命管理与批量测试能力支撑大规模项目",
        "服务领域包含互联网终端、教育终端及工业 PC"
      ],
      specs: {
        "主要产品": "SSD、eMMC、UFS、SPI NAND/NOR、DRAM 模组",
        "封测能力": "自有 SMT/封测工厂，支持快速交付",
        "核心优势": "固件算法优化、工业级寿命管理",
        "应用覆盖": "数据中心、工控、车载信息娱乐、IPC"
      },
      tags: ["SSD", "eMMC", "工业存储"],
      downloads: "申请佰维产品目录"
    },
    {
      id: "ncepower",
      name: "新洁能 NCEPOWER",
      category: "功率器件",
      series: "高性能功率半导体",
      website: "https://www.ncepower.com/",
      summary:
        "新洁能专注于 MOSFET、IGBT 及 SiC 功率器件，提供多电压段产品，广泛应用于消费快充、光伏储能、电池管理和工业电源。",
      highlights: [
        "覆盖 20V-1200V MOSFET、IGBT 以及 SiC 模块等全电压段产品",
        "丰富封装形态满足高功率密度与小型化设计需求",
        "提供热仿真、驱动匹配及样品测试服务，加速客户导入",
        "广泛服务于适配器、光伏储能、车载电源及电机驱动"
      ],
      specs: {
        "核心产品": "MOSFET、IGBT、SiC 模块",
        "封装类型": "DFN、PDFN、TO 系列、功率模块",
        "认证体系": "ISO9001、IATF16949、ISO14001",
        "典型应用": "消费电源、工控电源、充电桩、储能逆变"
      },
      tags: ["MOSFET", "IGBT", "SiC"],
      downloads: "新洁能选型手册"
    },
    {
      id: "sitcores",
      name: "芯力特 SITCores",
      category: "MCU / 模块",
      series: "高可靠 MCU",
      website: "http://www.sitcores.com/",
      summary:
        "芯力特提供 8/32 位 MCU、无线 SoC 与功率控制芯片，并配套完善的开发工具链，广泛应用于家电、小家电、工业控制等领域。",
      highlights: [
        "Cortex-M0+/M3/M4 等系列 MCU，Flash 容量覆盖 8KB~1MB",
        "集成高精度模拟前端、丰富定时器与通信外设",
        "支持 Keil/IAR 与国产 IDE，并提供批量烧录与加密服务",
        "应用涵盖白色家电、智能家居、工控与电机控制"
      ],
      specs: {
        "产品线": "8位/32位 MCU、无线 SoC、功率驱动 MCU",
        "接口资源": "ADC、DAC、UART、I2C、SPI、CAN、USB",
        "开发支持": "IDE、调试器、量产烧录工具",
        "应用领域": "家电控制、智能家居、工业控制"
      },
      tags: ["MCU", "家电控制", "国产替代"],
      downloads: "芯力特 MCU 白皮书"
    },
    {
      id: "joulwatt",
      name: "杰华特 Joulwatt",
      category: "电源管理",
      series: "高效率电源方案",
      website: "https://www.joulwatt.com/",
      summary:
        "杰华特聚焦高效率电源管理芯片，提供 DC/DC、AC/DC、LED 驱动与 PMIC 产品，覆盖消费电子、工业控制、照明等场景。",
      highlights: [
        "同步降压/升压方案输出电流覆盖 0.5A~20A",
        "内置 OTP/OVP/OCP 等保护机制，保障系统稳定",
        "提供参考设计、仿真模型与热设计指导",
        "产品通过安规与汽车电子认证，可用于车载与工业市场"
      ],
      specs: {
        "核心产品": "Buck、Boost、AC/DC、LED 驱动、PMIC",
        "输出能力": "0.5A~20A，最高效率可达 96%",
        "封装选项": "DFN/QFN/TSOT/TO 等多种封装",
        "典型行业": "消费快充、工业电源、LED 照明、新能源"
      },
      tags: ["DC/DC", "PMIC", "电源管理"],
      downloads: "杰华特产品型录"
    },
    {
      id: "globalpowertech",
      name: "泰科天润 Global Power Technology",
      category: "功率器件",
      series: "碳化硅功率器件",
      website: "https://globalpowertech.cn/",
      summary:
        "泰科天润专注第三代半导体 SiC 器件，提供肖特基二极管与 MOSFET，适用于光伏、新能源汽车、电源和工业驱动等高效率场景。",
      highlights: [
        "SiC 肖特基二极管、MOSFET 与模块覆盖 650V/1200V/1700V",
        "高温高压特性显著降低系统损耗，提升效率",
        "提供模块化产品及功率回路设计指南",
        "广泛应用于 OBC、储能、服务器电源及工控"
      ],
      specs: {
        "产品范围": "SiC 肖特基二极管、SiC MOSFET、功率模块",
        "耐压能力": "650V / 1200V / 1700V",
        "封装形式": "TO、DFN、SMD、模块封装",
        "应用行业": "光伏逆变、储能 BMS、新能源汽车 OBC"
      },
      tags: ["SiC", "高压器件", "新能源"],
      downloads: "泰科天润 SiC 产品手册"
    },
    {
      id: "tsinghuaic",
      name: "紫光同芯 Tsinghua Unic Micro",
      category: "存储芯片",
      series: "国产闪存解决方案",
      website: "https://www.tsinghuaic.com/",
      summary:
        "紫光同芯提供 SPI NOR/NAND、eMMC、BGA NAND 等嵌入式存储，具备工业级与车规级温度支持，满足工业、车载等长期供货需求。",
      highlights: [
        "SLC/MLC/TLC NAND、SPI NOR、eMMC、eMCP 等全系列产品",
        "工业温度、车规温度可选，长期供货保障",
        "支持硬件加密、防篡改与批量一致性管控",
        "广泛应用于工业控制、车载娱乐、物联网终端"
      ],
      specs: {
        "主要产品": "SPI NOR、SPI NAND、eMMC、BGA NAND",
        "容量范围": "1Mb ~ 256Gb",
        "温度等级": "-40℃~105℃ 工业级 / 车规级",
        "应用行业": "工业控制、车载信息娱乐、安防、物联网"
      },
      tags: ["Flash", "工业级", "国产替代"],
      downloads: "紫光同芯产品概览"
    },
    {
      id: "wayon",
      name: "维安半导体 Wayon",
      category: "功率保护",
      series: "电路保护与功率器件",
      website: "https://www.way-on.cn/en_index.html",
      summary:
        "维安半导体提供 TVS/ESD、防雷、PPTC 以及功率 MOSFET、整流器等器件，在通讯、电源、车载电子等领域提供高可靠防护方案。",
      highlights: [
        "产品覆盖过压、过流、静电、防雷等电路保护器件",
        "提供 MOSFET、整流桥与快恢复二极管等功率器件",
        "通过 ISO9001、IATF16949 等认证，支持汽车级应用",
        "提供选型、测试验证与可靠性评估服务"
      ],
      specs: {
        "保护器件": "TVS、ESD、TSS、PPTC、防雷器件",
        "功率器件": "MOSFET、整流器、桥堆、快恢复二极管",
        "封装": "SOD/SOT/DFN/TO/模块封装",
        "应用": "通讯设备、车载电子、LED、电源适配器"
      },
      tags: ["TVS", "ESD", "功率保护"],
      downloads: "维安半导体选型指南"
    },
    {
      id: "gcore",
      name: "格科微 GOKE Microelectronics",
      category: "图像传感",
      series: "CMOS 图像传感器",
      website: "https://www.gcoreinc.com/",
      summary:
        "格科微提供手机、安防、车载与工业用 CMOS 图像传感器，具备背照式、堆栈式等先进工艺，并提供 ISP 调优支持。",
      highlights: [
        "分辨率覆盖 0.1MP 至 64MP，适配多种终端",
        "背照式、堆栈式工艺兼顾低噪声与高灵敏度",
        "提供参考设计、驱动与 ISP 调试支持",
        "服务安防监控、车载视觉、智能家居与消费电子"
      ],
      specs: {
        "分辨率": "QVGA ~ 64MP",
        "像素尺寸": "0.7µm / 1.12µm / 1.4µm",
        "输出接口": "MIPI CSI-2、DVP、Sub-LVDS",
        "典型场景": "监控摄像机、DMS/ADAS、工业视觉、智能终端"
      },
      tags: ["CIS", "安防监控", "车载视觉"],
      downloads: "格科微传感器目录"
    }
  ];

  const byId = (id) => products.find((item) => item.id === id);

  const state = {
    category: "全部",
    tag: "全部",
    search: "",
    page: 1,
    filtered: products
  };

  const dom = {
    categories: document.querySelector("[data-product-categories]"),
    tags: document.querySelector("[data-product-tags]"),
    search: document.querySelector("[data-product-search]"),
    list: document.querySelector("[data-product-list]"),
    empty: document.querySelector("[data-product-empty]"),
    pagination: document.querySelector("[data-product-pagination]"),
    pageInfo: document.querySelector("[data-product-page-info]"),
    prev: document.querySelector("[data-product-prev]"),
    next: document.querySelector("[data-product-next]"),
    favorites: document.querySelector("[data-product-favorites]"),
    favoritesEmpty: document.querySelector("[data-product-favorites-empty]"),
    clearFavorites: document.querySelector("[data-product-clear-favorites]"),
    recent: document.querySelector("[data-product-recent]"),
    recentEmpty: document.querySelector("[data-product-recent-empty]"),
    clearRecent: document.querySelector("[data-product-clear-recent]"),
    detailWrapper: document.querySelector("[data-product-detail]"),
    breadcrumb: document.querySelector("[data-product-breadcrumb]"),
    notFound: document.querySelector("[data-product-notfound]"),
    meta: document.querySelector("[data-product-meta]"),
    name: document.querySelector("[data-product-name]"),
    summary: document.querySelector("[data-product-summary]"),
    highlights: document.querySelector("[data-product-highlights]"),
    specs: document.querySelector("[data-product-specs]"),
    related: document.querySelector("[data-product-related]"),
    favoriteBtn: document.querySelector("[data-product-favorite]"),
    download: document.querySelector("[data-product-download]"),
    website: document.querySelector("[data-product-website]")
  };

  const loadFavorites = () => storage.load(STORE_KEYS.favorites, []);
  const loadRecent = () => storage.load(STORE_KEYS.recent, []);

  const paginate = (items) => {
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const page = Math.min(state.page, totalPages);
    const start = (page - 1) * PAGE_SIZE;
    return {
      items: items.slice(start, start + PAGE_SIZE),
      total,
      page,
      totalPages
    };
  };

  const getCategories = () => ["全部", ...new Set(products.map((item) => item.category))];
  const getTags = () => {
    const set = new Set();
    products.forEach((item) => item.tags.forEach((tag) => set.add(tag)));
    return Array.from(set);
  };

  const renderCategories = () => {
    if (!dom.categories) return;
    const fragment = document.createDocumentFragment();
    getCategories().forEach((category) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = category;
      if (category === state.category) btn.classList.add("is-active");
      btn.addEventListener("click", () => {
        state.category = category;
        state.page = 1;
        filterProducts(false);
      });
      fragment.appendChild(btn);
    });
    dom.categories.innerHTML = "";
    dom.categories.appendChild(fragment);
  };

  const renderTags = () => {
    if (!dom.tags) return;
    const fragment = document.createDocumentFragment();

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.textContent = "全部标签";
    if (state.tag === "全部") allBtn.classList.add("is-active");
    allBtn.addEventListener("click", () => {
      state.tag = "全部";
      state.page = 1;
      filterProducts(false);
    });
    fragment.appendChild(allBtn);

    getTags().forEach((tag) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = tag;
      if (tag === state.tag) btn.classList.add("is-active");
      btn.addEventListener("click", () => {
        state.tag = tag;
        state.page = 1;
        filterProducts(false);
      });
      fragment.appendChild(btn);
    });

    dom.tags.innerHTML = "";
    dom.tags.appendChild(fragment);
  };

  const createFavoriteButton = (id, favorites) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "product-card__favorite";
    if (favorites.includes(id)) btn.classList.add("is-active");
    btn.setAttribute("aria-label", "收藏品牌");
    btn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 20.5 4.75 13.6a5.1 5.1 0 0 1 7.21-7.21l.04.03.04-.03a5.1 5.1 0 0 1 7.21 7.21L12 20.5Z"
          stroke="#f7931e" stroke-width="1.6" fill="currentColor"
          fill-opacity="${favorites.includes(id) ? "0.8" : "0"}"/>
      </svg>
    `;
    btn.addEventListener("click", () => {
      const next = storage.toggleItem(STORE_KEYS.favorites, id);
      updateFavorites(next);
      filterProducts(false);
    });
    return btn;
  };

  const createProductCard = (product, favorites) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const top = document.createElement("div");
    top.className = "product-card__top";
    const badge = document.createElement("span");
    badge.className = "product-card__badge";
    badge.textContent = product.series;
    top.appendChild(badge);
    top.appendChild(createFavoriteButton(product.id, favorites));

    const title = document.createElement("a");
    title.href = `product.html?id=${product.id}`;
    title.className = "product-card__title";
    title.textContent = product.name;

    const desc = document.createElement("p");
    desc.className = "product-card__desc";
    desc.textContent = product.summary;

    const tags = document.createElement("div");
    tags.className = "product-card__tags";
    product.tags.forEach((tag) => {
      const span = document.createElement("span");
      span.textContent = tag;
      tags.appendChild(span);
    });

    const footer = document.createElement("div");
    footer.className = "product-card__footer";

    const detailLink = document.createElement("a");
    detailLink.className = "product-card__link";
    detailLink.href = `product.html?id=${product.id}`;
    detailLink.innerHTML = `浏览详情 <span aria-hidden="true">&rsaquo;</span>`;
    footer.appendChild(detailLink);

    if (product.website) {
      const official = document.createElement("a");
      official.className = "btn-outline";
      official.href = product.website;
      official.target = "_blank";
      official.rel = "noopener noreferrer";
      official.textContent = "品牌官网";
      footer.appendChild(official);
    }

    card.appendChild(top);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(tags);
    card.appendChild(footer);
    return card;
  };

  const renderList = (collection) => {
    if (!dom.list) return;
    const favorites = loadFavorites();
    const pagination = paginate(collection);
    state.page = pagination.page;

    dom.list.innerHTML = "";
    pagination.items.forEach((product) => {
      dom.list.appendChild(createProductCard(product, favorites));
    });

    if (dom.empty) dom.empty.hidden = pagination.total > 0;
    if (dom.pageInfo) {
      dom.pageInfo.textContent = `第 ${pagination.page} / ${pagination.totalPages} 页`;
    }
    if (dom.prev) {
      dom.prev.disabled = pagination.page <= 1;
      dom.prev.onclick = () => {
        state.page = Math.max(1, pagination.page - 1);
        renderList(state.filtered);
      };
    }
    if (dom.next) {
      dom.next.disabled = pagination.page >= pagination.totalPages;
      dom.next.onclick = () => {
        state.page = Math.min(pagination.totalPages, pagination.page + 1);
        renderList(state.filtered);
      };
    }
  };

  const filterProducts = (renderControls = true) => {
    let collection = [...products];

    if (state.category !== "全部") {
      collection = collection.filter((item) => item.category === state.category);
    }

    if (state.tag !== "全部") {
      collection = collection.filter((item) => item.tags.includes(state.tag));
    }

    if (state.search.trim()) {
      const term = state.search.trim().toLowerCase();
      collection = collection.filter(
        (item) =>
          item.name.toLowerCase().includes(term) ||
          item.summary.toLowerCase().includes(term) ||
          item.tags.some((tag) => tag.toLowerCase().includes(term))
      );
    }

    state.filtered = collection;
    if (renderControls) {
      renderCategories();
      renderTags();
    }
    renderList(collection);
  };

  const renderSideList = (container, emptyIndicator, ids) => {
    if (!container || !emptyIndicator) return;
    container.innerHTML = "";
    const items = ids
      .map((id) => byId(id))
      .filter(Boolean)
      .slice(0, 6);
    if (!items.length) {
      emptyIndicator.hidden = false;
      return;
    }
    emptyIndicator.hidden = true;
    items.forEach((item) => {
      const block = document.createElement("div");
      block.className = "side-list__item";
      const link = document.createElement("a");
      link.href = `product.html?id=${item.id}`;
      link.textContent = item.name;
      const meta = document.createElement("span");
      meta.textContent = `${item.category} · ${item.series}`;
      block.appendChild(link);
      block.appendChild(meta);
      container.appendChild(block);
    });
  };

  const updateFavorites = (favorites) => renderSideList(dom.favorites, dom.favoritesEmpty, favorites);
  const updateRecent = (recent) => renderSideList(dom.recent, dom.recentEmpty, recent);

  const initListPage = () => {
    if (!dom.list) return;
    renderCategories();
    renderTags();
    filterProducts(false);

    updateFavorites(loadFavorites());
    updateRecent(loadRecent());

    dom.search?.addEventListener("input", (event) => {
      state.search = event.target.value;
      state.page = 1;
      filterProducts(false);
    });

    dom.clearFavorites?.addEventListener("click", () => {
      storage.save(STORE_KEYS.favorites, []);
      updateFavorites([]);
      filterProducts(false);
    });

    dom.clearRecent?.addEventListener("click", () => {
      storage.save(STORE_KEYS.recent, []);
      updateRecent([]);
    });
  };

  const renderDetailMeta = (product, favorites) => {
    if (!dom.meta) return;
    dom.meta.innerHTML = "";

    const category = document.createElement("span");
    category.textContent = product.category;
    dom.meta.appendChild(category);

    const series = document.createElement("span");
    series.textContent = product.series;
    dom.meta.appendChild(series);

    product.tags.forEach((tag) => {
      const pill = document.createElement("span");
      pill.textContent = tag;
      dom.meta.appendChild(pill);
    });

    if (dom.favoriteBtn) {
      const isFav = favorites.includes(product.id);
      dom.favoriteBtn.textContent = isFav ? "已收藏" : "加入收藏";
      dom.favoriteBtn.classList.toggle("btn-primary", isFav);
      dom.favoriteBtn.classList.toggle("btn-outline", !isFav);
      dom.favoriteBtn.onclick = () => {
        const next = storage.toggleItem(STORE_KEYS.favorites, product.id);
        updateFavorites(next);
        renderDetailMeta(product, next);
      };
    }

    if (dom.website) {
      if (product.website) {
        dom.website.href = product.website;
        dom.website.target = "_blank";
        dom.website.rel = "noopener noreferrer";
        dom.website.style.display = "";
      } else {
        dom.website.style.display = "none";
      }
    }
  };

  const renderHighlights = (product) => {
    if (!dom.highlights) return;
    dom.highlights.innerHTML = "";
    product.highlights.forEach((item) => {
      const highlight = document.createElement("div");
      highlight.className = "product-highlight__item";
      highlight.textContent = item;
      dom.highlights.appendChild(highlight);
    });
  };

  const renderSpecs = (product) => {
    if (!dom.specs) return;
    dom.specs.innerHTML = "";
    Object.entries(product.specs).forEach(([label, value]) => {
      const row = document.createElement("div");
      row.className = "spec-table__row";
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = value;
      row.appendChild(dt);
      row.appendChild(dd);
      dom.specs.appendChild(row);
    });
  };

  const renderRelated = (product) => {
    if (!dom.related) return;
    dom.related.innerHTML = "";
    const related = products
      .filter((item) => item.category === product.category && item.id !== product.id)
      .slice(0, 3);

    if (!related.length) {
      const info = document.createElement("p");
      info.textContent = "暂无同类品牌推荐，欢迎浏览其他分类。";
      dom.related.appendChild(info);
      return;
    }

    related.forEach((item) => {
      const block = document.createElement("div");
      block.className = "product-related__item";
      const link = document.createElement("a");
      link.href = `product.html?id=${item.id}`;
      link.textContent = item.name;
      const meta = document.createElement("span");
      meta.textContent = item.series;
      block.appendChild(link);
      block.appendChild(meta);
      dom.related.appendChild(block);
    });
  };

  const initDetailPage = () => {
    if (!dom.detailWrapper) return;
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const product = id ? byId(id) : null;

    if (!product) {
      dom.notFound && (dom.notFound.hidden = false);
      return;
    }

    const favorites = loadFavorites();

    dom.detailWrapper.hidden = false;
    dom.notFound && (dom.notFound.hidden = true);
    dom.name && (dom.name.textContent = product.name);
    dom.summary && (dom.summary.textContent = product.summary);
    dom.breadcrumb && (dom.breadcrumb.textContent = product.name);
    document.title = `${product.name} | 允孚电子`;

    renderDetailMeta(product, favorites);
    renderHighlights(product);
    renderSpecs(product);
    renderRelated(product);

    if (dom.download) {
      dom.download.textContent = product.downloads || "下载资料";
    }

    const recent = storage.addRecent
      ? storage.addRecent(STORE_KEYS.recent, product.id)
      : [];
    updateRecent(recent);
  };

  const init = () => {
    initListPage();
    initDetailPage();
  };

  init();
})();
