/* Fog Island Dispatch — interface behaviour (no dependencies). */
(() => {
  "use strict";

  const root = document.body.dataset.root || "./";
  const doc = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  /* Old Docsify hash links become real, shareable pages. */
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

  /* ---------- Colour theme ---------- */
  const themeToggle = $("#themeToggle");
  const syncThemeButton = () => {
    if (!themeToggle) return;
    const light = doc.dataset.theme === "light";
    themeToggle.setAttribute("aria-label", light ? "切换到深色主题" : "切换到浅色主题");
    themeToggle.setAttribute("title", light ? "切换到深色主题" : "切换到浅色主题");
  };
  syncThemeButton();
  themeToggle?.addEventListener("click", () => {
    const next = doc.dataset.theme === "light" ? "dark" : "light";
    doc.dataset.theme = next;
    try { localStorage.setItem("fog-island-theme", next); } catch (_) {}
    syncThemeButton();
    window.dispatchEvent(new CustomEvent("fogthemechange"));
  });

  /* ---------- Header, reading progress and menu ---------- */
  const header = $("#siteHeader");
  const progress = $("#readingProgress");
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || 0;
      header?.classList.toggle("is-scrolled", y > 24);
      if (progress) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        progress.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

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

  /* ---------- Reveal on scroll ---------- */
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -36px 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ---------- Pointer spotlight & orbit parallax ---------- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reducedMotion.matches) {
    $$(".post-card, .archive-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        card.style.setProperty("--my", `${event.clientY - rect.top}px`);
      });
    });
    const heroVisual = $(".hero-visual");
    const orbit = $(".orbit-wrap");
    heroVisual?.addEventListener("pointermove", (event) => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      if (orbit) orbit.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
    });
    heroVisual?.addEventListener("pointerleave", () => { if (orbit) orbit.style.transform = ""; });
  }

  /* ---------- Search / command palette ---------- */
  const pages = [
    { href: "index.html", title: "首页 · 雾岛邮差", hint: "把技术与思考，写成寄往未来的信", mark: "⌂", group: "导航" },
    { href: "posts/index.html", title: "全部文章", hint: "按主题浏览技术、创作与学习笔记", mark: "☰", group: "导航" },
    { href: "about.html", title: "关于邮差", hint: "WexaLynx 是谁，以及这个博客的由来", mark: "i", group: "导航" },
    { href: "posts/ai-manju-toolchain.html", title: "AI 漫剧工具链：从小说到视频的开源地图", hint: "AI 漫剧 · 12 分钟阅读 · 2026.12.16", mark: "01", group: "精选" },
    { href: "posts/blog-tutorial.html", title: "把博客做成一封会发光的信", hint: "前端手记 · 8 分钟阅读 · 2026.12.16", mark: "02", group: "精选" },
    { href: "posts/thoughts.html", title: "我的编程心得：把学习变成一套会复利的系统", hint: "随笔 · 6 分钟阅读 · 2026.12.16", mark: "03", group: "精选" }
  ].map((p) => ({ ...p, href: root + p.href }));

  const searchDialog = $("#searchDialog");
  const searchInput = $("#searchInput");
  const searchResults = $("#searchResults");
  let activeResult = 0;
  let currentResults = [];

  function renderSearch(query = "") {
    const q = query.trim().toLowerCase();
    currentResults = pages.filter((p) => !q || `${p.title} ${p.hint} ${p.group}`.toLowerCase().includes(q));
    activeResult = 0;
    if (!currentResults.length) {
      searchResults.innerHTML = '<div class="search-empty"><b>雾里没有找到这封信</b>换一个关键词试试，比如“AI”“前端”或“学习”。</div>';
      return;
    }
    searchResults.innerHTML = currentResults.map((p, i) =>
      `<a class="search-result${i === 0 ? " is-active" : ""}" href="${p.href}" role="option" aria-selected="${i === 0}">
        <span class="search-result-icon" aria-hidden="true">${p.mark}</span>
        <span class="search-result-main"><strong>${p.title}</strong><small>${p.hint}</small></span>
        <span class="search-result-arrow" aria-hidden="true">↗</span>
      </a>`
    ).join("");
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
    const a = event.target.closest?.(".search-result");
    if (a) window.location.href = a.href;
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

  /* ---------- Article copy buttons, TOC and reading progress ---------- */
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
        btn.textContent = "已复制 ✓";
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
    }, { rootMargin: "-18% 0px -68% 0px", threshold: 0 });
    targets.forEach((target) => tocObserver.observe(target));
  }

  /* ---------- Archive filters ---------- */
  const filterButtons = $$(".filter-btn");
  if (filterButtons.length) {
    const archiveCards = $$(".archive-card");
    filterButtons.forEach((btn) => btn.addEventListener("click", () => {
      filterButtons.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
      const value = btn.dataset.filter;
      archiveCards.forEach((card) => {
        card.hidden = value !== "all" && card.dataset.category !== value;
        if (!card.hidden) {
          card.style.animation = "none";
          requestAnimationFrame(() => { card.style.animation = "riseIn .55s var(--ease) both"; });
        }
      });
    }));
  }

  $$("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Living fog canvas ---------- */
  const canvas = $("#fog-canvas");
  if (canvas && !reducedMotion.matches) {
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, dpr = 1, particles = [], raf = 0;
    const pointer = { x: -9999, y: -9999, active: false };
    const palette = () => doc.dataset.theme === "light" ? [25, 82, 118] : [125, 250, 220];

    function resize() {
      width = window.innerWidth; height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const desired = Math.min(96, Math.max(34, Math.round(width * height / 18500)));
      if (particles.length !== desired) {
        particles = Array.from({ length: desired }, (_, i) => ({
          x: Math.random() * width, y: Math.random() * height,
          vx: (Math.random() - .5) * .23, vy: (Math.random() - .5) * .23,
          r: Math.random() * 1.25 + .35, phase: Math.random() * Math.PI * 2,
          hue: i % 9 === 0 ? 1 : (i % 7 === 0 ? 2 : 0)
        }));
      }
    }

    function draw(time = 0) {
      ctx.clearRect(0, 0, width, height);
      const rgb = palette();
      const maxLink = width < 640 ? 105 : 145;
      if (pointer.active) {
        const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 160);
        g.addColorStop(0, `rgba(${rgb.join(",")},.085)`);
        g.addColorStop(1, `rgba(${rgb.join(",")},0)`);
        ctx.fillStyle = g; ctx.fillRect(pointer.x - 170, pointer.y - 170, 340, 340);
      }
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) p.x = width + 20; if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20; if (p.y > height + 20) p.y = -20;
        if (pointer.active) {
          const dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.hypot(dx, dy);
          if (d > 0 && d < 130) { p.x += dx / d * .32; p.y += dy / d * .32; }
        }
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j], dx = p.x - q.x, dy = p.y - q.y;
          if (Math.abs(dx) > maxLink || Math.abs(dy) > maxLink) continue;
          const dist = Math.hypot(dx, dy);
          if (dist < maxLink) {
            const a = (1 - dist / maxLink) * (doc.dataset.theme === "light" ? .105 : .145);
            ctx.strokeStyle = `rgba(${rgb.join(",")},${a})`;
            ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        const pulse = .62 + Math.sin(time / 1450 + p.phase) * .27;
        const color = p.hue === 1 ? "152,144,255" : (p.hue === 2 ? "255,173,135" : rgb.join(","));
        ctx.fillStyle = `rgba(${color},${pulse})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        if (p.hue === 0 && p.r > 1.1) {
          ctx.fillStyle = `rgba(${color},.08)`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    function loop(time) { draw(time); raf = requestAnimationFrame(loop); }
    function start() { cancelAnimationFrame(raf); resize(); raf = requestAnimationFrame(loop); }
    start();
    let resizeTimer;
    window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(start, 180); });
    window.addEventListener("pointermove", (event) => { pointer.x = event.clientX; pointer.y = event.clientY; pointer.active = true; }, { passive: true });
    document.addEventListener("pointerleave", () => { pointer.active = false; });
    window.addEventListener("fogthemechange", () => {});
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(raf); else { raf = requestAnimationFrame(loop); }
    });
  }
})();
