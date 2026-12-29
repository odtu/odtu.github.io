// Publications page: search box, two lists and the bars of the years
(function () {
  var q = document.getElementById('pub-q'), kind = document.getElementById('pub-kind'), pi = document.getElementById('pub-pi'),
      items = document.querySelectorAll('#pub-all .pub'), years = document.querySelectorAll('#pub-all .year'), bars = document.querySelectorAll('#pub-years button'), only = '';
  // Search word by word, without accents: "gol 2024" also finds Göl's papers of 2024
  function plain(s) { return s.toLowerCase().replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  items.forEach(function (el) { el.words = plain(el.dataset.text + ' ' + el.dataset.year); });
  function run() {
    var text = plain(q.value).split(/\s+/).filter(Boolean), shown = 0;
    items.forEach(function (el) {
      el.hidden = !((!only || el.dataset.year === only) && (!kind.value || el.dataset.kind === kind.value) &&
        (!pi.value || el.dataset.pis.split('|').indexOf(pi.value) > -1) &&
        text.every(function (t) { return el.words.indexOf(t) > -1; }));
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
