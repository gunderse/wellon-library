// The Library in the Great Oak: Ouldeon's shelf of Wellon games.
import { BOOKS } from './books.js';
import { CAST, LINES, VISITS, IDLE } from './lines.js';
import { emblem } from './emblems.js';
import * as A from './audio.js';

export const VERSION = '0.1.0';
const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const visited = localStorage.getItem('lib-visited') === '1';
const state = { inRoom: false, open: null, page: 0, lastActivity: Date.now(), seenVisits: new Set(), opens: {} };

// ---------------- Captions and speech ----------------
let speechToken = 0;
const cap = $('#caption'), capImg = $('#capImg'), capName = $('#capName'), capText = $('#capText');
function showCaption(who, text) {
  const c = CAST[who];
  capImg.src = c.portrait; capImg.alt = c.name; capName.textContent = c.name; capText.textContent = text;
  cap.classList.remove('show'); void cap.offsetWidth; cap.classList.add('show');
  $('#ouldeon').classList.toggle('talking', who === 'ouldeon');
}
function hideCaption() { cap.classList.remove('show'); $('#ouldeon').classList.remove('talking'); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Speak a list of line keys in order. A newer call cuts off an older one.
async function say(keys, { hold = 0 } = {}) {
  const token = ++speechToken; A.stopVoice();
  for (const key of [].concat(keys)) {
    const line = LINES[key]; if (!line) continue;
    if (token !== speechToken) return;
    showCaption(line[0], line[1]);
    const start = Date.now();
    const voiced = await A.voice(key);
    if (token !== speechToken) return;
    const words = line[1].split(/\s+/).length;
    const minMs = voiced ? 600 : Math.max(2600, words * 380);
    const left = minMs - (Date.now() - start); if (left > 0) await wait(left);
  }
  if (hold) await wait(hold);
  if (token === speechToken) hideCaption();
}
function quiet() { speechToken++; A.stopVoice(); hideCaption(); }

// ---------------- The door ----------------
const knots = [];
function buildDoor() {
  const g = $('#knots'); const cx = 200, cy = 330, r = 96;
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 6;
    const k = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    k.setAttribute('class', 'knot'); k.setAttribute('transform', `translate(${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)})`);
    k.innerHTML = '<circle class="glow" r="22"/><ellipse class="ring" rx="13" ry="11"/><ellipse class="core" rx="7" ry="6"/>';
    g.appendChild(k); knots.push(k);
  }
}
let doorReady = false;
async function wakeDoor() {
  // Light the knots as the room's art loads (at least a short, steady sequence).
  const urls = ['art/portraits/ouldeon.webp', 'art/ui/ui-ring-gold.webp', ...BOOKS.filter((b) => b.plate).map((b) => b.plate)];
  let loaded = 0; const total = urls.length;
  urls.forEach((u) => { const im = new Image(); im.onload = im.onerror = () => loaded++; im.src = u; });
  const step = visited ? 90 : 170;
  for (let i = 0; i < 12; i++) {
    while (loaded / total < (i + 1) / 13 && Date.now() - t0 < 6000) await wait(40);
    knots[i].classList.add('lit'); await wait(reduced ? 0 : step);
  }
  doorReady = true; $('#doorHint').textContent = 'Touch the door';
  $('#door').classList.add('ready');
}
const t0 = Date.now();
async function enter() {
  if (!doorReady || state.inRoom) return;
  state.inRoom = true;
  A.unlock(); A.sfx.door(); A.playBed('music/door.mp3', { once: true });
  setTimeout(() => A.playBed('music/ouldeon.mp3'), reduced ? 200 : 5200);
  say(visited ? 'door-return' : 'door-first');
  $('#door').classList.add('opening');
  await wait(reduced ? 150 : 1700);
  $('#room').hidden = false; requestAnimationFrame(() => $('#room').classList.add('in'));
  $('#door').classList.add('gone');
  drawBackShelves(); layout();
  await wait(reduced ? 100 : 2600);
  $('#door').hidden = true;
  localStorage.setItem('lib-visited', '1');
  const back = sessionStorage.getItem('lib-left');
  const h = new Date().getHours();
  const welcome = back ? 'return-from-game' : !visited ? 'welcome-first' : (h >= 22 || h < 5) ? 'welcome-night' : (h >= 5 && h < 11) ? 'welcome-morning' : 'welcome-return';
  sessionStorage.removeItem('lib-left');
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash && BOOKS.some((b) => b.id === hash && b.status === 'published')) openBook(hash);
  else say(welcome);
  state.lastActivity = Date.now();
}

// ---------------- The room ----------------
function spineMarkup(b) {
  const L = b.leather;
  return `<span class="leather" style="--base:${L.base};--dark:${L.dark};--band:${L.band};--tool:${L.tool};--ink:${L.ink}">
    <span class="bands"></span><span class="title">${b.title}</span><span class="emb">${emblem(b.emblem, L.tool)}</span>
    ${b.status === 'sealed' ? '<span class="wax"></span>' : ''}</span>`;
}
function buildShelf() {
  const shelf = $('#books');
  BOOKS.forEach((b, i) => {
    const el = document.createElement('button');
    el.className = `spine ${b.status}`; el.dataset.id = b.id; el.style.setProperty('--w', [1, 0.92, 1.08, 0.96, 0.9, 0.84][i]);
    el.style.setProperty('--h', [1, 0.95, 0.98, 0.92, 0.9, 0.86][i]);
    el.setAttribute('aria-label', b.status === 'sealed' ? `${b.title}, sealed` : `Open ${b.title}`);
    el.innerHTML = spineMarkup(b);
    el.addEventListener('pointerenter', () => { if (!state.open) A.sfx.slide(); });
    el.addEventListener('click', () => (b.status === 'sealed' ? sealed(el, b) : openBook(b.id)));
    shelf.appendChild(el);
  });
  // Links for screen readers and search engines
  $('#srList').innerHTML = BOOKS.filter((b) => b.url).map((b) => `<li><a href="${b.url}">${b.title}: ${b.kind}</a></li>`).join('');
}
function sealed(el, b) {
  activity(); A.unlock(); A.sfx.shake();
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
  say(b.sealed);
}

// Back wall of books, painted once per size
function drawBackShelves() {
  const c = $('#wall'); const dpr = Math.min(2, devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight; c.width = W * dpr; c.height = H * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // living heartwood wall
  const bg = g.createRadialGradient(W / 2, H * 0.55, 40, W / 2, H * 0.5, Math.max(W, H) * 0.8);
  bg.addColorStop(0, '#5a3a22'); bg.addColorStop(0.5, '#35210f'); bg.addColorStop(1, '#120a05');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // growth rings and grain
  g.globalAlpha = 0.07; g.strokeStyle = '#d9a86a';
  for (let i = 0; i < 70; i++) { g.lineWidth = 1 + rnd() * 2; g.beginPath();
    const x = rnd() * W; g.moveTo(x, -10);
    for (let y = 0; y < H + 20; y += 20) g.lineTo(x + Math.sin(y / 60 + i) * 8 + (rnd() - 0.5) * 3, y);
    g.stroke(); }
  g.globalAlpha = 1;
  const rows = H > W ? 5 : 4; const top = H * 0.06, bottom = H * 0.86, rowH = (bottom - top) / rows;
  const hues = ['#5b2a1f', '#2f4a32', '#6a4a22', '#3a2a40', '#7a5a34', '#24364a', '#4f3a26', '#6b3424', '#3e4a2a', '#2a2a2a'];
  for (let r = 0; r < rows; r++) {
    const baseY = top + rowH * (r + 1);
    const curve = (x) => -Math.pow((x - W / 2) / (W / 2), 2) * rowH * 0.18;
    let x = -10;
    while (x < W + 10) {
      const bw = 8 + rnd() * 16, bh = rowH * (0.58 + rnd() * 0.3), y = baseY + curve(x);
      if (rnd() < 0.05) { x += bw * 2; continue; }
      const col = hues[(rnd() * hues.length) | 0]; const lean = rnd() < 0.06 ? (rnd() - 0.5) * 0.25 : 0;
      g.save(); g.translate(x, y); g.rotate(lean);
      const sg = g.createLinearGradient(0, 0, bw, 0); sg.addColorStop(0, '#000'); sg.addColorStop(0.25, col); sg.addColorStop(0.7, col); sg.addColorStop(1, '#000');
      g.fillStyle = sg; g.fillRect(0, -bh, bw - 1, bh);
      g.fillStyle = 'rgba(214,170,90,.45)'; g.fillRect(1, -bh * 0.85, bw - 3, 1.5); g.fillRect(1, -bh * 0.2, bw - 3, 1.5);
      g.restore(); x += bw;
    }
    // shelf plank
    g.beginPath(); for (let px = 0; px <= W; px += 8) g.lineTo(px, baseY + curve(px)); g.lineTo(W, baseY + curve(W) + 12);
    for (let px = W; px >= 0; px -= 8) g.lineTo(px, baseY + curve(px) + 12); g.closePath();
    const pg = g.createLinearGradient(0, baseY, 0, baseY + 12); pg.addColorStop(0, '#7a5232'); pg.addColorStop(1, '#2a180c');
    g.fillStyle = pg; g.fill();
  }
  // darken the wall so the featured shelf stands forward
  const v = g.createRadialGradient(W / 2, H * 0.62, Math.min(W, H) * 0.2, W / 2, H * 0.5, Math.max(W, H) * 0.75);
  v.addColorStop(0, 'rgba(10,5,2,.35)'); v.addColorStop(1, 'rgba(6,3,1,.88)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
}

// Dust in the candlelight
function motes() {
  if (reduced) return;
  const c = $('#motes'); const g = c.getContext('2d'); let W, H; const ps = [];
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
  size(); addEventListener('resize', size);
  for (let i = 0; i < 38; i++) ps.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.6, s: 0.02 + Math.random() * 0.05, p: Math.random() * 6 });
  const tick = (t) => {
    g.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.y -= p.s / 1000; p.x += Math.sin(t / 3000 + p.p) / 9000; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
      const a = 0.25 + 0.25 * Math.sin(t / 700 + p.p);
      g.fillStyle = `rgba(255,214,150,${a})`; g.beginPath(); g.arc(p.x * W, p.y * H, p.r, 0, 7); g.fill();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ---------------- The open book ----------------
function bookMarkup(b) {
  const who = CAST[b.cast];
  return `
  <button class="close" aria-label="Close the book"><img src="art/ui/ui-close.webp" alt=""></button>
  <div class="page left" data-p="0">
    <div class="plate"><img src="${b.plate}" alt=""></div>
    <button class="margin" aria-label="Hear ${who.name}">
      <span class="mp"><img src="${who.portrait}" alt=""><img class="ring" src="art/ui/ui-ring-gold.webp" alt=""></span>
      <span class="mq"><q>${LINES[b.margin[0]][1]}</q><b>${who.name}</b></span>
    </button>
    <button class="turn next" aria-label="Turn the page">Turn the page \u203A</button>
  </div>
  <div class="page right" data-p="1">
    <p class="kind">${b.kind}</p>
    <h2>${b.title}</h2>
    <img class="rule" src="art/ui/ui-rule.webp" alt="">
    <blockquote>${LINES[b.select][1]}<cite>Ouldeon</cite></blockquote>
    <p class="how">${b.how}</p>
    <p class="devices">Plays on ${b.devices.join(' \u00b7 ')}</p>
    <button class="turn prev" aria-label="Back a page">\u2039 Back</button>
    <a class="begin" href="${b.url}"><span>Begin</span></a>
  </div>`;
}
function sizeBook() {
  const book = $('#book'); if (!book) return;
  const short = document.body.classList.contains('short');
  const capH = cap.offsetHeight || 90;
  const W = short ? innerWidth - cap.offsetWidth - 54 : innerWidth - 24, H = short ? innerHeight - 24 : innerHeight - capH - 40;
  const spread = W / H > 1.05 && (W >= 560 || short);
  let bw, bh;
  if (spread) { bw = Math.min(W, H * 1.5, 1180); bh = bw / 1.5; }
  else { bh = Math.min(H, W / 0.62, 780); bw = bh * 0.62; }
  book.style.setProperty('--bw', `${Math.round(bw)}px`); book.style.setProperty('--bh', `${Math.round(bh)}px`);
  book.classList.toggle('single', !spread);
}
function openBook(id) {
  const b = BOOKS.find((x) => x.id === id); if (!b || b.status !== 'published') return;
  activity(); A.unlock();
  state.open = b; state.page = 0;
  const spine = $(`.spine[data-id="${id}"]`); spine && spine.classList.add('out');
  const layer = $('#bookLayer'); layer.hidden = false;
  layer.innerHTML = `<div id="book" class="book" role="dialog" aria-modal="true" aria-label="${b.title}" data-page="0">${bookMarkup(b)}</div>`;
  const book = $('#book');
  book.style.setProperty('--base', b.leather.base); book.style.setProperty('--dark', b.leather.dark);
  sizeBook();
  requestAnimationFrame(() => { layer.classList.add('show'); });
  A.sfx.thud(); setTimeout(() => A.sfx.page(), reduced ? 0 : 450);
  A.playPreview(b.preview);
  const n = (state.opens[id] = (state.opens[id] || 0) + 1);
  say(n === 1 ? b.select : b.margin[(n - 2) % 2]);
  if (location.hash.slice(1) !== id) history.replaceState(null, '', `#${id}`);
  book.querySelector('.close').addEventListener('click', closeBook);
  book.querySelector('.margin').addEventListener('click', () => {
    const k = b.margin[book.dataset.m === '1' ? 1 : 0]; say(k);
    book.dataset.m = book.dataset.m === '1' ? '0' : '1';
    book.querySelector('.mq q').textContent = LINES[b.margin[book.dataset.m === '1' ? 1 : 0]][1];
  });
  book.querySelectorAll('.turn').forEach((t) => t.addEventListener('click', () => turn(t.classList.contains('next') ? 1 : 0)));
  book.querySelector('.begin').addEventListener('click', (e) => { e.preventDefault(); begin(b); });
  if (state.kbd) setTimeout(() => book.querySelector('.close').focus({ preventScroll: true }), 50);
}
function turn(p) { const book = $('#book'); if (!book) return; state.page = p; book.dataset.page = p; A.sfx.page(); activity(); }
function closeBook() {
  if (!state.open) return; activity();
  const id = state.open.id; state.open = null;
  const layer = $('#bookLayer'); layer.classList.remove('show');
  $(`.spine[data-id="${id}"]`)?.classList.remove('out');
  A.stopPreview(); A.sfx.thud(); say('book-close');
  history.replaceState(null, '', location.pathname + location.search);
  setTimeout(() => { if (!state.open) { layer.hidden = true; layer.innerHTML = ''; } }, reduced ? 0 : 450);
  $(`.spine[data-id="${id}"]`)?.focus({ preventScroll: true });
}
async function begin(b) {
  A.sfx.seal(); $('#flare').classList.remove('go'); void $('#flare').offsetWidth; $('#flare').classList.add('go');
  sessionStorage.setItem('lib-left', b.id);
  const spoken = say(b.begin);
  await Promise.race([spoken, wait(3200)]);
  await wait(reduced ? 0 : 250);
  location.href = b.url;
}

// ---------------- Visitors and idle talk ----------------
function activity() { state.lastActivity = Date.now(); }
setInterval(() => {
  if (!state.inRoom || state.open || document.hidden) return;
  if (Date.now() - state.lastActivity < 38000) return;
  const left = VISITS.filter((v) => !state.seenVisits.has(v[0]));
  if (left.length && Math.random() < 0.7) { const v = left[(Math.random() * left.length) | 0]; state.seenVisits.add(v[0]); say(v); }
  else say(IDLE[(Math.random() * IDLE.length) | 0]);
  state.lastActivity = Date.now();
}, 4000);

// ---------------- Layout, parallax, controls ----------------
function layout() {
  const W = innerWidth, H = innerHeight;
  const tall = H > W;
  const per = 6 * 0.2;
  const short = !tall && H < 520;
  const sh = Math.min(H * (tall ? 0.36 : short ? 0.56 : 0.44), (W * (tall ? 0.9 : short ? 0.5 : 0.62)) / per, 400);
  document.documentElement.style.setProperty('--spineH', `${Math.round(sh)}px`);
  document.body.classList.toggle('tall', tall);
  document.body.classList.toggle('short', !tall && H < 520);
  sizeBook();
}
addEventListener('resize', () => { layout(); if (state.inRoom) drawBackShelves(); });
if (!reduced) addEventListener('pointermove', (e) => {
  const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
  document.documentElement.style.setProperty('--px', dx.toFixed(3)); document.documentElement.style.setProperty('--py', dy.toFixed(3));
});
addEventListener('pointerdown', () => { state.kbd = false; }, true);
addEventListener('keydown', (e) => {
  state.kbd = true;
  if (!state.inRoom) { if (e.key === 'Enter' || e.key === ' ') enter(); return; }
  if (e.key === 'Escape' && state.open) closeBook();
  if (!state.open && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    const s = [...document.querySelectorAll('.spine')]; const i = s.indexOf(document.activeElement);
    const n = s[(i + (e.key === 'ArrowRight' ? 1 : -1) + s.length) % s.length]; n.focus(); A.sfx.slide();
  }
});
function hud() {
  const p = A.audioPrefs();
  $('#btnMusic').classList.toggle('off', !p.music); $('#btnVoice').classList.toggle('off', !p.voice);
  $('#btnMusic').setAttribute('aria-pressed', p.music); $('#btnVoice').setAttribute('aria-pressed', p.voice);
}
$('#btnMusic').addEventListener('click', () => { A.unlock(); A.toggle('music'); hud(); });
$('#btnVoice').addEventListener('click', () => { A.unlock(); A.toggle('voice'); hud(); });
$('#ouldeon').addEventListener('click', () => { activity(); A.unlock(); say(IDLE[(Math.random() * IDLE.length) | 0]); });
$('#stair').addEventListener('click', () => { activity(); A.unlock(); say('stair'); });
$('#door').addEventListener('click', enter);
cap.addEventListener('click', quiet);

let installEvt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('#btnInstall').hidden = false; });
$('#btnInstall').addEventListener('click', async () => {
  if (!installEvt) return; say('install'); installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('#btnInstall').hidden = true;
});
addEventListener('offline', () => state.inRoom && say('offline'));
addEventListener('pageshow', (e) => {
  if (e.persisted) { $('#flare').classList.remove('go'); if (state.inRoom) { sessionStorage.removeItem('lib-left'); say('return-from-game'); } }
});

// ---------------- Start ----------------
buildDoor(); buildShelf(); layout(); hud(); motes(); wakeDoor();
$('#ver').textContent = `v${VERSION}`;
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('claude.ai') && !location.hostname.endsWith('claudeusercontent.com')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
if (new URLSearchParams(location.search).has('debug')) window.__lib = { state, openBook, closeBook, say, enter };
