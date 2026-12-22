// Lab photo on the home page: pointing at a bench opens its topic. Content is in _data/lab.yml.
(function () {
  const lab = document.getElementById('lab');
  const pan = lab.querySelector('.lab-pan'), view = lab.querySelector('.lab-view');
  const areas = [...lab.querySelectorAll('.lab-areas polygon')], lights = [...lab.querySelectorAll('.lab-light')];
  const topics = [...lab.querySelectorAll('.lab-topic')], cards = topics.map(t => t.querySelector('.lab-card'));
  const clamp = (x, a, b) => Math.min(Math.max(x, a), b);
  let on = -1, timer = 0, touch = false;
  lab.classList.add('is-live');

  // Pins and cards stand outside the photo, so they are placed again whenever the photo moves
  function place() {
    const box = lab.getBoundingClientRect(), W = box.width, H = box.height;
    areas.forEach((area, i) => {
      const m = area.getScreenCTM(), [x, y] = area.dataset.pin.split(',').map(Number), a = area.getBoundingClientRect();
      const px = m.a * x + m.e - box.left, py = m.d * y + m.f - box.top;
      topics[i].style.setProperty('--x', px + 'px'); topics[i].style.setProperty('--y', py + 'px');
      if (W < 768 || W < H) { cards[i].style.left = cards[i].style.top = ''; return; }   // the style sheet puts it at the bottom
      const w = cards[i].offsetWidth, h = cards[i].offsetHeight, right = a.right - box.left + 18;
      const left = right + w < W - 20 ? right : a.left - box.left - w - 18;
      cards[i].style.left = clamp(left, 20, W - w - 20) + 'px';
      cards[i].style.top = clamp(py - h / 2, 76, Math.max(76, H - h - 30)) + 'px';
      cards[i].style.transformOrigin = left === right ? 'left center' : 'right center';
    });
  }
  function open(i) {
    clearTimeout(timer);
    if (i === on) { return; }
    on = i; lab.classList.toggle('is-open', i >= 0);
    lights.forEach((l, j) => l.classList.toggle('is-on', j === i));
    topics.forEach((t, j) => t.classList.toggle('is-on', j === i));
    if (i < 0) { view.style.transform = ''; return; }
    // Lean in a little, around the bench, so it stays under the mouse
    const a = areas[i].getBoundingClientRect(), v = view.parentNode.getBoundingClientRect(), s = 1.1;
    view.style.transform = `translate(${(a.left + a.width / 2 - v.left) * (1 - s)}px, ${(a.top + a.height / 2 - v.top) * (1 - s)}px) scale(${s})`;
  }
  // A short wait lets the mouse cross a neighbour on its way to the open card
  const later = (i, ms) => { clearTimeout(timer); timer = setTimeout(() => open(i), ms); };
  const follow = (el, i) => {
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { later(i, on < 0 ? 40 : 140); } });
    el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { later(-1, 260); } });
  };
  areas.forEach((area, i) => {
    follow(area, i);
    area.addEventListener('click', e => {
      if (touch) { open(i); }
      else if (e.ctrlKey || e.metaKey) { window.open(topics[i].href); }
      else { location.href = topics[i].href; }
    });
  });
  topics.forEach((t, i) => {
    follow(t, i);
    t.addEventListener('focus', () => { if (t.matches(':focus-visible')) { open(i); } });
    t.addEventListener('blur', () => { if (!touch) { later(-1, 0); } });
    // On a touch screen the first tap on a name opens the card, a tap on the card follows the link
    t.addEventListener('click', e => { if (touch && !cards[i].contains(e.target)) { e.preventDefault(); open(i); } });
  });
  lab.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }, true);
  pan.addEventListener('click', e => { if (touch && !areas.includes(e.target)) { open(-1); } });
  pan.addEventListener('scroll', place, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape') { open(-1); } });
  // Coming back with the browser's Back button shows the whole photo again
  addEventListener('pageshow', () => open(-1));
  const start = () => { pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) * .36; place(); };
  new ResizeObserver(start).observe(lab);
  addEventListener('load', start);
  setTimeout(() => lab.classList.add('is-ready'), 100);
}());
