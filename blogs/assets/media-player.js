/* Retro glossy Y2K Media Player widget (Công Chúa Bong Bóng edition) for the Yahoo! 360° sidebar.
   Synthesizes dreamy music-box audio live via Web Audio (original + public-domain melodies).
   Mounts into #media-player. Playback state persists across pages via sessionStorage. */
(function () {
  'use strict';
  var host = document.getElementById('media-player');
  if (!host) return;

  var TRACKS = [
    {
      title: 'Giấc Mơ Bong Bóng (Music Box)',
      by: 'Giai điệu hộp nhạc 360°',
      bpm: 112,
      tr: 0,
      notes:
        'E5:1 G5:1 C6:2 B5:1 G5:1 E5:2 D5:1 F5:1 A5:2 G5:1 E5:1 C5:2 ' +
        'A4:1 C5:1 E5:1 G5:1 F5:2 E5:1 D5:1 E5:1 G5:1 B5:1 A5:1 G5:4 ' +
        'E5:1 G5:1 C6:1 D6:1 E6:2 D6:1 C6:1 A5:1 C6:1 B5:1 A5:1 G5:2 E5:2 ' +
        'F5:1 A5:1 G5:1 F5:1 E5:1 G5:1 F5:1 D5:1 C5:1 E5:1 G5:1 B5:1 C6:4 R:2'
    },
    {
      title: 'Canon in D (Hộp nhạc 2008)',
      by: 'Johann Pachelbel, 1680',
      bpm: 116,
      tr: 0,
      notes:
        'F#5:2 E5:2 D5:2 C#5:2 B4:2 A4:2 B4:2 C#5:2 ' +
        'D5:1 F#5:1 A5:1 G5:1 F#5:1 D5:1 F#5:1 E5:1 D5:1 B4:1 D5:1 A5:1 G5:1 B5:1 A5:1 G5:1 ' +
        'F#5:1 D5:1 E5:1 C#5:1 D5:1 F#5:1 A5:1 A4:1 B4:1 G4:1 A4:1 F#4:1 D4:1 D5:1 D5:1 C#5:1 ' +
        'D5:2 F#5:2 A5:2 G5:2 F#5:2 D5:2 E5:2 C#5:2 D5:4 R:2'
    },
    {
      title: 'Jingle Bells',
      by: 'J. L. Pierpont, 1857',
      bpm: 172,
      tr: 0,
      jingle: true,
      notes:
        'G4:1 E5:1 D5:1 C5:1 G4:3 G4:.5 G4:.5 G4:1 E5:1 D5:1 C5:1 A4:4 A4:1 F5:1 E5:1 D5:1 B4:4 G5:1 G5:1 F5:1 D5:1 E5:4 ' +
        'G4:1 E5:1 D5:1 C5:1 G4:4 G4:1 E5:1 D5:1 C5:1 A4:3 A4:1 A4:1 F5:1 E5:1 D5:1 G5:1 G5:1 G5:1 G5:1 A5:1 G5:1 F5:1 D5:1 C5:4 ' +
        'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 ' +
        'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4 R:2'
    },
    {
      title: 'Silent Night (Đêm thánh vô cùng)',
      by: 'Franz X. Gruber, 1818',
      bpm: 150,
      tr: 12,
      notes:
        'G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 B4:6 C5:4 C5:2 G4:6 A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 ' +
        'A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 F5:3 D5:1 B4:2 C5:6 E5:6 C5:3 G4:1 E4:2 G4:3 F4:1 D4:2 C4:12 R:4'
    },
    {
      title: 'We Wish You a Merry Christmas',
      by: 'Dân ca Anh',
      bpm: 168,
      tr: 12,
      notes:
        'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 ' +
        'D4:1 G4:1 G4:1 G4:1 F#4:2 F#4:1 G4:1 F#4:1 E4:1 D4:2 A4:1 B4:1 A4:.5 A4:.5 G4:.5 G4:.5 D5:1 D4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 ' +
        'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3 R:2'
    }
  ];

  var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  TRACKS.forEach(function (tk) {
    var t = 0, spb = 60 / tk.bpm, ev = [];
    tk.notes.trim().split(/\s+/).forEach(function (tok) {
      var p = tok.split(':'), d = parseFloat(p[1]) * spb, m = /^([A-G])(#?)(\d)$/.exec(p[0]);
      if (m) {
        var midi = (parseInt(m[3], 10) + 1) * 12 + SEMI[m[1]] + (m[2] ? 1 : 0) + tk.tr;
        ev.push({ t: t, d: d, f: 440 * Math.pow(2, (midi - 69) / 12), beat: Math.abs((t / spb) % 1) < 1e-6 });
      }
      t += d;
    });
    tk.ev = ev; tk.len = t;
  });

  var css = '' +
  '.mp{--mp-glow:#ff99cc;--mp-glow2:#a5d8ff;font:11px/1.3 Tahoma,Verdana,"Segoe UI",sans-serif;color:#ffe6f5;background:linear-gradient(180deg,#5b2852 0%,#2d1536 46%,#1b0d24 100%);border:1.5px solid #e87db4;border-radius:14px;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 4px 14px rgba(155,22,82,.25);padding:0 0 8px;overflow:hidden;user-select:none}' +
  'html[data-y360-skin="xanh"] .mp{--mp-glow:#5fd3ff;--mp-glow2:#a5f3fc;color:#d8ecff;background:linear-gradient(180deg,#3c4c66 0,#1b2436 45%,#0d1320 100%);border-color:#6db9ff}' +
  '.mp-bar{display:flex;align-items:center;justify-content:space-between;padding:4px 9px;background:linear-gradient(180deg,rgba(255,190,224,.45),rgba(170,66,134,.35));border-bottom:1px solid rgba(255,255,255,.18);font-weight:700;color:#fff;text-shadow:0 1px 1px rgba(0,0,0,.5)}' +
  '.mp-bar i{font-style:normal;display:inline-flex;gap:3px}.mp-bar i b{display:inline-block;width:10px;height:10px;border-radius:50%;background:linear-gradient(#ffd6eb,#e87db4);border:1px solid rgba(255,255,255,.6)}.mp-bar i b:last-child{background:linear-gradient(#ffa8b8,#e11d48)}' +
  '.mp-logo{display:inline-block;width:12px;height:12px;margin-right:5px;vertical-align:-2px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0 2px,#ff99cc 4px,#e64980 75%);box-shadow:0 0 6px var(--mp-glow)}' +
  '.mp-screen{position:relative;margin:7px 7px 6px;height:82px;border-radius:9px;background:radial-gradient(ellipse at 50% 0%,#2e1439,#11071a);border:1px solid rgba(255,180,220,.35);box-shadow:inset 0 0 12px rgba(255,120,190,.2);overflow:hidden}' +
  '.mp-screen canvas{display:block;width:100%;height:100%}' +
  '.mp-now{position:absolute;left:0;right:0;bottom:0;padding:2px 7px;background:linear-gradient(transparent,rgba(16,6,24,.85));white-space:nowrap;overflow:hidden;color:#ffd6f0;font-size:10.5px}' +
  '.mp-now span{display:inline-block;padding-left:100%;animation:mpmq 14s linear infinite}@keyframes mpmq{to{transform:translateX(-100%)}}' +
  '.mp-seek{margin:0 8px;display:flex;align-items:center;gap:6px;font-variant-numeric:tabular-nums;color:#f3c4e3;font-size:10px}' +
  '.mp input[type=range]{-webkit-appearance:none;appearance:none;flex:1;min-width:0;height:6px;border-radius:999px;background:linear-gradient(90deg,var(--mp-glow) var(--p,0%),rgba(255,255,255,.16) var(--p,0%));border:1px solid rgba(255,255,255,.18);outline-offset:3px;cursor:pointer;margin:0}' +
  '.mp input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#ffc2e2 45%,#e64980);border:1px solid #fff;box-shadow:0 0 6px var(--mp-glow)}' +
  '.mp input[type=range]::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#ffc2e2 45%,#e64980);border:1px solid #fff}' +
  '.mp-ctrl{display:flex;align-items:center;gap:4px;padding:7px 6px 4px}' +
  '.mp button{font:inherit;color:#fff;cursor:pointer;border:1px solid rgba(255,255,255,.35);background:radial-gradient(circle at 50% 20%,#a85592,#4f2152 62%,#2b1033);box-shadow:inset 0 1px 0 rgba(255,255,255,.4);border-radius:50%;width:22px;height:22px;padding:0;display:inline-grid;place-items:center;font-size:10px;flex:none;transition:transform .12s,box-shadow .12s}' +
  '.mp button:hover{transform:scale(1.06);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 0 8px var(--mp-glow)}' +
  '.mp button.mp-play{width:34px;height:34px;font-size:13px;background:radial-gradient(circle at 50% 22%,#fff0f8 0,#ff99cc 30%,#e64980 70%,#a61e4d);border-color:#ffd6eb;text-shadow:0 1px 2px rgba(80,0,40,.6);box-shadow:inset 0 1px 0 rgba(255,255,255,.75),0 0 12px rgba(255,153,204,.65)}' +
  '.mp-vol{display:flex;align-items:center;gap:3px;margin-left:auto;width:58px;min-width:0}' +
  '.mp-vol button{width:20px;height:20px;border-radius:6px;flex:none}' +
  '.mp-list{list-style:none;margin:5px 7px 0;padding:3px;max-height:106px;overflow:auto;background:rgba(12,4,20,.65);border:1px solid rgba(255,180,220,.25);border-radius:8px;counter-reset:mp;scrollbar-width:thin}' +
  '.mp-list li{counter-increment:mp;padding:3px 6px;border-radius:5px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#e6c2de;font-size:11px}' +
  '.mp-list li::before{content:counter(mp) ". ";color:#b880ad}' +
  '.mp-list li:hover{background:rgba(255,153,204,.18);color:#fff}.mp-list li.on{color:#ffd6f0;background:rgba(230,73,128,.35);font-weight:700}.mp-list li.on::before{content:"\\25B6  ";color:#ff99cc}' +
  '.mp-hint{margin:5px 8px 0;color:#ffe082;font-size:10.5px;min-height:0}.mp-hint:empty{display:none}' +
  '.mp-cr{margin:4px 8px 0;color:#c99cc0;font-size:9.5px;text-align:center}' +
  '@media (prefers-reduced-motion:reduce){.mp-now span{animation:none;padding-left:0}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  host.innerHTML =
    '<div class="mp" role="region" aria-label="Trình phát nhạc 360°">' +
    '<div class="mp-bar"><span><span class="mp-logo" aria-hidden="true"></span>360° Music Box</span><i aria-hidden="true"><b></b><b></b><b></b></i></div>' +
    '<div class="mp-screen"><canvas width="440" height="164"></canvas><div class="mp-now"><span>♪ Sẵn sàng · Bấm ▶ để nghe nhạc hộp nhạc 360°</span></div></div>' +
    '<div class="mp-seek"><span class="mp-t">0:00</span><input type="range" class="mp-pos" min="0" max="1000" value="0" aria-label="Tua bài hát"><span class="mp-d">0:00</span></div>' +
    '<div class="mp-ctrl">' +
      '<button type="button" class="mp-stop" title="Dừng" aria-label="Dừng">&#9632;</button>' +
      '<button type="button" class="mp-prev" title="Bài trước" aria-label="Bài trước">&#9198;</button>' +
      '<button type="button" class="mp-play" title="Phát" aria-label="Phát">&#9654;</button>' +
      '<button type="button" class="mp-next" title="Bài sau" aria-label="Bài sau">&#9197;</button>' +
      '<span class="mp-vol"><button type="button" class="mp-mute" title="Tắt tiếng" aria-label="Tắt tiếng">&#128266;</button><input type="range" class="mp-volr" min="0" max="100" value="70" aria-label="Âm lượng"></span>' +
    '</div>' +
    '<ol class="mp-list"></ol>' +
    '<p class="mp-hint" aria-live="polite"></p>' +
    '<p class="mp-cr">Hộp nhạc Web Audio · tự phát tiếp khi chuyển trang ♪</p>' +
    '</div>';

  function $(s) { return host.querySelector(s); }
  var cv = $('canvas'), g2 = cv.getContext('2d'), nowEl = $('.mp-now span'), playBtn = $('.mp-play'),
      pos = $('.mp-pos'), tEl = $('.mp-t'), dEl = $('.mp-d'), volr = $('.mp-volr'), muteBtn = $('.mp-mute'),
      list = $('.mp-list'), hint = $('.mp-hint');

  TRACKS.forEach(function (tk, i) {
    var li = document.createElement('li');
    li.textContent = tk.title;
    li.title = tk.title + ' — ' + tk.by;
    li.tabIndex = 0;
    li.addEventListener('click', function () { select(i, 0); play(); });
    li.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i, 0); play(); } });
    list.appendChild(li);
  });

  var KEY = 'mp-state', saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  var cur = (saved.i >= 0 && saved.i < TRACKS.length) ? saved.i : 0;
  var offset = Math.max(0, Math.min(saved.pos || 0, TRACKS[cur].len));
  var vol = typeof saved.vol === 'number' ? saved.vol : 0.7, muted = !!saved.muted;
  var playing = false, ctx = null, master, analyser, noiseBuf, startAt = 0, nextIdx = 0, timer = null, voices = [];

  function fmt(s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify({ i: cur, pos: position(), playing: playing, vol: vol, muted: muted })); } catch (e) {}
  }
  function position() { return playing && ctx ? Math.min(TRACKS[cur].len, ctx.currentTime - startAt) : offset; }

  function ensure() {
    if (ctx) return true;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { hint.textContent = 'Trình duyệt không hỗ trợ Web Audio.'; return false; }
    ctx = new AC();
    master = ctx.createGain();
    var comp = ctx.createDynamicsCompressor();
    analyser = ctx.createAnalyser(); analyser.fftSize = 128; analyser.smoothingTimeConstant = 0.78;
    master.connect(comp); comp.connect(analyser); analyser.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate);
    var ch = noiseBuf.getChannelData(0);
    for (var i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    applyVol();
    return true;
  }
  function applyVol() {
    if (master) master.gain.setTargetAtTime(muted ? 0 : vol * 0.9, ctx.currentTime, 0.02);
    volr.value = Math.round(vol * 100);
    volr.style.setProperty('--p', (muted ? 0 : vol * 100) + '%');
    muteBtn.innerHTML = muted || vol === 0 ? '&#128263;' : '&#128266;';
    muteBtn.setAttribute('aria-label', muted ? 'Bật tiếng' : 'Tắt tiếng');
  }

  function voice(node, end) { voices.push({ n: node, end: end }); }
  function note(f, t, d) {
    var rel = Math.max(0.55, d * 2.1), end = t + rel + 0.05;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.30, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + rel);
    g.connect(master);
    [[f, 'triangle', 1], [f * 2, 'sine', 0.24], [f * 3.01, 'sine', 0.06], [f / 2, 'sine', 0.30]].forEach(function (p) {
      var o = ctx.createOscillator(), og = ctx.createGain();
      o.type = p[1]; o.frequency.value = p[0]; og.gain.value = p[2];
      o.connect(og); og.connect(g); o.start(t); o.stop(end); voice(o, end);
    });
  }
  function jingle(t) {
    var s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; hp.type = 'highpass'; hp.frequency.value = 7000;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    s.connect(hp); hp.connect(g); g.connect(master); s.start(t); s.stop(t + 0.16); voice(s, t + 0.16);
  }
  function silence() {
    voices.forEach(function (v) { try { v.n.stop(); } catch (e) {} });
    voices = [];
  }

  function tick() {
    if (!playing) return;
    var tk = TRACKS[cur], now = ctx.currentTime, ahead = now + 0.15;
    while (nextIdx < tk.ev.length && startAt + tk.ev[nextIdx].t < ahead) {
      var e = tk.ev[nextIdx++], at = Math.max(now, startAt + e.t);
      note(e.f, at, e.d);
      if (tk.jingle && e.beat) jingle(at);
    }
    voices = voices.filter(function (v) { return v.end > now; });
    if (now - startAt >= tk.len) { select((cur + 1) % TRACKS.length, 0); startFrom(0); }
  }
  function startFrom(p) {
    silence();
    var tk = TRACKS[cur];
    startAt = ctx.currentTime + 0.05 - p;
    nextIdx = 0;
    while (nextIdx < tk.ev.length && tk.ev[nextIdx].t < p - 1e-6) nextIdx++;
  }
  function play() {
    if (!ensure()) return;
    hint.textContent = '';
    if (ctx.state === 'suspended') ctx.resume();
    if (!playing) {
      playing = true;
      startFrom(offset >= TRACKS[cur].len ? 0 : offset);
      timer = setInterval(tick, 25);
      tick();
    }
    ui(); save();
  }
  function pause() {
    if (!playing) return;
    offset = position(); playing = false; clearInterval(timer); silence(); ui(); save();
  }
  function stop() { pause(); offset = 0; ui(); save(); }
  function select(i, p) {
    var was = playing;
    if (was) { clearInterval(timer); silence(); playing = false; }
    cur = i; offset = p || 0;
    if (was) { playing = true; startFrom(offset); timer = setInterval(tick, 25); }
    ui(); save();
  }

  function ui() {
    var tk = TRACKS[cur];
    playBtn.innerHTML = playing ? '&#10074;&#10074;' : '&#9654;';
    playBtn.setAttribute('aria-label', playing ? 'Tạm dừng' : 'Phát');
    playBtn.title = playing ? 'Tạm dừng' : 'Phát';
    var label = (playing ? '♪ Đang phát: ' : (offset > 0 ? '❚❚ Tạm dừng: ' : '♪ Sẵn sàng: ')) + tk.title + ' — ' + tk.by;
    if (nowEl.textContent !== label) nowEl.textContent = label;
    Array.prototype.forEach.call(list.children, function (li, i) { li.classList.toggle('on', i === cur); });
    dEl.textContent = fmt(tk.len);
    progress();
  }
  function progress() {
    var tk = TRACKS[cur], p = position();
    tEl.textContent = fmt(p);
    if (!seeking) { pos.value = Math.round(p / tk.len * 1000); }
    pos.style.setProperty('--p', (pos.value / 10) + '%');
  }

  // Dreamy pastel equalizer + floating mini bubbles inside visualizer
  var bins = new Uint8Array(64), hue = 315, phase = 0;
  var vizBub = [];
  for (var k = 0; k < 10; k++) {
    vizBub.push({ x: Math.random() * 440, y: Math.random() * 140, r: 4 + Math.random() * 7, vy: 0.35 + Math.random() * 0.55 });
  }
  function draw() {
    var W = cv.width, H = cv.height;
    g2.fillStyle = 'rgba(20, 8, 30, 0.34)';
    g2.fillRect(0, 0, W, H);
    phase += 0.022;

    // Mini glossy bubbles drifting in background
    for (var b = 0; b < vizBub.length; b++) {
      var bb = vizBub[b];
      bb.y -= playing ? bb.vy * 1.7 : bb.vy * 0.6;
      bb.x += Math.sin(phase + b) * 0.35;
      if (bb.y < -12) { bb.y = H + 10; bb.x = Math.random() * W; }
      g2.beginPath();
      g2.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2);
      g2.strokeStyle = 'rgba(255, 192, 230, 0.45)';
      g2.lineWidth = 1.4;
      g2.stroke();
      g2.beginPath();
      g2.arc(bb.x - bb.r * 0.3, bb.y - bb.r * 0.3, bb.r * 0.25, 0, Math.PI * 2);
      g2.fillStyle = 'rgba(255, 255, 255, 0.65)';
      g2.fill();
    }

    if (playing && analyser) {
      analyser.getByteFrequencyData(bins);
      var n = 26, bw = W / n;
      hue = (hue + 0.35) % 360;
      for (var i = 0; i < n; i++) {
        var v = bins[Math.min(63, 2 + Math.floor(i * 1.6))] / 255, h = Math.max(3, v * (H - 32));
        var gr = g2.createLinearGradient(0, H - 24, 0, H - 24 - h);
        gr.addColorStop(0, 'hsl(' + ((320 + i * 4 + hue * 0.15) % 360) + ', 92%, 62%)');
        gr.addColorStop(1, 'hsl(' + ((200 + i * 4) % 360) + ', 95%, 82%)');
        g2.fillStyle = gr;
        g2.fillRect(i * bw + 3, H - 24 - h, bw - 6, h);
        g2.fillStyle = 'rgba(255,255,255,.9)';
        g2.fillRect(i * bw + 3, H - 28 - h, bw - 6, 2.5);
      }
    } else {
      g2.strokeStyle = 'rgba(255, 168, 218, 0.85)';
      g2.lineWidth = 2.5;
      g2.beginPath();
      for (var x = 0; x <= W; x += 6) {
        var y = H / 2 - 8 + Math.sin(x / 26 + phase * 2.6) * 11 * Math.sin(phase);
        x ? g2.lineTo(x, y) : g2.moveTo(x, y);
      }
      g2.stroke();
    }
    if (playing) progress();
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  var seeking = false;
  playBtn.addEventListener('click', function () { playing ? pause() : play(); });
  $('.mp-stop').addEventListener('click', stop);
  $('.mp-prev').addEventListener('click', function () { select(position() > 3 ? cur : (cur + TRACKS.length - 1) % TRACKS.length, 0); });
  $('.mp-next').addEventListener('click', function () { select((cur + 1) % TRACKS.length, 0); });
  pos.addEventListener('input', function () { seeking = true; pos.style.setProperty('--p', (pos.value / 10) + '%'); tEl.textContent = fmt(pos.value / 1000 * TRACKS[cur].len); });
  pos.addEventListener('change', function () {
    seeking = false;
    var p = pos.value / 1000 * TRACKS[cur].len;
    if (playing) startFrom(p); else offset = p;
    ui(); save();
  });
  volr.addEventListener('input', function () { vol = volr.value / 100; muted = false; if (ctx) applyVol(); else { volr.style.setProperty('--p', volr.value + '%'); } save(); });
  muteBtn.addEventListener('click', function () { muted = !muted; if (ctx) applyVol(); else { volr.style.setProperty('--p', (muted ? 0 : vol * 100) + '%'); muteBtn.innerHTML = muted ? '&#128263;' : '&#128266;'; } save(); });
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', function () { if (document.hidden) save(); });

  volr.value = Math.round(vol * 100);
  volr.style.setProperty('--p', (muted ? 0 : vol * 100) + '%');
  if (muted) muteBtn.innerHTML = '&#128263;';
  ui();

  if (saved.playing) {
    hint.textContent = '♪ Chạm hoặc bấm phím bất kỳ để nghe tiếp “' + TRACKS[cur].title + '”';
    var resume = function (e) {
      if (e && e.target && e.target.closest && e.target.closest('.mp')) { cleanup(); return; }
      cleanup(); if (!playing) play();
    };
    var cleanup = function () {
      document.removeEventListener('pointerdown', resume, true);
      document.removeEventListener('keydown', resume, true);
    };
    document.addEventListener('pointerdown', resume, true);
    document.addEventListener('keydown', resume, true);
  }

  window.blogMediaPlayer = { play: play, pause: pause, stop: stop, select: select, tracks: TRACKS };
})();
