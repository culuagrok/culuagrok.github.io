/* Retro media player widget (glossy mid-2000s desktop player look) for the blog sidebar.
   Music is synthesized live with Web Audio (music-box timbre) from public-domain Christmas carols,
   so no audio files are hosted. Mounts into #media-player. State survives page changes via sessionStorage;
   if music was playing on the previous page it resumes on the first tap/key press (browsers block autoplay). */
(function () {
  'use strict';
  var host = document.getElementById('media-player');
  if (!host) return;

  var TRACKS = [
    { title: 'Jingle Bells', by: 'J. L. Pierpont, 1857', bpm: 172, tr: 0, jingle: true,
      notes: 'G4:1 E5:1 D5:1 C5:1 G4:3 G4:.5 G4:.5 G4:1 E5:1 D5:1 C5:1 A4:4 A4:1 F5:1 E5:1 D5:1 B4:4 G5:1 G5:1 F5:1 D5:1 E5:4 ' +
             'G4:1 E5:1 D5:1 C5:1 G4:4 G4:1 E5:1 D5:1 C5:1 A4:3 A4:1 A4:1 F5:1 E5:1 D5:1 G5:1 G5:1 G5:1 G5:1 A5:1 G5:1 F5:1 D5:1 C5:4 ' +
             'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 ' +
             'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4 R:2' },
    { title: 'We Wish You a Merry Christmas', by: 'Dân ca Anh', bpm: 168, tr: 12,
      notes: 'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 ' +
             'D4:1 G4:1 G4:1 G4:1 F#4:2 F#4:1 G4:1 F#4:1 E4:1 D4:2 A4:1 B4:1 A4:.5 A4:.5 G4:.5 G4:.5 D5:1 D4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:2 ' +
             'D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3 R:2' },
    { title: 'Silent Night (Đêm thánh vô cùng)', by: 'Franz X. Gruber, 1818', bpm: 150, tr: 12,
      notes: 'G4:3 A4:1 G4:2 E4:6 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 B4:6 C5:4 C5:2 G4:6 A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 ' +
             'A4:4 A4:2 C5:3 B4:1 A4:2 G4:3 A4:1 G4:2 E4:6 D5:4 D5:2 F5:3 D5:1 B4:2 C5:6 E5:6 C5:3 G4:1 E4:2 G4:3 F4:1 D4:2 C4:12 R:4' },
    { title: 'Deck the Halls', by: 'Dân ca xứ Wales', bpm: 160, tr: 12,
      notes: 'G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2 ' +
             'G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2 ' +
             'D4:1.5 E4:.5 F4:1 D4:1 E4:1.5 F4:.5 G4:1 D4:1 E4:.5 F#4:.5 G4:1 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:2 ' +
             'G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 A4:.5 A4:.5 A4:.5 A4:.5 G4:1.5 F4:.5 E4:1 D4:1 C4:2 R:2' }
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

  // ---------- styles ----------
  var css = '' +
  '.mp{--mp-glow:#5fd3ff;font:11px/1.3 Tahoma,Verdana,"Segoe UI",sans-serif;color:#d8ecff;background:linear-gradient(180deg,#3c4c66 0,#1b2436 38%,#0d1320 100%);border:1px solid #0a0f18;border-radius:12px;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 2px 6px rgba(0,0,0,.35);padding:0 0 8px;overflow:hidden;user-select:none}' +
  '.mp-bar{display:flex;align-items:center;justify-content:space-between;padding:4px 8px;background:linear-gradient(#5c7396,#2c3a55);border-bottom:1px solid #0b1220;font-weight:bold;color:#fff;text-shadow:0 1px 0 #000}' +
  '.mp-bar i{font-style:normal;display:inline-flex;gap:3px}.mp-bar i b{display:inline-block;width:12px;height:11px;border-radius:2px;background:linear-gradient(#8fa6c8,#4b5f80);border:1px solid #1b2436}.mp-bar i b:last-child{background:linear-gradient(#ff8a7a,#c0392b)}' +
  '.mp-logo{display:inline-block;width:13px;height:13px;margin-right:5px;vertical-align:-2px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0 2px,#ffd24a 3px,#f08c00 70%);box-shadow:0 0 4px #ffb300}' +
  '.mp-screen{position:relative;margin:7px 7px 5px;height:86px;border-radius:6px;background:#000;border:1px solid #000;box-shadow:inset 0 0 0 1px #33415a,0 0 8px rgba(95,211,255,.25);overflow:hidden}' +
  '.mp-screen canvas{display:block;width:100%;height:100%}' +
  '.mp-now{position:absolute;left:0;right:0;bottom:0;padding:2px 6px;background:linear-gradient(transparent,rgba(0,0,0,.75));white-space:nowrap;overflow:hidden;color:#bff3ff;font-size:10.5px}' +
  '.mp-now span{display:inline-block;padding-left:100%;animation:mpmq 12s linear infinite}@keyframes mpmq{to{transform:translateX(-100%)}}' +
  '.mp-seek{margin:0 8px;display:flex;align-items:center;gap:6px;font-variant-numeric:tabular-nums;color:#9fc6e8;font-size:10px}' +
  '.mp input[type=range]{-webkit-appearance:none;appearance:none;flex:1;min-width:0;height:6px;border-radius:3px;background:linear-gradient(90deg,var(--mp-glow) var(--p,0%),#2a3448 var(--p,0%));border:1px solid #05080e;outline-offset:3px;cursor:pointer;margin:0}' +
  '.mp input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#9fdcff 45%,#2d7fc1);border:1px solid #0b2a44;box-shadow:0 0 4px var(--mp-glow)}' +
  '.mp input[type=range]::-moz-range-thumb{width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#9fdcff 45%,#2d7fc1);border:1px solid #0b2a44}' +
  '.mp-ctrl{display:flex;align-items:center;gap:5px;padding:8px 8px 4px}' +
  '.mp button{font:inherit;color:#e6f4ff;cursor:pointer;border:1px solid #05080e;background:radial-gradient(circle at 50% 20%,#6f84a6,#2a3854 60%,#151d2d);box-shadow:inset 0 1px 0 rgba(255,255,255,.35);border-radius:50%;width:24px;height:24px;padding:0;display:inline-grid;place-items:center;font-size:10px}' +
  '.mp button:hover{box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 0 6px var(--mp-glow)}' +
  '.mp button.mp-play{width:38px;height:38px;font-size:15px;background:radial-gradient(circle at 50% 22%,#d9f6ff 0,#5cc3ff 30%,#1767b5 70%,#0b3466);border-color:#04213f;text-shadow:0 1px 1px #023;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 0 8px rgba(95,211,255,.6)}' +
  '.mp-vol{display:flex;align-items:center;gap:4px;margin-left:auto;width:66px}' +
  '.mp-vol button{width:20px;height:20px;border-radius:4px;flex:none}' +
  '.mp-list{list-style:none;margin:4px 7px 0;padding:3px;max-height:96px;overflow:auto;background:#05080f;border:1px solid #000;border-radius:5px;counter-reset:mp}' +
  '.mp-list li{counter-increment:mp;padding:2px 5px;border-radius:3px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#9fb6cf}' +
  '.mp-list li::before{content:counter(mp) ". ";color:#5f7a99}' +
  '.mp-list li:hover{background:#13233a;color:#fff}.mp-list li.on{color:#7df9ff;background:#0f2a44}.mp-list li.on::before{content:"\\25B6  "}' +
  '.mp-hint{margin:5px 8px 0;color:#ffd27d;font-size:10.5px;min-height:0}.mp-hint:empty{display:none}' +
  '.mp-cr{margin:4px 8px 0;color:#6f8aa8;font-size:9.5px}' +
  '@media (prefers-reduced-motion:reduce){.mp-now span{animation:none;padding-left:0}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  host.innerHTML =
    '<div class="mp" role="region" aria-label="Trình phát nhạc">' +
    '<div class="mp-bar"><span><span class="mp-logo" aria-hidden="true"></span>Media Player</span><i aria-hidden="true"><b></b><b></b><b></b></i></div>' +
    '<div class="mp-screen"><canvas width="440" height="172"></canvas><div class="mp-now"><span>Sẵn sàng ♪ Bấm ▶ để nghe nhạc Noel</span></div></div>' +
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
    '<p class="mp-cr">Nhạc Noel cổ điển (public domain), tổng hợp bằng Web Audio.</p>' +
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

  // ---------- state ----------
  var KEY = 'mp-state', saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  var cur = (saved.i >= 0 && saved.i < TRACKS.length) ? saved.i : 0;
  var offset = Math.max(0, Math.min(saved.pos || 0, TRACKS[cur].len)); // position while paused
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
    analyser = ctx.createAnalyser(); analyser.fftSize = 128; analyser.smoothingTimeConstant = 0.75;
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
    var rel = Math.max(0.45, d * 1.9), end = t + rel + 0.05;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + rel);
    g.connect(master);
    [[f, 'triangle', 1], [f * 2, 'sine', 0.22], [f * 3.01, 'sine', 0.06], [f / 2, 'sine', 0.35]].forEach(function (p) {
      var o = ctx.createOscillator(), og = ctx.createGain();
      o.type = p[1]; o.frequency.value = p[0]; og.gain.value = p[2];
      o.connect(og); og.connect(g); o.start(t); o.stop(end); voice(o, end);
    });
  }
  function jingle(t) {
    var s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; hp.type = 'highpass'; hp.frequency.value = 7000;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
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

  // ---------- visualizer ----------
  var bins = new Uint8Array(64), hue = 190, phase = 0;
  function draw() {
    var W = cv.width, H = cv.height;
    g2.fillStyle = 'rgba(0,0,0,0.35)'; g2.fillRect(0, 0, W, H);
    phase += 0.02;
    if (playing && analyser) {
      analyser.getByteFrequencyData(bins);
      var n = 28, bw = W / n;
      hue = (hue + 0.4) % 360;
      for (var i = 0; i < n; i++) {
        var v = bins[Math.min(63, 2 + Math.floor(i * 1.6))] / 255, h = Math.max(2, v * (H - 30));
        var gr = g2.createLinearGradient(0, H - 26, 0, H - 26 - h);
        gr.addColorStop(0, 'hsl(' + ((hue + i * 6) % 360) + ',90%,45%)');
        gr.addColorStop(1, 'hsl(' + ((hue + i * 6 + 60) % 360) + ',100%,75%)');
        g2.fillStyle = gr;
        g2.fillRect(i * bw + 2, H - 26 - h, bw - 4, h);
        g2.fillStyle = 'rgba(255,255,255,.85)';
        g2.fillRect(i * bw + 2, H - 30 - h, bw - 4, 2);
      }
    } else {
      g2.strokeStyle = 'rgba(95,211,255,.8)'; g2.lineWidth = 2; g2.beginPath();
      for (var x = 0; x <= W; x += 6) {
        var y = H / 2 - 10 + Math.sin(x / 26 + phase * 3) * 10 * Math.sin(phase);
        x ? g2.lineTo(x, y) : g2.moveTo(x, y);
      }
      g2.stroke();
    }
    if (playing) progress();
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  // ---------- controls ----------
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

  // Resume music from the previous page after the first user gesture.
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
