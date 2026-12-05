/* Theme system: 4 minimalist first-party themes, quick Light/Dark toggle,
   Ctrl/Cmd+K theme picker, home search, and latest-jobs widget. */
(function () {
  'use strict';
  var KEY = 'jb-theme';
  var DEFAULT = 'light';
  var THEMES = [
    { id: 'light', name: 'Sáng', desc: 'Tối giản · nền sáng dịu, độ tương phản rõ nét', sw: ['#fafafa', '#ffffff', '#0f172a', '#2563eb'] },
    { id: 'dark', name: 'Tối', desc: 'Nền than trầm, dịu mắt khi đọc ban đêm', sw: ['#0b0d11', '#12151c', '#f1f5f9', '#60a5fa'] },
    { id: 'paper', name: 'Giấy đọc sách', desc: 'Tông giấy ấm (sepia), dễ chịu cho bài dài', sw: ['#f6f3ec', '#fcfaf5', '#26211b', '#b45309'] },
    { id: 'slate', name: 'Đêm xanh', desc: 'Nền xanh đậm kết hợp điểm nhấn ngọc lục bảo', sw: ['#0f172a', '#162033', '#f1f5f9', '#34d399'] }
  ];
  var SUN_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  var MOON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

  var PALETTE_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-2.2a1.8 1.8 0 0 0-1.3 3.1A1.7 1.7 0 0 1 12 22Z"/><circle cx="7.5" cy="10.5" r="1.2" fill="currentColor"/><circle cx="12" cy="7" r="1.2" fill="currentColor"/><circle cx="16.5" cy="10.5" r="1.2" fill="currentColor"/></svg>';
  var MENU_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  var CLOSE_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  var root = document.documentElement;
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function find(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i]; return null; }
  function migrate(id) {
    if (find(id)) return id;
    if (/^(steam|dracula|catppuccin)$/.test(id || '')) return 'dark';
    return DEFAULT;
  }
  function current() { return migrate(root.getAttribute('data-theme')); }
  function isDark(id) { return id === 'dark' || id === 'slate'; }

  function syncThemeLink(id) {
    var cur = document.getElementById('theme-extra');
    if (id === 'light') {
      if (cur) cur.remove();
      return;
    }
    var base = document.querySelector('link[href$="assets/tailwind.css"]');
    if (!base) return;
    var href = base.getAttribute('href').replace('tailwind.css', 'themes/' + id + '.css');
    if (cur) {
      if (cur.getAttribute('href') !== href) cur.setAttribute('href', href);
    } else {
      var l = document.createElement('link');
      l.id = 'theme-extra';
      l.rel = 'stylesheet';
      l.href = href;
      base.after(l);
    }
  }

  function apply(id) {
    var t = find(migrate(id)) || find(DEFAULT);
    root.setAttribute('data-theme', t.id);
    syncThemeLink(t.id);
    try { localStorage.setItem(KEY, t.id); } catch (e) {}
    updateLabels();
  }

  function updateLabels() {
    var cur = current();
    var t = find(cur);
    $$('[data-theme-name]').forEach(function (el) { el.textContent = t.name; });
    $$('[data-kbd]').forEach(function (el) { el.textContent = isMac ? '⌘K' : 'Ctrl+K'; });
    $$('.nav-theme-btn').forEach(function (btn) {
      if (!$('.nav-theme-ico', btn)) btn.insertAdjacentHTML('afterbegin', '<span class="nav-theme-ico">' + PALETTE_SVG + '</span>');
      btn.setAttribute('aria-label', 'Chọn giao diện (đang dùng: ' + t.name + ')');
    });
    $$('[data-theme-quick]').forEach(function (btn) {
      var dark = isDark(cur);
      btn.innerHTML = dark ? SUN_SVG : MOON_SVG;
      btn.setAttribute('aria-label', dark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối');
      btn.title = dark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối';
    });
  }

  /* ---------- Picker ---------- */
  var ov, inp, list, items = [], active = 0, lastFocus = null;

  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); }
  function isOpen() { return !!ov && !ov.hidden; }

  function build() {
    ov = document.createElement('div');
    ov.className = 'tp-ov';
    ov.hidden = true;
    ov.innerHTML =
      '<div class="tp-box" role="dialog" aria-modal="true" aria-label="Chọn giao diện">' +
      '<div class="tp-head">' +
      '<input class="tp-q" type="text" placeholder="Tìm giao diện…" aria-label="Tìm giao diện" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="tp-list">' +
      '<kbd>Esc</kbd></div>' +
      '<ul class="tp-list" id="tp-list" role="listbox" aria-label="Danh sách giao diện"></ul>' +
      '<div class="tp-foot"><span><kbd>↑</kbd><kbd>↓</kbd>chọn</span><span><kbd>Enter</kbd>áp dụng</span><span><kbd>Esc</kbd>đóng</span><span><kbd data-kbd>Ctrl+K</kbd>mở/đóng</span></div>' +
      '</div>';
    document.body.appendChild(ov);
    inp = $('.tp-q', ov);
    list = $('.tp-list', ov);
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
    inp.addEventListener('input', function () { active = 0; renderList(); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!items.length) return;
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        renderList();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (items[active]) choose(items[active].id);
      } else if (e.key === 'Tab') {
        e.preventDefault();
      }
    });
    list.addEventListener('mousemove', function (e) {
      var li = e.target.closest('li[data-id]');
      if (!li) return;
      var i = +li.getAttribute('data-i');
      if (i !== active) { active = i; renderList(); }
    });
    list.addEventListener('click', function (e) {
      var li = e.target.closest('li[data-id]');
      if (li) choose(li.getAttribute('data-id'));
    });
    updateLabels();
  }

  function renderList() {
    var q = norm(inp.value.trim()), cur = current();
    items = THEMES.filter(function (t) { return !q || norm(t.name + ' ' + t.desc + ' ' + t.id).indexOf(q) >= 0; });
    if (active >= items.length) active = Math.max(0, items.length - 1);
    if (!items.length) {
      list.innerHTML = '<li class="tp-empty">Không có giao diện phù hợp</li>';
      inp.removeAttribute('aria-activedescendant');
      return;
    }
    list.innerHTML = items.map(function (t, i) {
      return '<li role="option" id="tp-o-' + t.id + '" data-id="' + t.id + '" data-i="' + i + '" aria-selected="' + (i === active) + '" class="' +
        (i === active ? 'act ' : '') + (t.id === cur ? 'cur' : '') + '">' +
        '<span class="tp-sw" aria-hidden="true">' + t.sw.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>' +
        '<span class="tp-tx"><b>' + esc(t.name) + '</b><small>' + esc(t.desc) + '</small></span>' +
        (t.id === cur ? '<span class="tp-cur">✓ Đang dùng</span>' : '') + '</li>';
    }).join('');
    inp.setAttribute('aria-activedescendant', 'tp-o-' + items[active].id);
  }

  function open() {
    if (!ov) build();
    lastFocus = document.activeElement;
    inp.value = '';
    active = 0;
    THEMES.forEach(function (t, i) { if (t.id === current()) active = i; });
    renderList();
    ov.hidden = false;
    inp.focus();
  }

  function close() {
    if (!isOpen()) return;
    ov.hidden = true;
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }

  function choose(id) { apply(id); close(); }

  document.addEventListener('keydown', function (e) {
    var k = e.key && e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (k === 'k' || e.code === 'KeyK')) {
      e.preventDefault();
      e.stopPropagation();
      if (isOpen()) close(); else open();
    } else if (e.key === 'Escape' && isOpen()) {
      e.preventDefault();
      close();
    }
  }, true);

  document.addEventListener('click', function (e) {
    var q = e.target.closest && e.target.closest('[data-theme-quick]');
    if (q) {
      e.preventDefault();
      apply(isDark(current()) ? 'light' : 'dark');
      return;
    }
    var b = e.target.closest && e.target.closest('[data-theme-open]');
    if (b) { e.preventDefault(); open(); }
  });

  /* ---------- Site widgets ---------- */
  var days = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  var now = new Date();
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  $$('[data-today]').forEach(function (el) {
    el.textContent = days[now.getDay()] + ', ' + pad(now.getDate()) + '/' + pad(now.getMonth() + 1) + '/' + now.getFullYear();
  });

  // Home search box -> navigates to viec-moi.html?q=...; also applies ?q= on viec-moi.html
  var pageQ = document.getElementById('q');
  var initial = '';
  try { initial = new URLSearchParams(location.search).get('q') || ''; } catch (e) {}
  if (pageQ && initial) {
    pageQ.value = initial;
    pageQ.dispatchEvent(new Event('input'));
  }
  var homeForm = $('.home-search');
  if (homeForm) {
    var sq = $('input', homeForm);
    homeForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = sq ? sq.value.trim() : '';
      location.href = 'viec-moi.html' + (v ? '?q=' + encodeURIComponent(v) : '');
    });
  }

  // Latest-jobs widget on the home page
  var latest = document.getElementById('yj-latest');
  if (latest) {
    var lt = 'chinh', jobs = [];
    var cat = function (j) { return j.cat === 'phu' ? 'phu' : 'chinh'; };
    var draw = function () {
      $$('.seg-tabs button', latest).forEach(function (b) {
        var on = b.getAttribute('data-t') === lt;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on);
      });
      var rows = jobs.filter(function (j) { return cat(j) === lt; });
      var top = rows.length ? rows[0].added : '';
      var ul = $('.yj-topics', latest), stamp = $('.yj-stamp', latest);
      stamp.textContent = top ? 'Cập nhật ' + top.split('-').reverse().join('/') + ' · ' + rows.length + ' tin' : '';
      ul.innerHTML = rows.slice(0, 8).map(function (j) {
        return '<li><a href="' + esc(j.url) + '" target="_blank" rel="noopener">' + esc(j.title) + '</a>' +
          (j.added === top ? '<span class="yj-new">MỚI</span>' : '') + '<small>' + esc(j.company) + '</small></li>';
      }).join('') || '<li>Chưa có việc mới.</li>';
      var more = $('.yj-more a', latest);
      if (more) more.href = 'viec-moi.html' + (lt === 'phu' ? '#phu' : '');
    };
    $$('.seg-tabs button', latest).forEach(function (b) {
      b.addEventListener('click', function () { lt = b.getAttribute('data-t'); draw(); });
    });
    fetch('new-jobs.json?' + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
      jobs = d.slice().sort(function (a, b) { return a.added < b.added ? 1 : a.added > b.added ? -1 : 0; });
      draw();
    }).catch(function () { $('.yj-topics', latest).innerHTML = '<li>Không tải được dữ liệu.</li>'; });
  }

  /* ---------- Follow the phone's light/dark mode until the user picks a theme ---------- */
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function picked() { try { return find(localStorage.getItem(KEY) || ''); } catch (e) { return null; } }
  if (mq) {
    var onScheme = function () {
      if (picked()) return;
      root.setAttribute('data-theme', mq.matches ? 'dark' : 'light');
      syncThemeLink(current());
      updateLabels();
    };
    if (mq.addEventListener) mq.addEventListener('change', onScheme);
    else if (mq.addListener) mq.addListener(onScheme);
  }

  /* ---------- Mobile nav: hamburger opens a vertical menu ---------- */
  (function () {
    var nav = $('.site-nav');
    var links = nav && $('.site-links', nav);
    var actions = nav && $('.site-actions', nav);
    if (!links || !actions || $('.nav-menu-btn', nav)) return;
    if (!links.id) links.id = 'site-links';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-icon-btn nav-menu-btn';
    btn.setAttribute('aria-controls', links.id);
    function set(open) {
      nav.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
      btn.innerHTML = open ? CLOSE_SVG : MENU_SVG;
    }
    set(false);
    actions.appendChild(btn);
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      set(!nav.classList.contains('menu-open'));
    });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('menu-open') && !nav.contains(e.target)) set(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('menu-open')) { set(false); btn.focus(); }
    });
    if (window.matchMedia) {
      var wide = window.matchMedia('(min-width: 701px)');
      var onWide = function () { if (wide.matches) set(false); };
      if (wide.addEventListener) wide.addEventListener('change', onWide);
    }
  })();

  syncThemeLink(current());
  updateLabels();
  window.siteTheme = { list: THEMES, apply: apply, open: open, close: close, current: current };
})();
