import {armLength, setupStudy} from './study.js?v=6';

const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const scene = $('#assembly');
const canvas = $('canvas');
const still = $('#still');
const track = $('.track');
const measurement = $('.measurement');
const dialog = $('#inspector');
const slider = $('#separation');
const inspect = $('#inspect');
const partMenu = $('#part');
const detailLinks = [...document.querySelectorAll('.partLink')];
const album = $('#album');
const filmstrip = $('.filmstrip');
const header = $('header');
const menu = $('#menuToggle');
const sections = Array.from($('#sections').children).map(link => [link, $(link.hash)]);
const translateStudy = setupStudy();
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
  Controls: ['Brass volume dial and inlaid controls', 'Mosazný ovladač hlasitosti a tlačítka s vykládanými symboly'],
  Arm: ['Tonearm above the record', 'Raménko nad deskou'],
  Drive: ['Flat belt and motor pulley under the platter', 'Plochý řemínek a řemenice motoru pod talířem'],
  Interior: ['Controller, driver and amplifier on the base', 'Řídicí deska, budič a zesilovač na základně']
};
const gallery = [
  ['Gramofon', 'Front view', 'Pohled zepředu'],
  ['Clear', 'Rear view', 'Pohled zezadu'],
  ['Signature', 'Signature', 'Znak modelu'],
  ['Controls', 'Volume dial', 'Ovladač hlasitosti'],
  ['Arm', 'Tonearm', 'Raménko'],
  ['Drive', 'Belt drive', 'Řemínkový pohon'],
  ['Interior', 'Inside the case', 'Vnitřní uspořádání']
];
const stages = [
  ['Gramofon', 'The clear case', 'Průhledná skříň',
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
const highlights = [
  ['walls', 'Case', 'Skříň', 'Inspect the clear sides', 'Prohlédnout průhledné stěny'],
  ['record', 'Record', 'Deska', 'Inspect the record', 'Prohlédnout desku'],
  ['belt', 'Drive', 'Pohon', 'Inspect the belt drive', 'Prohlédnout řemínkový pohon'],
  ['tonearm', 'Tonearm', 'Raménko', 'Inspect the tonearm', 'Prohlédnout raménko'],
  ['controller', 'Electronics', 'Elektronika', 'Inspect the controller', 'Prohlédnout řídicí desku']
];
// Labels and measured design details for keyboard selection and mesh hits.
// The stage text describes the broader sequence independently.
const parts = {
  record: ['MP record', 'Gramodeska MP', 'Ø 250 mm · 2 mm overhang per side', 'Ø 250 mm · přesah 2 mm na každé straně'],
  mat: ['Felt mat', 'Plstěná podložka', 'Ø 242 mm · 3 mm thick', 'Ø 242 mm · tloušťka 3 mm'],
  platter: ['Platter', 'Talíř', 'Ø 246 mm · aluminium with a brass band', 'Ø 246 mm · hliník s mosazným páskem'],
  belt: ['Belt drive', 'Řemínkový pohon', '12 mm pulley · 144 mm drum', 'Řemenice 12 mm · buben 144 mm'],
  bearing: ['Spindle and bearing', 'Vřeteno a ložisko', '10 mm journal · 7.1 mm record pin', 'Čep 10 mm · středicí kolík 7,1 mm'],
  motor: ['Motor and slide', 'Motor a posuv', '±3 mm travel for belt tension', 'Posuv ±3 mm pro napnutí řemínku'],
  encoder: ['Rotation sensor', 'Snímač otáčení', 'AS5600 below the spindle', 'AS5600 pod vřetenem'],
  tonearm: ['Tonearm', 'Raménko', '220.22 mm from pivot to stylus', 'Od čepu k hrotu 220,22 mm'],
  cue: ['Cue lever and rest', 'Zvedáček a stojánek', '4.59 mm stroke · 5° arm lift', 'Zdvih 4,59 mm · úhel zdvihu 5°'],
  pickup: ['Cartridge', 'Přenoska', 'Adjustable carrier · ±3 mm travel', 'Nastavitelný držák · posuv ±3 mm'],
  deck: ['Clear deck', 'Horní deska', '12 mm acrylic · 1.2 mm brass reveal', 'Akrylát 12 mm · mosazný lem 1,2 mm'],
  walls: ['Clear sides', 'Průhledné stěny', 'Four walls · 22 mm outer corner radius', 'Čtyři stěny · vnější poloměr rohů 22 mm'],
  speaker: ['Speaker and grille', 'Reproduktor a mřížka', '20 bronze ribs · 19 openings', '20 bronzových žeber · 19 otvorů'],
  controls: ['Front controls', 'Ovládací panel', 'Play · Stop · Mode', 'Přehrávání · Zastavení · Režim'],
  screen: ['Round display', 'Kulatý displej', 'GC9A01 · 33 mm viewing aperture', 'GC9A01 · otvor o průměru 33 mm'],
  volume: ['Volume dial', 'Ovladač hlasitosti', '60 flutes · 31 scale marks', '60 drážek · 31 rysek na stupnici'],
  controller: ['Controller', 'Řídicí deska', '100 × 80 mm · Raspberry Pi Pico 2', '100 × 80 mm · Raspberry Pi Pico 2'],
  driver: ['Motor driver', 'Budič motoru', 'Stepper driver at the rear left', 'Budič krokového motoru vlevo vzadu'],
  amp: ['Amplifier', 'Zesilovač', 'TDA2030A · one audio channel', 'TDA2030A · jeden zvukový kanál'],
  power: ['Power inlet', 'Napájecí konektor', 'Rear panel · 12 V DC', 'Zadní stěna · 12 V DC'],
  wiring: ['Wiring', 'Kabeláž', '20 routes · 10 split cable clips', '20 tras · 10 dělených příchytek'],
  lights: ['Lighting', 'Osvětlení', 'Six light bars · 3000 K', 'Šest světelných lišt · 3000 K'],
  base: ['Removable base', 'Odnímatelné dno', '6 mm floor · four isolation feet', 'Dno 6 mm · čtyři tlumicí nožky'],
  mounts: ['Mounting hardware', 'Spojovací materiál', 'Six floor screws · four PCB spacers', 'Šest šroubů dna · čtyři sloupky řídicí desky']
};

const choices = Object.keys(parts);
let isolated = false;
let assemblyAmount = 0;
let lang = 'en';
let shot = 0;
let stage = 0;
let progress = 0;
let stageAligned = false;
let viewer;
let reading;
let returnPoint;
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
  $('#viewTotal').textContent = number(gallery.length-1);
  Array.from(filmstrip.children).forEach((thumb, index) => {
    thumb.setAttribute('aria-label', local(gallery[index][1], gallery[index][2]));
    thumb.setAttribute('aria-current', index === shot);
  });
}

function instruction() {
  if (state === 'loading') return local('Loading the 3D model…', 'Načítá se 3D model…');
  if (state === 'failed') return local('3D unavailable. Showing still views.', '3D není dostupné. Zobrazeny jsou snímky.');
  return scene.classList.contains('scroll-scene')
    ? local('Scroll to separate. Drag to rotate. Tap a part to inspect it.',
            'Posouváním rozložíte. Tažením otočíte. Klepnutím prozkoumáte součást.')
    : local('Select a stage. Drag to rotate. Tap a part to inspect it.',
            'Vyberte vrstvu. Tažením otočíte. Klepnutím prozkoumáte součást.');
}

function updateStage() {
  const [name, title, titleCs, copy, copyCs] = stages[stage];
  const [id, , , en, cs] = highlights[stage];
  $('#stagePart').href = '?lang='+lang+'#part='+id;
  $('#stagePart span').textContent = local(en, cs);
  $('#stageNumber').textContent = number(stage);
  $('#stageName').textContent = local(title, titleCs);
  $('#stageCopy').textContent = local(copy, copyCs);
  if (state === 'failed') {
    const layer = url('Layer'+number(stage));
    // Keep an alternate photograph available even on a partial download.
    still.onerror = () => { still.onerror = null; photo(still, name); };
    if (still.getAttribute('src') !== layer) still.src = layer;
    still.alt = local('Assembly stage ', 'Vrstva sestavy ') + number(stage) + ' · ' + local(title, titleCs);
  } else if (!viewer) {
    photo(still, 'Gramofon');
  }
  $('#hint').textContent = instruction();
  $('.action span').textContent = state === 'failed'
    ? local('Explore the layers', 'Prozkoumat vrstvy')
    : local('Explore in 3D', 'Prozkoumat ve 3D');
  $('#back').disabled = stage === 0;
  $('#forward').disabled = stage === last;
  Array.from(track.children).forEach((button, i) => {
    button.lastElementChild.textContent = local(highlights[i][1], highlights[i][2]);
    button.setAttribute('aria-label', number(i) + ' · ' + local(stages[i][1], stages[i][2]));
    if (i === stage) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
}

function translate(code) {
  const top = offset();
  const pinned = aligned(top);
  lang = code;
  root.lang = code;
  for (const item of texts) {
    if (item.attr) item.node.setAttribute(item.attr, item[code]);
    else item.node.textContent = item[code];
  }
  for (const button of languages) button.setAttribute('aria-pressed', button.dataset.lang === lang);
  for (const link of detailLinks) link.href = '?lang='+lang+link.hash;
  const picked = partMenu.value;
  partMenu.replaceChildren(new Option(local('Tap or choose a part', 'Vyberte součást'), ''));
  for (const [id, [en, cs]] of Object.entries(parts)) partMenu.add(new Option(local(en, cs), id));
  partMenu.value = picked;
  translateStudy(lang);
  showMeasurement(reading);
  showPhoto(shot);
  updateStage();
  for (const button of document.querySelectorAll('button.round[aria-label]'))
    button.title = button.getAttribute('aria-label');
  if (dialog.open) updateInspection();
  // Czech line breaks can move the start of the sticky section.
  if (pinned) scrollBy(0, offset()-top);
  try { localStorage.setItem('nocturne.language', code); } catch { /* Private browsing */ }
}

// Scroll distance is independent of translated text and the camera orbit.
const range = () => scene.offsetHeight - $('.stage').offsetHeight;
const offset = () => scene.getBoundingClientRect().top - $('header').offsetHeight;
const aligned = top => top <= 1 && top >= -range()-1;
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
  if (dialog.open || album.open) return;
  header.classList.toggle('scrolled', scrollY > 24);
  const marker = header.offsetHeight + 0.3*innerHeight;
  const atEnd = scrollY+innerHeight >= root.scrollHeight-2;
  const current = atEnd ? sections.at(-1) : sections.find(([, section]) => {
    const rect = section.getBoundingClientRect();
    return rect.top <= marker && rect.bottom > marker;
  });
  for (const [link] of sections) {
    if (link === current?.[0]) {
      if (!link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location');
    } else link.removeAttribute('aria-current');
  }
  const top = offset();
  stageAligned = aligned(top);
  if (!scene.classList.contains('scroll-scene')) return;
  const value = clamp(-top/range());
  if (Math.abs(value-progress) > .00001) setProgress(value);
}

function layout() {
  const sticky = !motion.matches && innerHeight >= 660;
  const old = scene.classList.contains('scroll-scene');
  const top = offset();
  const bottom = scene.getBoundingClientRect().bottom;
  const y = scrollY;
  scene.classList.toggle('scroll-scene', sticky);
  if (stageAligned && !dialog.open) {
    // Keep the inspected layer in frame across rotation and text reflow.
    // In reduced motion the scene is a single screen with zero scroll range.
    scrollBy({top: offset() + progress*range(), behavior:'instant'});
  } else if (old !== sticky && top <= 0) {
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
  if (dialog.open) dialog.close();
  inspect.hidden = true;
  for (const link of detailLinks) link.hidden = true;
  showMeasurement(null);
  viewer?.destroy();
  viewer = null;
  canvas.hidden = true;
  still.hidden = false;
  $('#homeView').hidden = true;
  updateStage();
}

// The drawing follows the rendered geometry. The label sits in clear space
// at the edge of the frame. Use the same effective length as the plan view.
function showMeasurement(sample) {
  reading = sample;
  measurement.hidden = !sample;
  if (!sample) return;
  const {index, width, height, x, y, mm, opacity} = sample;
  const onLeft = index === 1 || index === 2;
  const labels = [
    local('Wall', 'Stěna')+' · '+mm[0]+' mm',
    'Ø '+mm[0]+' mm',
    local('Drum', 'Buben')+' · Ø '+mm[0]+' mm',
    armLength.toLocaleString(lang, {maximumFractionDigits:2})+' mm',
    mm[0]+' × '+mm[2]+' mm'
  ];
  const tx = onLeft ? 12 : width-12;
  const ty = Math.max(index === 3 ? 76 : 32, Math.round([.81,.105,.4,.19,.52][index]*height));
  const elbow = [.81,.20,.205,.835,.80][index]*width;
  measurement.style.opacity = opacity;
  const dot = measurement.querySelector('circle');
  dot.setAttribute('cx', x);
  dot.setAttribute('cy', y);
  measurement.querySelector('path').setAttribute('d', 'M'+x+' '+y+' L'+elbow+' '+ty+' H'+tx);
  const label = measurement.querySelector('span');
  label.style.top = ty+'px';
  label.style.left = tx+'px';
  label.style.transform = index === 0 ? 'translate(-100%, 4px)' :
    onLeft ? 'translateY(-100%)' : 'translate(-100%, -100%)';
  if (label.textContent !== labels[index]) label.textContent = labels[index];
}
canvas.addEventListener('measurement', event => showMeasurement(event.detail));

async function load() {
  // A missing module, unavailable WebGL or failed model request must leave
  // the language switch, stage buttons and local photography usable.
  try {
    const {createViewer} = await import('./viewer.js?v=6');
    canvas.hidden = false;
    const instance = await createViewer(canvas, './assets/Gramofon.glb');
    if (state === 'failed') return instance.destroy();
    viewer = instance;
    state = 'ready';
    viewer.resize();
    viewer.setProgress(progress);
    still.hidden = true;
    $('#homeView').hidden = false;
    inspect.hidden = typeof dialog.showModal !== 'function';
    for (const link of detailLinks) link.hidden = inspect.hidden;
    updateStage();
    const part = linkedPart();
    if (part && aligned(offset())) openInspection(inspect, part);
  } catch { fail(); }
}

// The same WebGL context is used at both sizes. A detached inspection has
// its own separation amount and camera so the page keeps its scroll position.
function updateInspection() {
  dialog.classList.toggle('isolated', isolated);
  const detail = parts[partMenu.value];
  const end = isolated ? choices.length-1 : last;
  const fraction = slider.valueAsNumber / Number(slider.max);
  const i = Math.round(fraction * end);
  const name = isolated ? local(detail[0], detail[1]) : local(stages[i][1], stages[i][2]);
  $('#inspectorTitle').textContent = isolated ? local('Part detail','Detail součásti') : name;
  $('#inspectNumber').textContent = number(i) + ' / ' + number(end);
  $('#solo').hidden = !detail;
  $('#solo').textContent = isolated ? local('Assembly','Sestava') : local('Isolate','Oddělit');
  $('#solo').setAttribute('aria-label', isolated ? local('Back to assembly','Zpět k sestavě')
    : local('Isolate selected part','Oddělit vybranou součást'));
  slider.style.setProperty('--amount', fraction*100+'%');
  slider.setAttribute('aria-valuetext', isolated ? name : name+' · '+Math.round(fraction*100)+'%');
  slider.setAttribute('aria-label', isolated ? local('Choose a part','Vybrat součást')
    : local('Assembly separation','Rozložení gramofonu'));
  for (const [button, label] of [
    [$('#layerBack'), isolated ? local('Previous part','Předchozí součást') : local('Previous stage','Předchozí vrstva')],
    [$('#layerNext'), isolated ? local('Next part','Další součást') : local('Next stage','Další vrstva')]
  ]) {
    button.title = label;
    button.setAttribute('aria-label', label);
  }
  const moving = $('#move').getAttribute('aria-pressed') === 'true';
  const caption = isolated && partMenu.value === 'mounts'
    ? local('Samples for the floor, controller, amplifier and driver',
            'Ukázky pro dno, řídicí desku, zesilovač a budič')
    : detail ? local(detail[2], detail[3])
    : moving ? local('Drag to pan. Slide to separate.', 'Tažením posouváte model. Posuvníkem jej rozložíte.')
    : local('Drag to rotate. Pinch or use + to zoom.', 'Tažením otáčíte. Přibližte dvěma prsty nebo tlačítkem +.');
  if ($('#inspectHint').textContent !== caption) $('#inspectHint').textContent = caption;
  $('#layerBack').disabled = fraction === 0;
  $('#layerNext').disabled = fraction === 1;
  if (!isolated) viewer?.setProgress(fraction);
}

function layer(direction) {
  if (isolated) {
    const index = slider.valueAsNumber + direction;
    viewer.highlight(choices[index]);
    if (index === 0 || index === choices.length-1) slider.focus({preventScroll:true});
    return;
  }
  const value = slider.valueAsNumber * last / 1000;
  const next = direction > 0 ? Math.floor(value)+1 : Math.ceil(value)-1;
  slider.valueAsNumber = clamp(next/last) * 1000;
  updateInspection();
  if (!next || next === last) slider.focus({preventScroll:true});
}

function linkedPart(hash=location.hash) {
  const key = hash.startsWith('#part=') ? hash.slice(6) : '';
  return Object.hasOwn(parts, key) ? key : '';
}

// Keep a shareable part URL during inspection without adding a history entry
// for every slider step. Returning restores the caller's original section.
function partLink(id) {
  const link = new URL(location.href);
  link.hash = id ? '#part='+id : returnPoint.hash;
  if (id) link.searchParams.set('lang', lang);
  if (link.href !== location.href) {
    try { history.replaceState(history.state, '', link); } catch { /* Optional inside sandboxed frames. */ }
  }
}

function openInspection(trigger, part) {
  if (!viewer || inspect.hidden || dialog.open) return;
  const top = offset();
  returnPoint = {top, pinned: aligned(top), trigger, hash: linkedPart() ? '#exploded' : location.hash};
  isolated = false;
  slider.max = 1000;
  slider.valueAsNumber = Math.round(progress * 1000);
  dialog.showModal();
  root.classList.add('inspecting');
  $('.inspectModel').append(canvas);
  canvas.setAttribute('aria-describedby', 'inspectHint inspectKeys');
  viewer.inspect(true);
  if (part) {
    viewer.highlight(part);
    viewer.isolate(true);
  }
  updateInspection();
  canvas.focus({preventScroll:true});
}
inspect.onclick = () => openInspection(inspect);
canvas.addEventListener('partpick', event => openInspection(canvas, event.detail));
canvas.addEventListener('keydown', event => {
  if (dialog.open || inspect.hidden || event.repeat || !['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  openInspection(canvas);
});
for (const link of detailLinks) link.onclick = event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
  event.preventDefault();
  openInspection(link, linkedPart(link.hash));
};
dialog.addEventListener('close', () => {
  if (linkedPart()) partLink('');
  root.classList.remove('inspecting');
  measurement.before(canvas);
  canvas.removeAttribute('aria-describedby');
  viewer?.inspect(false);
  // Refit if the phone rotated or the language changed during inspection.
  const target = returnPoint.pinned ? -progress*range() : returnPoint.top;
  scrollBy({top:offset()-target, behavior:'instant'});
  viewer?.resize();
  (viewer ? returnPoint.trigger : track.children[stage]).focus({preventScroll:true});
});
canvas.addEventListener('viewchange', ({detail:{zoom, moving, selected, isolated:single}}) => {
  if (!dialog.open) return;
  if (single !== isolated || (single && selected !== linkedPart()))
    partLink(single ? selected : '');
  if (single !== isolated) {
    if (single) assemblyAmount = slider.valueAsNumber;
    slider.max = single ? choices.length-1 : 1000;
    if (!single) slider.valueAsNumber = assemblyAmount;
    isolated = single;
  }
  if (isolated) slider.valueAsNumber = choices.indexOf(selected);
  partMenu.value = selected;
  $('#zoomValue').textContent = Math.round(zoom*100)+'%';
  $('#zoomOut').disabled = $('#move').disabled = zoom === 1;
  $('#zoomIn').disabled = zoom === 4;
  $('#move').setAttribute('aria-pressed', moving);
  updateInspection();
});
$('#leave').onclick = () => dialog.close();
$('#zoomOut').onclick = () => viewer?.zoomBy(.8);
$('#zoomIn').onclick = () => viewer?.zoomBy(1.25);
$('#move').onclick = () => viewer?.togglePan();
$('#fit').onclick = () => viewer?.reset();
$('#layerNext').onclick = () => layer(1);
$('#layerBack').onclick = () => layer(-1);
slider.oninput = () => isolated ? viewer.highlight(choices[slider.valueAsNumber]) : updateInspection();
partMenu.onchange = () => viewer?.highlight(partMenu.value);
$('#solo').onclick = () => viewer?.isolate(!isolated);

root.classList.add('js');
stages.forEach((_, i) => {
  const button = document.createElement('button');
  const index = document.createElement('span');
  index.textContent = number(i);
  button.append(index, document.createElement('span'));
  button.addEventListener('click', () => select(i));
  track.append(button);
});
for (const button of languages) button.addEventListener('click', () => {
  translate(button.dataset.lang);
  // A shared link should open in the same language, even without storage.
  const link = new URL(location.href);
  link.searchParams.set('lang', lang);
  try { history.replaceState(history.state, '', link); } catch { /* Optional inside sandboxed frames. */ }
});
// The room and camera are fixed. Only the six light bars differ.
const lights = $('#lights');
const unlit = $('#unlit');
function checkCover() {
  const cover = $('#coverPhoto');
  const ready = cover.complete && cover.naturalWidth && unlit.complete && unlit.naturalWidth;
  lights.disabled = !ready;
  if (cover.complete && !cover.naturalWidth && !cover.classList.contains('alternate')) {
    cover.parentNode.querySelector('source')?.remove();
    cover.src = url('Gramofon');
    cover.classList.add('alternate');
  }
  lights.hidden = cover.classList.contains('alternate') || (unlit.complete && !unlit.naturalWidth);
  if (lights.hidden) {
    $('.room').classList.remove('off');
    lights.setAttribute('aria-checked', 'true');
  }
}
for (const image of [unlit, $('#coverPhoto')]) {
  image.addEventListener('load', checkCover);
  image.addEventListener('error', checkCover);
}
checkCover();
lights.onclick = () => {
  const off = $('.room').classList.toggle('off');
  lights.setAttribute('aria-checked', !off);
};

function toggleNavigation(open) {
  header.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', open);
  menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
}
menu.onclick = () => toggleNavigation(!header.classList.contains('expanded'));
document.addEventListener('click', event => {
  if (!header.classList.contains('expanded') || event.composedPath().includes(menu)) return;
  if (!event.target.closest('header .languages')) toggleNavigation(false);
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) toggleNavigation(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('expanded')) {
    toggleNavigation(false);
    menu.focus({preventScroll:true});
  }
});
matchMedia('(max-width: 760px)').addEventListener('change', () => toggleNavigation(false));

function openAlbum() {
  // Avoid fetching the high-resolution gallery on the first screen.
  if (!filmstrip.children.length) {
    gallery.forEach(([stem], i) => {
      const button = document.createElement('button');
      const img = document.createElement('img');
      img.alt = '';
      img.src = url(stem);
      button.append(img);
      button.onclick = () => showPhoto(i);
      filmstrip.append(button);
    });
  }
  showPhoto(shot);
  album.showModal();
  root.classList.add('inspecting');
  $('#galleryClose').focus({preventScroll:true});
}
$('#galleryOpen').hidden = typeof album.showModal !== 'function';
$('#galleryOpen').onclick = openAlbum;
$('#galleryClose').onclick = () => album.close();
album.addEventListener('close', () => {
  root.classList.remove('inspecting');
  // A native dialog may already have restored focus, and the next tap
  // may have moved on to the mobile menu before this queued event runs.
  if (document.activeElement === document.body || album.contains(document.activeElement))
    $('#galleryOpen').focus({preventScroll:true});
});
const portrait = $('.portrait');
let swipe;
portrait.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  swipe = {x:event.clientX, y:event.clientY};
  portrait.setPointerCapture(event.pointerId);
});
portrait.addEventListener('pointerup', event => {
  if (!swipe || !event.isPrimary) return;
  const dx = event.clientX-swipe.x;
  if (Math.abs(dx) > Math.max(40, 1.4*Math.abs(event.clientY-swipe.y))) showPhoto(shot+(dx < 0 ? 1 : -1));
});
portrait.addEventListener('lostpointercapture', () => { swipe = null; });
portrait.ondragstart = () => false;
$('#prev').onclick = () => showPhoto(shot-1);
$('#next').onclick = () => showPhoto(shot+1);
$('.gallery').addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showPhoto(shot+(event.key === 'ArrowLeft' ? -1 : 1));
  if (filmstrip.contains(document.activeElement)) filmstrip.children[shot].focus({preventScroll:true});
});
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
const requested = new URL(location.href).searchParams.get('lang');
translate(['cs', 'en'].includes(requested) ? requested : saved === 'cs' ? 'cs' : 'en');
layout();
motion.addEventListener('change', layout);
window.addEventListener('resize', layout);
window.addEventListener('pageshow', layout);
window.addEventListener('scroll', syncScroll, {passive: true});
function openModelLink() {
  const part = linkedPart();
  if ((!part && location.hash !== '#exploded') || dialog.open) return;
  scene.scrollIntoView({block:'start', behavior:'instant'});
  select(last);
  if (part) openInspection(inspect, part);
}
$('.explodeLink').addEventListener('click', () => {
  if (location.hash === '#exploded') openModelLink();
});
window.addEventListener('hashchange', openModelLink);
window.addEventListener('pageshow', event => { if (!event.persisted) openModelLink(); });

// Keep the full GLB off the critical path. Load once a visitor approaches
// the instrument, focuses the main action or follows a direct link.
let started = false;
function approach() {
  if (started) return;
  started = true;
  near?.disconnect();
  load();
}
const near = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) approach();
}, {rootMargin:'-82px 0px -2px'}) : null;
if (near) {
  near.observe(scene);
  near.observe($('#details'));
  for (const type of ['pointerenter','focus','click']) $('.action').addEventListener(type, approach, {once:true});
} else approach();
