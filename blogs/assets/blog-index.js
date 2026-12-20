/* Live search & topic filter pills for blogs/index.html */
(function () {
  'use strict';
  var input = document.getElementById('blog-search');
  var list = document.querySelector('.blog-list');
  var pills = Array.prototype.slice.call(document.querySelectorAll('.blog-filter-pills button[data-cat]'));
  var status = document.getElementById('blog-filter-status');
  if (!input || !list) return;

  var items = Array.prototype.slice.call(list.querySelectorAll('li'));
  // Sync post count pills & append "Đọc tiếp »" link under each entry
  Array.prototype.forEach.call(document.querySelectorAll('.blog-count-pill'), function (el) {
    el.textContent = items.length + ' bài viết';
  });
  items.forEach(function (li) {
    var a = li.querySelector('h2 a');
    if (!a || li.querySelector('.more')) return;
    var more = document.createElement('p');
    more.className = 'more';
    var link = document.createElement('a');
    link.href = a.getAttribute('href');
    link.textContent = 'Đọc tiếp »';
    link.setAttribute('aria-label', 'Đọc tiếp: ' + a.textContent);
    more.appendChild(link);
    li.appendChild(more);
  });
  var CATS = {
    ai: /\b(llm|ai|agent|claude|gemini|grok|opus|chatgpt|codex|deepseek|ocr|vlm|clef|jev|openrouter|grpo|rl)\b/i,
    sys: /\b(linux|assembly|nasm|rust|zig|go|json|\.net|c#|docker|microvm|ipc|cache|git|forge|license|gpl|mit|api|zed)\b/i,
    hw: /\b(chip|silicon|pcb|esp32|hardware|phần cứng|verilog|gds|fab|pomodoro|arduino|voice|mạch)\b/i
  };

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }

  var indexed = items.map(function (li) {
    var raw = li.textContent || '';
    return {
      el: li,
      text: norm(raw),
      cats: {
        ai: CATS.ai.test(raw),
        sys: CATS.sys.test(raw),
        hw: CATS.hw.test(raw)
      }
    };
  });

  var activeCat = 'all';

  function render() {
    var q = norm(input.value.trim());
    var shown = 0;
    indexed.forEach(function (it) {
      var matchCat = activeCat === 'all' || !!it.cats[activeCat];
      var matchQ = !q || it.text.indexOf(q) >= 0;
      var ok = matchCat && matchQ;
      it.el.hidden = !ok;
      if (ok) shown++;
    });
    if (status) {
      status.textContent = (q || activeCat !== 'all') ? ('Hiển thị ' + shown + ' / ' + indexed.length + ' bài') : '';
    }
  }

  pills.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeCat = btn.getAttribute('data-cat') || 'all';
      pills.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      render();
    });
  });

  input.addEventListener('input', render);

  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
        e.preventDefault();
        input.focus();
      }
    } else if (e.key === 'Escape' && document.activeElement === input) {
      input.value = '';
      render();
      input.blur();
    }
  });
})();
