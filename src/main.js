// The Library in the Great Oak: Ouldeon's shelf of Wellon games.
import { BOOKS } from './books.js';
import { CAST, LINES, VISITS, IDLE } from './lines.js';
import { emblem } from './emblems.js';
import * as A from './audio.js';
import { LOCK } from './lock.js';
import { check as checkKnock, make as makeKnock } from './knock.js';

export const VERSION = '0.4.0';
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
    k.innerHTML = '<circle class="hit" r="25"/><circle class="glow" r="22"/><ellipse class="ring" rx="13" ry="11"/><ellipse class="core" rx="7" ry="6"/>';
    k.dataset.i = i; k.setAttribute('aria-label', `Knot at ${i || 12} o\u2019clock`);
    k.addEventListener('click', (e) => { e.stopPropagation(); tapKnot(i); });
    g.appendChild(k); knots.push(k);
  }
  // Three ember sockets below the ring count the taps of a knock
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'g'); p.setAttribute('id', 'pips'); p.setAttribute('class', 'pips');
  p.innerHTML = [-26, 0, 26].map((dx) => `<g class="pip" transform="translate(${cx + dx} ${cy + r + 52})"><circle class="pglow" r="15"/><circle class="psock" r="7.5"/></g>`).join('');
  g.parentNode.appendChild(p);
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
  doorReady = true; $('#door').classList.add('ready');
  if (gate.setting) { $('#doorHint').textContent = 'Touch three knots for the new knock'; armKnots(); return; }
  if (!gate.locked) { $('#doorHint').textContent = 'Touch the door'; return; }
  $('#doorHint').textContent = 'Touch three knots, in their order'; armKnots();
  say(visited ? 'door-ask-return' : 'door-ask');
}

// ---------------- The knock ----------------
// With a lock set, the door opens only to the right three knots in the right order. Only a slow,
// salted hash of the knock is shipped (src/lock.js); the knock itself is never in the page.
const params = new URLSearchParams(location.search);
const gate = {
  setting: params.has('knock'),
  locked: !!(LOCK && LOCK.hash) && sessionStorage.getItem('lib-open') !== (LOCK && LOCK.hash.slice(0, 12)),
  seq: [], busy: false, wrong: 0, first: null
};
function armKnots() {
  $('#door').classList.add('knocking');
  knots.forEach((k) => { k.setAttribute('role', 'button'); k.setAttribute('tabindex', '0'); });
}
function pips() { $('#pips').querySelectorAll('.pip').forEach((p, i) => p.classList.toggle('on', i < gate.seq.length)); }
async function tapKnot(i) {
  if (!doorReady || state.inRoom || gate.busy || !(gate.locked || gate.setting)) { if (!gate.locked && !gate.setting) enter(); return; }
  A.unlock(); A.sfx.knot(i);
  const k = knots[i]; k.classList.remove('struck'); void k.getBBox(); k.classList.add('struck');
  gate.seq.push(i); pips();
  if (gate.seq.length < 3) return;
  const seq = gate.seq; gate.busy = true; $('#pips').classList.add('listen');
  if (gate.setting) { await setKnock(seq); return; }
  const [ok] = await Promise.all([checkKnock(seq, LOCK).catch(() => false), wait(reduced ? 0 : 700)]);
  $('#pips').classList.remove('listen');
  if (ok) {
    sessionStorage.setItem('lib-open', LOCK.hash.slice(0, 12)); gate.locked = false;
    seq.forEach((n, j) => setTimeout(() => knots[n].classList.add('chosen'), j * 160));
    await wait(reduced ? 0 : 600); enter(); return;
  }
  gate.wrong++; A.sfx.shake();
  const d = $('#door'); d.classList.remove('refuse'); void d.offsetWidth; d.classList.add('refuse');
  await wait(450); gate.seq = []; pips();
  if (gate.wrong % 3 === 0) {
    say('door-rest'); $('#door').classList.add('resting'); $('#doorHint').textContent = 'The oak is thinking\u2026';
    await wait(9000); $('#door').classList.remove('resting'); $('#doorHint').textContent = 'Touch three knots, in their order';
  } else say(gate.wrong % 3 === 1 ? 'door-wrong-1' : 'door-wrong-2');
  gate.busy = false;
}
// ?knock: choose a new knock on the real door, twice, and get the line for src/lock.js.
async function setKnock(seq) {
  await wait(reduced ? 0 : 400); $('#pips').classList.remove('listen');
  if (!gate.first) { gate.first = seq; gate.seq = []; pips(); gate.busy = false; $('#doorHint').textContent = 'Touch the same three knots again'; return; }
  const same = seq.join() === gate.first.join(); gate.seq = []; pips();
  if (!same) { gate.first = null; A.sfx.shake(); $('#doorHint').textContent = 'Those differed. Touch three knots for the new knock'; gate.busy = false; return; }
  $('#doorHint').textContent = 'Sealing the knock\u2026';
  const lock = await makeKnock(seq);
  const line = `export const LOCK = ${JSON.stringify(lock)};`;
  const box = $('#knockSet'); box.hidden = false; box.querySelector('code').textContent = line;
  $('#doorHint').textContent = 'The new knock is sealed';
  box.querySelector('button').onclick = async () => { try { await navigator.clipboard.writeText(line); box.querySelector('button').textContent = 'Copied'; } catch { /* select by hand */ } };
}

const t0 = Date.now();
async function enter() {
  if (!doorReady || state.inRoom || gate.locked || gate.setting) return;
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
    el.style.setProperty('--fs', Math.min(0.06, 0.56 / (b.title.length * 0.53)).toFixed(4));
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
// Eight pages, shown as four spreads (title, overview, characters, pictures) or one page at a time on tall screens.
const TABS = [['Title', 0], ['Overview', 2], ['Characters', 4], ['Pictures', 6]];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function people(group, cls = '') {
  if (!group) return '';
  const n = group.items.length;
  return `<h3>${esc(group.title)}</h3><ul class="folk n${n} ${group.tall ? 'tall' : ''} ${cls}">${group.items.map((p) => `
    <li><span class="fp"><img src="${p.img}" alt="" loading="lazy"></span><span class="ft"><b>${esc(p.name)}</b><i>${esc(p.line)}</i></span></li>`).join('')}</ul>`;
}
function acts(group) {
  return `<h3>${esc(group.title)}</h3><ol class="acts">${group.items.map(([n, t, g]) => `<li><span class="an">${n}</span><span class="at"><b>${esc(t)}</b><i>${esc(g)}</i></span></li>`).join('')}</ol>`;
}
// Pictures from the game itself, tipped into the page like plates, two to a page.
function shots(b, from) {
  return `${from ? '' : '<h3>From the game</h3>'}<div class="shots">${b.shots.slice(from, from + 2).map(([src, c], i) => `
    <figure class="shot"><button class="sh" data-shot="${from + i}" aria-label="See it larger: ${esc(c)}"><img src="${src}-s.webp" alt="" loading="lazy"></button>
    <figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>`;
}
function pagesFor(b) {
  const who = CAST[b.voice];
  return [
    // 0: the plate and a word from the book's hero
    `<div class="plate"><img src="${b.plate}" alt=""></div>
     <button class="margin" aria-label="Hear ${who.name}">
       <span class="mp"><img src="${who.portrait}" alt=""><img class="ring" src="art/ui/ui-ring-gold.webp" alt=""></span>
       <span class="mq"><q>${esc(LINES[b.margin[0]][1])}</q><b>${who.name}</b></span>
     </button>`,
    // 1: the title page
    `<p class="kind">${esc(b.kind)}</p><h2>${esc(b.title)}</h2><img class="rule" src="art/ui/ui-rule.webp" alt="">
     <blockquote>${esc(LINES[b.select][1])}<cite>Ouldeon</cite></blockquote>
     <p class="ov">${esc(b.overview)}</p>`,
    // 2: the tale
    `<h3>The tale</h3><div class="tale">${b.tale.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
     <dl class="facts">${b.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`,
    // 3: how it plays
    `<h3>How it plays</h3><ul class="feat">${b.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
     <p class="devices">Plays on ${b.devices.join(' \u00b7 ')}</p>`,
    // 4 and 5: who you meet
    people(b.cast),
    b.acts ? acts(b.acts) : people(b.foes, 'foes'),
    // 6 and 7: pictures from the game
    shots(b, 0), shots(b, 2)
  ];
}
function bookMarkup(b) {
  const pages = pagesFor(b);
  return `
  <button class="close" aria-label="Close the book"><img src="art/ui/ui-close.webp" alt=""></button>
  <nav class="ribbons" aria-label="Chapters">${TABS.map(([t, p], i) => `<button class="rib r${i}" data-go="${p}"><span>${t}</span></button>`).join('')}</nav>
  <div class="pages">
    ${pages.map((html, i) => `<section class="page p${i} ${i % 2 ? 'right' : 'left'}" data-p="${i}"><div class="pc">${html}</div><span class="folio">${i + 1}</span></section>`).join('')}
    <div class="leaf" aria-hidden="true"></div>
  </div>
  <div class="foot">
    <button class="turn prev" aria-label="Previous page"><span>\u2039</span></button>
    <a class="begin" href="${b.url}"><span>Begin</span></a>
    <button class="turn next" aria-label="Next page"><span>\u203A</span></button>
  </div>`;
}
function sizeBook() {
  const book = $('#book'); if (!book) return;
  const short = document.body.classList.contains('short');
  const capH = cap.offsetHeight || 90;
  const W = short ? innerWidth - cap.offsetWidth - 54 : innerWidth - 24, H = (short ? innerHeight - 30 : innerHeight - capH - 58) / 1.09;
  const spread = W / H > 1.05 && (W >= 560 || short);
  let bw, bh;
  if (spread) { bw = Math.min(W, H * 1.5, 1180); bh = bw / 1.5; }
  else { bh = Math.min(H, W / 0.64, 800); bw = bh * 0.64; }
  book.style.setProperty('--bw', `${Math.round(bw)}px`); book.style.setProperty('--bh', `${Math.round(bh)}px`);
  $('#bookLayer').style.setProperty('--bhv', `${Math.round(bh)}px`);
  const was = book.classList.contains('single');
  book.classList.toggle('single', !spread);
  if (was !== !spread) showPage(state.page, false);
}
const pageCount = 8;
function showPage(p, animate = true) {
  const book = $('#book'); if (!book) return;
  const single = book.classList.contains('single');
  if (!single) p -= p % 2;
  p = Math.max(0, Math.min(pageCount - (single ? 1 : 2), p));
  const old = state.page; state.page = p;
  const apply = () => {
    book.dataset.page = p;
    book.querySelectorAll('.page').forEach((el) => {
      const i = +el.dataset.p; el.classList.toggle('on', single ? i === p : i === p || i === p + 1);
    });
    book.querySelectorAll('.rib').forEach((r) => r.classList.toggle('on', single ? +r.dataset.go === p - (p % 2) : +r.dataset.go === p));
    book.querySelector('.prev').disabled = p === 0;
    book.querySelector('.next').disabled = p >= pageCount - (single ? 1 : 2);
  };
  if (!animate || reduced || old === p) { apply(); return; }
  const leaf = book.querySelector('.leaf'); const fwd = p > old;
  leaf.className = `leaf ${single ? 's' : 'd'} ${fwd ? 'fwd' : 'back'}`; void leaf.offsetWidth; leaf.classList.add('go');
  A.sfx.page(); setTimeout(apply, 260); setTimeout(() => { leaf.className = 'leaf'; }, 620);
}
function openBook(id) {
  const b = BOOKS.find((x) => x.id === id); if (!b || b.status !== 'published') return;
  activity(); A.unlock();
  state.open = b; state.page = 0;
  const spine = $(`.spine[data-id="${id}"]`); spine && spine.classList.add('out');
  const layer = $('#bookLayer'); layer.hidden = false;
  layer.innerHTML = `<div id="book" class="book" role="dialog" aria-modal="true" aria-label="${esc(b.title)}">${bookMarkup(b)}</div>`;
  const book = $('#book');
  const L = b.leather;
  for (const [k, v] of Object.entries({ base: L.base, dark: L.dark, tool: L.tool, band: L.band })) book.style.setProperty(`--${k}`, v);
  sizeBook(); showPage(0, false);
  // Fly out of the shelf: start at the spine and grow into place
  if (spine && !reduced) {
    const s = spine.getBoundingClientRect(); const r = book.getBoundingClientRect();
    const dx = s.left + s.width / 2 - (r.left + r.width / 2), dy = s.top + s.height / 2 - (r.top + r.height / 2);
    book.style.setProperty('--from', `translate(${dx}px, ${dy}px) scale(${Math.max(0.08, s.height / r.height * 0.9)}) rotateY(70deg)`);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('show')));
  A.sfx.slide(); setTimeout(() => A.sfx.thud(), reduced ? 0 : 520); setTimeout(() => A.sfx.page(), reduced ? 0 : 780);
  A.playPreview(b.preview);
  const n = (state.opens[id] = (state.opens[id] || 0) + 1);
  say(n === 1 ? b.select : b.margin[(n - 2) % 2]);
  if (location.hash.slice(1) !== id) history.replaceState(null, '', `#${id}`);
  book.querySelector('.close').addEventListener('click', closeBook);
  book.querySelector('.margin').addEventListener('click', () => {
    const m = book.dataset.m === '1' ? 1 : 0; say(b.margin[m]);
    book.dataset.m = m ? '0' : '1';
    book.querySelector('.mq q').textContent = LINES[b.margin[m ? 0 : 1]][1];
  });
  book.querySelector('.prev').addEventListener('click', () => { activity(); showPage(state.page - (book.classList.contains('single') ? 1 : 2)); });
  book.querySelector('.next').addEventListener('click', () => { activity(); showPage(state.page + (book.classList.contains('single') ? 1 : 2)); });
  book.querySelectorAll('.rib').forEach((r) => r.addEventListener('click', () => { activity(); showPage(+r.dataset.go); }));
  book.querySelector('.begin').addEventListener('click', (e) => { e.preventDefault(); begin(b); });
  book.querySelectorAll('.sh').forEach((el) => el.addEventListener('click', () => { activity(); viewShot(b, +el.dataset.shot); }));
  // Swipe to turn pages
  let sx = null;
  book.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  book.addEventListener('pointerup', (e) => {
    if (sx === null) return; const d = e.clientX - sx; sx = null;
    if (Math.abs(d) > 50 && !e.target.closest('button,a')) { const st = book.classList.contains('single') ? 1 : 2; showPage(state.page + (d < 0 ? st : -st)); }
  });
  if (state.kbd) setTimeout(() => book.querySelector('.close').focus({ preventScroll: true }), 50);
}
// A picture at full size, in a fixed frame: close at upper left, turn buttons pinned below.
function viewShot(b, i) {
  let v = $('#viewer');
  if (!v) {
    v = document.createElement('div'); v.id = 'viewer'; v.className = 'viewer'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
    v.innerHTML = `<div class="vframe"><button class="close vclose" aria-label="Close the picture"><img src="art/ui/ui-close.webp" alt=""></button>
      <div class="vimg"><img alt=""></div><p class="vcap"></p>
      <div class="vfoot"><button class="turn vprev" aria-label="Previous picture"><span>\u2039</span></button><span class="vcount"></span>
      <button class="turn vnext" aria-label="Next picture"><span>\u203A</span></button></div></div>`;
    document.body.appendChild(v);
    v.addEventListener('click', (e) => { if (e.target === v) hideShot(); });
    v.querySelector('.vclose').addEventListener('click', hideShot);
    v.querySelector('.vprev').addEventListener('click', () => stepShot(-1));
    v.querySelector('.vnext').addEventListener('click', () => stepShot(1));
  }
  state.shot = { b, i }; v.hidden = false; showShot();
  requestAnimationFrame(() => v.classList.add('show')); A.sfx.page();
  if (state.kbd) setTimeout(() => v.querySelector('.vclose').focus({ preventScroll: true }), 50);
}
function showShot() {
  const v = $('#viewer'), { b, i } = state.shot, [src, c] = b.shots[i];
  v.querySelector('.vimg img').src = `${src}.webp`; v.querySelector('.vcap').textContent = c;
  v.querySelector('.vcount').textContent = `${i + 1} of ${b.shots.length}`;
  v.querySelector('.vprev').disabled = i === 0; v.querySelector('.vnext').disabled = i === b.shots.length - 1;
}
function stepShot(d) {
  const s = state.shot; if (!s) return; const n = s.i + d; if (n < 0 || n >= s.b.shots.length) return;
  s.i = n; A.sfx.page(); showShot();
}
function hideShot() {
  const v = $('#viewer'); if (!v || !state.shot) return; state.shot = null; v.classList.remove('show');
  setTimeout(() => { if (!state.shot) v.hidden = true; }, reduced ? 0 : 300);
}
function closeBook() {
  if (!state.open) return; activity(); hideShot();
  const id = state.open.id; state.open = null;
  const layer = $('#bookLayer'); layer.classList.remove('show');
  $(`.spine[data-id="${id}"]`)?.classList.remove('out');
  A.stopPreview(); A.sfx.thud(); say('book-close');
  history.replaceState(null, '', location.pathname + location.search);
  setTimeout(() => { if (!state.open) { layer.hidden = true; layer.innerHTML = ''; } }, reduced ? 0 : 650);
  if (state.kbd) $(`.spine[data-id="${id}"]`)?.focus({ preventScroll: true });
}
async function begin(b) {
  A.sfx.seal(); $('#book .begin').classList.add('pressed');
  $('#flare').classList.remove('go'); void $('#flare').offsetWidth; $('#flare').classList.add('go');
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
  if (!state.inRoom) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const k = document.activeElement && document.activeElement.closest && document.activeElement.closest('.knot');
    if (k) { e.preventDefault(); tapKnot(+k.dataset.i); } else enter();
    return;
  }
  if (state.shot) {
    if (e.key === 'Escape') hideShot();
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') stepShot(e.key === 'ArrowRight' ? 1 : -1);
    return;
  }
  if (e.key === 'Escape' && state.open) closeBook();
  if (state.open && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { const st = $('#book').classList.contains('single') ? 1 : 2; showPage(state.page + (e.key === 'ArrowRight' ? st : -st)); return; }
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
if (new URLSearchParams(location.search).has('still')) document.body.classList.add('still');
if (new URLSearchParams(location.search).has('debug')) window.__lib = { state, openBook, closeBook, say, enter, tapKnot, gate };
