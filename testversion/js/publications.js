// Publications page: search box, two lists and the bars of the years
(function () {
  var q = document.getElementById('pub-q'), kind = document.getElementById('pub-kind'), pi = document.getElementById('pub-pi'),
      items = document.querySelectorAll('#pub-all .pub'), years = document.querySelectorAll('#pub-all .year'), bars = document.querySelectorAll('#pub-years button'), only = '';
  function run() {
    var text = q.value.trim().toLowerCase(), shown = 0;
    items.forEach(function (el) {
      el.hidden = !((!only || el.dataset.year === only) && (!kind.value || el.dataset.kind === kind.value) &&
        (!pi.value || el.dataset.pis.split('|').indexOf(pi.value) > -1) &&
        (!text || el.dataset.text.indexOf(text) > -1));
      if (!el.hidden) { shown++; }
    });
    years.forEach(function (y) { y.hidden = !y.querySelector('.pub:not([hidden])'); });
    document.getElementById('pub-count').textContent = document.documentElement.lang === 'tr' ? items.length + ' yayından ' + shown + ' tanesi' : shown + ' of ' + items.length + ' papers';
  }
  [q, kind, pi].forEach(function (el) { el.addEventListener('input', run); });
  bars.forEach(function (b) {
    b.addEventListener('click', function () {
      only = only === b.dataset.year ? '' : b.dataset.year;
      bars.forEach(function (o) { o.setAttribute('aria-pressed', o.dataset.year === only); });
      run();
    });
  });
  run();
}());
