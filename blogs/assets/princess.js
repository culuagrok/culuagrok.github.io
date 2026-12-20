/* ============================================================================
   Yahoo! 360° × Công Chúa Bong Bóng — Unified Site-Wide Shell & FX Engine
   Wraps any page (.site-main) in the nostalgic Yahoo! 360° layout with:
   - Top utility bar + glossy profile banner + interactive Blast + folder tabs
   - Sidebar modules: Profile (mood), Media Player, Lunar Calendar, Bubble/Gift
     counter, Skin & FX controls, Guestbook (Lưu bút 360°), Recent posts, Hits
   - Poppable iridescent soap bubbles + sparkle cursor trail
   Must run synchronously before lich-am-widget.js and media-player.js.
   ============================================================================ */
(function () {
  'use strict';
  var mainEl = document.querySelector('.site-main');
  if (!mainEl || document.documentElement.classList.contains('y360-on')) return;

  var root = document.documentElement;
  var body = document.body;
  root.classList.add('y360-on', 'pz');
  body.classList.add('y360-body');

  // Resolve site root prefix from this script's src attribute
  var sc = document.currentScript || document.querySelector('script[src*="princess.js"]');
  var scSrc = sc ? (sc.getAttribute('src') || '') : '';
  var ROOT = '';
  if (scSrc.indexOf('../blogs/assets/princess.js') === 0) ROOT = '../';
  else if (scSrc.indexOf('blogs/assets/princess.js') === 0) ROOT = '';
  else if (scSrc.indexOf('../assets/princess.js') === 0) ROOT = '../../';
  else if (scSrc.indexOf('assets/princess.js') === 0) ROOT = '../';

  // Detect active section & wide mode
  var active = 'home';
  if (body.classList.contains('pg-moi')) active = 'moi';
  else if (body.classList.contains('pg-chinh')) active = 'chinh';
  else if (body.classList.contains('pg-phu')) active = 'phu';
  else if (body.classList.contains('pg-news')) active = 'news';
  else if (body.classList.contains('pg-blog') || body.classList.contains('pg-blog-index')) active = 'blog';

  if (active === 'phu' || document.querySelector('.docker-layout')) {
    root.classList.add('y360-wide');
  }

  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function lsGet(k, def) { try { var v = localStorage.getItem(k); return v === null ? def : v; } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------- 1. Skin initialization ----------
  var SKIN_KEY = 'y360-skin';
  var VALID_SKINS = { hong: 1, xanh: 1, tim: 1, dem: 1 };
  var initSkin = lsGet(SKIN_KEY, 'hong');
  if (!VALID_SKINS[initSkin]) initSkin = 'hong';
  function applySkin(s) {
    if (!VALID_SKINS[s]) s = 'hong';
    if (s === 'hong') root.removeAttribute('data-y360-skin');
    else root.setAttribute('data-y360-skin', s);
    lsSet(SKIN_KEY, s);
    Array.prototype.forEach.call(document.querySelectorAll('[data-y360-pick]'), function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-y360-pick') === s));
    });
  }
  applySkin(initSkin);

  // ---------- 2. Navigation items ----------
  var NAV = [
    { id: 'home',  icon: '🏰', label: 'Trang chủ', href: ROOT + 'index.html' },
    { id: 'moi',   icon: '✨', label: 'Việc mới',  href: ROOT + 'viec-moi.html' },
    { id: 'chinh', icon: '💼', label: 'Việc chính', href: ROOT + 'viec-lam-chinh.html' },
    { id: 'phu',   icon: '🎀', label: 'Việc phụ',  href: ROOT + 'viec-lam-phu.html' },
    { id: 'blog',  icon: '📖', label: 'Blog',      href: ROOT + 'blogs/' },
    { id: 'news',  icon: '💖', label: 'Tin Đơ',    href: ROOT + 'news/' }
  ];

  var PAGE_SUB = {
    home:  'Trang chủ 360° · Bảng việc làm TP.HCM mỗi sáng & Thư viện bài dịch kỹ thuật song ngữ',
    moi:   'Tin tuyển dụng TP.HCM mới nhất — tự động cập nhật 6:00 sáng thứ 2–7',
    chinh: 'Tuyển chọn việc làm chính mảng Ngân hàng, Fintech, Data & Product tại TP.HCM',
    phu:   'Tổng hợp việc làm phụ, part-time, freelance & remote linh hoạt tại TP.HCM',
    blog:  'Nhật ký dịch thuật & phân tích kỹ thuật AI, hệ thống, chip · Hỗ trợ đọc 3 chế độ VI / EN / tách cụm',
    news:  'Tin Đơ — Quẹt phải để lưu tin hay, quẹt trái để bỏ qua từ VnExpress & X'
  };

  var BLASTS = [
    '✿ Chào mừng đến ngôi nhà Công Chúa Bong Bóng 360° của culuagrok ~ Ghé chơi nhớ bấm nổ bong bóng, nghe hộp nhạc và để lại dấu chân ở Lưu bút nha ♥ =))',
    '❄️ Merry Christmas! Giáng Sinh an lành nha cả nhà (^o^) Bật 360° Music Box ở cột bên rồi đọc blog hay săn việc cho vui ~ 🎁✨',
    '🫧 Bong bóng bay lên trời cao mang theo điều ước nhỏ ~ Bấm vào những quả bong bóng lấp lánh hai bên để làm nổ và nhận lời chúc nha :">',
    '📖 Blog kỹ thuật có 3 chế độ đọc (Tiếng Việt / Tiếng Anh / Tách cụm) — rê chuột vào câu tiếng Anh để xem nghĩa ngay lập tức nhé ♥',
    '💼 Việc mới TP.HCM cập nhật tự động 6:00 sáng thứ 2–7 ~ Nhớ đừng bao giờ đóng tiền cọc hay phí khi ứng tuyển nha mọi người! ✨'
  ];

  var blastIdx = 0;
  var customBlast = lsGet('y360-blast', '');

  // ---------- 3. Poppable Iridescent Soap Bubbles Layer ----------
  var bubblesOn = lsGet('y360-fx-bubbles', reduce ? 'off' : 'on') !== 'off';
  var sparkOn = lsGet('y360-fx-spark', reduce ? 'off' : 'on') !== 'off';
  var bubCount = parseInt(lsGet('y360-bubbles-popped', '0'), 10) || 0;

  var bubLayer = document.createElement('div');
  bubLayer.className = 'pz-bubbles';
  bubLayer.setAttribute('aria-hidden', 'true');
  bubLayer.hidden = !bubblesOn;

  var POP_WISHES = [
    '🫧 Bốp! Một ngày thật nhiều niềm vui nha ♥',
    '✨ Bốp! Ước gì được nấy nè :">',
    '💖 Bốp! Code mượt không bug, deploy xanh rì!',
    '🎀 Bốp! Gửi bạn một chiếc bong bóng may mắn!',
    '🌸 Bốp! Chúc bạn săn được job xịn lương cao!',
    '⭐ Bốp! Ký ức Yahoo! 360° mãi đỉnh =))'
  ];

  function spawnPopBurst(x, y) {
    var ring = document.createElement('span');
    ring.className = 'pz-pop-ring';
    ring.style.left = x + 'px';
    ring.style.top = y + 'px';
    document.body.appendChild(ring);
    setTimeout(function () { ring.remove(); }, 480);

    var chars = ['✦', '✧', '♥', '✿', '🫧'];
    var cols = ['#ff6fa8', '#c084fc', '#60a5fa', '#fbbf24', '#f472b6'];
    for (var k = 0; k < 6; k++) {
      var dot = document.createElement('span');
      dot.className = 'pz-pop-dot';
      dot.textContent = chars[k % chars.length];
      dot.style.color = cols[k % cols.length];
      dot.style.left = x + 'px';
      dot.style.top = y + 'px';
      var ang = (Math.PI * 2 * k) / 6 + (Math.random() - 0.5) * 0.5;
      var dist = 26 + Math.random() * 26;
      dot.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      dot.style.setProperty('--dy', Math.round(Math.sin(ang) * dist) + 'px');
      document.body.appendChild(dot);
      (function (el) { setTimeout(function () { el.remove(); }, 680); })(dot);
    }

    bubCount++;
    lsSet('y360-bubbles-popped', bubCount);
    Array.prototype.forEach.call(document.querySelectorAll('[data-bubble-count]'), function (el) {
      el.textContent = bubCount;
    });

    if (bubCount === 1 || bubCount % 3 === 0) {
      var pop = document.createElement('div');
      pop.className = 'xm-pop';
      pop.setAttribute('role', 'status');
      pop.textContent = POP_WISHES[Math.floor(Math.random() * POP_WISHES.length)];
      var px = Math.min(Math.max(x, 140), window.innerWidth - 140);
      pop.style.left = px + 'px';
      pop.style.top = Math.max(60, y - 10) + 'px';
      document.body.appendChild(pop);
      setTimeout(function () { pop.remove(); }, 2500);
    }
  }

  // Distribute bubbles mostly near left/right margins + a few subtle middle ones
  var BUBBLE_LEFT = [2, 5, 9, 13, 18, 28, 44, 62, 77, 83, 87, 91, 94, 97, 7, 89];
  for (var i = 0; i < BUBBLE_LEFT.length; i++) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pz-bubble';
    b.tabIndex = -1;
    b.setAttribute('aria-label', 'Bấm nổ bong bóng');
    var sz = 22 + Math.round(Math.random() * 44);
    b.style.width = b.style.height = sz + 'px';
    b.style.left = Math.max(0, Math.min(96, BUBBLE_LEFT[i] + (Math.random() * 4 - 2))) + '%';
    b.style.setProperty('--dur', (14 + Math.random() * 14).toFixed(1) + 's');
    b.style.setProperty('--del', (-Math.random() * 24).toFixed(1) + 's');
    b.style.setProperty('--sway', (14 + Math.random() * 22).toFixed(0) + 'px');
    if (reduce) b.style.top = (8 + Math.random() * 82) + '%';
    b.addEventListener('click', function (ev) {
      var el = ev.currentTarget;
      var r = el.getBoundingClientRect();
      spawnPopBurst(r.left + r.width / 2, r.top + r.height / 2);
      el.classList.add('popping');
      setTimeout(function () {
        el.classList.remove('popping');
        el.style.setProperty('--del', '0s');
      }, 900);
    });
    bubLayer.appendChild(b);
  }
  body.insertBefore(bubLayer, body.firstChild);

  // ---------- 4. Top Yahoo! 360° Utility Bar ----------
  var topbar = document.createElement('header');
  topbar.className = 'y360-topbar';
  topbar.innerHTML =
    '<div class="y360-topbar-in">' +
      '<a class="y360-brand" href="' + ROOT + 'index.html">' +
        '<span class="y360-badge">360°</span>' +
        '<span>Công Chúa Bong Bóng</span>' +
      '</a>' +
      '<nav class="y360-topnav" aria-label="Điều hướng nhanh">' +
        NAV.map(function (n) {
          return '<a href="' + n.href + '"' + (n.id === active ? ' class="on" aria-current="page"' : '') + '>' + n.label + '</a>';
        }).join('') +
      '</nav>' +
      '<div class="y360-top-right">' +
        '<div class="y360-today" id="y-today">Hôm nay</div>' +
        '<div class="y360-quick-skins" role="group" aria-label="Đổi màu giao diện nhanh">' +
          '<button type="button" class="y360-skin-dot" data-y360-pick="hong" style="background:linear-gradient(#ff9cc8,#e64980)" title="Công Chúa Bong Bóng (Hồng)"></button>' +
          '<button type="button" class="y360-skin-dot" data-y360-pick="xanh" style="background:linear-gradient(#8ec9ff,#257be0)" title="Bong Bóng Xanh (360° Classic)"></button>' +
          '<button type="button" class="y360-skin-dot" data-y360-pick="tim" style="background:linear-gradient(#cfabff,#7c3aed)" title="Tím Mộng Mơ"></button>' +
          '<button type="button" class="y360-skin-dot" data-y360-pick="dem" style="background:linear-gradient(#683b7c,#1e1433)" title="Đêm Sao Lấp Lánh"></button>' +
        '</div>' +
        '<button type="button" class="y360-fx-pill" id="y360-jump-fx" title="Mở tùy chỉnh hiệu ứng">✨ Hiệu ứng</button>' +
      '</div>' +
    '</div>';
  body.insertBefore(topbar, bubLayer.nextSibling);

  // ---------- 5. Build Shell + Banner + Sidebar + Main + Footer ----------
  var shell = document.createElement('div');
  shell.className = 'y360-shell';

  // Banner
  var banner = document.createElement('section');
  banner.className = 'y360-banner';
  banner.setAttribute('aria-label', 'Hồ sơ Yahoo! 360°');
  banner.innerHTML =
    '<div class="y360-banner-main">' +
      '<div class="y360-ava-wrap">' +
        '<a class="y360-ava" href="' + ROOT + 'index.html" title="Về trang chủ 360°">' +
          '<img src="' + ROOT + 'assets/img/princess-avatar.webp" alt="Avatar Công Chúa Bong Bóng của culuagrok" width="112" height="112">' +
        '</a>' +
        '<span class="y360-ava-crown" aria-hidden="true">👑</span>' +
        '<span class="y360-ava-status" title="Đang Online" aria-hidden="true"></span>' +
      '</div>' +
      '<div class="y360-banner-info">' +
        '<div class="y360-title-row">' +
          '<p class="y360-title"><a href="' + ROOT + 'index.html">~*~ Công Chúa Bong Bóng ~*~</a></p>' +
          '<span class="y360-handle">360° của culuagrok</span>' +
        '</div>' +
        '<p class="y360-tagline">' + esc(PAGE_SUB[active] || PAGE_SUB.home) + '</p>' +
        '<div class="y360-blast">' +
          '<span class="y360-blast-tag">Blast</span>' +
          '<div class="y360-blast-mq"><span id="y360-blast-text">' + esc(customBlast || BLASTS[0]) + '</span></div>' +
          '<button type="button" class="y360-blast-btn" id="y360-blast-next" title="Đổi lời Blast khác" aria-label="Đổi lời Blast khác">↻</button>' +
          '<button type="button" class="y360-blast-btn" id="y360-blast-edit" title="Viết Blast của bạn" aria-label="Viết Blast của bạn">✎</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<nav class="y360-tabs" aria-label="Thẻ trang 360°">' +
      NAV.map(function (n) {
        return '<a href="' + n.href + '"' + (n.id === active ? ' class="on" aria-current="page"' : '') + '>' +
          '<span aria-hidden="true">' + n.icon + '</span> ' + n.label + '</a>';
      }).join('') +
    '</nav>';

  // Grid (Sidebar + Main)
  var grid = document.createElement('div');
  grid.className = 'y360-grid';

  var savedMood = lsGet('y360-mood', 'Công chúa bong bóng 🫧');
  var MOODS = [
    'Công chúa bong bóng 🫧',
    'Hào hứng ^^',
    'Đang dịch blog kỹ thuật ✨',
    'Nghe hộp nhạc 360° ♪',
    'Săn việc xịn TP.HCM 💼',
    'Giáng Sinh an lành ❄️'
  ];

  var side = document.createElement('aside');
  side.className = 'y360-side';
  side.setAttribute('aria-label', 'Cột tiện ích Yahoo! 360°');
  side.innerHTML =
    // 1. Profile
    '<section class="y360-mod">' +
      '<h2 class="y360-mod-h"><span><span aria-hidden="true">👸</span>Hồ sơ 360°</span><small>Online</small></h2>' +
      '<div class="y360-mod-b">' +
        '<dl class="y360-prof">' +
          '<dt>Nick:</dt><dd><b>culuagrok</b></dd>' +
          '<dt>Trạng thái:</dt><dd><span class="y360-online" aria-hidden="true"></span>Đang trực tuyến</dd>' +
          '<dt>Tâm trạng:</dt><dd><select class="y360-mood-select" id="y360-mood" aria-label="Chọn tâm trạng">' +
            MOODS.map(function (m) {
              return '<option value="' + esc(m) + '"' + (m === savedMood ? ' selected' : '') + '>' + esc(m) + '</option>';
            }).join('') +
          '</select></dd>' +
          '<dt>Sở thích:</dt><dd>AI, Rust, ESP32, chip, nhạc 9x</dd>' +
          '<dt>Bài viết:</dt><dd><span class="blog-count-pill">27 bài dịch kỹ thuật</span></dd>' +
        '</dl>' +
      '</div>' +
    '</section>' +

    // 2. Media Player
    '<section class="y360-mod">' +
      '<h2 class="y360-mod-h"><span><span aria-hidden="true">🎵</span>Hộp nhạc 360°</span><small>Music Box</small></h2>' +
      '<div class="y360-mod-b"><div id="media-player"></div></div>' +
    '</section>' +

    // 3. Skins & Effects
    '<section class="y360-mod" id="y360-fx-mod">' +
      '<h2 class="y360-mod-h"><span><span aria-hidden="true">✨</span>Giao diện &amp; Hiệu ứng</span></h2>' +
      '<div class="y360-mod-b">' +
        '<div class="y360-skins" role="group" aria-label="Chọn chủ đề màu">' +
          '<button type="button" data-y360-pick="hong"><i style="background:linear-gradient(#ff9cc8,#e64980)"></i>Hồng Bóng</button>' +
          '<button type="button" data-y360-pick="xanh"><i style="background:linear-gradient(#8ec9ff,#257be0)"></i>Xanh 360°</button>' +
          '<button type="button" data-y360-pick="tim"><i style="background:linear-gradient(#cfabff,#7c3aed)"></i>Tím Mộng</button>' +
          '<button type="button" data-y360-pick="dem"><i style="background:linear-gradient(#683b7c,#1e1433)"></i>Đêm Sao</button>' +
        '</div>' +
        '<div class="y360-fx-list">' +
          '<label class="y360-fx-row"><span>🫧 Bong bóng bay (bấm nổ)</span><input type="checkbox" id="fx-bubbles"' + (bubblesOn ? ' checked' : '') + '></label>' +
          '<label class="y360-fx-row"><span>✦ Lấp lánh theo chuột</span><input type="checkbox" id="fx-spark"' + (sparkOn ? ' checked' : '') + '></label>' +
          '<label class="y360-fx-row"><span>❄️ Tuyết rơi &amp; Ông già Noel</span><input type="checkbox" id="fx-xmas"></label>' +
        '</div>' +
      '</div>' +
    '</section>' +

    // 4. Interactive Bubble & Gift Stats
    '<section class="y360-mod">' +
      '<h2 class="y360-mod-h"><span><span aria-hidden="true">🫧</span>Săn Bong Bóng &amp; Quà</span></h2>' +
      '<div class="y360-mod-b">' +
        '<div class="y360-stats-duo">' +
          '<div class="y360-stat-box"><b data-bubble-count>' + bubCount + '</b><span>Bong bóng nổ</span></div>' +
          '<div class="y360-stat-box"><b data-gift-count>0</b><span>Quà Noel nhặt</span></div>' +
        '</div>' +
        '<p class="y360-stat-tip">Bấm vào bong bóng hai bên lề hoặc hộp quà ông già Noel thả để nhận lời chúc nhé ♥</p>' +
      '</div>' +
    '</section>' +

    // 5. Lunar Calendar
    '<section class="y360-mod">' +
      '<h2 class="y360-mod-h"><span><span aria-hidden="true">🌙</span>Lịch âm</span><small id="lich-can-chi"></small></h2>' +
      '<div class="y360-mod-b">' +
        '<div class="lich-am" id="lich-am"><noscript>Cần bật JavaScript để xem lịch âm.</noscript></div>' +
        '<div class="lich-info" id="lich-info" aria-live="polite"></div>' +
        '<p class="lich-cr">Bấm vào ngày để xem can chi &amp; giờ hoàng đạo.<br>Lịch âm © 2004 <a href="https://www.xemamlich.uhm.vn/" rel="noopener" target="_blank">Hồ Ngọc Đức</a></p>' +
      '</div>' +
    '</section>' +

    // 6. Guestbook (Lưu bút 360°)
    '<section class="y360-mod">' +
      '<h2 class="y360-mod-h"><span><span aria-hidden="true">💌</span>Lưu bút 360°</span><small id="y360-gb-count"></small></h2>' +
      '<div class="y360-mod-b">' +
        '<ul class="y360-gb-list" id="y360-gb-list"></ul>' +
        '<form class="y360-gb-form" id="y360-gb-form">' +
          '<input type="text" id="y360-gb-name" placeholder="Nick của bạn (vd: Bé Mây)…" maxlength="24" autocomplete="off">' +
          '<input type="text" id="y360-gb-msg" placeholder="Để lại dấu chân nha ♥…" maxlength="140" autocomplete="off" required>' +
          '<div class="y360-gb-bar">' +
            '<button type="button" class="y360-gb-emo" data-emo=":-*">:-*</button>' +
            '<button type="button" class="y360-gb-emo" data-emo="=))">=))</button>' +
            '<button type="button" class="y360-gb-emo" data-emo=":&quot;&gt;">:&quot;&gt;</button>' +
            '<button type="button" class="y360-gb-emo" data-emo="♥">♥</button>' +
            '<button type="button" class="y360-gb-emo" data-emo="✿">✿</button>' +
            '<button type="submit" class="y360-gb-send">Gửi ✿</button>' +
          '</div>' +
        '</form>' +
      '</div>' +
    '</section>' +

    // 7. Recent Blog Posts
    '<section class="y360-mod">' +
      '<h2 class="y360-mod-h"><span><span aria-hidden="true">✎</span>Bài blog mới nhất</span></h2>' +
      '<div class="y360-mod-b"><ul class="y360-ul" id="y360-recent"></ul></div>' +
    '</section>' +

    // 8. Hit Counter
    '<section class="y360-mod">' +
      '<h2 class="y360-mod-h"><span><span aria-hidden="true">🎀</span>Lượt ghé nhà</span></h2>' +
      '<div class="y360-mod-b">' +
        '<div class="y360-hits" id="y360-hits" aria-hidden="true"></div>' +
        '<p class="y360-hits-l" id="y360-hits-l">Đang đếm dấu chân…</p>' +
      '</div>' +
    '</section>';

  var mainCol = document.createElement('div');
  mainCol.className = 'y360-main';

  // Insert shell right where mainEl was, then move existing mainEl inside mainCol (preserves listeners!)
  mainEl.parentNode.insertBefore(shell, mainEl);
  shell.appendChild(banner);
  grid.appendChild(side);
  grid.appendChild(mainCol);
  mainCol.appendChild(mainEl);
  shell.appendChild(grid);

  // Add cute Yahoo! 360° header bar inside Tin Đơ desktop view
  if (active === 'news') {
    var newsApp = mainEl.querySelector('.news-app');
    if (newsApp && !newsApp.querySelector('.news-toprow-head-bar')) {
      var bar = document.createElement('div');
      bar.className = 'news-toprow-head-bar';
      bar.innerHTML = '<span>💖 Tin Đơ 360° · Quẹt đọc tin nhanh</span><small>Quẹt phải ♥ Lưu · Quẹt trái ✕ Bỏ qua</small>';
      newsApp.insertBefore(bar, newsApp.firstChild);
    }
  }

  // Footer
  var foot = document.createElement('footer');
  foot.className = 'y360-foot';
  foot.innerHTML =
    NAV.map(function (n) { return '<a href="' + n.href + '">' + n.label + '</a>'; }).join(' · ') +
    '<br>~*~ Nhà 360° Công Chúa Bong Bóng của culuagrok · Bảng việc làm TP.HCM &amp; Blog kỹ thuật ~*~<br>' +
    'Không bao giờ đóng tiền cọc hay phí khi ứng tuyển · Lịch âm © 2004 Hồ Ngọc Đức.';
  shell.appendChild(foot);

  // ---------- 6. Wire up interactive widgets ----------
  // Re-sync skin buttons now that sidebar & topbar are in DOM
  applySkin(initSkin);
  Array.prototype.forEach.call(document.querySelectorAll('[data-y360-pick]'), function (btn) {
    btn.addEventListener('click', function () {
      applySkin(btn.getAttribute('data-y360-pick'));
    });
  });

  // Topbar "Hiệu ứng" jump button
  var jumpFx = document.getElementById('y360-jump-fx');
  if (jumpFx) {
    jumpFx.addEventListener('click', function () {
      var mod = document.getElementById('y360-fx-mod');
      if (mod) mod.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  // Mood selector
  var moodSel = document.getElementById('y360-mood');
  if (moodSel) {
    moodSel.addEventListener('change', function () { lsSet('y360-mood', moodSel.value); });
  }

  // Blast cycle & edit
  var blastTextEl = document.getElementById('y360-blast-text');
  var blastNext = document.getElementById('y360-blast-next');
  var blastEdit = document.getElementById('y360-blast-edit');
  if (blastNext && blastTextEl) {
    blastNext.addEventListener('click', function () {
      blastIdx = (blastIdx + 1) % BLASTS.length;
      lsSet('y360-blast', '');
      blastTextEl.textContent = BLASTS[blastIdx];
    });
  }
  if (blastEdit && blastTextEl) {
    blastEdit.addEventListener('click', function () {
      var val = window.prompt('Nhập dòng Blast mới cho trang 360° của bạn (để trống để dùng mặc định):', blastTextEl.textContent);
      if (val === null) return;
      val = val.trim();
      lsSet('y360-blast', val);
      blastTextEl.textContent = val || BLASTS[blastIdx];
    });
  }

  // Effects checkboxes
  var cbBub = document.getElementById('fx-bubbles');
  var cbSp = document.getElementById('fx-spark');
  var cbXm = document.getElementById('fx-xmas');
  if (cbBub) {
    cbBub.addEventListener('change', function () {
      bubblesOn = cbBub.checked;
      bubLayer.hidden = !bubblesOn;
      lsSet('y360-fx-bubbles', bubblesOn ? 'on' : 'off');
    });
  }
  if (cbSp) {
    cbSp.addEventListener('change', function () {
      sparkOn = cbSp.checked;
      lsSet('y360-fx-spark', sparkOn ? 'on' : 'off');
    });
  }
  if (cbXm) {
    var syncXmas = function () {
      if (window.y360Xmas) cbXm.checked = window.y360Xmas.isOn();
      else {
        var pref = lsGet('xmas-fx', null);
        cbXm.checked = pref ? pref === 'on' : !reduce;
      }
    };
    syncXmas();
    setTimeout(syncXmas, 80);
    window.addEventListener('y360-xmas-change', syncXmas);
    cbXm.addEventListener('change', function () {
      if (window.y360Xmas) window.y360Xmas.setOn(cbXm.checked);
    });
  }

  // Guestbook (Lưu bút 360°)
  var GB_KEY = 'y360-guestbook';
  var DEFAULT_GB = [
    { name: 'Bé Mây ✿', msg: 'Nhà mới Công Chúa Bong Bóng xinh quá trời luôn, bấm nổ bong bóng vui ghê =)) ♥', at: 'Hôm nay' },
    { name: 'Nhím Xù', msg: 'Ghé đọc bài dịch Rust với nghe hộp nhạc Canon in D, nhớ Yahoo! 360° quá đi :">', at: 'Hôm qua' },
    { name: 'Mèo Bông', msg: 'Đặt gạch hóng tin việc mới sáng mai nha, chúc cả nhà cuối tuần vui vẻ :-*', at: '2 ngày trước' }
  ];
  var gbItems = DEFAULT_GB.slice();
  try {
    var rawGb = JSON.parse(lsGet(GB_KEY, 'null'));
    if (Array.isArray(rawGb) && rawGb.length) gbItems = rawGb;
  } catch (e) {}

  var gbList = document.getElementById('y360-gb-list');
  var gbCount = document.getElementById('y360-gb-count');
  var gbForm = document.getElementById('y360-gb-form');
  var gbName = document.getElementById('y360-gb-name');
  var gbMsg = document.getElementById('y360-gb-msg');

  function renderGb() {
    if (!gbList) return;
    gbList.innerHTML = gbItems.slice(0, 12).map(function (it) {
      return '<li class="y360-gb-item"><time>' + esc(it.at) + '</time><b>' + esc(it.name) + ':</b> ' + esc(it.msg) + '</li>';
    }).join('');
    if (gbCount) gbCount.textContent = gbItems.length + ' dấu chân';
  }
  renderGb();

  if (gbForm && gbMsg) {
    Array.prototype.forEach.call(gbForm.querySelectorAll('.y360-gb-emo'), function (b) {
      b.addEventListener('click', function () {
        gbMsg.value = (gbMsg.value ? gbMsg.value + ' ' : '') + b.getAttribute('data-emo');
        gbMsg.focus();
      });
    });
    gbForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var txt = gbMsg.value.trim();
      if (!txt) return;
      var nick = (gbName && gbName.value.trim()) || 'Khách 360°';
      var d = new Date();
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      gbItems.unshift({ name: nick, msg: txt, at: pad(d.getHours()) + ':' + pad(d.getMinutes()) });
      if (gbItems.length > 20) gbItems.length = 20;
      lsSet(GB_KEY, JSON.stringify(gbItems));
      gbMsg.value = '';
      renderGb();
    });
  }

  // Recent blog posts in sidebar
  var FALLBACK_POSTS = [
    { href: 'i-deleted-linux-asm-os-llm/', t: 'Xóa sạch Linux: HĐH 113 KB bằng assembly chạy LLM 2,5B' },
    { href: 'vitalik-open-source-chip-design-chunked/', t: 'Tìm hiểu sơ lược về thiết kế chip mã nguồn mở (Vitalik)' },
    { href: 'zig-iceoryx-cache-lines-ipc-latency/', t: 'Nhanh gấp 3–4 lần không nhờ Zig: bài học về dòng cache' },
    { href: 'gemini-neon-claude-code-agent-bridge/', t: 'Gemini Neon làm “bộ não”, Claude Code làm “đôi tay”' },
    { href: 'clef-decision-model-deep-dive/', t: 'Bên trong Clef của Cloudflare qua từng tensor PyTorch' },
    { href: 'esp32-voice-assistant-under-20-dollars/', t: 'Trợ lý giọng nói bằng ESP32 dưới 20 USD' }
  ];

  var recentEl = document.getElementById('y360-recent');
  function fillRecent(posts) {
    if (!recentEl) return;
    recentEl.innerHTML = '';
    posts.slice(0, 6).forEach(function (p) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = ROOT + 'blogs/' + p.href.replace(/^\/+/, '');
      a.textContent = p.t.length > 62 ? p.t.slice(0, 60).replace(/\s+\S*$/, '') + '…' : p.t;
      a.title = p.t;
      li.appendChild(a);
      recentEl.appendChild(li);
    });
    var allLi = document.createElement('li');
    allLi.innerHTML = '<a href="' + ROOT + 'blogs/"><b>Xem tất cả bài viết »</b></a>';
    recentEl.appendChild(allLi);
  }

  var pageBlogLinks = document.querySelectorAll('.blog-list h2 a');
  if (pageBlogLinks.length) {
    var localPosts = Array.prototype.slice.call(pageBlogLinks, 0, 6).map(function (a) {
      return { href: a.getAttribute('href') || '', t: a.textContent.trim() };
    });
    fillRecent(localPosts);
  } else {
    fillRecent(FALLBACK_POSTS);
    if (window.fetch && location.protocol !== 'file:') {
      var here = location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
      fetch(ROOT + 'blogs/index.html').then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
        if (!html) return;
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var links = Array.prototype.slice.call(doc.querySelectorAll('.blog-list h2 a'));
        var out = [];
        links.forEach(function (a) {
          var href = a.getAttribute('href') || '';
          if (out.length >= 6 || !href || here.indexOf('/' + href.replace(/\/$/, '') + '/') >= 0) return;
          out.push({ href: href, t: a.textContent.trim() });
        });
        if (out.length) fillRecent(out);
      }).catch(function () {});
    }
  }

  // Hit counter (persisted per browser)
  var hitsEl = document.getElementById('y360-hits');
  if (hitsEl) {
    var c = (parseInt(lsGet('y360-hits', '0'), 10) || 0) + 1;
    lsSet('y360-hits', c);
    var s = String(c);
    while (s.length < 6) s = '0' + s;
    hitsEl.innerHTML = s.split('').map(function (d) { return '<span>' + d + '</span>'; }).join('');
    var hl = document.getElementById('y360-hits-l');
    if (hl) hl.textContent = 'Bạn đã ghé nhà ' + c + ' lần ♥';
  }

  // ---------- 7. Sparkle Cursor Trail (desktop mouse) ----------
  if (window.matchMedia && matchMedia('(pointer: fine)').matches) {
    var SP = ['✦', '✧', '♥', '♡', '✿'];
    var COL = ['#ff6fa8', '#f783ac', '#c084fc', '#fbbf24', '#60a5fa'];
    var lastT = 0, liveSparks = 0;
    document.addEventListener('pointermove', function (e) {
      if (!sparkOn || e.pointerType !== 'mouse' || e.timeStamp - lastT < 45 || liveSparks > 24) return;
      lastT = e.timeStamp;
      var sp = document.createElement('span');
      sp.className = 'pz-spark';
      sp.textContent = SP[Math.floor(Math.random() * SP.length)];
      sp.style.color = COL[Math.floor(Math.random() * COL.length)];
      sp.style.left = (e.clientX + 7) + 'px';
      sp.style.top = (e.clientY + 7) + 'px';
      sp.style.setProperty('--dx', ((Math.random() - 0.5) * 26) + 'px');
      document.body.appendChild(sp);
      liveSparks++;
      setTimeout(function () { sp.remove(); liveSparks--; }, 800);
    }, { passive: true });
  }
})();
