/* Retro blog chrome: "Đọc tiếp" links, recent posts, post count, skins, per-device visit counter. */
(function () {
  'use strict';
  var list = document.querySelector('.blog-list');
  var items = list ? Array.prototype.slice.call(list.children) : [];

  // Post count (keeps the hardcoded number honest when posts are added)
  var n = items.length;
  Array.prototype.forEach.call(document.querySelectorAll('.blog-count-pill'), function (el) {
    el.textContent = n + ' bài viết';
  });

  // "Đọc tiếp »" under each entry + recent posts in the sidebar
  var recent = document.getElementById('recent-posts');
  items.forEach(function (li, i) {
    var a = li.querySelector('h2 a');
    if (!a) return;
    var more = document.createElement('p');
    more.className = 'more';
    var link = document.createElement('a');
    link.href = a.getAttribute('href');
    link.textContent = 'Đọc tiếp »';
    link.setAttribute('aria-label', 'Đọc tiếp: ' + a.textContent);
    more.appendChild(link);
    li.appendChild(more);
    if (recent && i < 6) {
      var r = document.createElement('li');
      var ra = document.createElement('a');
      ra.href = a.getAttribute('href');
      var t = a.textContent;
      ra.textContent = t.length > 60 ? t.slice(0, 58).replace(/\s+\S*$/, '') + '…' : t;
      ra.title = t;
      r.appendChild(ra);
      recent.appendChild(r);
    }
  });

  // Skins
  var KEY = 'y360-skin';
  var btns = Array.prototype.slice.call(document.querySelectorAll('.skins button[data-skin]'));
  function setSkin(s) {
    if (s === 'xanh') document.body.removeAttribute('data-skin');
    else document.body.setAttribute('data-skin', s);
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-skin') === s)); });
  }
  var cur = document.body.getAttribute('data-skin') || 'xanh';
  setSkin(cur);
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var s = b.getAttribute('data-skin');
      setSkin(s);
      try { localStorage.setItem(KEY, s); } catch (e) {}
    });
  });

  // Visit counter (this browser only)
  var hits = document.getElementById('hits');
  if (hits) {
    var c = 1;
    try {
      c = (parseInt(localStorage.getItem('y360-hits'), 10) || 0) + 1;
      localStorage.setItem('y360-hits', String(c));
    } catch (e) {}
    var s = String(c);
    while (s.length < 6) s = '0' + s;
    hits.innerHTML = '';
    s.split('').forEach(function (d) {
      var sp = document.createElement('span');
      sp.textContent = d;
      hits.appendChild(sp);
    });
    var l = document.getElementById('hits-l');
    if (l) l.textContent = 'Bạn đã ghé trang này ' + c + ' lần';
  }
})();
