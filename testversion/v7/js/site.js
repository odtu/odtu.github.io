// E-mail addresses are written with "[at]" in the page, this turns them into links
document.querySelectorAll('a.pmail').forEach(function (a) {
  var e = a.dataset.u + '@' + a.dataset.d;
  a.href = 'mailto:' + e;
  a.textContent = e;
});
// Menu button on small screens
(function () {
  var b = document.getElementById('menu'), bar = document.querySelector('.bar');
  b.addEventListener('click', function () { b.setAttribute('aria-expanded', bar.classList.toggle('open')); });
}());
// Photos on the home page: the arrows move by one photo, and start over at the end
document.querySelectorAll('.slider').forEach(function (s) {
  var list = s.querySelector('ul');
  s.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () {
      var w = list.clientWidth, n = list.children.length, i = Math.round(list.scrollLeft / w) + Number(b.dataset.step);
      list.scrollTo({ left: ((i + n) % n) * w });
    });
  });
});
