// The menu, the topics that open by their address, the search of the papers and the mail links
(function () {
  const $ = s => document.querySelector(s), links = [...document.querySelectorAll('#links a[href*="#"]')];

  // The page source holds "user [at] domain"; here it becomes a mail link
  document.querySelectorAll('a.pmail').forEach(a => {
    a.textContent = a.dataset.u + '@' + a.dataset.d;
    a.href = 'mailto:' + a.textContent;
  });
  if (!$('#grid')) { return; }

  // The menu shows the part that is on the screen
  let now = -2;
  const parts = links.map(a => document.getElementById(a.hash.slice(1)));
  const mark = () => {
    const edge = $('#bar').offsetHeight + innerHeight * .3;
    let i = -1;
    parts.forEach((p, j) => { if (p.getBoundingClientRect().top < edge) { i = j; } });
    if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) { i = parts.length - 1; }
    if (i === now) { return; }
    now = i;
    links.forEach((a, j) => a.classList.toggle('on', j === i));
    const nav = $('#links');
    if (i >= 0 && nav.scrollWidth > nav.clientWidth) { nav.scrollTo({ left: links[i].offsetLeft - nav.offsetLeft - 40 }); }
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
  $('#bar .logo').addEventListener('click', e => {
    e.preventDefault();
    history.replaceState(null, '', location.pathname);
    scrollTo(0, 0);
  });

  // An address such as /#pcb-motors opens that topic
  const open = () => {
    const el = location.hash && document.getElementById(location.hash.slice(1));
    if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView(); }
  };
  addEventListener('hashchange', open);
  open();

  document.querySelectorAll('.btn.all').forEach(b => b.addEventListener('click', () => {
    b.previousElementSibling.classList.remove('short');
    b.remove();
  }));

  // Search in the papers: "gol" also finds "Göl"
  const plain = s => s.toLocaleLowerCase('en').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0131/g, 'i');
  const papers = [...document.querySelectorAll('#papers li')].map(el => ({ el, text: plain(el.textContent) }));
  const q = $('#q'), count = $('#count'), more = $('#more');
  let shown = 8;
  const list = () => {
    const words = plain(q.value).split(/\s+/).filter(Boolean);
    let n = 0;
    papers.forEach(p => {
      const hit = words.every(w => p.text.includes(w));
      if (hit) { n++; }
      p.el.classList.toggle('on', hit && n <= shown);
    });
    count.textContent = n ? n + ' ' + count.dataset.word : count.dataset.none;
    more.hidden = n <= shown;
  };
  q.addEventListener('input', () => { shown = 8; list(); });
  more.addEventListener('click', () => { shown += 30; list(); });
  list();
}());
