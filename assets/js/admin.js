/* eslint-disable no-alert */
(function () {
  const loginSection = document.querySelector("[data-admin-login]");
  const loginForm = document.querySelector("[data-login-form]");
  const loginStatus = document.querySelector("[data-login-status]");
  const dashboardSection = document.querySelector("[data-admin-dashboard]");
  const userLabel = document.querySelector("[data-admin-user]");
  const logoutBtn = document.querySelector("[data-admin-logout]");
  const syncAllBtn = document.querySelector("[data-sync-all]");
  const changePasswordBtn = document.querySelector("[data-change-password]");
  const aboutForm = document.querySelector("[data-about-form]");
  const aboutStatus = document.querySelector("[data-about-status]");
  const timelineContainer = document.querySelector("[data-timeline-list]");
  const mediaContainer = document.querySelector("[data-media-list]");
  const addTimelineBtn = document.querySelector("[data-add-timeline]");
  const addMediaBtn = document.querySelector("[data-add-media]");
  const contactForm = document.querySelector("[data-contact-form]");
  const contactStatus = document.querySelector("[data-contact-status]");
  const brandList = document.querySelector("[data-brand-list]");
  const refreshBrandsBtn = document.querySelector("[data-refresh-brands]");
  const brandForm = document.querySelector("[data-brand-form]");
  const brandStatus = document.querySelector("[data-brand-status]");

  const timelineTemplate = document.getElementById("timeline-item-template");
  const mediaTemplate = document.getElementById("media-item-template");
  const brandTemplate = document.getElementById("brand-item-template");

  const formatter = new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });

  const state = {
    user: null,
    brands: []
  };

  const fetchJSON = async (url, options = {}) => {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      credentials: "same-origin",
      ...options
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      const error = new Error(
        data.error || `请求失败 (${response.status})`
      );
      error.status = response.status;
      error.data = data;
      throw error;
    }

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      return response.json();
    }
    return {};
  };

  const showLogin = () => {
    loginSection?.removeAttribute("hidden");
    dashboardSection?.setAttribute("hidden", "true");
    logoutBtn?.setAttribute("hidden", "true");
    state.user = null;
    if (userLabel) userLabel.textContent = "未登录";
  };

  const showDashboard = (user) => {
    state.user = user;
    if (loginSection) loginSection.hidden = true;
    if (dashboardSection) dashboardSection.hidden = false;
    if (logoutBtn) logoutBtn.hidden = false;
    if (userLabel) {
      userLabel.textContent = `已登录：${user.username}`;
    }
  };

  const setStatus = (element, message, isError = false) => {
    if (!element) return;
    element.textContent = message || "";
    element.classList.toggle("is-error", Boolean(isError));
  };

  const createTimelineItem = (item = {}) => {
    if (!timelineTemplate || !timelineContainer) return;
    const node = timelineTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector("[data-timeline-year]").value = item.year || "";
    node.querySelector("[data-timeline-title]").value = item.title || "";
    node.querySelector("[data-timeline-details]").value = item.details || "";
    node
      .querySelector("[data-remove-item]")
      .addEventListener("click", () => node.remove());
    timelineContainer.appendChild(node);
  };

  const createMediaItem = (item = {}) => {
    if (!mediaTemplate || !mediaContainer) return;
    const node = mediaTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector("[data-media-url]").value = item.image_url || "";
    node.querySelector("[data-media-caption]").value = item.caption || "";
    node.querySelector("[data-media-sort]").value =
      typeof item.sort_order === "number" ? item.sort_order : "";
    node
      .querySelector("[data-remove-item]")
      .addEventListener("click", () => node.remove());
    mediaContainer.appendChild(node);
  };

  const loadAboutContent = async () => {
    try {
      const { about } = await fetchJSON("/api/admin/about");
      if (!about) return;

      aboutForm.elements.mission.value = about.mission || "";
      aboutForm.elements.vision.value = about.vision || "";
      aboutForm.elements.body.value = about.body || "";

      timelineContainer.innerHTML = "";
      (about.timeline || []).forEach(createTimelineItem);

      mediaContainer.innerHTML = "";
      (about.media || []).forEach(createMediaItem);

      setStatus(
        aboutStatus,
        about.updated_at
          ? `最后更新：${formatter.format(new Date(about.updated_at))}`
          : ""
      );
    } catch (error) {
      setStatus(aboutStatus, error.message, true);
    }
  };

  const loadContactInfo = async () => {
    try {
      const { contact } = await fetchJSON("/api/admin/contact");
      if (!contact || !contactForm) return;

      contactForm.elements.company_name.value = contact.company_name || "";
      contactForm.elements.contact_person.value = contact.contact_person || "";
      contactForm.elements.contact_title.value = contact.contact_title || "";
      contactForm.elements.phone.value = contact.phone || "";
      contactForm.elements.email.value = contact.email || "";
      contactForm.elements.address.value = contact.address || "";
      contactForm.elements.map_embed_url.value = contact.map_embed_url || "";
      contactForm.elements.hotline_hours.value = contact.hotline_hours || "";

      setStatus(
        contactStatus,
        contact.updated_at
          ? `最后更新：${formatter.format(new Date(contact.updated_at))}`
          : ""
      );
    } catch (error) {
      setStatus(contactStatus, error.message, true);
    }
  };

  const renderBrandList = () => {
    if (!brandList || !brandTemplate) return;
    brandList.innerHTML = "";
    const fragment = document.createDocumentFragment();

    state.brands.forEach((brand) => {
      const node = brandTemplate.content.firstElementChild.cloneNode(true);
      node.dataset.brandId = brand.id;
      node.querySelector("[data-brand-name]").textContent = brand.name;
      node.querySelector("[data-brand-slug]").textContent = `标识：${brand.slug}`;

      const parserEl = node.querySelector("[data-brand-parser]");
      const activeEl = node.querySelector("[data-brand-active]");
      const configEl = node.querySelector("[data-brand-config]");
      const feedEl = node.querySelector("[data-brand-feed]");
      const messageEl = node.querySelector("[data-brand-message]");

      parserEl.value = brand.parser || "google-news";
      activeEl.value = brand.is_active ? "1" : "0";
      configEl.value = JSON.stringify(brand.parser_config || {}, null, 2);
      feedEl.value = brand.news_feed_url || "";

      node
        .querySelector("[data-save-brand]")
        .addEventListener("click", async () => {
          let parserConfig = {};
          if (configEl.value.trim()) {
            try {
              parserConfig = JSON.parse(configEl.value);
            } catch (error) {
              setStatus(messageEl, "配置 JSON 格式错误，请检查。", true);
              return;
            }
          }

          try {
            await fetchJSON(`/api/admin/brands/${brand.id}`, {
              method: "PUT",
              body: JSON.stringify({
                name: brand.name,
                parser: parserEl.value,
                parser_config: parserConfig,
                news_feed_url: feedEl.value.trim() || null,
                is_active: Number(activeEl.value)
              })
            });
            setStatus(messageEl, "已保存。");
            await loadBrands();
          } catch (error) {
            setStatus(messageEl, error.message, true);
          }
        });

      node
        .querySelector("[data-sync-brand]")
        .addEventListener("click", async () => {
          setStatus(messageEl, "正在同步，请稍候…");
          try {
            await fetchJSON("/api/admin/news/sync", {
              method: "POST",
              body: JSON.stringify({ brandId: brand.id })
            });
            setStatus(messageEl, "同步成功，新闻列表稍后更新。");
          } catch (error) {
            setStatus(messageEl, error.message, true);
          }
        });

      fragment.appendChild(node);
    });

    brandList.appendChild(fragment);
  };

  const loadBrands = async () => {
    try {
      const { brands } = await fetchJSON("/api/admin/brands");
      state.brands = (brands || []).map((item) => ({
        ...item,
        parser_config: item.parser_config || {}
      }));
      renderBrandList();
    } catch (error) {
      setStatus(brandStatus, error.message, true);
    }
  };

  const submitAboutForm = async (event) => {
    event.preventDefault();
    const timelineItems = Array.from(
      timelineContainer?.querySelectorAll(".repeat-item") || []
    ).map((node) => ({
      year: node.querySelector("[data-timeline-year]").value.trim(),
      title: node.querySelector("[data-timeline-title]").value.trim(),
      details: node.querySelector("[data-timeline-details]").value.trim()
    })).filter((item) => item.year || item.title || item.details);

    const mediaItems = Array.from(
      mediaContainer?.querySelectorAll(".repeat-item") || []
    ).map((node, index) => ({
      image_url: node.querySelector("[data-media-url]").value.trim(),
      caption: node.querySelector("[data-media-caption]").value.trim(),
      sort_order: Number(node.querySelector("[data-media-sort]").value) || index * 10
    })).filter((item) => item.image_url);

    const payload = {
      mission: aboutForm.elements.mission.value.trim(),
      vision: aboutForm.elements.vision.value.trim(),
      body: aboutForm.elements.body.value,
      timeline: timelineItems,
      media: mediaItems
    };

    setStatus(aboutStatus, "正在保存…");
    try {
      await fetchJSON("/api/admin/about", {
        method: "PUT",
        body: JSON.stringify(payload)
      });
      setStatus(aboutStatus, "已更新关于我们内容。");
      await loadAboutContent();
    } catch (error) {
      setStatus(aboutStatus, error.message, true);
    }
  };

  const submitContactForm = async (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const payload = Object.fromEntries(
      Array.from(formData.entries()).map(([key, value]) => [key, value.trim()])
    );
    setStatus(contactStatus, "正在保存…");
    try {
      await fetchJSON("/api/admin/contact", {
        method: "PUT",
        body: JSON.stringify(payload)
      });
      setStatus(contactStatus, "联系方式已更新。");
      await loadContactInfo();
    } catch (error) {
      setStatus(contactStatus, error.message, true);
    }
  };

  const submitBrandForm = async (event) => {
    event.preventDefault();
    setStatus(brandStatus, "正在添加新品牌…");
    const formData = new FormData(brandForm);
    let parserConfig = {};
    const parserConfigValue = formData.get("parser_config")?.toString().trim();
    if (parserConfigValue) {
      try {
        parserConfig = JSON.parse(parserConfigValue);
      } catch (error) {
        setStatus(brandStatus, "配置 JSON 格式有误，请检查后重新提交。", true);
        return;
      }
    }

    try {
      await fetchJSON("/api/admin/brands", {
        method: "POST",
        body: JSON.stringify({
          name: formData.get("name"),
          slug: formData.get("slug"),
          parser: formData.get("parser") || "google-news",
          parser_config: parserConfig,
          news_feed_url: formData.get("news_feed_url")?.toString().trim() || null,
          is_active: Number(formData.get("is_active")) || 0
        })
      });
      setStatus(brandStatus, "品牌已创建。");
      brandForm.reset();
      await loadBrands();
    } catch (error) {
      setStatus(brandStatus, error.message, true);
    }
  };

  const initLoginForm = () => {
    if (!loginForm) return;
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      setStatus(loginStatus, "正在登录…");
      const formData = new FormData(loginForm);
      try {
        const data = await fetchJSON("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({
            username: formData.get("username"),
            password: formData.get("password")
          })
        });
        setStatus(loginStatus, "");
        loginForm.reset();
        showDashboard(data.user);
        await Promise.all([loadAboutContent(), loadContactInfo(), loadBrands()]);
      } catch (error) {
        setStatus(loginStatus, error.message, true);
      }
    });
  };

  const initLogout = () => {
    logoutBtn?.addEventListener("click", async () => {
      try {
        await fetchJSON("/api/auth/logout", { method: "POST" });
      } catch (error) {
        console.error(error);
      } finally {
        showLogin();
      }
    });
  };

  const initTimelineControls = () => {
    addTimelineBtn?.addEventListener("click", () => createTimelineItem());
    addMediaBtn?.addEventListener("click", () => createMediaItem());
  };

  const initSyncButtons = () => {
    syncAllBtn?.addEventListener("click", async () => {
      if (!confirm("确认同步全部品牌最新新闻吗？可能需要数十秒。")) return;
      setStatus(brandStatus, "正在同步所有品牌，请稍候…");
      try {
        await fetchJSON("/api/admin/news/sync", { method: "POST" });
        setStatus(brandStatus, "同步任务已完成，稍后刷新新闻页面查看最新内容。");
      } catch (error) {
        setStatus(brandStatus, error.message, true);
      }
    });

    changePasswordBtn?.addEventListener("click", async () => {
      const newPassword = window.prompt("请输入新的后台密码（至少 8 位）：");
      if (!newPassword) return;
      if (newPassword.length < 8) {
        alert("密码长度需要至少 8 位。");
        return;
      }
      try {
        await fetchJSON("/api/auth/change-password", {
          method: "POST",
          body: JSON.stringify({ newPassword })
        });
        alert("密码已更新，请记录新密码。");
      } catch (error) {
        alert(error.message);
      }
    });
  };

  const initBrandControls = () => {
    brandForm?.addEventListener("submit", submitBrandForm);
    refreshBrandsBtn?.addEventListener("click", loadBrands);
  };

  const bootstrap = async () => {
    initLoginForm();
    initLogout();
    initTimelineControls();
    initSyncButtons();
    initBrandControls();

    if (aboutForm) {
      aboutForm.addEventListener("submit", submitAboutForm);
    }
    if (contactForm) {
      contactForm.addEventListener("submit", submitContactForm);
    }

    try {
      const data = await fetchJSON("/api/auth/me");
      if (data.user) {
        showDashboard(data.user);
        await Promise.all([loadAboutContent(), loadContactInfo(), loadBrands()]);
      } else {
        showLogin();
      }
    } catch (error) {
      showLogin();
      console.error(error);
    }
  };

  bootstrap();
})();
