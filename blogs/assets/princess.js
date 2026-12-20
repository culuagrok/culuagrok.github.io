/* Builds the "công chúa bong bóng" layout around a blog article: banner, sidebar modules
   (profile, lunar calendar, media player, Christmas gifts, other posts, links), floating bubbles and
   a sparkle cursor trail. Styles live in princess.css. Must run before lich-am-widget.js / media-player.js. */
(function () {
  'use strict';
  var mainEl = document.querySelector('.site-main');
  var wrap = mainEl && mainEl.querySelector('.blog-wrap');
  if (!wrap) return;
  var root = document.documentElement;
  root.classList.add('pz');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var AVA = "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><defs><radialGradient id=\"pzbg\" cx=\".5\" cy=\".35\" r=\".8\"><stop offset=\"0\" stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#ffc9e3\"/></radialGradient></defs><rect width=\"100\" height=\"100\" fill=\"url(#pzbg)\"/><circle cx=\"14\" cy=\"22\" r=\"6\" fill=\"#fff\" opacity=\".8\"/><circle cx=\"86\" cy=\"70\" r=\"5\" fill=\"#fff\" opacity=\".8\"/><path d=\"M18 64c-4-30 10-44 32-44s36 14 32 44c-2 14-6 26-10 30H28c-4-4-8-16-10-30z\" fill=\"#7a3b1e\"/><circle cx=\"50\" cy=\"56\" r=\"25\" fill=\"#ffe0c7\"/><path d=\"M25 52c2-18 14-24 25-24s23 6 25 24c-8-6-14-12-16-16-4 6-14 12-34 16z\" fill=\"#8a4524\"/><ellipse cx=\"40\" cy=\"58\" rx=\"4\" ry=\"5.5\" fill=\"#3b2140\"/><ellipse cx=\"60\" cy=\"58\" rx=\"4\" ry=\"5.5\" fill=\"#3b2140\"/><circle cx=\"41.5\" cy=\"56\" r=\"1.6\" fill=\"#fff\"/><circle cx=\"61.5\" cy=\"56\" r=\"1.6\" fill=\"#fff\"/><path d=\"M35 51l-3-2M65 51l3-2\" stroke=\"#3b2140\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><ellipse cx=\"33\" cy=\"67\" rx=\"5\" ry=\"3\" fill=\"#ff8fb5\" opacity=\".75\"/><ellipse cx=\"67\" cy=\"67\" rx=\"5\" ry=\"3\" fill=\"#ff8fb5\" opacity=\".75\"/><path d=\"M45 69q5 5 10 0\" fill=\"#ff6b9a\" stroke=\"#d6336c\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M32 30l5-12 7 8 6-12 6 12 7-8 5 12z\" fill=\"#ffd43b\" stroke=\"#f08c00\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><circle cx=\"50\" cy=\"20\" r=\"2.6\" fill=\"#f06595\"/><circle cx=\"37\" cy=\"23\" r=\"1.8\" fill=\"#74c0fc\"/><circle cx=\"63\" cy=\"23\" r=\"1.8\" fill=\"#74c0fc\"/><path d=\"M74 36q10-8 14 2q-6 2-14-2zM74 36q2 12-8 12q2-8 8-12z\" fill=\"#ff6fa8\"/><circle cx=\"74\" cy=\"37\" r=\"3\" fill=\"#f06595\"/><text x=\"10\" y=\"90\" font-size=\"12\" fill=\"#ff6fa8\">&#10022;</text><text x=\"80\" y=\"18\" font-size=\"10\" fill=\"#ff6fa8\">&#10084;</text></svg>";

  // bubbles
  var bub = document.createElement('div');
  bub.className = 'pz-bubbles'; bub.setAttribute('aria-hidden', 'true');
  for (var i = 0; i < 14; i++) {
    var b = document.createElement('i'), s = 18 + Math.random() * 46;
    b.style.width = b.style.height = s + 'px';
    b.style.left = (Math.random() * 100) + '%';
    b.style.animationDuration = (14 + Math.random() * 16) + 's';
    b.style.animationDelay = (-Math.random() * 28) + 's';
    if (reduce) b.style.top = (Math.random() * 100) + '%';
    bub.appendChild(b);
  }
  document.body.insertBefore(bub, document.body.firstChild);

  // banner
  var banner = document.createElement('section');
  banner.className = 'pz-banner';
  banner.setAttribute('aria-label', 'Giới thiệu blog');
  banner.innerHTML =
    '<div class="pz-ava">' + AVA + '</div>' +
    '<p class="pz-name"><a href="../">&#9825; Blog kỹ thuật &#9825;</a> <small>của culuagrok</small></p>' +
    '<p class="pz-sub" id="y-today">Hôm nay</p>' +
    '<div class="pz-blast"><b>Blast</b><div class="mq"><span>&#10052; Merry Christmas ~ Giáng Sinh an lành nha cả nhà (^o^) &#10052; Bật nhạc ở cột bên rồi đọc bài cho vui ~ Ông già Noel bay ngang thả quà, nhớ bấm vào hộp quà nha &#127873; &#10084;</span></div></div>';
  mainEl.parentNode.insertBefore(banner, mainEl);

  // sidebar
  var side = document.createElement('aside');
  side.className = 'pz-side';
  side.setAttribute('aria-label', 'Cột bên');
  side.innerHTML =
    '<section class="pz-mod"><h2>&#9825; Hồ sơ</h2><div class="b"><dl class="pz-prof">' +
      '<dt>Nick:</dt><dd><b>culuagrok</b></dd><dt>Tâm trạng:</dt><dd>Mong Noel &#127876;</dd>' +
      '<dt>Đang nghe:</dt><dd>Nhạc Noel &#9835;</dd><dt>Sở thích:</dt><dd>AI, Rust, ESP32, chip</dd></dl></div></section>' +
    '<section class="pz-mod"><h2>&#9835; Media Player</h2><div class="b"><div id="media-player"></div></div></section>' +
    '<section class="pz-mod"><h2>&#9790; Lịch âm <small id="lich-can-chi"></small></h2><div class="b">' +
      '<div class="lich-am" id="lich-am"></div><div class="lich-info" id="lich-info" aria-live="polite"></div>' +
      '<p class="lich-cr">Bấm vào một ngày để xem can chi &amp; giờ hoàng đạo.<br>Lịch âm © 2004 <a href="https://www.xemamlich.uhm.vn/" rel="noopener" target="_blank">Hồ Ngọc Đức</a></p></div></section>' +
    '<section class="pz-mod"><h2>&#127873; Quà Noel</h2><div class="b pz-gift"><b data-gift-count>0</b>món quà bạn đã nhặt<br><small>Ông già Noel bay ngang là có quà rơi đó!</small></div></section>' +
    '<section class="pz-mod"><h2>&#9998; Bài khác</h2><div class="b"><ul id="pz-more"><li><a href="../">Xem tất cả bài viết</a></li></ul></div></section>' +
    '<section class="pz-mod"><h2>&#9734; Liên kết</h2><div class="b"><ul>' +
      '<li><a href="../">Trang blog</a></li><li><a href="../../viec-moi.html">Việc mới hôm nay</a></li>' +
      '<li><a href="../../viec-lam-chinh.html">Việc làm chính</a></li><li><a href="../../news/">Tin Đơ</a></li></ul></div></section>';
  mainEl.insertBefore(side, mainEl.firstChild);

  // other posts from the blog index (needs http(s); silently keeps the fallback link otherwise)
  var more = document.getElementById('pz-more');
  if (more && window.fetch && location.protocol !== 'file:') {
    var here = location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
    fetch('../index.html').then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
      if (!html) return;
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var links = Array.prototype.slice.call(doc.querySelectorAll('.blog-list h2 a')), out = [];
      links.forEach(function (a) {
        var href = a.getAttribute('href') || '';
        if (out.length >= 6 || !href || here.indexOf('/' + href.replace(/\/$/, '') + '/') >= 0) return;
        out.push(a);
      });
      if (!out.length) return;
      more.innerHTML = '';
      out.forEach(function (a) {
        var li = document.createElement('li'), l = document.createElement('a'), t = a.textContent.trim();
        l.href = '../' + a.getAttribute('href');
        l.textContent = t.length > 64 ? t.slice(0, 62).replace(/\s+\S*$/, '') + '…' : t;
        l.title = t;
        li.appendChild(l); more.appendChild(li);
      });
      var all = document.createElement('li'); all.innerHTML = '<a href="../"><b>Tất cả bài viết »</b></a>'; more.appendChild(all);
    }).catch(function () {});
  }

  // sparkle cursor trail (mouse only)
  if (!reduce && window.matchMedia && matchMedia('(pointer: fine)').matches) {
    var SP = ['✦', '✧', '♥', '♡', '✿'], COL = ['#ff6fa8', '#f783ac', '#da77f2', '#ffd43b', '#74c0fc'], lastT = 0, n = 0;
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || e.timeStamp - lastT < 45 || n > 24) return;
      lastT = e.timeStamp;
      var s = document.createElement('span');
      s.className = 'pz-spark';
      s.textContent = SP[Math.floor(Math.random() * SP.length)];
      s.style.color = COL[Math.floor(Math.random() * COL.length)];
      s.style.left = (e.clientX + 6) + 'px'; s.style.top = (e.clientY + 6) + 'px';
      s.style.setProperty('--dx', ((Math.random() - 0.5) * 24) + 'px');
      document.body.appendChild(s); n++;
      setTimeout(function () { s.remove(); n--; }, 800);
    }, { passive: true });
  }
})();
