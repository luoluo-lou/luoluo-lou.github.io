/* 落落AI工作室 · 交互脚本 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- 站点配置：版本与 APK 文件名 ---------- */
  var cfg = window.SITE_CONFIG || {};
  if (cfg.gameVersion) {
    Array.prototype.forEach.call(doc.querySelectorAll('[data-game-version]'), function (el) {
      el.textContent = cfg.gameVersion;
    });
  }
  if (cfg.apkFile || cfg.apkDownloadName) {
    Array.prototype.forEach.call(doc.querySelectorAll('[data-apk-link]'), function (link) {
      if (cfg.apkFile) link.setAttribute('href', cfg.apkFile);
      if (cfg.apkDownloadName) link.setAttribute('download', cfg.apkDownloadName);
    });
  }

  /* ---------- 按设备与微信环境给出下载/试玩提示 ---------- */
  var deviceHints = doc.querySelectorAll('[data-device-hint]');
  if (deviceHints.length) {
    var ua = navigator.userAgent || '';
    var isWeChat = /MicroMessenger/i.test(ua);
    var isIOS = /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var isAndroid = /Android/i.test(ua);
    var hintText = isWeChat
      ? '微信内可能无法下载 APK：请点右上角「用浏览器打开」，或直接在线试玩。'
      : isIOS
        ? 'iPhone / iPad 请直接点「在线试玩」；APK 仅适用于安卓手机。'
        : isAndroid
          ? '安卓手机可下载 APK 装到桌面，也可直接在线试玩；微信内下载请改用浏览器打开。'
          : '网页免安装，手机和电脑都能玩；安卓手机还可下载 APK（约 0.5 MB）。';
    Array.prototype.forEach.call(deviceHints, function (el) { el.textContent = hintText; });
  }

  /* ---------- 年份 ---------- */
  var yearEl = doc.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 顶部导航：滚动后加上毛玻璃底 ---------- */
  var header = doc.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 移动端菜单 ---------- */
  var toggle = doc.getElementById('navToggle');
  var nav = doc.getElementById('siteNav');
  var mobileQuery = window.matchMedia ? window.matchMedia('(max-width: 760px)') : null;
  function isMobileNav() { return mobileQuery ? mobileQuery.matches : window.innerWidth <= 760; }
  function setNav(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    nav.classList.toggle('open', open);
    if (isMobileNav()) {
      nav.setAttribute('aria-hidden', open ? 'false' : 'true');
      nav.inert = !open;
    } else {
      nav.removeAttribute('aria-hidden');
      nav.inert = false;
    }
  }
  if (toggle && nav) {
    setNav(false);
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var opening = toggle.getAttribute('aria-expanded') !== 'true';
      setNav(opening);
      if (opening) {
        var firstLink = nav.querySelector('a');
        if (firstLink) window.setTimeout(function () { firstLink.focus(); }, 0);
      }
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
    doc.addEventListener('click', function (e) {
      if (!nav.classList.contains('open')) return;
      if (!nav.contains(e.target) && e.target !== toggle) setNav(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !nav.classList.contains('open')) return;
      e.preventDefault();
      setNav(false);
      toggle.focus();
    });
    function syncForViewport() { setNav(false); }
    if (mobileQuery && mobileQuery.addEventListener) {
      mobileQuery.addEventListener('change', syncForViewport);
    } else if (mobileQuery && mobileQuery.addListener) {
      mobileQuery.addListener(syncForViewport);
    } else {
      var wasMobile = isMobileNav();
      window.addEventListener('resize', function () {
        var nowMobile = isMobileNav();
        if (nowMobile !== wasMobile) { wasMobile = nowMobile; syncForViewport(); }
      });
    }
  }

  /* ---------- 滚动入场 ---------- */
  var revealEls = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }
  window.clearTimeout(window.__revealFallback);

  /* ---------- 作品截图放大 ---------- */
  var mediaDialog = doc.getElementById('mediaDialog');
  var mediaImg = doc.getElementById('mediaDialogImg');
  var mediaCaption = doc.getElementById('mediaCaption');
  var mediaClose = doc.getElementById('mediaDialogClose');
  var zoomButtons = doc.querySelectorAll('.media-zoom');
  if (mediaDialog && mediaImg && mediaCaption && mediaDialog.showModal) {
    function closeMediaDialog() {
      if (mediaDialog.open) mediaDialog.close();
      root.style.removeProperty('overflow');
    }
    Array.prototype.forEach.call(zoomButtons, function (btn) {
      btn.addEventListener('click', function () {
        var sourceImg = btn.querySelector('img');
        mediaImg.src = btn.getAttribute('data-full') || '';
        mediaImg.alt = sourceImg ? sourceImg.alt : '';
        mediaCaption.textContent = btn.getAttribute('data-caption') || '';
        root.style.overflow = 'hidden';
        mediaDialog.showModal();
      });
    });
    if (mediaClose) mediaClose.addEventListener('click', closeMediaDialog);
    mediaDialog.addEventListener('click', function (e) {
      if (e.target !== mediaDialog) return;
      var r = mediaDialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        closeMediaDialog();
      }
    });
    mediaDialog.addEventListener('close', function () {
      root.style.removeProperty('overflow');
    });
  } else {
    Array.prototype.forEach.call(zoomButtons, function (btn) {
      btn.addEventListener('click', function () {
        var full = btn.getAttribute('data-full');
        if (full) window.open(full, '_blank', 'noopener');
      });
    });
  }

  /* ---------- 鼠标暖光（仅桌面精细指针） ---------- */
  var glow = doc.getElementById('cursorGlow');
  if (glow && finePointer && !reduceMotion) {
    window.addEventListener('pointermove', function (e) {
      glow.style.setProperty('--mx', e.clientX + 'px');
      glow.style.setProperty('--my', e.clientY + 'px');
      glow.classList.add('on');
    }, { passive: true });
    doc.addEventListener('pointerleave', function () { glow.classList.remove('on'); });
    window.addEventListener('blur', function () { glow.classList.remove('on'); });
  }

  /* ---------- 首屏作品卡片：轻微 3D 跟随 ---------- */
  var card = doc.querySelector('.poster-card');
  if (card && finePointer && !reduceMotion) {
    var MAX = 6;
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', (px * MAX * 2).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-py * MAX * 2).toFixed(2) + 'deg');
      card.style.transitionDuration = '.12s';
    });
    card.addEventListener('pointerleave', function () {
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rx', '0deg');
      card.style.transitionDuration = '';
    });
  }
})();
