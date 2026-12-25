// The living map: a small METU campus with its own electricity grid, drawn on one canvas.
// It is the menu of the site. Every page shows it and the camera flies to the place of that page.
// Places and their links: _data/places.yml. Coordinates: x runs right-down, y left-down, z up, in tiles.
(function () {
  var canvas = document.getElementById('world');
  if (!canvas) { return; }
  var g = canvas.getContext('2d'), box = canvas.parentNode, home = document.body.dataset.place === 'home';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var K = Math.sqrt(3) / 2, TAU = Math.PI * 2;
  var clamp = function (v, a, b) { return Math.min(Math.max(v, a), b); };
  var U = function (x, y) { return (x - y) * K; }, V = function (x, y, z) { return (x + y) / 2 - (z || 0); };

  // Middle of each place, height of its label, radius for clicks, width of the view when the camera is there
  var PLACES = {
    'renewable-energy': [-2, -16, 5.2, 4.5, 17], 'high-voltage': [-4.5, -7.5, 4.6, 3, 13], 'power-electronics': [5.4, -8, 2.6, 3, 11],
    'electrical-machines': [2, 0, 4.4, 4, 12], 'power-quality': [-8, 3, 4.6, 3, 11], 'smart-grids': [14.2, -5.5, 3, 4, 14],
    projects: [13.6, -13.5, 6.6, 3, 13], publications: [-9, 11, 4, 2.6, 10], team: [0, 11, 3.2, 3.6, 13], about: [-11.5, -4.5, 4.7, 2.6, 11],
    software: [6.4, 10.4, 4, 2.3, 10], industry: [14, 2, 3.2, 3.2, 12], news: [14.8, 10.6, 4.3, 2.6, 11], photos: [22.5, 2, 1, 4, 16], contactus: [9.6, 17, 3, 2.2, 12]
  };

  // Buildings of the real campus that are not links: middle, height of the name, radius, name
  var TR = document.documentElement.lang === 'tr';
  var SIGHTS = [
    [-17.4, 11.4, 4.4, 4.4, TR ? 'ODTÜ Kütüphanesi' : 'METU Library'], [-22.7, 2.7, 5.4, 3.6, TR ? 'Rektörlük' : 'Rectorate'],
    [-12.4, 4.4, 7.4, 2.2, TR ? 'Merkez Mühendislik Binası' : 'Central Engineering Building'], [-2.6, 21.6, 4.4, 6.6, TR ? 'Devrim Stadyumu' : 'Devrim Stadium'],
    [-1.65, 4.3, 2.4, 1.9, TR ? 'Ayaslı Araştırma Merkezi' : 'Ayaslı Research Center'], [6.9, -14.3, 2, 2.1, TR ? 'ODTÜ-GÜNAM, güneş enerjisi' : 'ODTÜ-GÜNAM, solar energy'],
    [-12.3, -14.3, 2.2, 2.4, TR ? 'RÜZGEM, rüzgâr enerjisi' : 'RÜZGEM, wind energy'], [21.5, -12, 3, 4.6, 'ODTÜ Teknokent']
  ];

  /* ---------- State of the grid ---------- */
  var keep = {};
  try { keep = JSON.parse(sessionStorage.getItem('grid') || '{}'); } catch (e) { keep = {}; }
  var S = { hour: keep.hour === undefined ? 15.5 : keep.hour, wind: keep.wind === undefined ? 9 : keep.wind, water: .4, auto: keep.auto !== false, run: !still && keep.run !== false, f: 50, solar: 0, blow: 0, load: 0 };
  if (keep.water !== undefined) { S.water = keep.water; }
  var clock = 0, drift = 0, turn = 0, blade = 0, dark = 0, lit = true;

  function physics(dt) {
    if (S.run) { S.hour = (S.hour + dt / 6) % 24; }   // a day lasts about two and a half minutes
    var h = S.hour, sun = Math.max(0, Math.sin((h - 6) / 12 * Math.PI));
    dark = clamp(1 - sun * 3.2, 0, 1);
    S.solar = sun * .3;
    S.blow = S.wind < 3 || S.wind > 25 ? 0 : .42 * Math.min(1, Math.pow(S.wind / 12, 3));
    S.load = .5 + .16 * Math.exp(-Math.pow((h - 19.5) / 2.6, 2)) + .1 * Math.exp(-Math.pow((h - 10) / 3, 2)) - .14 * Math.exp(-Math.pow((h - 3.5) / 3, 2));
    if (S.auto) { S.water = clamp((S.load - S.solar - S.blow) / .7, 0, 1); }
    var extra = S.solar + S.blow + S.water * .7 - S.load;
    if (S.auto && extra > 0) { extra = 0; }           // the batteries take the rest
    var goal = clamp(50 + extra * 7, 46.5, 53);
    S.f = still || !dt ? goal : S.f + (goal - S.f) * Math.min(1, dt * 1.4);
    lit = S.f > 48.5;
    clock += dt; drift += dt * (.2 + S.wind * .06); traffic(dt); turn += dt * .55 * (S.f / 50); blade += dt * (S.blow ? clamp(S.wind, 3, 12) * .22 : 0);
  }

  /* ---------- Drawing tools ---------- */
  var cache = {}, level = -1;
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  var NIGHT = [22, 34, 78];
  function tint(c, k) {   // colour of a surface: k is the shade of the face, the rest is the time of day
    var id = c + k;
    if (!cache[id]) {
      var n = level / 24 * .74;
      cache[id] = 'rgb(' + hex(c).map(function (v, i) { return Math.round(Math.min(255, v * k) * (1 - n) + NIGHT[i] * n * (.55 + v * k / 420)); }).join() + ')';
    }
    return cache[id];
  }
  function path(p) { g.beginPath(); for (var i = 0; i < p.length; i++) { g.lineTo(U(p[i][0], p[i][1]), V(p[i][0], p[i][1], p[i][2])); } }
  function face(p, color) { path(p); g.closePath(); g.fillStyle = color; g.fill(); }
  function wire(p, color, w) { path(p); g.strokeStyle = color; g.lineWidth = w; g.stroke(); }
  function block(x, y, z, w, d, h, c) {
    face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], tint(c, .86));
    face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], tint(c, .68));
    face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], tint(c, 1));
  }
  function oval(x, y, z, r, c) { g.beginPath(); g.ellipse(U(x, y), V(x, y, z), r * 1.2247, r * .7071, 0, 0, TAU); g.fillStyle = c; g.fill(); }
  function drum(x, y, z, r, h, c) {
    oval(x, y, z, r, tint(c, .74));
    g.fillStyle = tint(c, .74); g.fillRect(U(x, y) - r * 1.2247, V(x, y, z + h), r * 2.4494, h);
    oval(x, y, z + h, r, tint(c, 1));
  }
  function ball(x, y, z, r, c) {
    var u = U(x, y), v = V(x, y, z);
    g.beginPath(); g.arc(u, v, r, 0, TAU); g.fillStyle = tint(c, .8); g.fill();
    g.beginPath(); g.arc(u - r * .22, v - r * .25, r * .66, 0, TAU); g.fillStyle = tint(c, 1.08); g.fill();
  }
  function glass(on) { return on && lit && dark > .35 ? '#ffd76a' : tint('#4d7284', 1); }
  // Windows on the two visible walls. side 0: the wall towards y, side 1: the wall towards x
  function windows(side, x, y, z, long, high, cols, rows, seed) {
    for (var i = 0; i < cols; i++) { for (var j = 0; j < rows; j++) {
      var a = (i + .18) * long / cols, b = (i + .82) * long / cols, lo = z + (j + .25) * high / rows, hi = z + (j + .75) * high / rows;
      var on = (i * 7 + j * 5 + (seed || 0)) % 4 !== 0;
      face(side ? [[x, y + a, lo], [x, y + b, lo], [x, y + b, hi], [x, y + a, hi]] : [[x + a, y, lo], [x + b, y, lo], [x + b, y, hi], [x + a, y, hi]], glass(on));
    } }
  }
  function ground(x, y, z, draw) {   // draw flat on the ground plane
    g.save(); g.translate(U(x, y), V(x, y, z)); g.transform(K, .5, -K, .5, 0, 0); draw(); g.restore();
  }
  function wall(x, y, z, draw) {     // draw on a wall that looks towards y; up is minus
    g.save(); g.translate(U(x, y), V(x, y, z)); g.transform(K, .5, 0, 1, 0, 0); draw(); g.restore();
  }

  /* ---------- Things on the map ---------- */
  var things = [];
  function put(x, y, draw) { things.push({ k: x + y, x: x, y: y, draw: draw }); }

  function pine(x, y, s, c) {
    put(x, y, function () {
      var u = U(x, y), v = V(x, y);
      g.fillStyle = 'rgba(10,40,45,.16)'; g.beginPath(); g.ellipse(u + s * .3, v + s * .05, s * .62, s * .26, 0, 0, TAU); g.fill();
      g.fillStyle = tint('#7a5a41', 1); g.fillRect(u - s * .07, v - s * .35, s * .14, s * .38);
      for (var i = 0; i < 3; i++) {
        var w = s * (.56 - i * .13), b = v - s * (.25 + i * .45), t = b - s * .78;
        g.fillStyle = tint(c, 1.05); g.beginPath(); g.moveTo(u - w, b); g.lineTo(u, t); g.lineTo(u, b + w * .28); g.fill();
        g.fillStyle = tint(c, .8); g.beginPath(); g.moveTo(u + w, b); g.lineTo(u, t); g.lineTo(u, b + w * .28); g.fill();
      }
    });
  }
  function turbine(x, y, h, lag) {
    put(x, y, function () {
      var u = U(x, y), v = V(x, y);
      g.fillStyle = tint('#ffffff', .93); g.beginPath(); g.moveTo(u - .17, v); g.lineTo(u + .17, v); g.lineTo(u + .08, v - h); g.lineTo(u - .08, v - h); g.fill();
      for (var i = 0; i < 3; i++) {
        g.save(); g.translate(u, v - h); g.rotate(blade + lag + i * TAU / 3);
        g.beginPath(); g.moveTo(0, -.08); g.quadraticCurveTo(h * .12, -h * .06, h * .5, 0); g.lineTo(0, .1); g.fillStyle = tint('#ffffff', 1); g.fill(); g.restore();
      }
      g.beginPath(); g.arc(u, v - h, .2, 0, TAU); g.fillStyle = tint('#e3262e', 1); g.fill();
    });
  }
  function panel(x, y, w, d, z) {
    face([[x, y, z + .9], [x + w, y, z + .9], [x + w, y + d, z + .2], [x, y + d, z + .2]], tint('#23509a', 1));
    for (var i = 1; i < w; i++) { wire([[x + i, y, z + .9], [x + i, y + d, z + .2]], tint('#8fb4e8', 1), .05); }
    wire([[x, y + d / 2, z + .55], [x + w, y + d / 2, z + .55]], tint('#8fb4e8', 1), .05);
  }

  // Renewable energy: turbines, solar field and dam
  turbine(-6.2, -15.6, 6.4, 0); turbine(-2.6, -19, 7.4, 1); turbine(-1.6, -12.8, 5.8, 2);
  [0, 1, 2].forEach(function (i) { put(2.6, -17 + i * 1.7, function () { panel(.2, -17.4 + i * 1.7, 4.4, 1, 0); }); });
  put(3.5, -21.5, function () {
    face([[-4, -26, .8], [7.6, -26, .8], [7.6, -22.6, .8], [-4, -22.6, .8]], tint('#4aa3c7', 1));
    block(-4, -22.8, 0, 11.8, .9, 1.5, '#d3d7d2');
    if (S.water > .02) {
      for (var i = 0; i < 3; i++) {
        var a = 3.2 + i * 1.3;
        face([[a, -21.9, 1.1], [a + .8, -21.9, 1.1], [a + .8, -21.9 + S.water, 0], [a, -21.9 + S.water, 0]], tint('#e6f6fb', 1));
      }
    }
  });

  // High voltage: two spheres on insulators, with a spark now and then
  function insulator(x, y, h) { for (var i = 0; i < h * 2.4; i++) { drum(x, y, .3 + i / 2.4, i % 2 ? .24 : .4, .2, '#a65a3c'); } }
  put(-4.5, -7.5, function () {
    block(-7, -9.6, 0, 5, 4.2, .3, '#c9ced0');
    insulator(-5.6, -7.6, 2.4); ball(-5.6, -7.6, 3.4, .95, '#e9edf0');
    insulator(-3.4, -7.6, 2.4); ball(-3.4, -7.6, 3.4, .95, '#e3262e');
    var beat = clock % 4;
    if (beat < .5 && !still) {
      var a = [U(-5.6, -7.6) + .85, V(-5.6, -7.6, 3.2)], b = [U(-3.4, -7.6) - .85, V(-3.4, -7.6, 3.5)], s = Math.floor(clock * 6);
      g.beginPath(); g.moveTo(a[0], a[1]);
      for (var i = 1; i < 7; i++) { g.lineTo(a[0] + (b[0] - a[0]) * i / 7, a[1] + (b[1] - a[1]) * i / 7 + Math.sin(s * 12.9 + i * 78.2) * .32); }
      g.lineTo(b[0], b[1]); g.strokeStyle = '#fff'; g.lineWidth = .16; g.stroke();
    }
  });

  // Power electronics: a converter board as large as a building
  put(5.4, -8, function () {
    block(2.6, -10.6, 0, 5.6, 5.2, .35, '#178a5c');
    ground(2.6, -10.6, .35, function () {
      g.strokeStyle = tint('#f0b64a', 1); g.lineWidth = .16;
      [[.5, .5, 1.6, 4.6], [.9, .5, 2.2, 4.2], [4.9, .6, 4.9, 4.7], [4.4, .6, 4.4, 4.7]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[0], l[3] - 1); g.lineTo(l[2] + 1, l[3]); g.stroke(); });
      for (var i = 0; i < 6; i++) { g.beginPath(); g.arc(.5 + i * .92, 4.95, .13, 0, TAU); g.fillStyle = tint('#f0b64a', 1); g.fill(); }
    });
    for (var i = 0; i < 7; i++) { block(3.2 + i * .34, -10.2, .35, .16, 1.7, 1.2, '#aeb7bd'); }
    drum(6.6, -9.6, .35, .55, 1.5, '#2b4e9b'); drum(7.5, -8.3, .35, .55, 1.5, '#2b4e9b');
    block(3.4, -7.8, .35, 1.3, 1.3, .3, '#22282c'); block(5.2, -7.4, .35, .8, .8, .3, '#22282c'); block(6.4, -7, .35, .8, .8, .3, '#22282c');
    var on = Math.floor(clock * 5) % 2;
    ball(3.3, -5.9, .5, .14, on || still ? '#ff4a4a' : '#7a2a2a');
  });

  // Electrical machines: an axial-flux PCB motor with its rotor lifted, coils lit by the three phases
  put(2, 0, function () {
    drum(2, 0, 0, 3.6, .5, '#c9ced0'); drum(2, 0, .5, 3.1, .35, '#1d3f8f');
    ground(2, 0, .86, function () {
      for (var i = 0; i < 12; i++) {
        var now = Math.sin(8 * turn - i * TAU * 2 / 3), a = i * TAU / 12;
        for (var j = 0; j < 3; j++) {
          var half = TAU / 24 * (.88 - j * .26);
          g.beginPath(); g.arc(0, 0, 2.9 - j * .2, a - half, a + half); g.arc(0, 0, 1.3 + j * .2, a + half, a - half, true); g.closePath();
          g.strokeStyle = tint('#d99a2b', 1); g.lineWidth = .1; g.stroke();
          if (now > 0 && lit) { g.globalAlpha = now; g.strokeStyle = '#fff3b8'; g.stroke(); g.globalAlpha = 1; }
        }
      }
    });
    drum(2, 0, .85, .55, 2.1, '#8d979d');
    g.save(); g.globalAlpha = .18; oval(2, 0, .87, 2.8, '#0c2030'); g.restore();
    ground(2, 0, 2.6, function () { g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.arc(0, 0, 1.25, 0, TAU, true); g.fillStyle = tint('#59646b', .8); g.fill(); });
    ground(2, 0, 2.85, function () {
      g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.arc(0, 0, 1.25, 0, TAU, true); g.fillStyle = tint('#aab4ba', 1); g.fill();
      for (var i = 0; i < 16; i++) {
        g.beginPath(); g.arc(0, 0, 2.8, turn + (i - .4) * TAU / 16, turn + (i + .4) * TAU / 16); g.arc(0, 0, 1.55, turn + (i + .4) * TAU / 16, turn + (i - .4) * TAU / 16, true);
        g.fillStyle = tint(i % 2 ? '#e3262e' : '#ffffff', 1); g.fill();
      }
      g.strokeStyle = tint('#aab4ba', .9); g.lineWidth = .3;
      for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(1.4 * Math.cos(turn + i * TAU / 4), 1.4 * Math.sin(turn + i * TAU / 4)); g.stroke(); }
    });
    drum(2, 0, 2.85, .45, .5, '#59646b');
  });

  // Power quality: an oscilloscope that shows the voltage of this grid
  put(-8, 3.4, function () {
    block(-10.8, 2, 0, 5.4, 1.8, 3.9, '#eceff0');
    wall(-10.8, 3.8, 0, function () {
      g.fillStyle = '#0b2b2b'; g.fillRect(.3, -3.5, 3.6, 2.9);
      g.strokeStyle = 'rgba(120,220,180,.25)'; g.lineWidth = .04;
      for (var i = 1; i < 6; i++) { g.beginPath(); g.moveTo(.3 + i * .6, -3.5); g.lineTo(.3 + i * .6, -.6); g.stroke(); }
      g.beginPath(); g.moveTo(.3, -2.05); g.lineTo(3.9, -2.05); g.stroke();
      var bad = clamp(Math.abs(S.f - 50) / 2, 0, 1), tall = clamp((S.f - 46) / 4, .3, 1.15);
      g.beginPath();
      for (var x = 0; x <= 3.6; x += .06) { var a = x * 3.6 * S.f / 50 - clock * 2; g.lineTo(.3 + x, -2.05 - (Math.sin(a) * tall + bad * (.28 * Math.sin(5 * a) + .16 * Math.sin(7 * a)))); }
      g.strokeStyle = bad > .5 ? '#ff7a5c' : '#7dffb0'; g.lineWidth = .11; g.stroke();
      [[4.6, -3], [4.6, -2], [4.6, -1]].forEach(function (k, i) { g.beginPath(); g.arc(k[0], k[1], .28, 0, TAU); g.fillStyle = tint(i ? '#59646b' : '#e3262e', 1); g.fill(); });
    });
  });

  // Smart grids: a neighbourhood with solar roofs, a battery and an electric car
  function house(x, y, c, roof, sun, n) {
    put(x + 1, y + 1, function () {
      var w = 2, d = 1.8, h = 1.2, t = 2.1;
      block(x, y, 0, w, d, h, c);
      face([[x + w, y, h], [x + w, y + d, h], [x + w, y + d / 2, t]], tint(c, .68));
      face([[x, y + d + .12, h - .08], [x + w + .1, y + d + .12, h - .08], [x + w + .1, y + d / 2, t], [x, y + d / 2, t]], tint(roof, .95));
      if (sun) {
        face([[x + .3, y + d - .05, h + .1], [x + w - .3, y + d - .05, h + .1], [x + w - .3, y + d / 2 + .2, t - .18], [x + .3, y + d / 2 + .2, t - .18]], tint('#23509a', 1));
      }
      windows(0, x + .1, y + d, .15, w - .2, .9, 2, 1, n); windows(1, x + w, y + .2, .15, d - .4, .9, 1, 1, n + 1);
    });
  }
  house(11, -9, '#fff4dc', '#c9533c', true, 1); house(14.4, -9.4, '#dcecf2', '#8a4d3b', false, 2); house(17.4, -8.2, '#fff4dc', '#c9533c', true, 3);
  house(11, -5.6, '#dcecf2', '#8a4d3b', true, 5); house(14.4, -5.6, '#ffffff', '#c9533c', true, 6); house(17.6, -4.6, '#ffe3d3', '#8a4d3b', false, 7);
  put(12.6, -1.9, function () { block(11.2, -2.4, 0, 2.6, 1, 1.1, '#ffffff'); wall(11.2, -1.4, 0, function () { g.fillStyle = '#2fae6b'; g.fillRect(.3, -.75, 2 * clamp(.35 + S.solar + S.blow, .1, 1), .42); }); });

  // About: the Tree of Science, the concrete sculpture at the gate of METU
  put(-11.5, -4.5, function () {
    drum(-11.5, -4.5, 0, 2, .18, '#d8dcdd');
    var u = U(-11.5, -4.5), v = V(-11.5, -4.5, .5);
    function shape(du, k) {
      g.beginPath(); g.moveTo(u - .42 + du, v); g.quadraticCurveTo(u - .2 + du, v - .6, u - .3 + du, v - 1.1);
      g.quadraticCurveTo(u - 1.5 + du, v - 1.2, u - 1.75 + du, v - 1.8);
      [[-1.95, 3], [-1.66, 3], [-1.42, 2.1], [-1.12, 2], [-1.14, 2.65], [-.86, 2.65], [-.76, 1.9], [-.17, 1.9], [-.13, 3.05], [.13, 3.05], [.17, 1.9], [.78, 1.9], [.84, 2.3], [1, 2.3], [1.08, 1.95], [1.5, 2.4], [1.85, 3.9], [2.25, 4.1], [2.08, 2.3], [1.5, 1.5]].forEach(function (q) { g.lineTo(u + q[0] + du, v - q[1]); });
      g.quadraticCurveTo(u + 1 + du, v - 1.1, u + .3 + du, v - 1.1); g.quadraticCurveTo(u + .2 + du, v - .6, u + .42 + du, v); g.fillStyle = tint('#c9c5ba', k); g.fill();
    }
    shape(.14, .72); shape(0, 1);
    block(-12.9, -3.4, 0, 3.6, .35, .75, '#c6c3ba');
    wall(-12.9, -3.05, 0, function () { g.beginPath(); g.arc(.5, -.38, .24, 0, TAU); g.fillStyle = tint('#e3262e', 1); g.fill(); g.fillStyle = tint('#39434a', 1); g.font = '700 .5px "Schibsted Grotesk", sans-serif'; g.fillText('METU', .95, -.2); });
  });

  // Projects: a building under a crane
  put(13.4, -13.8, function () {
    for (var i = 0; i < 3; i++) {
      [[11.8, -15.4], [15, -15.4], [11.8, -12.8], [15, -12.8]].forEach(function (c) { block(c[0], c[1], i * 1.3, .25, .25, 1.1, '#d9822b'); });
      block(11.6, -15.6, i * 1.3 + 1.1, 3.9, 3.2, .2, '#d8dcdd');
    }
    var u = U(16.6, -14.4), v = V(16.6, -14.4), a = Math.sin(clock * .25) * .9 + 2.5, r = 5.4;
    g.strokeStyle = tint('#f2b32c', 1); g.lineWidth = .24; g.beginPath(); g.moveTo(u, v); g.lineTo(u, v - 6.4); g.stroke();
    var ex = U(16.6 + r * Math.cos(a), -14.4 + r * Math.sin(a)), ey = V(16.6 + r * Math.cos(a), -14.4 + r * Math.sin(a), 6), bx = u - (ex - u) * .3, by = v - 6 - (ey - v + 6) * .3;
    g.lineWidth = .18; g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.moveTo(bx, by); g.lineTo(u, v - 7); g.lineTo(ex, ey); g.stroke();
    var hx = u + (ex - u) * .75, hy = v - 6 + (ey - v + 6) * .75; g.lineWidth = .05; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx, hy + 2); g.stroke();
    g.fillStyle = tint('#e3262e', 1); g.fillRect(hx - .4, hy + 2, .8, .5);
  });

  // Publications: a pile of books
  put(-9, 11, function () {
    var c = ['#1f6f78', '#e3262e', '#f2b32c', '#2b4e9b', '#ffffff', '#d9822b'], z = 0;
    c.forEach(function (color, i) {
      var h = .5 + (i % 3) * .1, x = -10.9 + (i * 37 % 5) * .14, y = 9.6 + (i * 53 % 4) * .15, w = 3.7 - i * .14, d = 2.7 - i * .1;
      block(x, y, z, w, d, h, color);
      face([[x + w, y + .08, z + .1], [x + w, y + d - .08, z + .1], [x + w, y + d - .08, z + h - .1], [x + w, y + .08, z + h - .1]], tint('#fffdf4', .94));
      z += h;
    });
  });

  // Team: the Electrical and Electronics Engineering buildings with their real plan: A block (an H), B-C block and D block (a T)
  function brick(x, y, w, d, h, n) {
    block(x, y, 0, w, d, h, n > 9 ? '#c8894c' : '#bd6f4b'); var rows = Math.round(h / .72);
    if (d > .5) { windows(1, x + w, y + .1, .12, d - .2, h - .15, Math.max(1, Math.round(d / .62)), rows, n); }
    windows(0, x + .08, y + d, .12, w - .16, h - .15, Math.max(1, Math.round(w / .62)), rows, n + 2);
    block(x - .06, y - .06, h - .04, w + .12, d + .12, .26, '#cbc6ba');
  }
  put(-.6, 10.6, function () {
    brick(-5.2, 8.8, 1.05, 3.3, 2.3, 1); brick(-4.15, 10, .8, .9, 1.7, 2); brick(-3.35, 8.8, 1.15, 3.3, 2.3, 3);
    brick(-1.9, 9, 3.1, 1.9, 2.3, 4); brick(1.5, 8.7, 1, 3.4, 2.3, 5); brick(2.5, 9.7, 1.4, 1.2, 1.6, 6);
    block(-2.2, 10.9, 0, 3.7, .7, .12, '#d8dcdd');
    wall(-.75, 10.92, 0, function () { g.fillStyle = tint('#e3262e', 1); g.fillRect(0, -.85, .8, .85); });
    solar(-1.8, 9.05, 2.9, 1.8, 2.52, 4); solar(-5.1, 8.9, .9, 3.1, 2.52, 6); solar(1.6, 8.8, .8, 3.2, 2.52, 6);
  });

  function solar(x, y, w, d, z, rows) {   // tilted panels on a flat roof
    for (var i = 0; i < rows; i++) { var a = y + (i + .15) * d / rows, b = a + d / rows * .62; face([[x, a, z + .16], [x + w, a, z + .16], [x + w, b, z], [x, b, z]], tint('#23509a', 1)); wire([[x, b, z], [x + w, b, z]], tint('#b9cdea', 1), .035); }
  }

  // Ayaslı Research Center next to the department: a sloping roof full of panels, round at the back
  put(-1.65, 4.3, function () {
    var x0 = -2.6, x1 = -.7, y0 = 2.95, y1 = 5.75, r = (x1 - x0) / 2, edge = [[x0, y1], [x1, y1]], i, a, b;
    function top(y) { return 1.25 + (y - y0) * .27; }
    for (i = 0; i <= 8; i++) { a = -i * Math.PI / 8; edge.push([x0 + r + r * Math.cos(a), y0 + r + r * Math.sin(a)]); }
    for (i = 1; i < 6; i++) { a = edge[i]; b = edge[i + 1]; face([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], top(b[1])], [a[0], a[1], top(a[1])]], tint('#b9bdbd', .72 + i * .03)); }
    face([[x0, y1, 0], [x1, y1, 0], [x1, y1, top(y1)], [x0, y1, top(y1)]], tint('#39434a', 1)); windows(0, x0 + .05, y1, .1, r * 2 - .1, 1.75, 4, 3, 1);
    windows(1, x1, y0 + r + .1, .2, y1 - y0 - r - .2, 1.2, 3, 2, 2);
    face(edge.map(function (q) { return [q[0], q[1], top(q[1])]; }), tint('#59646b', 1));
    for (i = 0; i < 4; i++) { a = 3.55 + i * .53; b = a + .44; face([[x0 + .15, a, top(a) + .02], [x1 - .15, a, top(a) + .02], [x1 - .15, b, top(b) + .02], [x0 + .15, b, top(b) + .02]], tint('#23509a', 1)); }
    for (i = 1; i < 6; i++) { a = x0 + .15 + i * .267; wire([[a, 3.55, top(3.55) + .02], [a, 5.58, top(5.58) + .02]], tint('#8fb4e8', 1), .03); }
  });

  // GÜNAM beside the solar field
  put(6.9, -14.3, function () {
    block(5.9, -16.2, 0, 2, 3.8, 1.7, '#e6e4dc'); windows(0, 6, -12.4, .15, 1.8, 1.5, 3, 2, 1); windows(1, 7.9, -16.1, .15, 3.6, 1.5, 6, 2, 2); solar(6.05, -16, 1.7, 3.4, 1.72, 6);
  });

  // RÜZGEM near the turbines: dark stone and a white porch
  put(-12.3, -14.3, function () {
    block(-14, -15.4, 0, 3.4, 2.2, 1.7, '#8d8389'); windows(1, -10.6, -15.2, .2, 1.8, 1.4, 3, 2, 1); windows(0, -13.8, -13.2, .5, 1, 1, 2, 1, 2); windows(0, -11.7, -13.2, .5, 1, 1, 2, 1, 3);
    block(-12.75, -13.2, .75, 1, .5, .16, '#ffffff'); face([[-12.6, -13.19, 0], [-11.9, -13.19, 0], [-11.9, -13.19, .72], [-12.6, -13.19, .72]], glass(true));
  });

  // Teknokent, the science park: the Gallium block behind, the Twins in front
  put(21.5, -12, function () {
    block(18.6, -15.6, 0, 2.4, 2.6, 1.7, '#e0d6b8'); windows(0, 18.7, -13, .5, 2.2, .9, 3, 1, 1); block(21.2, -15.8, 0, 2.6, 2.8, 2.4, '#e0d6b8');
    windows(0, 21.3, -13, .1, 2.4, .8, 5, 1, 2); windows(0, 21.3, -13, 1, 2.4, 1.2, 4, 2, 4); windows(1, 23.8, -15.7, .4, 2.6, 1.9, 2, 2, 3);
    [18.8, 20.6, 22.4].forEach(function (x, i) { brick(x, -11.2, 1.1, 2.6, 1.6, 10 + i); if (i < 2) { brick(x + 1.1, -10.3, .7, .8, 1.3, 13); } });
  });

  // The library: closed concrete walls, narrow windows and a round stair tower
  put(-17.4, 11.4, function () {
    var c = '#cfcabd';
    block(-20.4, 9.6, 0, 4.6, 3.2, 3.4, c);
    windows(1, -15.8, 9.8, .3, 2.8, 2.9, 5, 3, 1);
    for (var i = 0; i < 4; i++) { block(-20.4 + i * 1.45, 12.8, 0, .28, .28, 3.55, c); }
    windows(0, -20.1, 12.8, .1, 1.1, 3.2, 1, 4, 2); windows(0, -16.9, 12.8, .1, .9, 3.2, 1, 4, 3); windows(0, -18.5, 12.8, .05, 1.1, .7, 2, 1, 4);
    drum(-17.6, 13, 0, .55, 3.9, '#bdb8ab');
    block(-15.7, 10.6, 0, 2.6, 2.2, 1.1, c); windows(0, -15.6, 12.8, .05, 2.4, 1, 4, 1, 1);
  });

  // The rectorate: towers that step down
  put(-22.7, 2.7, function () {
    [[-24.6, .9, 1.7, 1.7, 4.6], [-22.8, 1.3, 1.6, 1.6, 3.5], [-24.4, 3, 1.7, 1.5, 2.6], [-22.4, 3.3, 1.6, 1.4, 1.7]].forEach(function (b, i) {
      block(b[0], b[1], 0, b[2], b[3], b[4], '#dfe3e0'); var n = Math.round(b[4] / .75);
      windows(0, b[0] + .1, b[1] + b[3], .1, b[2] - .2, b[4] - .2, 2, n, i); windows(1, b[0] + b[2], b[1] + .1, .1, b[3] - .2, b[4] - .2, 2, n, i + 2);
    });
  });

  // The Central Engineering Building, the tower everyone uses to find the way
  put(-12.4, 4.4, function () {
    block(-13.9, 3.2, 0, 3, 2.5, .5, '#c9ced0'); block(-13.4, 3.5, .5, 2, 1.9, 6.3, '#b4b2b0');
    windows(0, -13.4, 5.4, .6, 2, 6.1, 4, 9, 1); windows(1, -11.4, 3.5, .6, 1.9, 6.1, 4, 9, 3); block(-12.9, 3.9, 6.8, 1, 1, .35, '#a09d9b');
  });

  // Devrim Stadium: the letters on the stand belong to it since 1968
  put(-2.6, 21.6, function () {
    var u = U(-2.6, 21.6), v = V(-2.6, 21.6), A = 4.5, B = 2.3, from = Math.PI * 1.03, to = Math.PI * 1.97, i;
    g.fillStyle = tint('#b9684a', 1); g.beginPath(); g.ellipse(u, v, A, B, 0, 0, TAU); g.fill();
    g.fillStyle = tint('#6fb765', 1); g.beginPath(); g.ellipse(u, v, A - .75, B - .5, 0, 0, TAU); g.fill();
    g.strokeStyle = tint('#ffffff', 1); g.lineWidth = .05; g.beginPath(); g.ellipse(u, v, A - .38, B - .25, 0, 0, TAU); g.moveTo(u, v - B + .5); g.lineTo(u, v + B - .5); g.stroke();
    for (i = 7; i >= 0; i--) {
      var a = A + .1 + i * .2, b = B + .1 + i * .13, z = i * .2;
      g.beginPath(); g.ellipse(u, v - z - .2, a + .2, b + .13, 0, from, to); g.ellipse(u, v - z - .2, a, b, 0, to, from, true); g.fillStyle = tint('#c2bdb0', 1); g.fill();
      g.beginPath(); g.ellipse(u, v - z - .2, a, b, 0, from, to); g.ellipse(u, v - z, a, b, 0, to, from, true); g.fillStyle = tint('#a39e92', .94); g.fill();
    }
    g.fillStyle = tint('#ffffff', 1); g.textAlign = 'center'; g.font = '700 1.55px "Schibsted Grotesk", sans-serif';
    'DEVRİM'.split('').forEach(function (l, n) {
      var q = Math.PI * (1.27 + n * .092); g.save(); g.translate(u + (A + .5) * Math.cos(q), v - .5 + (B + .3) * Math.sin(q)); g.rotate(Math.cos(q) * .42); g.fillText(l, 0, 0); g.restore();
    });
    g.textAlign = 'left'; g.strokeStyle = tint('#8d979d', 1); g.lineWidth = .1;
    [-5.4, 5.4].forEach(function (m) { g.beginPath(); g.moveTo(u + m, v - .6); g.lineTo(u + m, v - 5); g.stroke(); g.fillStyle = dark > .5 && lit ? '#fff3b8' : tint('#dfe4e6', 1); g.fillRect(u + m - .4, v - 5.4, .8, .45); });
  });

  // People: each one walks round a small oval. n: its place in the round
  function person(color, x, y, rx, ry, pace, n) {
    var t = { move: function () { var a = clock * pace + n; t.x = x + rx * Math.cos(a); t.y = y + ry * Math.sin(a); t.k = t.x + t.y; } };
    t.draw = function () {
      var u = U(t.x, t.y), v = V(t.x, t.y) - Math.abs(Math.sin(clock * 7 * Math.max(1, pace * 3) + n)) * .05;
      g.fillStyle = tint(color, 1); g.fillRect(u - .11, v - .55, .22, .55); g.beginPath(); g.arc(u, v - .68, .14, 0, TAU); g.fillStyle = tint('#d9a27c', 1); g.fill();
    };
    things.push(t); return t;
  }
  [['#e3262e', -.4, 13, 1.9, .5, .16, 0], ['#f2b32c', .8, 13.4, 2.2, .7, -.13, 2], ['#1f6f78', -2.6, 13.3, 1.7, .8, .14, 4], ['#2b4e9b', 1.6, 13, 1.4, .4, -.17, 1], ['#ffffff', -3.6, 13.2, 1.5, .4, .15, 3],
    ['#2b4e9b', -16.6, 14.6, 2.4, .5, .12, 0], ['#e3262e', -17.8, 14.9, 2.6, .5, -.11, 2], ['#f2b32c', -11.5, -1.9, 1.7, .5, .15, 1], ['#ffffff', -21.6, 5.4, 1.8, .4, .12, 3], ['#1f6f78', 12.6, 5.1, 2, .4, -.12, 2],
    ['#d9822b', 21.6, 7.4, 2.4, .4, .1, 0]].forEach(function (q) { person.apply(null, q); });
  // Runners on the track. The stadium is drawn as an ellipse on the screen, so they need their own path
  ['#e3262e', '#ffffff', '#2b4e9b'].forEach(function (c, i) {
    var t = person(c, 0, 0, 0, 0, .5, i);
    t.move = function () {
      var a = clock * (.2 + i * .03) + i * 2, u = U(-2.6, 21.6) + 4.12 * Math.cos(a), v = V(-2.6, 21.6) + 2.05 * Math.sin(a);
      t.x = v + u / (2 * K); t.y = v - u / (2 * K); t.k = Math.max(t.x + t.y, 19.02);
    };
  });
  (function () {   // a campus dog
    var t = person('#a5713f', 1.6, 14.4, 2.6, .7, .22, 1);
    t.draw = function () {
      var u = U(t.x, t.y), v = V(t.x, t.y), f = Math.sin(clock * .22 + 1) > 0 ? -1 : 1, w = Math.sin(clock * 9) * .06; g.fillStyle = tint('#a5713f', 1);
      g.fillRect(u - .26, v - .34, .52, .2); g.fillRect(u - .24 + w, v - .16, .07, .16); g.fillRect(u + .17 - w, v - .16, .07, .16); g.fillRect(u + f * .32 - .1, v - .48, .22, .2); g.fillRect(u - f * .32 - .03, v - .5 + w, .06, .22);
    };
  }());

  // Tools: a gantry that winds a coil
  put(6.4, 10.4, function () {
    block(4.6, 8.7, 0, 3.6, 3.4, .35, '#39434a');
    var x = 6.4 + .75 * Math.cos(clock * 2), y = 10.4 + .75 * Math.sin(clock * 2);
    drum(6.4, 10.4, .35, .8, .9, '#d99a2b'); drum(6.4, 10.4, 1.25, .5, .15, '#8d979d');
    [[4.7, 8.8], [7.9, 8.8], [4.7, 11.8], [7.9, 11.8]].forEach(function (c) { block(c[0], c[1], .35, .22, .22, 2.8, '#dfe4e6'); });
    wire([[4.8, y, 3.1], [8, y, 3.1]], tint('#e3262e', 1), .2); wire([[4.8, 8.9, 3.15], [4.8, 11.9, 3.15]], tint('#dfe4e6', 1), .22); wire([[8, 8.9, 3.15], [8, 11.9, 3.15]], tint('#dfe4e6', .8), .22);
    wire([[x, y, 3.1], [x, y, 1.4]], tint('#39434a', 1), .2);
  });

  // Industry: a factory with a saw-tooth roof
  put(14, 2, function () {
    for (var i = 0; i < 3; i++) {
      var y = .2 + i * 1.2;
      face([[16.4, y, 0], [16.4, y + 1.2, 0], [16.4, y + 1.2, 1.7], [16.4, y, 2.7]], tint('#f4d9c6', .7));
      face([[11.6, y, 2.7], [16.4, y, 2.7], [16.4, y + 1.2, 1.7], [11.6, y + 1.2, 1.7]], tint('#d5603f', 1));
      if (i < 2) { face([[11.6, y + 1.2, 1.7], [16.4, y + 1.2, 1.7], [16.4, y + 1.2, 2.7], [11.6, y + 1.2, 2.7]], glass(true)); }
    }
    face([[11.6, 3.8, 0], [16.4, 3.8, 0], [16.4, 3.8, 1.7], [11.6, 3.8, 1.7]], tint('#f4d9c6', .9));
    windows(0, 11.8, 3.8, .3, 2.6, 1.1, 3, 1, 1);
    wall(14.8, 3.82, 0, function () { g.fillStyle = tint('#39434a', 1); g.fillRect(0, -1.1, 1.2, 1.1); });
  });

  // News: a notice board next to the crossing
  put(14.8, 10.6, function () {
    block(12.9, 10.5, 0, .25, .25, 3.6, '#7b5a44'); block(16.4, 10.5, 0, .25, .25, 3.6, '#7b5a44');
    block(12.6, 10.4, 1.1, 4.4, .3, 2.6, '#f2f3f1'); block(12.4, 10.2, 3.7, 4.8, .8, .25, '#e3262e');
    var sheet = function (x, z, w, h, c) { face([[x, 10.72, z], [x + w, 10.72, z], [x + w, 10.72, z + h], [x, 10.72, z + h]], tint(c, 1)); };
    sheet(12.9, 1.5, 1.7, 1.8, '#ffd166'); sheet(14.9, 2.45, 1.7, .85, '#4aa3c7'); sheet(14.9, 1.5, .75, .75, '#e3262e'); sheet(15.85, 1.5, .75, .75, '#3b8f5f');
    [2.8, 2.4, 2].forEach(function (z) { sheet(13.15, z, 1.2, .14, '#5a4a2a'); });
  });
  // Photos: the lake, with a boat
  function lake() {
    oval(22.5, 2, 0, 5, tint('#9cc48f', .94)); oval(22.5, 2, 0, 4.7, tint('#4aa3c7', 1)); oval(22.3, 1.7, 0, 3.6, tint('#5bb3d4', 1));
  }
  put(22.5, 2, function () {
    var x = 22.5 + 2.2 * Math.cos(clock * .08), y = 2 + 1.6 * Math.sin(clock * .08), u = U(x, y), v = V(x, y);
    g.fillStyle = tint('#a65a3c', 1); g.beginPath(); g.moveTo(u - 1, v - .3); g.lineTo(u + 1, v - .3); g.lineTo(u + .6, v + .15); g.lineTo(u - .6, v + .15); g.fill();
    g.fillStyle = tint('#ffffff', 1); g.beginPath(); g.moveTo(u, v - .4); g.lineTo(u, v - 2.6); g.lineTo(u + 1, v - .5); g.fill();
    g.fillStyle = tint('#e3262e', 1); g.beginPath(); g.moveTo(u - .1, v - .4); g.lineTo(u - .1, v - 2.1); g.lineTo(u - .8, v - .5); g.fill();
  });

  // Contact: the gate of the campus
  put(9.6, 17, function () {
    block(7.6, 16.7, 0, .6, .6, 2.1, '#e3262e'); block(11, 16.7, 0, .6, .6, 2.1, '#e3262e'); block(7.3, 16.6, 2.1, 4.6, .8, .45, '#f2f3f1');
  });

  /* ---------- Roads, cars, power lines, trees ---------- */
  function road(x, y, w, d) { face([[x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0]], tint('#d9dcd6', .96)); }
  // Vehicles. axis 0 drives along x, axis 1 along y; dir 1 or -1; they keep to the right
  var fleet = [], LOOP = 64;
  function vehicle(axis, dir, color, at, bus) {
    var t = { axis: axis, dir: dir, at: at, half: bus ? 1 : .45, pace: bus ? 1.3 : 1.7 };
    t.move = function () {
      t.x = axis ? (dir > 0 ? 9.1 : 9.7) + .2 : t.at; t.y = axis ? t.at : (dir > 0 ? 6.95 : 6.35) + .2; t.k = t.x + t.y;
    };
    t.draw = function () {
      var l = t.half * 2, x = t.x - (axis ? .22 : t.half), y = t.y - (axis ? t.half : .22), w = axis ? .44 : l, d = axis ? l : .44;
      if (dark > .5) { g.globalAlpha = .4; oval(t.x + (axis ? 0 : dir * (t.half + .6)), t.y + (axis ? dir * (t.half + .6) : 0), .05, .42, '#ffe9a0'); g.globalAlpha = 1; }
      if (bus) {
        block(x, y, .12, w, d, .82, color); block(x + .04, y + .04, .94, w - .08, d - .08, .06, '#e9eef2');
        windows(0, x + .02, y + d, .45, w - .04, .5, axis ? 1 : 5, 1, 1); windows(1, x + w, y + .02, .45, d - .04, .5, axis ? 5 : 1, 1, 1);
      } else { block(x, y, .1, w, d, .3, color); block(x + (axis ? .04 : .2), y + (axis ? .2 : .04), .4, axis ? .36 : .5, axis ? .5 : .36, .2, '#bcd3dd'); }
    };
    fleet.push(t); things.push(t);
  }
  vehicle(0, 1, '#e3262e', -12); vehicle(0, 1, '#2b4e9b', 4); vehicle(0, 1, '#f2b32c', 24); vehicle(0, -1, '#ffffff', -6); vehicle(0, -1, '#1f6f78', 17);
  vehicle(1, 1, '#ffffff', -14); vehicle(1, -1, '#e3262e', 24); vehicle(1, 1, '#2f8fd0', 0, true); vehicle(1, -1, '#2f8fd0', -8, true);
  function traffic(dt) {
    fleet.forEach(function (t) {
      var left = ((t.axis ? 6.9 : 9.6) - t.at) * t.dir - t.half, stop = false;   // way to the middle of the crossing
      fleet.forEach(function (o) {
        if (o === t) { return; }
        var gap = (o.at - t.at) * t.dir;
        if (o.axis === t.axis) { if (o.dir === t.dir && gap > 0 && gap < t.half + o.half + .7) { stop = true; } return; }
        var his = ((o.axis ? 6.9 : 9.6) - o.at) * o.dir;   // vehicles along x go first
        if (left > .75 && left < 1.3 && his > -.9 - o.half && his < (t.axis ? 3.4 : .9) + o.half) { stop = true; }
      });
      if (!stop) { t.at += dt * t.pace * t.dir; if (Math.abs(t.at - 2) > LOOP / 2) { t.at -= LOOP * t.dir; } }
    });
  }
  // Street lamps, on when the grid is up
  for (var lamp = -23; lamp < 32; lamp += 5) {
    if (Math.abs(lamp - 9.6) > 2) {
      (function (x) {
        put(x, 7.9, function () {
          var u = U(x, 7.9), v = V(x, 7.9), on = dark > .45 && lit;
          if (on) { g.globalAlpha = .2; oval(x, 7.3, 0, 1.5, '#ffd76a'); g.globalAlpha = 1; }
          g.strokeStyle = tint('#5d6b73', 1); g.lineWidth = .08; g.beginPath(); g.moveTo(u, v); g.lineTo(u, v - 1.7); g.stroke();
          g.beginPath(); g.arc(u, v - 1.8, .16, 0, TAU); g.fillStyle = on ? '#fff3b8' : tint('#ffffff', 1); g.fill();
        });
      }(lamp));
    }
  }
  // Shadows of clouds, as fast as the wind, and birds in the daytime
  function sky() {
    var i, j;
    g.fillStyle = 'rgba(12,45,60,' + (.09 * (1 - dark)).toFixed(3) + ')';
    for (i = 0; i < 4; i++) {
      var cu = (i * 31 + drift) % 124 - 60, cv = [-9, 7, -1, 13][i];
      g.beginPath(); for (j = 0; j < 4; j++) { g.moveTo(cu + j * 2.6 + 2.8, cv); g.ellipse(cu + j * 2.6, cv + (j % 2) * .7, 2.8 + (j % 3) * .5, 1.3 + (j % 2) * .4, 0, 0, TAU); } g.fill();
    }
    if (dark > .7) { return; }
    g.strokeStyle = '#21383c'; g.lineWidth = .09;
    for (i = 0; i < 9; i++) {
      var side = i % 2 ? 1 : -1, n = Math.ceil(i / 2), bu = (clock * 1.8 + 34) % 150 - 65 - n * .95, bv = -6 + Math.sin(clock * .12) * 5 + side * n * .55, f = Math.sin(clock * 8 + i) * .2;
      g.beginPath(); g.moveTo(bu - .38, bv - f); g.quadraticCurveTo(bu - .15, bv - .14, bu, bv); g.quadraticCurveTo(bu + .15, bv - .14, bu + .38, bv - f); g.stroke();
    }
  }
  function pylon(x, y, h) {
    put(x, y, function () {
      var u = U(x, y), v = V(x, y); g.strokeStyle = tint('#5d6b73', 1); g.lineWidth = .1; g.beginPath();
      g.moveTo(u - .45, v); g.lineTo(u, v - h); g.lineTo(u + .45, v); g.moveTo(u - .3, v - h * .33); g.lineTo(u + .3, v - h * .33); g.moveTo(u - .3, v - h * .33); g.lineTo(u + .15, v - h * .66); g.moveTo(u + .3, v - h * .33); g.lineTo(u - .15, v - h * .66);
      g.moveTo(u - .8, v - h * .82); g.lineTo(u + .8, v - h * .82); g.stroke();
    });
  }
  // Each line is a list of points [x, y, height]; "p" marks the ones that stand on a pylon
  var LINES = [
    [[-1.6, -12.8, 1], [-1.4, -10.8, 3, 'p'], [-3.4, -7.6, 3.6]],
    [[-3.4, -7.6, 3.6], [.2, -6.4, 3, 'p'], [3.2, -8, 1.4]],
    [[7.6, -7, 1], [6.8, -3.6, 3, 'p'], [4.5, -2.5, .6]],
    [[7.6, -7, 1], [10.2, -6.6, 3, 'p'], [12, -5.4, 2]],
    [[-1.5, .8, .6], [-3.4, 1.6, 3, 'p'], [-6.6, 2.8, 3.9]],
    [[-3.4, 1.6, 3], [-3.6, 5.4, 3, 'p'], [-1.6, 9.2, 2.5]],
    [[6.8, -3.6, 3], [10.6, -.4, 3, 'p'], [12.4, .8, 2.6]],
    [[-3.6, 5.4, 3], [2.6, 5.4, 3, 'p'], [6, 9, 3.1]]
  ];
  LINES.forEach(function (l) { l.forEach(function (p) { if (p[3]) { pylon(p[0], p[1], p[2] / .82); } }); });
  function along(a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u - 1.6 * u * (1 - u)]; }
  function powerlines() {
    LINES.forEach(function (l, n) {
      for (var i = 0; i < l.length - 1; i++) {
        var pts = []; for (var k = 0; k <= 12; k++) { pts.push(along(l[i], l[i + 1], k / 12)); }
        wire(pts, tint('#34424a', 1), .07);
        if (lit) {
          var q = along(l[i], l[i + 1], (clock * .35 + n * .21 + i * .5) % 1);
          g.beginPath(); g.arc(U(q[0], q[1]), V(q[0], q[1], q[2]), .24, 0, TAU); g.fillStyle = dark > .5 ? '#fff0a8' : '#e3262e'; g.fill();
        }
      }
    });
  }
  (function plant() {   // the METU forest, always the same one
    var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, greens = ['#2f7d5b', '#3b8f5f', '#256b55', '#4c9a5c'];
    for (var i = 0; i < 1500; i++) {
      var u = -46 + rnd() * 98, v = -27 + rnd() * 54, x = v + u / (2 * K), y = v - u / (2 * K), free = true, size = 1.2 + rnd() * .9, dice = rnd();
      for (var id in PLACES) { var p = PLACES[id], reach = { 'renewable-energy': 7.4, 'smart-grids': 6.4, photos: 6.6, team: 6.4, projects: 5, industry: 5, 'electrical-machines': 6 }[id] || 4.4; if (Math.hypot(p[0] - x, p[1] - y) < reach) { free = false; } }
      SIGHTS.forEach(function (q) { if (Math.hypot(q[0] - x, q[1] - y) < q[3] + .9) { free = false; } });
      if (Math.abs(y - 6.9) < 1.5 || Math.abs(x - 9.6) < 1.5 || (y < -20.4 && x > -5.5)) { free = false; }
      var middle = Math.hypot(u - 3, v * 1.6) < 25;
      if (free && dice < (middle ? .3 : .62)) { pine(x, y, size, greens[i % 4]); }
    }
  }());

  /* ---------- Camera ---------- */
  var W = 0, H = 0, cam = null, goal = null, from = null, flight = 1, drag = null, moved = false;
  function target() {
    var id = document.body.dataset.place, p = PLACES[id], small = W < 760;
    if (!p) {   // the whole map; it lies between the drop at the top and the controls at the bottom
      var s = small ? Math.max(W / 25, H / 34) : Math.min(W / 49, (H - 235) / 30);
      return { u: small ? 1.2 : 2.4, v: small ? 1 : -.7 - 30 / s, s: s };
    }
    return { u: U(p[0], p[1]), v: V(p[0], p[1], p[2] * .36), s: Math.min(W / p[4], H / (p[4] * .62)) };
  }
  function resize() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    W = box.clientWidth; H = box.clientHeight; canvas.width = W * d; canvas.height = H * d;
    goal = target();
    if (!cam) {
      var old = keep.cam;
      if (old && old.s && !still) { from = { u: old.u + (W - old.W) / 2 / old.s, v: old.v + (H - old.H) / 2 / old.s, s: old.s }; cam = { u: from.u, v: from.v, s: from.s }; flight = 0; }
      else { cam = goal; }
    } else if (flight >= 1 && !moved) { cam = { u: goal.u, v: goal.v, s: goal.s }; }
    paint();
  }
  function fly(dt) {
    if (flight >= 1) { return; }
    flight = Math.min(1, flight + dt / 1.3);
    var e = flight < .5 ? 4 * flight * flight * flight : 1 - Math.pow(2 - 2 * flight, 3) / 2;
    cam = { u: from.u + (goal.u - from.u) * e, v: from.v + (goal.v - from.v) * e, s: from.s * Math.pow(goal.s / from.s, e) };
  }

  /* ---------- One picture ---------- */
  var tags = [].slice.call(box.querySelectorAll('.tag')), sight = null, sign = document.createElement('span');
  sign.className = 'tag sight'; sign.hidden = true; sign.setAttribute('aria-hidden', 'true'); box.appendChild(sign);
  function place(a, x, y, z) {
    a.style.transform = 'translate(' + ((U(x, y) - cam.u) * cam.s + W / 2).toFixed(1) + 'px,' + ((V(x, y, z) - cam.v) * cam.s + H / 2).toFixed(1) + 'px) translate(-50%,-100%)';
  }
  function paint() {
    if (!W || !cam) { return; }
    var now = Math.round(dark * 24); if (now !== level) { level = now; cache = {}; }
    var d = Math.min(window.devicePixelRatio || 1, 2), s = cam.s;
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = tint('#a5d09a', 1); g.fillRect(0, 0, W, H);
    g.setTransform(d * s, 0, 0, d * s, d * (W / 2 - cam.u * s), d * (H / 2 - cam.v * s));
    g.lineJoin = g.lineCap = 'round';
    road(-40, 6.2, 90, 1.4); road(8.9, -40, 1.4, 80); lake();
    face([[7.8, -26, 0], [40, -26, 0], [40, -23, 0], [7.8, -23, 0]], tint('#4aa3c7', 1));
    block(8.7, -26.3, 0, 1.8, 3.6, .1, '#d9dcd6');
    for (var i = 0; i < things.length; i++) { if (things[i].move) { things[i].move(); } }
    things.sort(function (a, b) { return a.k - b.k; });
    var hu = W / 2 / s + 9, hv = H / 2 / s + 9;
    for (i = 0; i < things.length; i++) {
      var t = things[i], tu = t.x === undefined ? cam.u : U(t.x, t.y || 6.9), tv = t.x === undefined ? cam.v : V(t.x, t.y || 6.9);
      if (Math.abs(tu - cam.u) < hu && Math.abs(tv - cam.v) < hv) { t.draw(); }
    }
    powerlines(); sky();
    if (sight) { place(sign, sight[0], sight[1], sight[2]); }
    tags.forEach(function (a) {
      var p = PLACES[a.dataset.place];
      place(a, p[0], p[1], p[2]);
    });
    tell();
  }

  /* ---------- Controls ---------- */
  var el = function (id) { return document.getElementById(id); }, hz = el('hz'), note = el('note'), hour = el('hour'), wind = el('wind'), water = el('water'), auto = el('auto'), last = '';
  var SAY = TR ? ['Güç çok az. Işıklar söndü.', 'Güç çok fazla. Jeneratörler kendini kapatırdı.', 'Dengede.', 'Güç yetmiyor, makineler yavaşlıyor.', 'Güç fazla, makineler hızlanıyor.']
    : ['Too little power. The lights are out.', 'Too much power. Generators would shut down.', 'In balance.', 'Not enough power, the machines slow down.', 'Too much power, the machines speed up.'];
  function tell() {
    if (!hz) { return; }
    hz.textContent = S.f.toFixed(2);
    var off = S.f - 50, text = !lit ? SAY[0] : off > 1.5 ? SAY[1] : Math.abs(off) < .2 ? SAY[2] : off < 0 ? SAY[3] : SAY[4];
    if (text !== last) { note.textContent = last = text; el('grid').dataset.state = !lit || off > 1.5 ? 'bad' : Math.abs(off) < .2 ? 'good' : 'off'; }
    var h = Math.floor(S.hour), m = Math.floor((S.hour - h) * 60);
    el('hour-now').textContent = ('0' + h).slice(-2) + ':' + ('0' + (m - m % 5)).slice(-2); el('wind-now').textContent = S.wind + ' m/s'; el('water-now').textContent = Math.round(S.water * 100) + ' %';
    if (document.activeElement !== hour || S.run) { hour.value = S.hour; }
    wind.value = S.wind; if (S.auto) { water.value = S.water * 100; }
    auto.hidden = S.auto;
  }
  function touch() { if (still) { physics(0); paint(); } }
  if (hz) {
    hour.addEventListener('input', function () { S.run = false; S.hour = +hour.value; touch(); });
    wind.addEventListener('input', function () { S.wind = +wind.value; touch(); });
    water.addEventListener('input', function () { S.auto = false; S.water = water.value / 100; touch(); });
    auto.addEventListener('click', function () { S.auto = true; S.run = !still; water.focus(); touch(); });
  }

  function hit(x, y) {
    var best = null, near = 1;
    for (var id in PLACES) {
      var p = PLACES[id], du = (x - W / 2) / cam.s + cam.u - U(p[0], p[1]), dv = (y - H / 2) / cam.s + cam.v - V(p[0], p[1], p[2] * .35), r = Math.hypot(du / (p[3] * 1.05), dv / (p[3] * .85));
      if (r < near) { near = r; best = id; }
    }
    return best;
  }
  function look(x, y) {   // name of the campus building under the pointer
    var u = (x - W / 2) / cam.s + cam.u, v = (y - H / 2) / cam.s + cam.v;
    sight = SIGHTS.filter(function (q) { return Math.hypot((u - U(q[0], q[1])) / q[3], (v - V(q[0], q[1], q[2] * .4)) / Math.max(q[2] * .7, 2.4)) < 1; })[0] || null;
    sign.hidden = !sight; if (sight) { sign.textContent = sight[4]; }
  }
  function light(id) { tags.forEach(function (a) { a.classList.toggle('on', a.dataset.place === id); }); }
  canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, u: cam.u, v: cam.v, far: false }; });
  window.addEventListener('pointermove', function (e) {
    if (drag) {
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 6 && home) { drag.far = moved = true; flight = 1; canvas.classList.add('dragging'); }
      if (drag.far) { cam = { u: clamp(drag.u - dx / cam.s, -16, 20), v: clamp(drag.v - dy / cam.s, -9, 9), s: cam.s }; paint(); }
    } else if (e.target === canvas) {
      var r = canvas.getBoundingClientRect(), id = hit(e.clientX - r.left, e.clientY - r.top); canvas.style.cursor = id ? 'pointer' : home ? 'grab' : ''; light(id); look(id ? 1e6 : e.clientX - r.left, e.clientY - r.top);
    }
  });
  function drop() { drag = null; canvas.classList.remove('dragging'); }
  window.addEventListener('pointercancel', drop);
  window.addEventListener('pointerup', function (e) {
    var click = drag && !drag.far && e.target === canvas; drop();
    if (!click) { return; }
    var r = canvas.getBoundingClientRect(), id = hit(e.clientX - r.left, e.clientY - r.top), a = id && box.querySelector('.tag[data-place="' + id + '"]');
    look(id ? 1e6 : e.clientX - r.left, e.clientY - r.top);   // a tap shows the name of a building
    if (a && id !== document.body.dataset.place) { location.href = a.href; }
  });
  canvas.addEventListener('pointerleave', function () { light(null); look(1e6, 0); });
  window.addEventListener('pagehide', function () {
    try { sessionStorage.setItem('grid', JSON.stringify({ hour: S.hour, wind: S.wind, water: S.water, auto: S.auto, run: S.run, cam: { u: cam.u, v: cam.v, s: cam.s, W: W, H: H } })); } catch (e) { /* private mode */ }
  });

  /* ---------- Start ---------- */
  var before = 0;
  function frame(t) {
    var dt = Math.min((t - before) / 1000, .05); before = t;
    if (!document.hidden && box.getBoundingClientRect().bottom > 0) { physics(dt); fly(dt); paint(); }
    requestAnimationFrame(frame);
  }
  clock = 7; physics(0); lit = S.f > 48.5;
  new ResizeObserver(resize).observe(box); resize();
  if (!still) { requestAnimationFrame(function (t) { before = t; frame(t); }); }
}());
