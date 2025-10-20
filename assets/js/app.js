const PrefStorage = (() => {
  if (typeof window.__YUNFU_STORAGE__ !== "undefined") {
    return window.__YUNFU_STORAGE__;
  }

  if (typeof Storage !== "undefined" && Storage && typeof Storage.load === "function") {
    window.__YUNFU_STORAGE__ = Storage;
    return Storage;
  }

  const load = (key, fallback) => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  };

  const save = (key, value) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // ignore write errors
    }
  };

  const toggleItem = (key, id) => {
    const current = load(key, []);
    const exists = current.includes(id);
    const next = exists ? current.filter((item) => item !== id) : [...current, id];
    save(key, next);
    return next;
  };

  const addRecent = (key, id, limit = 10) => {
    const current = load(key, []);
    const filtered = current.filter((item) => item !== id);
    filtered.unshift(id);
    const next = filtered.slice(0, limit);
    save(key, next);
    return next;
  };

  const api = { load, save, toggleItem, addRecent };
  window.__YUNFU_STORAGE__ = api;
  return api;
})();

// Core UI behaviors for global layout
(function () {
  const storage = PrefStorage;
  const selectors = {
    nav: "[data-nav]",
    toggle: "[data-nav-toggle]"
  };

  const root = document.documentElement;
  const nav = document.querySelector(selectors.nav);
  const toggle = document.querySelector(selectors.toggle);

  const closeNav = () => {
    nav?.classList.remove("is-open");
    root.classList.remove("body-locked");
    document.body.style.removeProperty("overflow");
    storage.save("site:navState", "closed");
  };

  const openNav = () => {
    nav?.classList.add("is-open");
    root.classList.add("body-locked");
    document.body.style.setProperty("overflow", "hidden");
    storage.save("site:navState", "open");
  };

  toggle?.addEventListener("click", () => {
    if (!nav) return;
    const isOpen = nav.classList.contains("is-open");
    isOpen ? closeNav() : openNav();
  });

  document.addEventListener("click", (event) => {
    if (!nav?.classList.contains("is-open")) return;
    const target = event.target;

    if (
      target instanceof HTMLElement &&
      !target.closest(selectors.nav) &&
      !target.closest(selectors.toggle)
    ) {
      closeNav();
    }
  });

  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNav));

  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  nav?.querySelectorAll("a").forEach((link) => {
    const href = link.getAttribute("href");
    if (!href) return;
    const linkPath = href.split("/").pop();
    if (linkPath === currentPath) {
      link.classList.add("is-active");
    }
  });

  const storedNavState = storage.load("site:navState", "closed");
  if (storedNavState === "open" && window.innerWidth < 1024) {
    openNav();
  }
})();

// Solutions filter handling
(function () {
  const solutionFilter = document.querySelector("[data-solution-filter]");
  const solutionGrid = document.querySelector("[data-solution-grid]");
  const solutionTemplate = document.getElementById("solution-card-template");

  if (!solutionFilter || !solutionGrid || !solutionTemplate) return;

  const dataset = JSON.parse(
    document.getElementById("solution-data")?.textContent || "[]"
  );

  const renderCards = (industry) => {
    solutionGrid.innerHTML = "";
    dataset
      .filter((item) => industry === "全部" || item.industry === industry)
      .forEach((item) => {
        const node = solutionTemplate.content.cloneNode(true);
        node.querySelector("[data-card-title]").textContent = item.title;
        node.querySelector("[data-card-badge]").textContent = item.industry;
        node.querySelector("[data-card-desc]").textContent = item.summary;
        const tagsContainer = node.querySelector("[data-card-tags]");
        item.tags.forEach((tag) => {
          const span = document.createElement("span");
          span.textContent = tag;
          tagsContainer.appendChild(span);
        });
        node.querySelector("[data-card-link]").href = item.link || "#";
        solutionGrid.appendChild(node);
      });
  };

  renderCards("全部");

  solutionFilter.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const value = button.dataset.value;
    if (!value) return;

    solutionFilter.querySelectorAll("button").forEach((btn) => {
      btn.classList.toggle("is-active", btn === button);
    });

    renderCards(value);
  });
})();

// News & resources interactions
(function () {
  const NEWS_KEYS = {
    read: "news:read",
    saved: "news:saved"
  };

  const newsTemplate = document.getElementById("news-item-template");
  const resourceTemplate = document.getElementById("resource-item-template");
  const newsDataset = JSON.parse(document.getElementById("news-data")?.textContent || "[]");
  const resourceDataset = JSON.parse(
    document.getElementById("resource-data")?.textContent || "[]"
  );

  const elements = {
    tabs: document.querySelector("[data-news-tabs]"),
    search: document.querySelector("[data-news-search]"),
    list: document.querySelector("[data-news-list]"),
    empty: document.querySelector("[data-news-empty]"),
    saved: document.querySelector("[data-news-saved]"),
    savedEmpty: document.querySelector("[data-news-saved-empty]"),
    clearSaved: document.querySelector("[data-news-clear-saved]"),
    read: document.querySelector("[data-news-read]"),
    readEmpty: document.querySelector("[data-news-read-empty]"),
    clearRead: document.querySelector("[data-news-clear-read]"),
    resourceList: document.querySelector("[data-resource-list]")
  };

  if (!newsTemplate || !elements.list) return;

  const formatDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    });
  };

  const state = {
    category: "全部",
    search: ""
  };

  const storage = PrefStorage;
  const loadSaved = () => storage.load(NEWS_KEYS.saved, []);
  const loadRead = () => storage.load(NEWS_KEYS.read, []);

  const renderSaved = (ids) => {
    if (!elements.saved || !elements.savedEmpty) return;
    const collection = ids
      .map((id) => newsDataset.find((item) => item.id === id))
      .filter(Boolean);
    elements.saved.innerHTML = "";
    if (!collection.length) {
      elements.savedEmpty.hidden = false;
      return;
    }
    elements.savedEmpty.hidden = true;
    collection.forEach((item) => {
      const div = document.createElement("div");
      div.className = "news-side__item";
      const link = document.createElement("a");
      link.href = item.link || "#";
      link.textContent = item.title;
      const meta = document.createElement("span");
      meta.textContent = formatDate(item.publishedAt);
      div.appendChild(link);
      div.appendChild(meta);
      elements.saved.appendChild(div);
    });
  };

  const renderRead = (ids) => {
    if (!elements.read || !elements.readEmpty) return;
    const collection = ids
      .map((id) => newsDataset.find((item) => item.id === id))
      .filter(Boolean);
    elements.read.innerHTML = "";
    if (!collection.length) {
      elements.readEmpty.hidden = false;
      return;
    }
    elements.readEmpty.hidden = true;
    collection.forEach((item) => {
      const div = document.createElement("div");
      div.className = "news-side__item";
      const link = document.createElement("a");
      link.href = item.link || "#";
      link.textContent = item.title;
      const meta = document.createElement("span");
      meta.textContent = `${formatDate(item.publishedAt)} · ${item.category}`;
      div.appendChild(link);
      div.appendChild(meta);
      elements.read.appendChild(div);
    });
  };

  const renderResources = () => {
    if (!resourceTemplate || !elements.resourceList) return;
    const fragment = document.createDocumentFragment();
    resourceDataset.forEach((item) => {
      const node = resourceTemplate.content.cloneNode(true);
      node.querySelector("[data-resource-title]").textContent = item.title;
      node.querySelector("[data-resource-desc]").textContent = item.description;
      node.querySelector("[data-resource-type]").textContent = `类型：${item.type}`;
      node.querySelector("[data-resource-size]").textContent = `大小：${item.size}`;
      node.querySelector("[data-resource-updated]").textContent = `更新：${formatDate(
        item.updatedAt
      )}`;
      const links = node.querySelector("[data-resource-links]");
      item.links.forEach((linkInfo) => {
        const link = document.createElement("a");
        link.href = linkInfo.url || "#";
        link.textContent = linkInfo.label;
        links.appendChild(link);
      });
      fragment.appendChild(node);
    });
    elements.resourceList.innerHTML = "";
    elements.resourceList.appendChild(fragment);
  };

  const renderNews = () => {
    const saved = loadSaved();
    const read = loadRead();
    const keyword = state.search.trim().toLowerCase();

    const filtered = newsDataset.filter((item) => {
      const matchCategory = state.category === "全部" || item.category === state.category;
      const matchKeyword =
        !keyword ||
        item.title.toLowerCase().includes(keyword) ||
        item.summary.toLowerCase().includes(keyword) ||
        item.tag.toLowerCase().includes(keyword);
      return matchCategory && matchKeyword;
    });

    elements.list.innerHTML = "";

    if (!filtered.length) {
      elements.empty.hidden = false;
      return;
    }

    elements.empty.hidden = true;
    const fragment = document.createDocumentFragment();

    filtered.forEach((item) => {
      const node = newsTemplate.content.cloneNode(true);
      const article = node.querySelector(".news-item");
      article.dataset.id = item.id;
      if (read.includes(item.id)) {
        article.classList.add("is-read");
        node.querySelector("[data-news-status]").textContent = "已读";
      } else {
        node.querySelector("[data-news-status]").textContent = "";
      }
      node.querySelector("[data-news-tag]").textContent = item.tag;
      node.querySelector("[data-news-date]").textContent = formatDate(item.publishedAt);
      node.querySelector("[data-news-title]").textContent = item.title;
      node.querySelector("[data-news-summary]").textContent = item.summary;
      node.querySelector("[data-news-link]").href = item.link || "#";
      const readBtn = node.querySelector("[data-news-read-btn]");
      const saveBtn = node.querySelector("[data-news-save-btn]");
      readBtn.dataset.id = item.id;
      saveBtn.dataset.id = item.id;
      saveBtn.textContent = saved.includes(item.id) ? "取消保存" : "保存";
      fragment.appendChild(node);
    });

    elements.list.appendChild(fragment);
  };

  const markAsRead = (id) => {
    const next = storage.addRecent(NEWS_KEYS.read, id, 15);
    renderRead(next);
    renderNews();
  };

  const toggleSaved = (id) => {
    const next = storage.toggleItem(NEWS_KEYS.saved, id);
    renderSaved(next);
    renderNews();
  };

  renderResources();
  renderSaved(loadSaved());
  renderRead(loadRead());
  renderNews();

  elements.tabs?.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const value = button.dataset.value;
    if (!value) return;
    state.category = value;
    elements.tabs.querySelectorAll("button").forEach((btn) => {
      btn.classList.toggle("is-active", btn === button);
    });
    renderNews();
  });

  elements.search?.addEventListener("input", (event) => {
    state.search = event.target.value;
    renderNews();
  });

  elements.list?.addEventListener("click", (event) => {
    const readBtn = event.target.closest("[data-news-read-btn]");
    const saveBtn = event.target.closest("[data-news-save-btn]");
    if (readBtn?.dataset.id) {
      markAsRead(readBtn.dataset.id);
    } else if (saveBtn?.dataset.id) {
      toggleSaved(saveBtn.dataset.id);
    }
  });

  elements.clearSaved?.addEventListener("click", () => {
    storage.save(NEWS_KEYS.saved, []);
    renderSaved([]);
    renderNews();
  });

  elements.clearRead?.addEventListener("click", () => {
    storage.save(NEWS_KEYS.read, []);
    renderRead([]);
    renderNews();
  });
})();

// News page dynamic loader
(function () {
  const page = document.querySelector("[data-news-page]");
  if (!page) return;

  const listEl = page.querySelector("[data-news-list]");
  const statusEl = page.querySelector("[data-news-status]");
  const emptyEl = page.querySelector("[data-news-empty]");
  const brandSelect = page.querySelector("[data-news-brand]");
  const searchInput = page.querySelector("[data-news-search]");
  const template = document.getElementById("news-card-template");

  if (!listEl || !template) return;

  const state = { brand: "all", search: "" };
  let cache = [];

  const setStatus = (message, isError = false) => {
    if (!statusEl) return;
    statusEl.textContent = message || "";
    statusEl.classList.toggle("is-error", Boolean(isError));
  };

  const formatDate = (value) => {
    if (!value) return "更新时间待定";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    });
  };

  const renderList = (items) => {
    listEl.innerHTML = "";
    if (!items.length) {
      if (emptyEl) emptyEl.hidden = false;
      return;
    }
    if (emptyEl) emptyEl.hidden = true;

    const fragment = document.createDocumentFragment();
    items.forEach((item) => {
      const node = template.content.cloneNode(true);
      const titleEl = node.querySelector("[data-card-link]");
      const badgeEl = node.querySelector("[data-card-brand]");
      const summaryEl = node.querySelector("[data-card-summary]");
      const dateEl = node.querySelector("[data-card-date]");
      const sourceEl = node.querySelector("[data-card-source]");

      if (badgeEl) badgeEl.textContent = item.brand_name || "合作品牌";

      if (titleEl) {
        titleEl.textContent = item.title || "新闻详情";
        if (item.url) {
          titleEl.href = item.url;
        } else {
          titleEl.removeAttribute("href");
        }
      }

      if (summaryEl) {
        summaryEl.textContent =
          item.summary || "该资讯由合作品牌发布，详情请访问原文链接。";
      }

      if (dateEl) {
        dateEl.textContent = formatDate(item.published_at || item.fetched_at);
      }

      if (sourceEl) {
        const brandName = item.brand_name || "合作品牌";
        sourceEl.textContent = `${brandName} 官方资讯`;
      }

      fragment.appendChild(node);
    });

    listEl.appendChild(fragment);
  };

  const getFilteredItems = () => {
    const keyword = state.search.trim().toLowerCase();
    return cache.filter((item) => {
      const matchBrand =
        state.brand === "all" || String(item.brand_id) === state.brand;
      const matchKeyword =
        !keyword || (item.title || "").toLowerCase().includes(keyword);
      return matchBrand && matchKeyword;
    });
  };

  const refreshView = () => {
    if (!cache.length) {
      renderList([]);
      setStatus("暂无新闻数据，请稍后再试。");
      return;
    }

    const filtered = getFilteredItems();
    renderList(filtered);

    if (!filtered.length) {
      setStatus("未找到匹配的新闻，请调整筛选条件。");
    } else {
      setStatus(`当前显示 ${filtered.length} 条新闻。`);
    }
  };

  const loadNews = async () => {
    const params = new URLSearchParams({ limit: "30" });
    if (state.brand !== "all") {
      params.set("brand", state.brand);
    }

    setStatus("正在加载最新新闻…");

    try {
      const response = await fetch(`/api/news?${params.toString()}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      cache = Array.isArray(data.items) ? data.items : [];
      refreshView();
    } catch (error) {
      console.error("加载新闻失败", error);
      cache = [];
      renderList([]);
      setStatus("加载新闻失败，请稍后刷新重试。", true);
    }
  };

  const loadBrands = async () => {
    if (!brandSelect) return;
    try {
      const response = await fetch("/api/brands");
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      const items = Array.isArray(data.items) ? data.items : [];
      brandSelect.innerHTML = '<option value="all">全部品牌</option>';
      items.forEach((brand) => {
        const option = document.createElement("option");
        option.value = String(brand.id);
        option.textContent = brand.name;
        brandSelect.appendChild(option);
      });
    } catch (error) {
      console.error("加载品牌列表失败", error);
    }
  };

  brandSelect?.addEventListener("change", (event) => {
    state.brand = event.target.value || "all";
    loadNews();
  });

  searchInput?.addEventListener("input", (event) => {
    state.search = event.target.value || "";
    refreshView();
  });

  loadBrands();
  loadNews();
})();

// About page content loader
(function () {
  const section = document.querySelector("[data-about-section]");
  if (!section) return;

  const bodyEl = section.querySelector("[data-about-body]");
  const missionEl = section.querySelector("[data-about-mission]");
  const visionEl = section.querySelector("[data-about-vision]");
  const galleryEl = section.querySelector("[data-about-gallery]");
  const updatedEl = section.querySelector("[data-about-updated]");
  const timelineSection = section.querySelector("[data-about-timeline]");
  const timelineList = timelineSection?.querySelector(".timeline__items");

  const formatTimestamp = (value) => {
    if (!value || !updatedEl) return;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return;
    const formatted = date.toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
    updatedEl.textContent = `数据更新：${formatted}`;
  };

  const renderBody = (content) => {
    if (!bodyEl) return;
    bodyEl.innerHTML = "";
    const text = (content || "").trim();
    if (!text) {
      const p = document.createElement("p");
      p.textContent = "公司介绍正在完善中，请稍后再来查看最新动态。";
      bodyEl.appendChild(p);
      return;
    }

    text.split(/\n{2,}/).forEach((paragraph) => {
      const value = paragraph.trim();
      if (!value) return;
      const p = document.createElement("p");
      p.textContent = value;
      bodyEl.appendChild(p);
    });
  };

  const renderGallery = (media = []) => {
    if (!galleryEl) return;
    galleryEl.innerHTML = "";
    if (!media.length) {
      galleryEl.hidden = true;
      return;
    }
    galleryEl.hidden = false;
    const fragment = document.createDocumentFragment();
    media.forEach((item) => {
      const figure = document.createElement("figure");
      const img = document.createElement("img");
      img.src = item.image_url;
      img.alt = item.caption || "允孚电子半导体图集";
      figure.appendChild(img);

      if (item.caption) {
        const caption = document.createElement("figcaption");
        caption.textContent = item.caption;
        figure.appendChild(caption);
      }
      fragment.appendChild(figure);
    });
    galleryEl.appendChild(fragment);
  };

  const renderTimeline = (entries = []) => {
    if (!timelineList) return;
    timelineList.innerHTML = "";
    if (!entries.length) {
      timelineSection?.setAttribute("hidden", "true");
      return;
    }
    timelineSection?.removeAttribute("hidden");
    const fragment = document.createDocumentFragment();
    entries.forEach((item) => {
      const container = document.createElement("div");
      container.className = "timeline__item";

      const title = document.createElement("strong");
      title.textContent = `${item.year} · ${item.title || ""}`.trim();
      container.appendChild(title);

      if (item.details) {
        const details = document.createElement("span");
        details.textContent = item.details;
        container.appendChild(details);
      }

      fragment.appendChild(container);
    });
    timelineList.appendChild(fragment);
  };

  const fillContent = (about) => {
    missionEl && (missionEl.textContent = about.mission || "");
    visionEl && (visionEl.textContent = about.vision || "");
    renderBody(about.body);
    renderGallery(about.media);
    renderTimeline(about.timeline);
    formatTimestamp(about.updated_at);
  };

  const showFallback = () => {
    if (missionEl) {
      missionEl.textContent = "正在同步最新信息，请联系管理员确认内容状态。";
    }
    renderBody("");
    if (galleryEl) galleryEl.hidden = true;
    if (timelineSection) timelineSection.setAttribute("hidden", "true");
  };

  fetch("/api/about")
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      if (!data?.about) {
        showFallback();
        return;
      }
      fillContent(data.about);
    })
    .catch((error) => {
      console.error("加载关于我们内容失败", error);
      showFallback();
    });
})();

// Contact info loader
(function () {
  const section = document.querySelector("[data-contact-section]");
  if (!section) return;

  const companyEl = section.querySelector("[data-contact-company]");
  const personEl = section.querySelector("[data-contact-person]");
  const phoneEl = section.querySelector("[data-contact-phone]");
  const emailEl = section.querySelector("[data-contact-email]");
  const addressEl = section.querySelector("[data-contact-address]");
  const hoursEl = section.querySelector("[data-contact-hours]");
  const mapEl = section.querySelector("[data-contact-map]");
  const statusEl = section.querySelector("[data-contact-status]");

  const setText = (el, value) => {
    if (!el) return;
    el.textContent = value || "信息待更新";
  };

  const renderContact = (contact) => {
    setText(companyEl, contact.company_name);

    if (personEl) {
      const title = contact.contact_title ? ` · ${contact.contact_title}` : "";
      personEl.textContent = `${contact.contact_person || "未填写"}${title}`;
    }

    if (phoneEl) {
      phoneEl.textContent = contact.phone || "未提供电话";
    }

    if (emailEl) {
      const value = contact.email || "";
      emailEl.textContent = value || "未提供邮箱";
      if (value) {
        emailEl.href = `mailto:${value}`;
      } else {
        emailEl.removeAttribute("href");
      }
    }

    setText(addressEl, contact.address);
    setText(hoursEl, contact.hotline_hours);

    if (mapEl) {
      if (contact.map_embed_url) {
        mapEl.src = contact.map_embed_url;
      } else {
        mapEl.removeAttribute("src");
        mapEl.outerHTML =
          "<div class=\"contact-card__status\">地图信息待更新，可通过电话或邮箱获取详细导航。</div>";
      }
    }

    if (statusEl && contact.updated_at) {
      const date = new Date(contact.updated_at);
      if (!Number.isNaN(date.getTime())) {
        statusEl.textContent = `信息更新：${date.toLocaleString("zh-CN")}`;
      }
    }
  };

  const showError = () => {
    if (statusEl) {
      statusEl.textContent = "暂时无法加载联系方式，请稍后重试或直接发送邮件至 sales@yfun-tech.com。";
    }
  };

  fetch("/api/contact")
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      if (!data?.contact) {
        showError();
        return;
      }
      renderContact(data.contact);
    })
    .catch((error) => {
      console.error("加载联系信息失败", error);
      showError();
    });
})();

// Contact form handling
(function () {
  const storage = PrefStorage;
  const STORAGE_KEY = "contact:submissions";
  const form = document.querySelector("[data-contact-form]");
  const template = document.getElementById("contact-record-template");
  const list = document.querySelector("[data-contact-records]");
  const empty = document.querySelector("[data-contact-empty]");
  const successMessage = document.querySelector("[data-form-success]");
  const statusLabel = document.querySelector("[data-form-status]");
  const resetBtn = form?.querySelector("[data-reset]");
  const exportBtn = document.querySelector("[data-export]");
  const clearBtn = document.querySelector("[data-clear]");

  if (!form || !template || !list || !empty) return;

  let editingId = null;

  const loadRecords = () => storage.load(STORAGE_KEY, []);
  const saveRecords = (records) => storage.save(STORAGE_KEY, records);

  const setStatus = (message) => {
    if (!statusLabel) return;
    statusLabel.textContent = message || "";
  };

  const showSuccess = (visible) => {
    if (!successMessage) return;
    successMessage.hidden = !visible;
  };

  const clearErrors = () => {
    form.querySelectorAll(".form-error").forEach((el) => (el.textContent = ""));
  };

  const setError = (field, message) => {
    const el = form.querySelector(`[data-error-for="${field}"]`);
    if (el) el.textContent = message;
  };

  const validate = (data) => {
    let valid = true;
    clearErrors();

    if (!data.name.trim()) {
      setError("name", "请填写联系人姓名");
      valid = false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      setError("email", "请输入有效的邮箱地址");
      valid = false;
    }

    if (!/^(\+?\d[\d\s-]{6,})$/.test(data.phone)) {
      setError("phone", "请输入有效的电话/手机号码");
      valid = false;
    }

    if (!data.topic) {
      setError("topic", "请选择需求类型");
      valid = false;
    }

    if (!data.urgency) {
      setError("urgency", "请选择优先级");
      valid = false;
    }

    if (!data.message.trim()) {
      setError("message", "请填写需求描述");
      valid = false;
    }

    if (!data.consent) {
      setError("consent", "请勾选同意条款后提交");
      valid = false;
    }

    return valid;
  };

  const getFormData = () => {
    const formData = new FormData(form);
    return {
      name: formData.get("name")?.toString() || "",
      company: formData.get("company")?.toString() || "",
      email: formData.get("email")?.toString() || "",
      phone: formData.get("phone")?.toString() || "",
      topic: formData.get("topic")?.toString() || "",
      urgency: formData.get("urgency")?.toString() || "",
      message: formData.get("message")?.toString() || "",
      consent: formData.get("consent") === "on"
    };
  };

  const fillForm = (record) => {
    form.elements.name.value = record.name || "";
    form.elements.company.value = record.company || "";
    form.elements.email.value = record.email || "";
    form.elements.phone.value = record.phone || "";
    form.elements.topic.value = record.topic || "";
    form.elements.urgency.value = record.urgency || "";
    form.elements.message.value = record.message || "";
    form.elements.consent.checked = true;
  };

  const clearForm = () => {
    form.reset();
    editingId = null;
    clearErrors();
    showSuccess(false);
    setStatus("");
  };

  const renderRecords = () => {
    const records = loadRecords();
    list.innerHTML = "";

    if (!records.length) {
      empty.hidden = false;
      setStatus("暂未保存任何记录");
      return;
    }

    empty.hidden = true;
    const fragment = document.createDocumentFragment();
    records.forEach((record) => {
      const node = template.content.firstElementChild.cloneNode(true);
      if (!node) return;

      node.dataset.id = record.id;
      node.querySelector("[data-record-name]").textContent = record.name;
      node.querySelector("[data-record-company]").textContent = record.company
        ? ` · ${record.company}`
        : "";
      node.querySelector("[data-record-email]").textContent = `邮箱：${record.email}`;
      node.querySelector("[data-record-phone]").textContent = `电话：${record.phone}`;
      node.querySelector("[data-record-topic]").textContent = `需求：${record.topic}`;
      node.querySelector("[data-record-urgency]").textContent = `优先级：${record.urgency}`;
      node.querySelector("[data-record-time]").textContent = new Date(
        record.updatedAt || record.createdAt
      ).toLocaleString("zh-CN");
      node.querySelector("[data-record-message]").textContent = record.message;

      const tags = node.querySelector("[data-record-tags]");
      tags.innerHTML = "";
      [record.topic, record.urgency]
        .filter(Boolean)
        .forEach((tag) => {
          const span = document.createElement("span");
          span.textContent = tag;
          tags.appendChild(span);
        });

      node.querySelector("[data-record-edit]").dataset.id = record.id;
      node.querySelector("[data-record-delete]").dataset.id = record.id;

      fragment.appendChild(node);
    });

    list.appendChild(fragment);
    setStatus(`已保存 ${records.length} 条本地记录`);
  };

  const upsertRecord = (data) => {
    const records = loadRecords();
    const timestamp = new Date().toISOString();

    if (editingId) {
      const index = records.findIndex((item) => item.id === editingId);
      if (index >= 0) {
        records[index] = { ...records[index], ...data, updatedAt: timestamp };
      }
    } else {
      records.unshift({
        id: `contact-${Date.now()}`,
        createdAt: timestamp,
        ...data
      });
    }

    saveRecords(records);
    renderRecords();
    showSuccess(true);
    setStatus(editingId ? "记录已更新并保存至本地" : "记录已保存至本地");
    editingId = null;
  };

  const deleteRecord = (id) => {
    const records = loadRecords().filter((item) => item.id !== id);
    saveRecords(records);
    renderRecords();
    setStatus("已删除选定记录");
  };

  const exportRecords = () => {
    const records = loadRecords();
    if (!records.length) {
      setStatus("暂无可导出的记录");
      return;
    }

    const headers = ["姓名", "公司", "邮箱", "电话", "需求类型", "优先级", "提交时间", "需求描述"];
    const rows = records.map((item) => [
      item.name,
      item.company,
      item.email,
      item.phone,
      item.topic,
      item.urgency,
      new Date(item.updatedAt || item.createdAt).toLocaleString("zh-CN"),
      item.message.replace(/\r?\n/g, " ")
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((field) => {
            const value = field ?? "";
            if (/[";,]/.test(value)) {
              return `"${value.replace(/"/g, '""')}"`;
            }
            return value;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `yunfu-contact-${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatus("已导出 CSV 文件");
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = getFormData();
    if (!validate(data)) {
      showSuccess(false);
      setStatus("请先修正表单中的提示信息");
      return;
    }
    upsertRecord(data);
    form.reset();
  });

  list.addEventListener("click", (event) => {
    const editBtn = event.target.closest("[data-record-edit]");
    const deleteBtn = event.target.closest("[data-record-delete]");
    if (editBtn?.dataset.id) {
      const records = loadRecords();
      const record = records.find((item) => item.id === editBtn.dataset.id);
      if (record) {
        fillForm(record);
        editingId = record.id;
        showSuccess(false);
        setStatus("正在编辑本地记录，提交后将覆盖原记录");
        window.scrollTo({ top: form.offsetTop - 80, behavior: "smooth" });
      }
    } else if (deleteBtn?.dataset.id) {
      deleteRecord(deleteBtn.dataset.id);
    }
  });

  resetBtn?.addEventListener("click", () => {
    clearForm();
    setStatus("表单已重置");
  });

  exportBtn?.addEventListener("click", exportRecords);

  clearBtn?.addEventListener("click", () => {
    saveRecords([]);
    renderRecords();
    setStatus("已清空所有本地记录");
  });

  renderRecords();
})();

// Site preferences: theme, font size, consent
(function () {
  const storage = PrefStorage;
  const body = document.body;
  const PREF_KEYS = {
    theme: "site:theme",
    font: "site:fontSize",
    consent: "site:consent"
  };

  const getSystemTheme = () =>
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";

  const themeButtons = [];
  const fontButtons = [];
  let panelStatusEl = null;

  const applyTheme = (value, persist = true) => {
    const theme = value === "dark" ? "dark" : "light";
    body.dataset.theme = theme;
    if (persist) storage.save(PREF_KEYS.theme, theme);
    themeButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.themeOption === theme);
    });
    updateStatus(`已切换为${theme === "dark" ? "暗夜" : "明亮"}主题`);
  };

  const applyFont = (value, persist = true) => {
    const allowed = ["sm", "md", "lg"];
    const font = allowed.includes(value) ? value : "md";
    body.dataset.font = font;
    if (persist) storage.save(PREF_KEYS.font, font);
    fontButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.fontOption === font);
    });
    updateStatus(
      `字体已调整为${font === "sm" ? "紧凑" : font === "md" ? "标准" : "宽松"}`
    );
  };

  const updateStatus = (message) => {
    if (!panelStatusEl || !message) return;
    const panelEl = panelStatusEl.closest(".prefs-panel");
    if (!panelEl || !panelEl.classList.contains("is-open")) return;
    panelStatusEl.textContent = message;
    setTimeout(() => {
      if (panelStatusEl.textContent === message) {
        panelStatusEl.textContent = "";
      }
    }, 2800);
  };

  const createPreferencesPanel = () => {
    const toggle = document.createElement("button");
    toggle.className = "prefs-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", "打开偏好设置");
    toggle.innerHTML =
      '<span aria-hidden="true">⚙</span>';

    const panel = document.createElement("div");
    panel.className = "prefs-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "站点偏好设置");
    panel.innerHTML = `
      <div class="prefs-panel__header">
        <span class="prefs-panel__title">偏好设置</span>
        <button type="button" class="prefs-panel__close" data-prefs-close aria-label="关闭偏好设置">×</button>
      </div>
      <div class="prefs-panel__section">
        <span class="prefs-panel__label">主题模式</span>
        <div class="toggle-group" role="group" aria-label="主题选择">
          <button type="button" data-theme-option="light">明亮</button>
          <button type="button" data-theme-option="dark">暗夜</button>
        </div>
      </div>
      <div class="prefs-panel__section">
        <span class="prefs-panel__label">字体大小</span>
        <div class="toggle-group" role="group" aria-label="字体大小">
          <button type="button" data-font-option="sm">紧凑</button>
          <button type="button" data-font-option="md">标准</button>
          <button type="button" data-font-option="lg">宽松</button>
        </div>
      </div>
      <div class="prefs-panel__section">
        <span class="prefs-panel__label">本地数据</span>
        <span class="prefs-panel__status" data-prefs-status></span>
        <button type="button" class="prefs-panel__clear" data-clear-preferences>清除偏好并恢复默认</button>
      </div>
    `;

    const themeBtns = panel.querySelectorAll("[data-theme-option]");
    const fontBtns = panel.querySelectorAll("[data-font-option]");
    themeBtns.forEach((btn) => themeButtons.push(btn));
    fontBtns.forEach((btn) => fontButtons.push(btn));
    panelStatusEl = panel.querySelector("[data-prefs-status]");

    const closePanel = () => {
      panel.classList.remove("is-open");
      toggle.classList.remove("is-active");
      toggle.setAttribute("aria-expanded", "false");
    };

    const openPanel = () => {
      panel.classList.add("is-open");
      toggle.classList.add("is-active");
      toggle.setAttribute("aria-expanded", "true");
    };

    toggle.addEventListener("click", () => {
      if (panel.classList.contains("is-open")) {
        closePanel();
      } else {
        openPanel();
      }
    });

    panel.addEventListener("click", (event) => {
      const themeButton = event.target.closest("[data-theme-option]");
      const fontButton = event.target.closest("[data-font-option]");
      const closeButton = event.target.closest("[data-prefs-close]");
      const clearButton = event.target.closest("[data-clear-preferences]");

      if (themeButton) {
        applyTheme(themeButton.dataset.themeOption);
      } else if (fontButton) {
        applyFont(fontButton.dataset.fontOption);
      } else if (closeButton) {
        closePanel();
      } else if (clearButton) {
        storage.save(PREF_KEYS.theme, "light");
        storage.save(PREF_KEYS.font, "md");
        storage.save("site:navState", "closed");
        applyTheme("light");
        applyFont("md");
        updateStatus("已恢复默认设置");
      }
    });

    document.addEventListener("click", (event) => {
      if (
        !panel.contains(event.target) &&
        event.target !== toggle &&
        panel.classList.contains("is-open")
      ) {
        closePanel();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && panel.classList.contains("is-open")) {
        closePanel();
      }
    });

    body.appendChild(panel);
    body.appendChild(toggle);

    return { panel, toggle };
  };

  const initConsentBanner = () => {
    const consent = storage.load(PREF_KEYS.consent, false);
    if (consent) return;

    const banner = document.createElement("div");
    banner.className = "consent-banner";
    banner.innerHTML = `
      <span class="consent-banner__text">
        我们会将主题、字体等偏好设置保存在本地浏览器，方便您下次访问时继续使用。
      </span>
      <button type="button" data-consent-accept>我知道了</button>
      <button type="button" data-consent-dismiss>暂不保存</button>
    `;

    banner.addEventListener("click", (event) => {
      if (event.target.matches("[data-consent-accept]")) {
        storage.save(PREF_KEYS.consent, true);
        banner.remove();
      } else if (event.target.matches("[data-consent-dismiss]")) {
        banner.remove();
      }
    });

    body.appendChild(banner);
  };

  const initialTheme = storage.load(PREF_KEYS.theme, null) || getSystemTheme();
  const initialFont = storage.load(PREF_KEYS.font, "md");
  applyTheme(initialTheme, false);
  applyFont(initialFont, false);

  const { panel } = createPreferencesPanel();
  // Sync buttons after panel creation
  applyTheme(initialTheme, false);
  applyFont(initialFont, false);

  initConsentBanner();

  if (panelStatusEl) {
    panelStatusEl.textContent = "偏好设置保存在本地，可随时调整。";
    setTimeout(() => {
      if (panelStatusEl?.textContent?.includes("偏好设置")) {
        panelStatusEl.textContent = "";
      }
    }, 3000);
  }
})();
