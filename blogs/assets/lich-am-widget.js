/* Mounts Ho Ngoc Duc's amlich-hnd.js month table (small size) into the sidebar.
   Day clicks show details in #lich-info instead of alert(). Prev/next links use ?mm=&yy= on this page. */
(function () {
  'use strict';
  var box = document.getElementById('lich-am');
  if (!box || typeof printSelectedMonth !== 'function') return;
  var info = document.getElementById('lich-info');

  setOutputSize('small');
  box.innerHTML = printSelectedMonth();

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  function show(lunar, sd, sm, sy, isToday) {
    if (!info) return;
    var jd = lunar.jd;
    var day = getDayString(lunar, sd, sm, sy).split(' -+- ');
    info.innerHTML =
      '<strong>' + (isToday ? 'Hôm nay: ' : '') + esc(day[0]) + '</strong><br>' +
      'Âm lịch: ' + esc(day[1] || '') + (lunar.leap ? ' (nhuận)' : '') + '<br>' +
      esc(getDayName(lunar)) + '<br>' +
      'Giờ đầu ngày: ' + esc(getCanHour0(jd) + ' ' + CHI[0]) + '<br>' +
      'Tiết: ' + esc(TIETKHI[getSunLongitude(jd + 1, 7.0)]) + '<br>' +
      'Giờ hoàng đạo: ' + esc(getGioHoangDao(jd).replace(/\s*\n\s*/g, ' '));
  }

  window.alertDayInfo = function (dd, mm, yy, leap, jd, sday, smonth, syear) {
    show(new LunarDate(dd, mm, yy, leap, jd), sday, smonth, syear, false);
  };
  // Month title used to open the author's old site; jump back to the current month instead.
  window.showMonthSelect = function () { window.location.href = window.location.pathname; };

  var now = new Date();
  var d = now.getDate(), m = now.getMonth() + 1, y = now.getFullYear();
  var lToday = getLunarDate(d, m, y);
  show(lToday, d, m, y, true);

  var cc = document.getElementById('lich-can-chi');
  if (cc) cc.textContent = 'Năm ' + getYearCanChi(lToday.year);

  var top = document.getElementById('y-today');
  if (top) {
    var parts = getDayString(lToday, d, m, y).split(' -+- ');
    top.innerHTML = '<b>' + esc(parts[0]) + '</b> · ' + esc((parts[1] || '') + ' âm lịch');
  }
})();
