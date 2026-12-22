/* 雾岛邮差 · Fog Island Dispatch — 界面行为（零依赖） */
(() => {
  "use strict";

  const root = document.body.dataset.root || "./";
  const doc = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  /* 旧 Docsify 哈希链接 → 真实页面 */
  const legacyRoutes = {
    "posts/blog-tutorial": "posts/blog-tutorial.html",
    "posts/thoughts": "posts/thoughts.html",
    "posts/index": "posts/index.html",
    "about": "about.html"
  };
  const legacyRoute = location.hash.replace(/^#\/?/, "").split("?")[0].replace(/\/$/, "");
  if (legacyRoutes[legacyRoute]) {
    location.replace(root + legacyRoutes[legacyRoute]);
    return;
  }

  /* ---------- 主题：跟随系统，可手动覆盖 ---------- */
  const themeToggle = $("#themeToggle");
  const themeMeta = $('meta[name="theme-color"]');
  const syncTheme = () => {
    const light = doc.dataset.theme === "light";
    if (themeToggle) {
      const label = light ? "切换到深色主题" : "切换到浅色主题";
      themeToggle.setAttribute("aria-label", label);
      themeToggle.setAttribute("title", label);
      themeToggle.setAttribute("aria-pressed", String(light));
    }
    if (themeMeta) themeMeta.setAttribute("content", light ? "#faf8f4" : "#0c0e11");
  };
  syncTheme();
  themeToggle?.addEventListener("click", () => {
    const next = doc.dataset.theme === "light" ? "dark" : "light";
    doc.dataset.theme = next;
    try { localStorage.setItem("fog-island-theme", next); } catch (_) {}
    syncTheme();
  });

  /* ---------- 顶栏、阅读进度、回到顶部 ---------- */
  const header = $("#siteHeader");
  const progress = $("#readingProgress");
  const backTop = $("#backTop");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || 0;
      header?.classList.toggle("is-scrolled", y > 8);
      if (progress) {
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        progress.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
      }
      backTop?.classList.toggle("is-visible", y > 480);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();
  backTop?.addEventListener("click", () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });

  /* ---------- 移动端菜单 ---------- */
  const menuToggle = $("#menuToggle");
  const setMenu = (open) => {
    if (!header || !menuToggle) return;
    header.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
  };
  menuToggle?.addEventListener("click", (event) => {
    event.stopPropagation();
    setMenu(!header.classList.contains("menu-open"));
  });
  document.addEventListener("click", (event) => {
    if (header?.classList.contains("menu-open") && !header.contains(event.target)) setMenu(false);
  });
  $$(".site-header .nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  window.addEventListener("keydown", (event) => { if (event.key === "Escape") setMenu(false); });
  window.addEventListener("resize", () => { if (window.innerWidth > 820) setMenu(false); });

  /* ---------- 搜索面板 ---------- */
  const posts = [
    {
      href: "posts/ai-manju-toolchain.html",
      title: "AI 漫剧工具链：从小说到视频的开源地图",
      category: "AI 漫剧",
      tags: ["AI 漫剧", "AIGC", "工具链"],
      hint: "12 分钟阅读 · 2026.12.16"
    },
    {
      href: "posts/blog-tutorial.html",
      title: "把博客做成一封会发光的信",
      category: "前端手记",
      tags: ["前端手记", "HTML / CSS / JS", "博客重构"],
      hint: "8 分钟阅读 · 2026.12.16"
    },
    {
      href: "posts/thoughts.html",
      title: "我的编程心得：把学习变成一套会复利的系统",
      category: "学习随笔",
      tags: ["随笔", "学习系统", "编程心得"],
      hint: "6 分钟阅读 · 2026.12.16"
    }
  ];
  const pages = [
    { href: "index.html", title: "首页", hint: "在雾里，寄出一封有光的信息", group: "页面" },
    { href: "posts/index.html", title: "全部文章", hint: "按主题与标签浏览所有来信", group: "页面" },
    { href: "about.html", title: "关于邮差", hint: "WexaLynx 是谁，以及这个博客的由来", group: "页面" },
    ...posts.map((p) => ({ ...p, group: p.category }))
  ].map((p) => ({ ...p, href: root + p.href }));

  const searchDialog = $("#searchDialog");
  const searchInput = $("#searchInput");
  const searchResults = $("#searchResults");
  let activeResult = 0;
  let currentResults = [];

  const escapeHTML = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const highlight = (text, q) => {
    const safe = escapeHTML(text);
    if (!q) return safe;
    const pattern = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp(`(${pattern})`, "ig"), "<mark>$1</mark>");
  };

  function renderSearch(query = "") {
    const q = query.trim().toLowerCase();
    currentResults = pages.filter((p) =>
      !q || `${p.title} ${p.hint} ${p.group} ${(p.tags || []).join(" ")}`.toLowerCase().includes(q)
    );
    activeResult = 0;
    if (!currentResults.length) {
      searchResults.innerHTML = '<div class="search-empty"><b>雾里没有找到这封信</b>换一个关键词试试，比如「AI」「前端」或「学习」。</div>';
      return;
    }
    let html = "";
    let lastGroup = "";
    currentResults.forEach((p, i) => {
      if (p.group !== lastGroup) {
        html += `<div class="search-group-label">${escapeHTML(p.group)}</div>`;
        lastGroup = p.group;
      }
      html += `<a class="search-result${i === 0 ? " is-active" : ""}" href="${p.href}" role="option" aria-selected="${i === 0}">
        <span class="search-result-main"><strong>${highlight(p.title, q)}</strong><small>${highlight(p.hint, q)}</small></span>
        <span class="search-result-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg></span>
      </a>`;
    });
    searchResults.innerHTML = html;
  }

  function moveActive(step) {
    if (!currentResults.length) return;
    activeResult = (activeResult + step + currentResults.length) % currentResults.length;
    $$(".search-result", searchResults).forEach((a, i) => {
      a.classList.toggle("is-active", i === activeResult);
      a.setAttribute("aria-selected", String(i === activeResult));
      if (i === activeResult) a.scrollIntoView({ block: "nearest" });
    });
  }

  function openSearch(trigger) {
    if (!searchDialog?.showModal) return;
    searchDialog._trigger = trigger || document.activeElement;
    if (!searchDialog.open) searchDialog.showModal();
    if (searchInput) {
      searchInput.value = "";
      renderSearch("");
      requestAnimationFrame(() => searchInput.focus());
    }
  }
  $$("[data-search-open]").forEach((btn) => btn.addEventListener("click", () => openSearch(btn)));
  searchInput?.addEventListener("input", () => renderSearch(searchInput.value));
  searchDialog?.addEventListener("click", (event) => {
    if (event.target === searchDialog) searchDialog.close();
  });
  searchDialog?.addEventListener("close", () => {
    if (searchDialog._trigger && typeof searchDialog._trigger.focus === "function") searchDialog._trigger.focus();
  });
  document.addEventListener("keydown", (event) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "") || document.activeElement?.isContentEditable;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault(); openSearch();
      return;
    }
    if (event.key === "/" && !typing && !searchDialog?.open) {
      event.preventDefault(); openSearch();
      return;
    }
    if (!searchDialog?.open) return;
    if (event.key === "ArrowDown") { event.preventDefault(); moveActive(1); }
    if (event.key === "ArrowUp") { event.preventDefault(); moveActive(-1); }
    if (event.key === "Enter") {
      event.preventDefault();
      const selected = currentResults[activeResult];
      if (selected) window.location.href = selected.href;
    }
  });
  renderSearch("");

  /* ---------- 归档：分类 + 标签 + 关键词组合筛选 ---------- */
  const archiveList = $("#archiveList");
  if (archiveList) {
    const cards = $$(".post-row", archiveList);
    const filterButtons = $$(".filter-btn");
    const tagLinks = $$("[data-tag-filter]");
    const keywordInput = $("#archiveSearch");
    const countEl = $("#archiveCount");
    const emptyEl = $("#archiveEmpty");
    const resetBtn = $("#archiveReset");
    const state = { category: "all", tag: "", keyword: "" };

    const apply = () => {
      let visible = 0;
      cards.forEach((card) => {
        const cats = (card.dataset.category || "").split(",");
        const tags = (card.dataset.tags || "").split(",");
        const text = card.textContent.toLowerCase();
        const ok =
          (state.category === "all" || cats.includes(state.category)) &&
          (!state.tag || tags.includes(state.tag)) &&
          (!state.keyword || text.includes(state.keyword));
        card.hidden = !ok;
        if (ok) visible += 1;
      });
      filterButtons.forEach((b) => {
        const on = b.dataset.filter === state.category;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      tagLinks.forEach((a) => {
        const on = a.dataset.tagFilter === state.tag;
        a.classList.toggle("is-active", on);
        a.setAttribute("aria-pressed", String(on));
      });
      if (countEl) countEl.textContent = `显示 ${visible} / ${cards.length} 篇`;
      if (emptyEl) emptyEl.hidden = visible > 0;
    };

    filterButtons.forEach((btn) => btn.addEventListener("click", () => {
      state.category = btn.dataset.filter;
      apply();
    }));
    tagLinks.forEach((a) => a.addEventListener("click", (event) => {
      event.preventDefault();
      state.tag = state.tag === a.dataset.tagFilter ? "" : a.dataset.tagFilter;
      apply();
    }));
    keywordInput?.addEventListener("input", () => {
      state.keyword = keywordInput.value.trim().toLowerCase();
      apply();
    });
    resetBtn?.addEventListener("click", () => {
      state.category = "all"; state.tag = ""; state.keyword = "";
      if (keywordInput) keywordInput.value = "";
      apply();
    });

    /* 支持从文章页标签跳转：posts/index.html?tag=工具链 */
    const params = new URLSearchParams(location.search);
    const tagParam = params.get("tag");
    if (tagParam) state.tag = tagParam;
    apply();
  }

  /* ---------- 文章：代码复制、目录高亮 ---------- */
  $$(".prose pre").forEach((pre) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-code";
    btn.textContent = "复制";
    btn.setAttribute("aria-label", "复制代码");
    btn.addEventListener("click", async () => {
      const text = pre.querySelector("code")?.innerText || pre.innerText;
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
        else {
          const area = document.createElement("textarea");
          area.value = text; area.style.position = "fixed"; area.style.opacity = "0";
          document.body.appendChild(area); area.select(); document.execCommand("copy"); area.remove();
        }
        btn.textContent = "已复制";
        window.setTimeout(() => { btn.textContent = "复制"; }, 1800);
      } catch (_) { btn.textContent = "复制失败"; }
    });
    pre.appendChild(btn);
  });

  const tocLinks = $$(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    const targets = tocLinks.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
    const tocObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        tocLinks.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });
    targets.forEach((target) => tocObserver.observe(target));
  }
  /* 移动端目录：点击后收起 */
  const tocMobile = $(".toc-mobile");
  if (tocMobile) $$("a", tocMobile).forEach((a) => a.addEventListener("click", () => { tocMobile.open = false; }));

  $$("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });
})();
