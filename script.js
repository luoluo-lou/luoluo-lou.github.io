/* 林岸 · 个人网站交互
   只做三件小事：滚动入场、导航状态、占位链接处理 */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 滚动入场 ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  function showForever(el) {
    el.classList.add("is-visible");
    // 动画结束后卸掉 .reveal，避免它的 transition 影响 hover 手感
    var delay = parseFloat(el.style.getPropertyValue("--d")) || 0;
    window.setTimeout(function () {
      el.classList.remove("reveal", "is-visible");
      el.style.removeProperty("--d");
    }, 900 + delay);
  }

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(showForever);
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            showForever(entry.target);
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- 2. 顶部导航：滚动阴影 + 当前区块高亮 ---------- */
  var header = document.querySelector(".site-header");

  function updateHeader() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a[data-nav]"));
  var sections = navLinks
    .map(function (link) {
      return document.getElementById(link.getAttribute("data-nav"));
    })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      var active = link.getAttribute("data-nav") === id;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var visible = new Map();
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.boundingClientRect.top);
          } else {
            visible.delete(entry.target.id);
          }
        });
        // 取当前视口中靠上的那一个
        var current = null;
        sections.forEach(function (section) {
          if (visible.has(section.id)) {
            if (!current || visible.get(section.id) < visible.get(current)) {
              current = section.id;
            }
          }
        });
        // 回到首屏（没有任何区块落在观察带里）时清空高亮
        setActive(current);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ---------- 3. 占位链接：不让 # 把页面弹回顶部 ---------- */
  document.addEventListener("click", function (event) {
    var link = event.target.closest ? event.target.closest('a[href="#"]') : null;
    if (link) event.preventDefault();
  });

  /* ---------- 4. 页脚年份自动更新 ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
