const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const scene = $('#assembly');
const canvas = $('canvas');
const still = $('#still');
const track = $('.track');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const languages = document.querySelectorAll('[data-lang]');
const texts = [...document.querySelectorAll('[data-cs]')].map(node => {
  const attr = ['aria-label', 'alt', 'content'].find(key => node.hasAttribute(key));
  return {node, attr, en: attr ? node.getAttribute(attr) : node.textContent, cs: node.dataset.cs};
});

const shots = {
  Gramofon: ['Nocturne with a black record, clear case and brass controls',
    'Nocturne s černou deskou, průhlednou skříní a mosaznými ovladači'],
  Clear: ['Rear view through the acrylic case', 'Pohled zezadu skrz akrylovou skříň'],
  Signature: ['Moon and water inlay by the speaker grille', 'Znak měsíce nad hladinou u mřížky reproduktoru'],
  Arm: ['Tonearm above the record', 'Raménko nad deskou'],
  Drive: ['Flat belt and motor pulley under the platter', 'Plochý řemínek a řemenice motoru pod talířem'],
  Interior: ['Controller, driver and amplifier on the base', 'Řídicí deska, budič a zesilovač na základně']
};
const gallery = [
  ['Gramofon', 'Front view', 'Pohled zepředu'],
  ['Clear', 'Rear view', 'Pohled zezadu'],
  ['Signature', 'Signature', 'Znak modelu']
];
const stages = [
  ['Gramofon', 'The assembly', 'Celá sestava',
    'A clear deck and four transparent sides reveal the structure above the black wooden base.',
    'Průhledná horní deska i všechny čtyři stěny odhalují konstrukci nad černou dřevěnou základnou.'],
  ['Arm', 'The record', 'Deska MP',
    'The 250 mm record extends just 2 mm beyond the platter on each side. A thin mat separates the two surfaces.',
    'Deska o průměru 250 mm přesahuje talíř na každé straně jen o 2 mm. Obě plochy odděluje tenká podložka.'],
  ['Drive', 'Belt drive', 'Řemínkový pohon',
    'Beneath the platter, a flat belt connects the small motor pulley to a drum twelve times its diameter.',
    'Pod talířem spojuje plochý řemínek malou řemenici motoru s bubnem o dvanáctkrát větším průměru.'],
  ['Clear', 'Arm and deck', 'Raménko a šasi',
    'The tonearm pivots at the rear right. Its leads pass through the clear deck and continue to the controller below.',
    'Raménko je uložené vpravo vzadu. Vodiče procházejí průhledným šasi k řídicí desce pod ním.'],
  ['Interior', 'Electronics', 'Elektronika',
    'The removable base carries the Pico 2 controller, a separate motor driver and a mono amplifier for the front speaker.',
    'Na odnímatelné základně je řídicí deska s modulem Pico 2, samostatný budič motoru a mono zesilovač předního reproduktoru.']
];
const last = stages.length-1;
let lang = 'en';
let shot = 0;
let stage = 0;
let progress = 0;
let viewer;
let state = 'loading';
const local = (en, cs) => lang === 'cs' ? cs : en;
const url = name => './assets/' + name + '.jpg';
const number = i => String(i+1).padStart(2, '0');

function photo(node, name) {
  if (node.getAttribute('src') !== url(name)) node.src = url(name);
  node.alt = local(...shots[name]);
}

function showPhoto(i) {
  shot = (i+gallery.length) % gallery.length;
  const [name, en, cs] = gallery[shot];
  photo($('.portrait'), name);
  $('#viewCaption').textContent = local(en, cs);
  $('#viewNumber').textContent = number(shot);
  $('.meter').style.setProperty('--fill', (shot+1)*100/gallery.length + '%');
}

function instruction() {
  if (state === 'loading') return local('Loading the 3D model…', 'Načítá se 3D model…');
  if (state === 'failed') return local('3D unavailable. Showing still views.', '3D není dostupné. Zobrazeny jsou snímky.');
  return scene.classList.contains('scroll-scene')
    ? local('Scroll to separate. Drag to rotate.', 'Posouváním rozložíte. Tažením otočíte.')
    : local('Select a stage. Drag to rotate.', 'Vyberte vrstvu. Tažením otočíte.');
}

function updateStage() {
  const [name, title, titleCs, copy, copyCs] = stages[stage];
  $('#stageNumber').textContent = number(stage);
  $('#stageName').textContent = local(title, titleCs);
  $('#stageCopy').textContent = local(copy, copyCs);
  if (!viewer) photo(still, name);
  $('#hint').textContent = instruction();
  $('.action span').textContent = state === 'failed'
    ? local('Explore the layers', 'Prozkoumat vrstvy')
    : local('Explore in 3D', 'Prozkoumat ve 3D');
  $('#back').disabled = stage === 0;
  $('#forward').disabled = stage === last;
  Array.from(track.children).forEach((button, i) => {
    button.setAttribute('aria-label', number(i) + ' · ' + local(stages[i][1], stages[i][2]));
    if (i === stage) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
}

function translate(code) {
  const top = offset();
  const pinned = scene.classList.contains('scroll-scene') && top <= 0 && top >= -range();
  lang = code;
  root.lang = code;
  for (const item of texts) {
    if (item.attr) item.node.setAttribute(item.attr, item[code]);
    else item.node.textContent = item[code];
  }
  for (const button of languages) button.setAttribute('aria-pressed', button.dataset.lang === lang);
  showPhoto(shot);
  updateStage();
  // Czech line breaks can move the start of the sticky section.
  if (pinned) scrollBy(0, offset()-top);
  try { localStorage.setItem('nocturne.language', code); } catch { /* Private browsing */ }
}

// Scroll distance is independent of translated text and the camera orbit.
const range = () => scene.offsetHeight - $('.stage').offsetHeight;
const offset = () => scene.getBoundingClientRect().top - $('header').offsetHeight;
const clamp = x => Math.max(0, Math.min(1, x));

function setProgress(value) {
  progress = value;
  track.style.setProperty('--progress', value);
  const i = Math.round(progress*last);
  if (stage !== i) {
    stage = i;
    updateStage();
  }
  viewer?.setProgress(progress);
}

function select(i) {
  const value = clamp(i/last);
  if (scene.classList.contains('scroll-scene')) {
    scrollBy({top: offset() + value*range(), behavior: 'instant'});
  }
  setProgress(value);
}

function syncScroll() {
  if (!scene.classList.contains('scroll-scene')) return;
  const value = clamp(-offset()/range());
  if (Math.abs(value-progress) > .00001) setProgress(value);
}

function layout() {
  const sticky = !motion.matches && innerHeight >= 660;
  const old = scene.classList.contains('scroll-scene');
  const top = offset();
  const bottom = scene.getBoundingClientRect().bottom;
  const y = scrollY;
  scene.classList.toggle('scroll-scene', sticky);
  if (old !== sticky && top <= 0) {
    // Removing the long scroll region can clamp scrollY immediately.
    // Preserve the model or the distance past it, even at the last stage.
    const end = scene.getBoundingClientRect().bottom + scrollY;
    if (bottom <= $('header').offsetHeight) scrollTo(0, end-bottom);
    else scrollTo(0, y + top + (sticky ? progress*range() : 0));
  }
  syncScroll();
  viewer?.resize();
  $('#hint').textContent = instruction();
}

function fail() {
  state = 'failed';
  viewer?.destroy();
  viewer = null;
  canvas.hidden = true;
  still.hidden = false;
  $('#homeView').hidden = true;
  updateStage();
}

async function load() {
  // A missing module, unavailable WebGL or failed model request must leave
  // the language switch, stage buttons and local photography usable.
  try {
    const {createViewer} = await import('./viewer.js');
    canvas.hidden = false;
    const instance = await createViewer(canvas, './assets/Gramofon.glb');
    if (state === 'failed') return instance.destroy();
    viewer = instance;
    state = 'ready';
    viewer.resize();
    viewer.setProgress(progress);
    still.hidden = true;
    $('#homeView').hidden = false;
    updateStage();
  } catch { fail(); }
}

root.classList.add('js');
stages.forEach((_, i) => {
  const button = document.createElement('button');
  button.addEventListener('click', () => select(i));
  track.append(button);
});
for (const button of languages) button.addEventListener('click', () => translate(button.dataset.lang));
$('#prev').onclick = () => showPhoto(shot-1);
$('#next').onclick = () => showPhoto(shot+1);
function step(button, delta) {
  const focused = document.activeElement === button;
  select(stage+delta);
  if (focused && button.disabled) track.children[stage].focus({preventScroll: true});
}
$('#back').onclick = event => step(event.currentTarget, -1);
$('#forward').onclick = event => step(event.currentTarget, 1);
$('#homeView').onclick = () => viewer?.reset();
$('.steps').addEventListener('keydown', event => {
  const actions = {ArrowLeft: stage-1, ArrowRight: stage+1, Home: 0, End: last};
  if (!Object.hasOwn(actions, event.key)) return;
  event.preventDefault();
  select(actions[event.key]);
  track.children[stage].focus({preventScroll: true});
});
canvas.addEventListener('viewererror', fail);
let saved;
try { saved = localStorage.getItem('nocturne.language'); } catch { /* Storage is optional */ }
translate(saved === 'cs' ? 'cs' : 'en');
layout();
motion.addEventListener('change', layout);
window.addEventListener('resize', layout);
window.addEventListener('pageshow', layout);
window.addEventListener('scroll', syncScroll, {passive: true});

const near = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    near.disconnect();
    load();
  }
}, {rootMargin: '400px'});
near.observe(scene);
