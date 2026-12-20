/* Christmas effects for the blog: falling snow, Santa's sleigh flying across the page dropping gifts.
   Click a gift to open it. Toggle with the snowflake button (bottom-left); choice is remembered.
   Respects prefers-reduced-motion (off by default then). */
(function () {
  'use strict';
  var KEY = 'xmas-fx', GKEY = 'xmas-gifts';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pref = null;
  try { pref = localStorage.getItem(KEY); } catch (e) {}
  var on = pref ? pref === 'on' : !reduce;

  var css = '' +
  '.xm-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:40}' +
  '.xm-santa{position:fixed;left:0;top:0;width:260px;height:96px;pointer-events:none;z-index:45;will-change:transform;filter:drop-shadow(0 3px 3px rgba(0,0,0,.25))}' +
  '.xm-santa svg{width:100%;height:100%;overflow:visible}' +
  '.xm-santa .leg-a{animation:xmleg .32s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}' +
  '.xm-santa .leg-b{animation:xmleg .32s ease-in-out infinite alternate-reverse;transform-box:fill-box;transform-origin:50% 0}' +
  '@keyframes xmleg{from{transform:rotate(28deg)}to{transform:rotate(-28deg)}}' +
  '.xm-santa .nose{animation:xmnose 1s steps(2) infinite}@keyframes xmnose{50%{fill:#ff9a9a}}' +
  '.xm-trail{position:fixed;width:6px;height:6px;border-radius:50%;background:#fff6a8;box-shadow:0 0 8px 2px #ffe066;pointer-events:none;z-index:44;animation:xmtr .9s ease-out forwards}' +
  '@keyframes xmtr{to{opacity:0;transform:translateY(14px) scale(.2)}}' +
  '.xm-gift{position:fixed;left:0;top:0;z-index:46;width:34px;height:34px;padding:0;border:0;background:none;cursor:pointer;font-size:28px;line-height:34px;text-align:center;filter:drop-shadow(0 2px 2px rgba(0,0,0,.3));transition:opacity .6s}' +
  '.xm-gift:hover,.xm-gift:focus-visible{filter:drop-shadow(0 0 6px #ffd43b)}' +
  '.xm-gift.landed{animation:xmwob 1.6s ease-in-out infinite}@keyframes xmwob{0%,100%{rotate:0deg}25%{rotate:-8deg}75%{rotate:8deg}}' +
  '.xm-pop{position:fixed;z-index:47;transform:translate(-50%,-100%);background:#fff;color:#b5174f;border:2px solid #ff8fc0;border-radius:14px;padding:6px 12px;font:bold 13px/1.35 "Trebuchet MS",Verdana,sans-serif;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.18);pointer-events:none;animation:xmpop 2.6s ease-out forwards}' +
  '@keyframes xmpop{0%{opacity:0;margin-top:8px}12%{opacity:1;margin-top:0}80%{opacity:1}100%{opacity:0;margin-top:-18px}}' +
  '.xm-toggle{position:fixed;left:12px;bottom:12px;z-index:50;display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;border:1px solid rgba(0,0,0,.15);background:rgba(255,255,255,.92);color:#1b3d6d;font:bold 12px/1 Verdana,Tahoma,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15)}' +
  '.xm-toggle:hover{background:#fff}' +
  '@media print{.xm-snow,.xm-santa,.xm-gift,.xm-toggle,.xm-pop,.xm-trail{display:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- gift counter ----------
  function gifts() { try { return parseInt(localStorage.getItem(GKEY), 10) || 0; } catch (e) { return 0; } }
  function showGifts() {
    var n = gifts();
    Array.prototype.forEach.call(document.querySelectorAll('[data-gift-count]'), function (el) { el.textContent = n; });
  }
  showGifts();

  // ---------- toggle ----------
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'xm-toggle';
  document.body.appendChild(btn);
  function label() {
    btn.innerHTML = on ? '&#10052; Tắt tuyết' : '&#10052; Bật tuyết &amp; ông già Noel';
    btn.setAttribute('aria-pressed', String(on));
  }
  function setXmasOn(next) {
    on = !!next;
    label();
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
    on ? start() : end();
    try { window.dispatchEvent(new CustomEvent('y360-xmas-change', { detail: { on: on } })); } catch (e) {}
  }
  btn.addEventListener('click', function () { setXmasOn(!on); });
  label();
  window.y360Xmas = { isOn: function () { return on; }, setOn: setXmasOn };

  // ---------- snow ----------
  var cv, c2, flakes = [], W = 0, H = 0, dpr = 1, raf = 0, last = 0;
  function size() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    c2.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.round(Math.min(140, Math.max(40, W * H / 11000)));
    while (flakes.length < want) flakes.push(flake(true));
    flakes.length = want;
  }
  function flake(anywhere) {
    var r = Math.random() * 2.6 + 0.8;
    return { x: Math.random() * W, y: anywhere ? Math.random() * H : -10, r: r, vy: 18 + r * 14 + Math.random() * 10, sw: Math.random() * 1.5 + 0.5, ph: Math.random() * 6.28, a: 0.55 + Math.random() * 0.4 };
  }
  function frame(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    c2.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.ph += dt * f.sw; f.y += f.vy * dt; f.x += Math.sin(f.ph) * 18 * dt;
      if (f.y > H + 6) { flakes[i] = flake(false); continue; }
      c2.globalAlpha = f.a;
      c2.beginPath(); c2.arc(f.x, f.y, f.r, 0, 6.283); c2.fillStyle = '#fff'; c2.fill();
      if (f.r > 2.4) { c2.globalAlpha = f.a * 0.25; c2.beginPath(); c2.arc(f.x, f.y, f.r * 2.2, 0, 6.283); c2.fill(); }
    }
    c2.globalAlpha = 1;
    santaStep(ts);
    raf = requestAnimationFrame(frame);
  }

  // ---------- santa ----------
  var SANTA = '<svg viewBox="0 0 260 96" aria-hidden="true">' +
    '<defs><g id="xm-deer">' +
      '<path class="leg-a" d="M-10 8 l-3 16" stroke="#6b4226" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="leg-b" d="M12 8 l3 16" stroke="#6b4226" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="0" cy="2" rx="19" ry="9" fill="#a0672f"/>' +
      '<ellipse cx="0" cy="6" rx="11" ry="4" fill="#d9a066"/>' +
      '<path class="leg-b" d="M-14 6 l-4 15" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="leg-a" d="M15 6 l5 15" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M-19 0 q-6 -4 -5 -9" stroke="#a0672f" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M14 -2 q6 -8 10 -14" stroke="#a0672f" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="28" cy="-17" rx="8" ry="5.5" fill="#a0672f" transform="rotate(15 28 -17)"/>' +
      '<path d="M24 -21 q-4 -10 -10 -12 M20 -26 l-6 -1 M26 -22 q2 -11 -2 -16 M25 -32 l4 -3" stroke="#5a3a1a" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="29" cy="-19" r="1.3" fill="#222"/>' +
      '<path d="M20 -16 l-4 -3" stroke="#7a4f24" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M8 -6 q8 4 14 -6" stroke="#c92a2a" stroke-width="3" fill="none"/>' +
      '<circle cx="12" cy="-3" r="1.8" fill="#ffd43b"/>' +
    '</g></defs>' +
    '<path d="M86 56 Q140 40 176 50 M86 56 Q170 34 236 46" stroke="#7a4f24" stroke-width="1.5" fill="none"/>' +
    '<use href="#xm-deer" x="168" y="56"/>' +
    '<use href="#xm-deer" x="224" y="46"/><circle class="nose" cx="259" cy="29" r="3.4" fill="#ff2d2d"/>' +
    '<ellipse cx="30" cy="44" rx="17" ry="15" fill="#9c5b2e"/><rect x="22" y="24" width="12" height="10" rx="1.5" fill="#4dabf7"/><path d="M28 24 v10 M22 29 h12" stroke="#ffd43b" stroke-width="2"/>' +
    '<rect x="34" y="27" width="9" height="8" rx="1.5" fill="#f783ac"/>' +
    '<ellipse cx="58" cy="44" rx="14" ry="14" fill="#e03131"/><rect x="45" y="47" width="27" height="4" fill="#212529"/><rect x="56" y="46" width="5" height="6" fill="#ffd43b"/>' +
    '<path d="M66 40 q12 2 22 14" stroke="#e03131" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="88" cy="55" r="3.5" fill="#fff"/>' +
    '<circle cx="62" cy="25" r="9" fill="#ffd8b8"/><circle cx="66" cy="24" r="1.3" fill="#222"/><circle cx="69" cy="27" r="2.2" fill="#ffa8a8"/>' +
    '<path d="M54 26 q2 14 12 12 q8 -2 9 -10 q-6 3 -12 1 q-5 -1 -9 -3z" fill="#fff"/>' +
    '<path d="M52 20 q6 -16 20 -10 q-2 4 -2 6 q-8 -3 -18 4z" fill="#e03131"/><path d="M51 21 q10 -6 21 -4" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="73" cy="10" r="3.6" fill="#fff"/>' +
    '<path d="M6 52 h80 q12 0 14 -20 l8 0 q-2 34 -26 36 h-70 q-8 0 -6 -16z" fill="#c92a2a"/>' +
    '<path d="M14 58 h66" stroke="#ffd43b" stroke-width="2.5"/>' +
    '<path d="M4 80 h92 q16 0 18 -14" stroke="#f2c14e" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
    '<path d="M24 68 v12 M72 68 v12" stroke="#f2c14e" stroke-width="3"/>' +
    '</svg>';
  var santa = null, flight = null, nextFlight = 0;
  var GIFTS = ['🎁', '🎁', '🎁', '🧸', '🍬', '⭐', '🎀'];
  var WISHES = ['Chúc bạn Giáng Sinh an lành! 🎄', 'Ho ho ho! Merry Christmas 🎅', 'Năm mới code không bug ✨', 'Chúc deploy lần nào cũng xanh ✅',
    'Quà nè: một ngày không họp 🎁', 'Chúc PR được duyệt ngay lần đầu 💌', 'Tặng bạn một cốc ca cao nóng ☕', 'Chúc bạn luôn vui như hồi 9x 💖',
    'Một túi kẹo ngọt cho bạn 🍬', 'Điều ước của bạn sẽ thành sự thật ⭐'];

  function santaStep(ts) {
    if (!flight) {
      if (ts >= nextFlight) launch(ts);
      return;
    }
    var p = (ts - flight.t0) / flight.dur;
    if (p >= 1) { santa.style.display = 'none'; flight = null; nextFlight = ts + 30000 + Math.random() * 20000; return; }
    var x = -280 + p * (W + 560);
    var y = flight.y + Math.sin(p * Math.PI * 3) * 18;
    santa.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + (Math.cos(p * Math.PI * 3) * -3) + 'deg)';
    if (Math.random() < 0.35) trail(x + 10, y + 78);
    while (flight.drops.length && p >= flight.drops[0]) { flight.drops.shift(); drop(x + 30, y + 30); }
  }
  function launch(ts) {
    if (!santa) { santa = document.createElement('div'); santa.className = 'xm-santa'; santa.innerHTML = SANTA; document.body.appendChild(santa); }
    var drops = [], n = W < 600 ? 2 : 3 + Math.floor(Math.random() * 2);
    for (var i = 0; i < n; i++) drops.push(0.2 + (i + Math.random() * 0.8) * (0.62 / n));
    flight = { t0: ts, dur: Math.max(9000, W * 11), y: 40 + Math.random() * Math.min(120, H * 0.15), drops: drops };
    santa.style.display = 'block';
  }
  var trails = 0;
  function trail(x, y) {
    if (trails > 30) return;
    var s = document.createElement('span'); s.className = 'xm-trail';
    s.style.left = x + 'px'; s.style.top = y + 'px';
    document.body.appendChild(s); trails++;
    setTimeout(function () { s.remove(); trails--; }, 900);
  }
  var live = [];
  function drop(x, y) {
    if (x < 10 || x > W - 40 || live.length > 8) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'xm-gift';
    b.textContent = GIFTS[Math.floor(Math.random() * GIFTS.length)];
    b.setAttribute('aria-label', 'Mở quà Noel');
    document.body.appendChild(b);
    var g = { el: b, x: x, y: y, vy: 0, vx: (Math.random() - 0.5) * 30, rot: 0, floor: H - 44 - Math.random() * 16, landed: false, dead: false };
    live.push(g);
    b.addEventListener('click', function () { open(g); });
    fall(g);
  }
  function fall(g) {
    var lt = 0;
    function f(ts) {
      if (g.dead) return;
      var dt = Math.min(0.05, (ts - (lt || ts)) / 1000); lt = ts;
      g.vy += 520 * dt; g.y += g.vy * dt; g.x += g.vx * dt; g.rot += g.vx * dt * 2;
      if (g.y >= g.floor) {
        g.y = g.floor;
        if (g.vy > 140) { g.vy *= -0.35; g.vx *= 0.6; } else { g.landed = true; }
      }
      g.el.style.transform = 'translate(' + g.x + 'px,' + g.y + 'px) rotate(' + g.rot + 'deg)';
      if (!g.landed) requestAnimationFrame(f);
      else {
        g.el.style.transform = 'translate(' + g.x + 'px,' + g.y + 'px)';
        g.el.classList.add('landed');
        g.timeout = setTimeout(function () { vanish(g); }, 15000);
      }
    }
    requestAnimationFrame(f);
  }
  function vanish(g) {
    if (g.dead) return;
    g.dead = true; clearTimeout(g.timeout);
    g.el.style.opacity = '0';
    setTimeout(function () { g.el.remove(); }, 650);
    live = live.filter(function (o) { return o !== g; });
  }
  function open(g) {
    if (g.dead) return;
    var n = gifts() + 1;
    try { localStorage.setItem(GKEY, String(n)); } catch (e) {}
    showGifts();
    var pop = document.createElement('div');
    pop.className = 'xm-pop'; pop.setAttribute('role', 'status');
    pop.textContent = WISHES[Math.floor(Math.random() * WISHES.length)];
    var px = Math.min(Math.max(g.x + 17, 120), W - 120);
    pop.style.left = px + 'px'; pop.style.top = (g.y - 6) + 'px';
    document.body.appendChild(pop);
    setTimeout(function () { pop.remove(); }, 2700);
    vanish(g);
  }

  function start() {
    if (!cv) {
      cv = document.createElement('canvas'); cv.className = 'xm-snow'; cv.setAttribute('aria-hidden', 'true');
      c2 = cv.getContext('2d');
      window.addEventListener('resize', function () { if (cv.isConnected) size(); });
    }
    document.body.appendChild(cv);
    size();
    last = 0; nextFlight = performance.now() + 3500;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function end() {
    cancelAnimationFrame(raf);
    if (cv) cv.remove();
    if (santa) santa.style.display = 'none';
    flight = null;
    live.slice().forEach(vanish);
  }
  if (on) start();
})();
