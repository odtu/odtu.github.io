// The page source holds "user [at] domain"; here it becomes a mail link
document.querySelectorAll('a.pmail').forEach(function (a) {
  var e = a.dataset.u + '@' + a.dataset.d;
  a.href = 'mailto:' + e;
  a.textContent = e;
});
