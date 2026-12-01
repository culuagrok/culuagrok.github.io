/* Shared 3-mode article switcher (vi / en / chunk) and .ph hover/tap tooltip.
   Optimized to avoid forced synchronous layout (reflow) on pointermove. */
(function () {
  'use strict';
  var d = document;
  var root = d.documentElement;
  var tip = d.getElementById('ph-tip');
  if (!tip) return;

  var cur = null;
  var lastType = 'mouse';
  var tipW = 0;
  var tipH = 0;
  var curMultiLine = false;
  var rafId = 0;
  var pendingX = 0;
  var pendingY = 0;
  var storageKey = root.getAttribute('data-mode-key') || 'blog-art-mode';
  var VALID = { vi: 1, en: 1, chunk: 1 };

  function current() {
    return root.getAttribute('data-art-mode') || 'chunk';
  }

  function apply(m, updateUrl) {
    if (!VALID[m]) m = 'chunk';
    root.setAttribute('data-art-mode', m);
    d.querySelectorAll('.mode-fab [data-mode]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-mode') === m));
    });
    try { localStorage.setItem(storageKey, m); } catch (e) {}
    if (updateUrl) {
      try {
        var url = new URL(location.href);
        url.searchParams.set('mode', m);
        history.replaceState(null, '', url);
      } catch (e) {}
    }
    hide();
  }

  d.querySelectorAll('.mode-fab [data-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      apply(btn.getAttribute('data-mode'), true);
    });
  });
  apply(current(), false);

  function rectFor(el, x, y) {
    var rs = el.getClientRects();
    if (x == null || rs.length <= 1) return rs[0] || el.getBoundingClientRect();
    for (var i = 0; i < rs.length; i++) {
      if (y >= rs[i].top - 3 && y <= rs[i].bottom + 3) return rs[i];
    }
    return rs[0] || el.getBoundingClientRect();
  }

  function place(el, x, y) {
    var r = rectFor(el, x, y);
    var vw = root.clientWidth;
    var px = Math.round(r.left + r.width / 2 - tipW / 2);
    px = Math.max(8, Math.min(px, vw - tipW - 8));
    var py = Math.round(r.top - tipH - 8);
    if (py < 8) py = Math.round(r.bottom + 8);
    tip.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0)';
  }

  function show(el, x, y) {
    if (cur && cur !== el) cur.classList.remove('on');
    cur = el;
    tip.textContent = el.getAttribute('data-vi') || '';
    tip.style.transform = 'translate3d(0,0,0)';
    tip.style.display = 'block';
    el.classList.add('on');
    // Measure tooltip dimensions once per phrase instead of on every pointermove.
    tipW = tip.offsetWidth;
    tipH = tip.offsetHeight;
    curMultiLine = el.getClientRects().length > 1;
    place(el, x, y);
  }

  function hide() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (cur) {
      cur.classList.remove('on');
      cur = null;
    }
    curMultiLine = false;
    tip.style.display = 'none';
  }

  d.addEventListener('pointerdown', function (e) {
    lastType = e.pointerType || 'mouse';
  }, true);

  d.addEventListener('pointerover', function (e) {
    if (current() !== 'chunk') return;
    if (e.pointerType && e.pointerType !== 'mouse') return;
    var el = e.target.closest && e.target.closest('.ph');
    if (el) show(el, e.clientX, e.clientY);
  });

  d.addEventListener('pointermove', function (e) {
    if (!cur || !curMultiLine || current() !== 'chunk') return;
    if (e.pointerType && e.pointerType !== 'mouse') return;
    pendingX = e.clientX;
    pendingY = e.clientY;
    if (!rafId) {
      rafId = requestAnimationFrame(function () {
        rafId = 0;
        if (cur) place(cur, pendingX, pendingY);
      });
    }
  }, { passive: true });

  d.addEventListener('pointerout', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    var el = e.target.closest && e.target.closest('.ph');
    if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) hide();
  });

  d.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.mode-fab')) return;
    if (current() !== 'chunk') return;
    if (lastType === 'mouse') return;
    var el = e.target.closest && e.target.closest('.ph');
    if (!el) { hide(); return; }
    if (cur === el) { hide(); return; }
    show(el, e.clientX, e.clientY);
    if (e.target.closest('a')) e.preventDefault();
  });

  window.addEventListener('scroll', function () {
    if (cur) hide();
  }, { passive: true });

  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') hide();
  });

  var cb = d.getElementById('ph-hints');
  var art = d.querySelector('.art-modes');
  if (cb && art) {
    cb.addEventListener('change', function () {
      art.classList.toggle('hints-off', !cb.checked);
    });
  }

  /* Reading progress bar + Back-to-top button inside floating pill */
  var nav = d.querySelector('.site-nav');
  var bar = null;
  if (nav) {
    bar = d.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    nav.appendChild(bar);
  }
  var fab = d.querySelector('.mode-fab');
  var topBtn = null;
  if (fab) {
    topBtn = d.createElement('button');
    topBtn.type = 'button';
    topBtn.className = 'fab-top';
    topBtn.hidden = true;
    topBtn.title = 'Lên đầu trang';
    topBtn.setAttribute('aria-label', 'Lên đầu trang');
    topBtn.textContent = '↑';
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    fab.appendChild(topBtn);
  }

  var scrollRaf = 0;
  function updateScrollUi() {
    scrollRaf = 0;
    var y = window.scrollY || root.scrollTop || 0;
    var max = Math.max(1, root.scrollHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, y / max));
    if (bar) {
      bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      bar.classList.toggle('is-active', y > 40);
    }
    if (topBtn) {
      topBtn.hidden = y < 500;
    }
  }
  window.addEventListener('scroll', function () {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollUi);
  }, { passive: true });
  updateScrollUi();
})();
