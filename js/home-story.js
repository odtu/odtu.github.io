// Home page story. Scrolling drives everything; content is in _data/story.yml, 3D models in js/models/.
import { THREE } from './models/kit.js';

const story = document.getElementById('story');
const workSection = story.querySelector('.story-work');
const openingVideo = story.querySelector('.story-opening video');
const toggle = story.querySelector('.story-toggle');
const clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const ease = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
// 0 when the section reaches the top of the window, 1 when its last screen does
const progress = el => clamp(-el.getBoundingClientRect().top / (el.offsetHeight - innerHeight));
const onScreen = (el, part = 0) => { const r = el.getBoundingClientRect(); return r.bottom > innerHeight * part && r.top < innerHeight * (1 - part); };

let moving = !matchMedia('(prefers-reduced-motion: reduce)').matches;
story.classList.add('is-live');

/* ---------- 3D scenes ---------- */
// Soft studio lights, used only for reflections on the metal
function studio(renderer) {
  const s = new THREE.Scene();
  const panel = (w, h, x, y, z, power) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  s.background = new THREE.Color(.05, .05, .055);
  panel(6, 3, 0, 6, 3, 7); panel(2, 7, -7, 1, 2, 4); panel(2, 7, 7, 0, 1, 3); panel(5, 5, 1, 1, 9, 1.1);
  return new THREE.PMREMGenerator(renderer).fromScene(s, .03).texture;
}

function createScene(section, build) {
  const canvas = section.querySelector('canvas');
  const labels = [...section.querySelectorAll('.story-labels span')];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 50);
  camera.position.z = 6.5;
  scene.environment = studio(renderer);
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-2, 4, 5); scene.add(key);

  const model = build({ image: canvas.dataset.image, anisotropy: renderer.capabilities.getMaxAnisotropy() });
  const { parts, main } = model, object = new THREE.Group(); object.add(...parts); scene.add(object);
  const fading = new Set();
  parts.forEach((g, i) => { if (i !== main) { g.traverse(m => { if (m.material) { fading.add(m.material); } }); } });
  const v = new THREE.Vector3();
  const middle = (Math.max(...model.open) + Math.min(...model.open)) / 2;   // the open model turns around its middle
  let spin = 0, sway = 0, W = 0, H = 0;

  // Drag left or right (and a little up or down with a mouse) to turn the model
  let turn = 0, tilt = 0, speed = 0, drag = null, lastP = 0;
  canvas.addEventListener('pointerdown', e => {
    if (e.button) { return; }
    drag = { x: e.clientX, y: e.clientY }; speed = 0; canvas.setPointerCapture(e.pointerId); canvas.classList.add('is-dragging');
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag) { return; }
    const step = (e.clientX - drag.x) * .008;
    turn += step; speed = step * 60;
    if (e.pointerType === 'mouse') { tilt = clamp(tilt + (e.clientY - drag.y) * .005, -.7, .7); }
    drag = { x: e.clientX, y: e.clientY };
    if (Math.abs(turn) > .15) { story.classList.add('has-dragged'); }
  });
  const release = () => { drag = null; canvas.classList.remove('is-dragging'); };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  return function draw(p, dt) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w !== W || h !== H) {
      W = w; H = h; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    const open = ease(.05, .42, p), face = ease(.58, .76, p), narrow = w / h < 1;
    dt = Math.min(dt, .05);
    if (moving) { spin += dt * 1.5 * (1 - open); sway += dt; }

    if (!drag) { turn += speed * dt; speed *= Math.exp(-dt * 4); }
    // Scrolling on brings the model back by the shortest way, so the next view is right
    const back = Math.exp(-Math.abs(p - lastP) * 14); lastP = p;
    if (back < .999) { turn = Math.atan2(Math.sin(turn), Math.cos(turn)) * back; tilt *= back; }

    parts.forEach((g, i) => {
      g.position.z = mix(model.closed[i], model.open[i] - middle * (1 - face), open) + (i < main ? .7 : i > main ? -1.5 : 0) * face;
      if (i !== main) { g.rotation.z = spin; g.visible = face < .45; }
    });
    fading.forEach(m => { m.transparent = face > 0; m.opacity = 1 - ease(0, .45, face); });

    object.rotation.y = mix(mix(-.62, -.86, open), 0, face) + Math.sin(sway * .5) * .1 * (1 - open) + turn;
    object.rotation.x = mix(mix(.2, .24, open), 0, face) + tilt;
    object.rotation.z = face * mix(-.5, .25, ease(.66, 1, p));
    object.scale.setScalar((narrow ? w / h * 1.12 : 1) * mix(mix(1.15, narrow ? .78 : .94, open), 1.35, face));
    object.position.x = narrow ? 0 : mix(mix(.9, .32, open), 1.2, face);
    object.position.y = narrow ? mix(0, .3, face) : mix(-.1, -.34, open) * (1 - face);
    renderer.render(scene, camera);

    // Names follow their part, one above and the next below so they never touch
    labels.forEach((el, i) => {
      const above = i % 2 === 0;
      v.set(0, above ? model.radius[i] : -model.radius[i], parts[i].position.z);
      object.localToWorld(v).project(camera);
      el.className = above ? 'above' : 'below';
      el.style.opacity = ease(.34 + i * .025, .38 + i * .025, p) * (1 - ease(.56, .6, p));
      el.style.transform = `translate(${(v.x + 1) / 2 * w}px, ${(1 - v.y) / 2 * h}px)`;
    });
  };
}

const scenes = [...story.querySelectorAll('.story-scene')].map(section => (
  { section, texts: [...section.querySelectorAll('.story-text')], smooth: 0, draw: null, loading: false }));
// A scene's model loads when the visitor is about one screen away from it
async function load(s) {
  s.loading = true;
  try { s.draw = createScene(s.section, (await import(`./models/${s.section.dataset.model}.js`)).default); }
  catch (e) { console.warn('3D scene not shown:', e); s.section.classList.add('no-3d'); }
}

/* ---------- full-screen work ---------- */
const slides = [...workSection.querySelectorAll('.story-slide')];
const shutter = workSection.querySelector('.story-shutter');
let current = 0, wanted = 0, busy = false;
function showSlide(i) {
  wanted = i;
  if (busy || i === current) { return; }
  busy = true; shutter.classList.add('is-shut');
  setTimeout(() => {
    slides[current].classList.remove('is-on'); current = wanted; slides[current].classList.add('is-on');
    shutter.classList.remove('is-shut'); playVideos();
    setTimeout(() => { busy = false; showSlide(wanted); }, 130);
  }, 110);
}
let workVisible = false;
function playVideos() {
  slides.forEach((s, i) => {
    const video = s.querySelector('video'); if (!video) { return; }
    if (moving && workVisible && i === current) { const p = video.play(); if (p) { p.catch(() => {}); } } else { video.pause(); }
  });
}

/* ---------- loop ---------- */
let last = 0, openingOn = null;
function playOpening() {
  if (moving && openingOn) { const p = openingVideo.play(); if (p) { p.catch(() => {}); } } else { openingVideo.pause(); }
}
function frame(now) {
  const dt = Math.min((now - last) / 1000, .3); last = now;
  scenes.forEach(s => {
    if (!s.loading && onScreen(s.section, -1)) { load(s); }
    if (!onScreen(s.section)) { s.smooth = progress(s.section); return; }
    // Follow the scroll with a little delay, so a mouse wheel's steps look smooth
    s.smooth += (progress(s.section) - s.smooth) * (1 - Math.exp(-dt * 11));
    if (s.draw) { s.draw(s.smooth, dt); }
    s.texts.forEach(t => {
      const a = +t.dataset.from, b = +t.dataset.to, enter = ease(a, a + .05, s.smooth), leave = ease(b, b + .04, s.smooth);
      t.style.opacity = enter * (1 - leave); t.style.marginTop = (1 - enter - leave) * 30 + 'px';
    });
  });
  if (onScreen(openingVideo, .3) !== openingOn) { openingOn = !openingOn; playOpening(); }
  if (onScreen(workSection, .3) !== workVisible) { workVisible = !workVisible; playVideos(); }
  showSlide(Math.min(Math.floor(progress(workSection) * slides.length), slides.length - 1));
  toggle.classList.toggle('is-hidden', story.getBoundingClientRect().bottom < innerHeight * .9);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function label() { toggle.textContent = moving ? 'Pause motion' : 'Play motion'; story.classList.toggle('is-still', !moving); }
toggle.addEventListener('click', () => { moving = !moving; label(); playOpening(); playVideos(); });
label();
