// The Library in the Great Oak: Ouldeon's shelf of Wellon games.
import { BOOKS } from './books.js';
import { CAST, LINES, VISITS, IDLE, TALK } from './lines.js';
import { emblem } from './emblems.js';
import * as A from './audio.js';
import { RUNES } from './runes.js';
import { LOCK } from './lock.js';
import { HERO_BOOK, SHEETS, ABILITIES } from './heroes.js';
import { check as checkKnock, make as makeKnock } from './knock.js';

export const VERSION = '0.7.19';
const $ = (s, r = document) => r.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const visited = localStorage.getItem('lib-visited') === '1';
const state = { ink: {}, inRoom: false, open: null, page: 0, trail: [], lastActivity: Date.now(), opens: {} };

// ---------------- Captions and speech ----------------
let speechToken = 0;
const cap = $('#caption'), capImg = $('#capImg'), capName = $('#capName'), capText = $('#capText');
function showCaption(who, text) {
  const c = CAST[who];
  capImg.src = c.portrait; capImg.alt = c.name; capName.textContent = c.name; capText.textContent = text;
  cap.classList.remove('show'); void cap.offsetWidth; cap.classList.add('show');
  $('#ouldeon').classList.toggle('talking', who === 'ouldeon');
  if (who === 'ouldeon') pose(/\b(ha|laugh|joke|smile|enjoy|pretend)\b/i.test(text) ? 'laugh' : 'speak');
}
// Ouldeon in his chair: reading, speaking, pointing (a book is open) or amused
function pose(p) { const el = $('#ouldeon'); if (el) el.dataset.pose = p; }
function restPose() { pose(state.open ? 'point' : 'read'); }
function hideCaption() { cap.classList.remove('show'); $('#ouldeon').classList.remove('talking'); restPose(); }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Speak a list of line keys in order. A newer call cuts off an older one.
// One voice at a time: a new line waits for the one being spoken to finish, never talks over it.
// Chatter (idle lines, a visitor who wanders in) is dropped while anyone speaks or waits to.
// cut: true stops what is being said first (only for a step that leaves the room, like Begin).
let speaking = false, pending = null;
function say(keys, { hold = 0, chatter = false, cut = false } = {}) {
  if (cut) quiet();
  if (chatter && (speaking || pending)) return Promise.resolve(false);
  if (!speaking) return speak(keys, hold);
  return new Promise((res) => { if (pending) pending.res(false); pending = { keys, hold, res }; });
}
async function speak(keys, hold) {
  const token = ++speechToken; speaking = true; A.stopVoice();
  for (const key of [].concat(keys)) {
    const line = LINES[key]; if (!line) continue;
    if (token !== speechToken) return false;
    let start = Date.now();
    const voiced = await A.voice(key, () => { if (token === speechToken) { showCaption(line[0], line[1]); start = Date.now(); } });
    if (token !== speechToken) return false;
    const words = line[1].split(/\s+/).length;
    const minMs = voiced ? 700 : Math.max(2600, words * 380);
    const left = minMs - (Date.now() - start); if (left > 0) await wait(left);
  }
  if (hold) await wait(hold);
  if (token !== speechToken) return false;
  if (pending) { const p = pending; pending = null; await wait(350); if (token !== speechToken) { p.res(false); return true; } speak(p.keys, p.hold).then(p.res); return true; }
  speaking = false; hideCaption(); return true;
}
function quiet() { speechToken++; speaking = false; if (pending) { pending.res(false); pending = null; } A.stopVoice(); hideCaption(); }

// ---------------- The door ----------------
const knots = [];
function buildDoor() {
  // Twelve runes in a ring on the painted door, each a feeling (painting coordinates, 2048 square)
  const g = $('#knots'); const cx = 1022, cy = 1130, rx = 150, ry = 178;
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 6;
    const k = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    k.setAttribute('class', 'knot'); k.setAttribute('transform', `translate(${(cx + rx * Math.cos(a)).toFixed(1)} ${(cy + ry * Math.sin(a)).toFixed(1)})`);
    const [name, d] = RUNES[i];
    // Eric's painted roundel twice: a dimmed copy at rest, and the full copy that lights over it
    k.innerHTML = `<circle class="hit" r="44"/><image class="glow" href="art/lib/rune-halo.webp" x="-47" y="-47" width="94" height="94"/><image class="rdim" href="art/lib/rune-${i}.webp" x="-37" y="-37" width="74" height="74"/><image class="core" href="art/lib/rune-${i}.webp" x="-37" y="-37" width="74" height="74"/><title>${name}</title>`;
    k.dataset.i = i; k.setAttribute('aria-label', `Rune of ${name}`);
    let hold = 0, held = false;
    k.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showTip(i); });
    k.addEventListener('pointerleave', (e) => { clearTimeout(hold); hideTip(e.pointerType === 'mouse' ? 0 : 1200); });
    k.addEventListener('pointerdown', (e) => { held = false; if (e.pointerType !== 'mouse') hold = setTimeout(() => { held = true; showTip(i); }, 420); });
    k.addEventListener('pointerup', (e) => { clearTimeout(hold); if (held) hideTip(1400); });
    k.addEventListener('contextmenu', (e) => e.preventDefault());
    k.addEventListener('click', (e) => { e.stopPropagation(); if (held) { held = false; return; } tapKnot(i); });
    g.appendChild(k); knots.push(k);
  }
  // Three ember sockets below the ring count the taps of a knock
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'g'); p.setAttribute('id', 'pips'); p.setAttribute('class', 'pips');
  p.innerHTML = [-52, 0, 52].map((dx) => `<g class="pip" transform="translate(${cx + dx} ${cy + ry + 118})"><circle class="pglow" r="30"/><image class="pempty" href="art/lib/socket.webp" x="-21" y="-21" width="42" height="42"/><image class="plit" href="art/lib/socket-lit.webp" x="-21" y="-21" width="42" height="42"/></g>`).join('');
  g.parentNode.appendChild(p);
  const tip = document.createElementNS('http://www.w3.org/2000/svg', 'g'); tip.setAttribute('id', 'runeTip'); tip.setAttribute('class', 'runetip');
  tip.innerHTML = '<image href="art/ui/rune-label.webp" x="-115" y="-37" width="230" height="67" preserveAspectRatio="none"/><text x="0" y="10"></text>';
  g.parentNode.appendChild(tip);
}
let doorReady = false;
// Phones have no hover, so there a rune shows its feeling while it is held; a short tap still knocks
const TOUCH = matchMedia('(hover: none)').matches;
const KNOCK_HINT = TOUCH ? 'Three runes, in their order. Hold one to read it.' : 'Touch three runes, in their order';
let tipTimer = 0;
function showTip(i) {
  const tip = $('#runeTip'); if (!tip) return; clearTimeout(tipTimer);
  const k = knots[i]; const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(k.getAttribute('transform'));
  const x = +m[1], y = +m[2]; tip.querySelector('text').textContent = RUNES[i][0];
  tip.setAttribute('transform', `translate(${x} ${y - 66})`); tip.classList.add('on');
  const w = Math.max(230, tip.querySelector('text').getComputedTextLength() + 70); const r = tip.querySelector('image');
  r.setAttribute('x', -w / 2); r.setAttribute('width', w);
}
function hideTip(after = 0) { clearTimeout(tipTimer); tipTimer = setTimeout(() => $('#runeTip')?.classList.remove('on'), after); }
async function wakeDoor() {
  A.preloadVoice(visited ? ['welcome-return', 'leave', 'door-ask-return', 'door-return', 'welcome-return', 'welcome-night', 'welcome-morning', 'return-from-game'] : ['door-ask', 'door-first', 'welcome-first']);
  // Light the knots as the room's art loads (at least a short, steady sequence).
  const urls = ['art/lib/room.webp', 'art/lib/rune-0.webp', 'art/lib/rune-halo.webp', 'art/portraits/ouldeon.webp', 'art/ui/ui-ring-gold.webp', ...BOOKS.filter((b) => b.plate).map((b) => b.plate)];
  let loaded = 0; const total = urls.length;
  urls.forEach((u) => { const im = new Image(); im.onload = im.onerror = () => loaded++; im.src = u; });
  const step = visited ? 90 : 170;
  for (let i = 0; i < 12; i++) {
    while (loaded / total < (i + 1) / 13 && Date.now() - t0 < 6000) await wait(40);
    knots[i].classList.add('lit'); await wait(reduced ? 0 : step);
  }
  doorReady = true; $('#door').classList.add('ready');
  if (gate.setting) { $('#doorHint').textContent = 'Touch three runes for the new knock'; armKnots(); return; }
  if (!gate.locked) { $('#doorHint').textContent = 'Touch the door'; if (earlyTap) { earlyTap = false; enter(); } return; }
  // Sound can only start after a touch, so the door waits for one before Ouldeon speaks
  $('#doorHint').textContent = 'Touch the door to wake it'; $('#door').classList.add('asleep');
  if (earlyTap) { earlyTap = false; wakeGate(); }
}
// The first touch of a locked door: a knock (on a return visit), a breath, then Ouldeon asks for the runes
// The knots wake only once Ouldeon has asked, so the touch that woke the door is never taken as a knock.
async function wakeGate() {
  if (gate.awake) return; gate.awake = true; A.unlock();
  $('#doorHint').textContent = ''; $('#door').classList.remove('asleep'); $('#door').classList.add('woken');
  if (visited) { A.sfx.knock(); await wait(reduced ? 200 : 1100); } else await wait(reduced ? 100 : 500);
  await Promise.race([say(visited ? 'door-ask-return' : 'door-ask'), wait(9000)]);
  // the door answers: each rune flares in turn, and only then does a touch count as a knock
  for (let i = 0; i < knots.length; i++) { knots[i].classList.add('ready'); if (!reduced) await wait(45); }
  A.sfx.awake();
  $('#doorHint').textContent = KNOCK_HINT; armKnots(); gate.armed = true;
}

// ---------------- The knock ----------------
// With a lock set, the door opens only to the right three knots in the right order. Only a slow,
// salted hash of the knock is shipped (src/lock.js); the knock itself is never in the page.
const params = new URLSearchParams(location.search);
// Someone who has knocked rightly on this device is let in again without knocking, until they leave by the door,
// the knock is changed (the mark names the knock it was made for), or seven days have passed since that knock.
const OPEN_FOR = 7 * 24 * 3600 * 1000;
function stillOpen() {
  if (!(LOCK && LOCK.hash)) return false;
  const [mark, at] = String(localStorage.getItem('lib-open') || '').split('|');
  const ok = mark === LOCK.hash.slice(0, 12) && +at > 0 && Date.now() - +at < OPEN_FOR && +at <= Date.now() + 60000;
  if (!ok) localStorage.removeItem('lib-open');
  return ok;
}
const wasOpen = stillOpen();
const gate = {
  setting: params.has('knock'),
  locked: !!(LOCK && LOCK.hash) && !wasOpen,
  through: wasOpen,
  seq: [], busy: false, wrong: 0, first: null, awake: false, armed: false
};
function armKnots() {
  $('#door').classList.add('knocking');
  knots.forEach((k) => { k.setAttribute('role', 'button'); k.setAttribute('tabindex', '0'); });
}
function pips() { $('#pips').querySelectorAll('.pip').forEach((p, i) => p.classList.toggle('on', i < gate.seq.length)); }
async function tapKnot(i) {
  if (!doorReady) { doorTap(); return; }
  if (state.inRoom || gate.busy || !(gate.locked || gate.setting)) { if (!gate.locked && !gate.setting) enter(); return; }
  if (gate.locked && !gate.setting && !gate.awake) { wakeGate(); return; }
  if (gate.locked && !gate.setting && !gate.armed) return; // Ouldeon is still asking: not a knock yet
  A.unlock(); A.sfx.knot(i);
  const k = knots[i]; k.classList.remove('struck'); void k.getBBox(); k.classList.add('struck');
  gate.seq.push(i); pips();
  if (gate.seq.length < 3) return;
  const seq = gate.seq; gate.busy = true; $('#pips').classList.add('listen');
  if (gate.setting) { await setKnock(seq); return; }
  const [ok] = await Promise.all([checkKnock(seq, LOCK).catch(() => false), wait(reduced ? 0 : 700)]);
  $('#pips').classList.remove('listen');
  if (ok) {
    localStorage.setItem('lib-open', `${LOCK.hash.slice(0, 12)}|${Date.now()}`); gate.locked = false;
    seq.forEach((n, j) => setTimeout(() => knots[n].classList.add('chosen'), j * 160));
    $('#door').classList.add('granted'); A.sfx.granted();
    await wait(reduced ? 0 : 1500); enter(); return;
  }
  gate.wrong++; A.sfx.shake();
  const d = $('#door'); d.classList.remove('refuse'); void d.offsetWidth; d.classList.add('refuse');
  await wait(450); gate.seq = []; pips();
  if (gate.wrong % 3 === 0) {
    say('door-rest'); $('#door').classList.add('resting'); $('#doorHint').textContent = 'The oak is thinking\u2026';
    await wait(9000); $('#door').classList.remove('resting'); $('#doorHint').textContent = KNOCK_HINT;
  } else say(gate.wrong % 3 === 1 ? 'door-wrong-1' : 'door-wrong-2');
  gate.busy = false;
}
// ?knock: choose a new knock on the real door, twice, and get the line for src/lock.js.
async function setKnock(seq) {
  await wait(reduced ? 0 : 400); $('#pips').classList.remove('listen');
  if (!gate.first) { gate.first = seq; gate.seq = []; pips(); gate.busy = false; $('#doorHint').textContent = 'Touch the same three runes again'; return; }
  const same = seq.join() === gate.first.join(); gate.seq = []; pips();
  if (!same) { gate.first = null; A.sfx.shake(); $('#doorHint').textContent = 'Those differed. Touch three runes for the new knock'; gate.busy = false; return; }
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
  A.unlock();
  const back = sessionStorage.getItem('lib-left'); sessionStorage.removeItem('lib-left');
  const h = new Date().getHours();
  const welcome = back ? 'return-from-game' : !visited ? 'welcome-first' : (h >= 22 || h < 5) ? 'welcome-night' : (h >= 5 && h < 11) ? 'welcome-morning' : 'welcome-return';
  const hash = decodeURIComponent(location.hash.slice(1));
  const toBook = hash && (hash === 'heroes' || BOOKS.some((b) => b.id === hash && b.status === 'published'));
  // Already let in on this device: one touch knocks, and the door opens straight to Ouldeon's greeting
  if (gate.through) { A.sfx.knock(); $('#doorHint').textContent = ''; await wait(reduced ? 150 : 800); }
  A.sfx.door(); A.playBed('music/door.mp3', { once: true });
  setTimeout(() => A.playBed('music/ouldeon.mp3'), reduced ? 200 : 5200);
  if (!gate.through) say(visited ? 'door-return' : 'door-first');
  $('#door').classList.add('opening');
  await wait(reduced ? 150 : gate.through ? 1100 : 1700);
  $('#room').hidden = false; requestAnimationFrame(() => { $('#room').classList.add('in'); layout(); }); setTimeout(layout, 1200);
  $('#door').classList.add('gone');
  drawBackShelves(); layout();
  if (gate.through && !toBook) say(welcome); // greeted as the room comes into view
  await wait(reduced ? 100 : 2600);
  $('#door').hidden = true;
  localStorage.setItem('lib-visited', '1');
  if (toBook) openBook(hash);
  else if (!gate.through) say(welcome);
  state.lastActivity = Date.now();
  const q = new URLSearchParams(location.search);
  if (q.has('visit')) setTimeout(() => visitNow(q.get('visit')), reduced ? 500 : 4500);
  setTimeout(checkInk, reduced ? 300 : 2500);
  for (const c of Object.values(COVER)) { const im = new Image(); im.src = `art/lib/cover-${c}.webp`; }
  setTimeout(() => A.preloadVoice([...VISITS.flat(), ...IDLE.flat(), ...Object.values(TALK).flat(2), 'alance', 'stair', 'book-close', 'leave', 'juke-open']), 3000);
}

// ---------------- The room ----------------
const SPINE = { 'defend-the-realm': 'dtr', 'solitary-warden': 'sw', 'battle-of-wellon': 'bow', 'roads-of-wellon': 'roads', 'company-of-the-oak': 'coo', 'lost-reach': 'lr', 'adventure-begins': 'sealed', untitled: 'untitled', heroes: 'heroes' };
// Where each painted spine leaves room for its title: [top, bottom] as fractions of the spine's height
const TITLE_ROOM = { lr: [0.15, 0.7], coo: [0.15, 0.7], dtr: [0.16, 0.7], sw: [0.12, 0.7], bow: [0.14, 0.72], roads: [0.13, 0.7], sealed: [0.04, 0.53], untitled: [0.06, 0.5], heroes: [0.31, 0.67] };
function spineMarkup(b) {
  const L = b.leather; const k = SPINE[b.id]; const [t, bt] = TITLE_ROOM[k];
  // the title is sized so it sits inside its room with a clear margin at each end
  const lines = splitTitle(b.title); const longest = Math.max(...lines.map((l) => l.length));
  const plate = k === 'heroes' ? 0.4 : 2.2; // the ledger's title is inked straight on its paper label, with no leather plate around it
  const fs = Math.min(0.066, ((bt - t) * 0.86) / (longest * 0.62 + plate)).toFixed(4);
  return `<span class="leather painted art-${k}" style="--base:${L.base};--dark:${L.dark};--band:${L.band};--tool:${L.tool};--ink:${L.ink};--t:${t * 100}%;--b:${(1 - bt) * 100}%;--fs2:${fs};background-image:url(art/lib/spine-${k}.webp)">
    ${k === 'untitled' ? '' : `<span class="title"><i><b>${lines.join('<br>')}</b></i></span>`}</span>`;
}
// A long title is set on two lines, broken at the space nearest the middle; a very long one on three
function splitTitle(t) {
  if (t.length <= 10) return [t];
  const split2 = (x) => { const mid = x.length / 2; let best = -1;
    for (let i = 0; i < x.length; i++) if (x[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
    return best < 0 ? [x] : [x.slice(0, best), x.slice(best + 1)]; };
  const two = split2(t);
  if (Math.max(...two.map((l) => l.length)) <= 12) return two;
  const w = t.split(' '); if (w.length < 3) return two;
  let best = two, bestLen = Math.max(...two.map((l) => l.length));
  for (let i = 1; i < w.length - 1; i++) for (let j = i + 1; j < w.length; j++) {
    const three = [w.slice(0, i).join(' '), w.slice(i, j).join(' '), w.slice(j).join(' ')];
    const m = Math.max(...three.map((l) => l.length)); if (m < bestLen) { best = three; bestLen = m; }
  }
  return best;
}
function readBookChronicle(id) {
  try {
    const rawBooks = localStorage.getItem('wellon_library_books_v1');
    if (rawBooks) {
      const parsed = JSON.parse(rawBooks);
      if (parsed && typeof parsed === 'object' && parsed[id]) return parsed[id];
    }
    if (id === 'solitary-warden') {
      const rawSw = localStorage.getItem('wellon_chronicle_solitary_warden_v1');
      if (rawSw) return JSON.parse(rawSw);
    }
  } catch { /* ignore private storage */ }
  return null;
}

function chronicleMarkup(b) {
  const c = readBookChronicle(b.id);
  if (!c || b.id !== 'solitary-warden') return '';
  const nights = Math.max(0, Number(c.nightsCleared || 0));
  const queens = Math.max(0, Number(c.queensRevealed || 0));
  const lit = Math.max(0, Number(c.chamberLit || 0));
  const dailies = Math.max(0, Number(c.dailyWatchesCleared || 0));
  if (nights === 0 && lit <= 1 && dailies === 0 && !c.campaignWon) return '';
  const seals = { 1: 'Iron Seal', 2: 'Ash Seal', 3: "Wither's Seal" };
  const seal = seals[c.bestStakeTier] || '';
  const items = [
    ['Nights kept', c.campaignWon ? '18 / 18' : `${nights} / 18`],
    ['Queens', `${queens} / 12`],
    ['Chamber', seal || c.chamberRank || 'Warming Hearth']
  ];
  return `<div class="chronicle" aria-label="Your progress in ${esc(b.title)}">
    <p class="ch-head">${c.campaignWon ? 'Dawn kept upon this device' : 'Your vigil on this device'}</p>
    <dl class="facts ch-facts">${items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="${v.length > 8 ? 'sm' : ''}">${esc(v)}</dd></div>`).join('')}</dl>
  </div>`;
}

// each book's width and height on the shelf, as shares of the tallest
const SIZE = { 'defend-the-realm': [1, 1], 'solitary-warden': [0.97, 0.96], 'battle-of-wellon': [1.03, 0.99], 'roads-of-wellon': [1, 0.94], 'company-of-the-oak': [0.86, 0.97], 'lost-reach': [0.83, 0.97], 'adventure-begins': [0.98, 0.92], untitled: [1.3, 0.88] };
function buildShelf() {
  const shelf = $('#books');
  BOOKS.forEach((b) => {
    const el = document.createElement('button');
    const c = readBookChronicle(b.id);
    el.className = `spine ${b.status}${c?.campaignWon ? ' kept' : ''}`; el.dataset.id = b.id; const [bw, bh] = SIZE[b.id] || [1, 0.95]; el.style.setProperty('--w', bw);
    el.style.setProperty('--h', bh);
    el.setAttribute('aria-label', b.status === 'sealed' ? `${b.title}, sealed` : `Open ${b.title}`);
    el.style.setProperty('--fs', Math.min(0.052, 0.5 / (b.title.length * 0.53)).toFixed(4));
    el.innerHTML = spineMarkup(b);
    el.addEventListener('pointerenter', () => { if (!state.open) A.sfx.slide(); });
    el.addEventListener('click', () => (b.status === 'sealed' ? sealed(el, b) : openBook(b.id)));
    shelf.appendChild(el);
  });
  // The Heroes of Wellon: Ouldeon's green ledger, standing with the other books, its title inked on its paper label
  const tome = document.createElement('button');
  tome.className = 'spine published ledger'; tome.dataset.id = 'heroes'; tome.setAttribute('aria-label', 'Open The Heroes of Wellon');
  tome.style.setProperty('--w', '0.82'); tome.style.setProperty('--h', '0.97');
  tome.innerHTML = spineMarkup(HERO_BOOK);
  tome.addEventListener('pointerenter', () => { if (!state.open) A.sfx.slide(); });
  tome.addEventListener('click', () => openBook('heroes'));
  shelf.appendChild(tome);
  // Ouldeon's inkwell: every visitor signs in, so touching the quill brings someone by
  const ink = document.createElement('button');
  ink.className = 'inkwell'; ink.setAttribute('aria-label', 'The visitors\' quill: someone drops by');
  ink.innerHTML = '<img src="art/lib/inkwell.webp" alt="">';
  ink.addEventListener('pointerenter', () => { if (!state.open) A.sfx.slide(); });
  ink.addEventListener('click', () => { activity(); A.unlock(); A.sfx.quill(); ink.classList.remove('dip'); void ink.offsetWidth; ink.classList.add('dip'); visitNow(); });
  shelf.appendChild(ink);
  // Links for screen readers and search engines
  $('#srList').innerHTML = BOOKS.filter((b) => b.url).map((b) => `<li><a href="${b.url}">${b.title}: ${b.kind}</a></li>`).join('');
}
function sealed(el, b) {
  activity(); A.unlock(); A.sfx.shake();
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
  say(b.sealed);
}

// The room: Eric's painting of the library inside the Great Oak, fitted to cover the screen around its focus
const roomImg = new Image(); roomImg.src = 'art/lib/room.webp';
function drawBackShelves() {
  const c = $('#wall'); const dpr = Math.min(2, devicePixelRatio || 1);
  const W = innerWidth + 24, H = innerHeight + 24; c.width = W * dpr; c.height = H * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr);
  const paint = () => {
    const S = 2048, k = Math.max(W / S, H / S) * (H > W ? 1.02 : 1.04);
    const fx = 0.5, fy = H > W ? 0.56 : 0.6; // keep the hearth, stair and middle in view
    const dw = S * k, dh = S * k;
    const x = Math.min(0, Math.max(W - dw, W / 2 - fx * dw)), y = Math.min(0, Math.max(H - dh, H / 2 - fy * dh));
    g.clearRect(0, 0, W, H); g.drawImage(roomImg, x, y, dw, dh);
    // keep the title and the caption legible, and the books the brightest thing
    const top = g.createLinearGradient(0, 0, 0, H * 0.3); top.addColorStop(0, 'rgba(8,4,2,.7)'); top.addColorStop(1, 'rgba(8,4,2,0)');
    g.fillStyle = top; g.fillRect(0, 0, W, H * 0.3);
    const bot = g.createLinearGradient(0, H * 0.62, 0, H); bot.addColorStop(0, 'rgba(8,4,2,0)'); bot.addColorStop(1, 'rgba(8,4,2,.72)');
    g.fillStyle = bot; g.fillRect(0, H * 0.62, W, H * 0.38);
    const vg = g.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.3, W / 2, H * 0.55, Math.max(W, H) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  };
  if (roomImg.complete && roomImg.naturalWidth) paint(); else roomImg.onload = paint;
}

// Dust in the candlelight
function motes() {
  if (reduced) return;
  const c = $('#motes'); const g = c.getContext('2d'); let W, H; const ps = [];
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
  size(); addEventListener('resize', size);
  for (let i = 0; i < 38; i++) ps.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.6, s: 0.02 + Math.random() * 0.05, p: Math.random() * 6 });
  // Drawn 30 times a second rather than at the screen's full rate, and not at all while a book or the jukebox covers
  // the room: the canvas fills the screen and is blended over it, so every frame costs the whole screen (Eric's iPad
  // ran hot, 23 Dec). The drift is scaled by the time between frames, so the dust moves at the same speed as before.
  let last = 0;
  const tick = (t) => {
    if (t - last < 32 || state.open || !$('#juke').hidden) { requestAnimationFrame(tick); return; }
    const k = last ? Math.min(4, (t - last) / (1000 / 60)) : 1; last = t;
    g.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.y -= (p.s / 1000) * k; p.x += (Math.sin(t / 3000 + p.p) / 9000) * k; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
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
// ---------------- The Heroes of Wellon: character sheets ----------------
const mod = (n) => { const m = Math.floor((n - 10) / 2); return (m >= 0 ? '+' : '\u2212') + Math.abs(m); };
function heroIndex() {
  return `<p class="kind">Kept by Ouldeon</p><h2>The Heroes of Wellon</h2><img class="rule" src="art/ui/ui-rule.webp" alt="">
    <ul class="hx">${SHEETS.map((h, i) => `<li><button class="hxb" data-go="${2 + i * 4}"><span class="mp"><img src="${h.portrait}" alt="" class="${h.bird ? 'bird' : ''}"><img class="ring" src="art/ui/ui-ring-gold.webp" alt=""></span><b>${esc(h.name)}</b></button></li>`).join('')}</ul>`;
}
function heroForeword() {
  return `<h3>A word before</h3><blockquote class="fw">I keep a page for everyone who has walked a road worth telling. Most of them would rather I did not. The numbers are my own, and I am rarely wrong.<cite>Ouldeon</cite></blockquote>
    <dl class="legend">${ABILITIES.map(([k, n]) => `<div><dt>${n}</dt><dd>${{ might: 'strength of arm', agility: 'quickness of hand and foot', endurance: 'how long they last', lore: 'what they know', wits: 'how fast they think', presence: 'how a room turns to them' }[k]}</dd></div>`).join('')}</dl>
    <p class="hint">Touch a face to turn to their pages. Each one plays their song.</p>`;
}
// Each hero has two spreads in the ledger, four pages set on one grid:
//   I The Person (portrait plate) | II Their Tale (quote, background, look)
//   III The Reckoning (the wheel of virtues and the scores) | IV Arms and Nature (life, deed, gear, nature)
const PARTS = ['The Person', 'Their Tale', 'The Reckoning', 'Arms and Nature'];
const NUMERAL = ['I', 'II', 'III', 'IV'];
function runHead(h, n) {
  return `<header class="hs-run"><span class="hs-rule"></span><span class="hs-part"><i>${NUMERAL[n]}</i> ${PARTS[n]}</span><span class="hs-rule"></span></header>`;
}
function portraitFrame(h, cls) {
  return `<span class="hs-frame ${cls}"><img class="hs-face" src="${h.portrait}" alt=""><img class="ring" src="art/ui/ui-ring-gold.webp" alt=""></span>`;
}
function sheetPerson(h) {
  return `<div class="hs hs-a">${runHead(h, 0)}
    ${portraitFrame(h, 'big')}
    <div class="hs-name"><span class="ban"><b>${esc(h.name)}</b></span><i>${esc(h.title)}</i></div>
    <dl class="hs-facts">${h.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="hs-foot"><p class="hs-song">${h.theme ? `<span>\u266A</span> ${esc(h.theme[1])}` : '<span>\u266A</span> The fire in the hearth'}</p>
    ${TALK[h.id] ? `<button class="hs-talk" data-talk="${h.id}"><span>Speak with ${esc(h.name.split(' ')[0] === 'The' ? h.name : h.name.split(' ')[0])}</span></button>` : ''}</div></div>`;
}
function sheetTale(h) {
  return `<div class="hs hs-b">${runHead(h, 1)}
    <blockquote class="hs-quote"><p>${esc(h.quote)}</p><cite>${esc(h.name)}</cite></blockquote>
    <img class="hs-orn" src="art/ui/ui-rule.webp" alt="">
    <div class="hs-tale">${h.tale.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
    ${h.looks ? `<p class="hs-look"><b>As they appear</b>${esc(h.looks)}</p>` : ''}</div>`;
}
// The wheel of virtues: six spokes, rings at 5, 10, 15 and 20, the hero's measure inked in red
function virtueWheel(sc) {
  const C = 120, R = 74, pt = (i, v) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [C + Math.cos(a) * R * v / 20, C + Math.sin(a) * R * v / 20]; };
  const ring = (v) => ABILITIES.map((_, i) => pt(i, v).map((n) => n.toFixed(1)).join(',')).join(' ');
  const poly = ABILITIES.map(([k], i) => pt(i, sc[k]).map((n) => n.toFixed(1)).join(',')).join(' ');
  // labels sit outside the double ring: top and bottom centred, the sides reading away from the wheel
  const lab = ABILITIES.map(([k, n], i) => { const [x, y] = pt(i, 20 * (R + 16) / R); const anchor = i === 0 || i === 3 ? 'middle' : i < 3 ? 'start' : 'end';
    const dy = i === 0 ? -2 : i === 3 ? 10 : 4; return `<text x="${x.toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}">${n}</text>`; }).join('');
  const spokes = ABILITIES.map((_, i) => { const [x, y] = pt(i, 20); return `<line x1="${C}" y1="${C}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
  const dots = ABILITIES.map(([k], i) => { const [x, y] = pt(i, sc[k]); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4"/>`; }).join('');
  return `<svg class="hs-wheel" viewBox="-20 0 280 240" role="img" aria-label="${ABILITIES.map(([k, n]) => `${n} ${sc[k]}`).join(', ')}">
    <circle class="w-out" cx="${C}" cy="${C}" r="${R + 6}"/><circle class="w-out2" cx="${C}" cy="${C}" r="${R + 9}"/>
    <g class="w-grid">${[5, 10, 15, 20].map((v) => `<polygon points="${ring(v)}"/>`).join('')}${spokes}</g>
    <polygon class="w-you" points="${poly}"/><g class="w-dot">${dots}</g>
    <g class="w-rose"><circle cx="${C}" cy="${C}" r="5"/><circle cx="${C}" cy="${C}" r="2"/></g>
    <g class="w-lab">${lab}</g></svg>`;
}
function sheetReckoning(h) {
  return `<div class="hs hs-c">${runHead(h, 2)}
    ${virtueWheel(h.scores)}
    <ul class="hs-scores">${ABILITIES.map(([k, n]) => `<li><span>${n}</span><b>${h.scores[k]}</b><i>${mod(h.scores[k])}</i></li>`).join('')}</ul></div>`;
}
function sheetArms(h) {
  const deed = `<div class="hs-deed"><svg class="hs-shield" viewBox="0 0 100 118" aria-hidden="true"><path class="s-out" d="M6 6h88v46c0 34-22 52-44 60C28 104 6 86 6 52z"/><path class="s-in" d="M13 13h74v39c0 28-18 44-37 51C31 96 13 80 13 52z"/><text class="s-l" x="50" y="40">Life</text><text class="s-n" x="50" y="78">${h.life ?? '?'}</text></svg>
      <div class="hs-skill"><span class="hs-label">Deed</span><b>${esc(h.skill[0])}</b><p>${esc(h.skill[1])}</p></div></div>`;
  const gear = `<h4 class="hs-h">Gear</h4><ul class="hs-gear">${h.gear.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>`;
  const nature = `<h4 class="hs-h">Nature</h4><dl class="hs-nature">${h.traits.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  // With a full-length figure, the hero stands beside their gear; without one, the page reads top to bottom
  if (h.figure) return `<div class="hs hs-d has-fig">${runHead(h, 3)}${deed}
    <div class="hs-arms"><div class="hs-figwrap"><img class="hs-fig" src="${h.figure}" alt="${esc(h.name)}, full length"></div><div class="hs-armscol">${gear}${nature}</div></div></div>`;
  return `<div class="hs hs-d">${runHead(h, 3)}${deed}${gear}${nature}</div>`;
}
function pagesFor(b) {
  if (b.kind === 'heroes') return [heroIndex(), heroForeword(), ...SHEETS.flatMap((h) => [sheetPerson(h), sheetTale(h), sheetReckoning(h), sheetArms(h)])];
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
     <p class="ov">${esc(b.overview)}</p>${chronicleMarkup(b)}`,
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
const COVER = { heroes: 'heroes', 'defend-the-realm': 'dtr', 'solitary-warden': 'sw', 'battle-of-wellon': 'bow', 'roads-of-wellon': 'roads', 'company-of-the-oak': 'coo', 'lost-reach': 'lr' };
function bookMarkup(b) {
  const pages = pagesFor(b);
  const cover = COVER[b.id] ? `<div class="coverflip" aria-hidden="true"><div class="cf-front"><img src="art/lib/cover-${COVER[b.id]}.webp" alt=""><b>${esc(b.title)}</b></div><div class="cf-back"></div></div>` : '';
  return `<button class="close" aria-label="Close the book"><img src="art/ui/ui-close.webp" alt=""></button>
  ${b.kind === 'heroes' ? '<button class="toindex" data-go="0" aria-label="Back to the index"><img src="art/ui/ui-index.webp" alt=""></button>' : ''}
  <nav class="ribbons" aria-label="Chapters">${(b.kind === 'heroes' ? [['Back', 'back'], ['Index', 0]] : TABS).map(([t, p], i) => `<button class="rib r${p === 'back' ? 3 : b.kind === 'heroes' ? 0 : i}${p === 'back' ? ' back' : ''}" data-go="${p}"${p === 'back' ? ' aria-label="Back to the page before"' : ''}><span>${t}</span></button>`).join('')}</nav>
  <div class="pages">
    ${pages.map((html, i) => `<section class="page p${i} ${i % 2 ? 'right' : 'left'}" data-p="${i}"><div class="pc">${html}</div><span class="folio">${i + 1}</span></section>`).join('')}
    <div class="leaf" aria-hidden="true"></div>
  </div>
  ${cover}
  <div class="foot">
    <button class="turn prev" aria-label="Previous page"><span>\u2039</span></button>
    ${b.url ? `<a class="begin" href="${b.url}"><span>Begin</span></a>` : ''}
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
let pageCount = 8;
function showPage(p, animate = true, goingBack = false) {
  const book = $('#book'); if (!book) return;
  const single = book.classList.contains('single');
  if (!single) p -= p % 2;
  p = Math.max(0, Math.min(pageCount - (single ? 1 : 2), p));
  const old = state.page; state.page = p;
  if (!goingBack && old !== p) { state.trail.push(old); if (state.trail.length > 30) state.trail.shift(); }
  const apply = () => {
    book.dataset.page = p;
    book.querySelectorAll('.page').forEach((el) => {
      const i = +el.dataset.p; el.classList.toggle('on', single ? i === p : i === p || i === p + 1);
    });
    book.querySelectorAll('.rib').forEach((r) => r.classList.toggle('on', single ? +r.dataset.go === p - (p % 2) : +r.dataset.go === p));
    const bk = book.querySelector('.rib.back'); if (bk) bk.disabled = !state.trail.length;
    book.querySelector('.prev').disabled = p === 0;
    book.querySelector('.next').disabled = p >= pageCount - (single ? 1 : 2);
    if (book.classList.contains('heroes')) heroSong(p);
  };
  if (!animate || reduced || old === p) { apply(); return; }
  const leaf = book.querySelector('.leaf'); const fwd = p > old;
  leaf.className = `leaf ${single ? 's' : 'd'} ${fwd ? 'fwd' : 'back'}`; void leaf.offsetWidth; leaf.classList.add('go');
  A.sfx.page(); setTimeout(apply, 260); setTimeout(() => { leaf.className = 'leaf'; }, 620);
}
// Each hero's page plays their song; the index and foreword keep Ouldeon's own
function heroSong(p) {
  const h = p >= 2 ? SHEETS[Math.floor((p - 2) / 4)] : null; const src = h && h.theme && h.theme[0] !== 'music/ouldeon.mp3' ? h.theme[0] : null;
  if (src === state.song) return; state.song = src;
  if (src) A.playPreview(src, h.theme[2] || 0); else A.stopPreview();
}
// ---------------- Fresh ink ----------------
// When a game has been published again since this device last opened its book, the book glows on the
// shelf and Ouldeon remarks on it. The game's own page says when it last changed (its Last-Modified date).
const inkKey = (id) => `lib-ink-${id}`;
async function inkMark(b) {
  try {
    const r = await fetch(b.url, { method: 'HEAD', cache: 'no-store' });
    return r.ok ? r.headers.get('last-modified') || r.headers.get('etag') : null;
  } catch { return null; }
}
async function checkInk() {
  const force = new URLSearchParams(location.search).get('ink');
  const marks = await Promise.all(BOOKS.filter((b) => b.status === 'published' && b.url).map(async (b) => [b, await inkMark(b)]));
  let fresh = 0;
  for (const [b, m] of marks) {
    const seen = localStorage.getItem(inkKey(b.id));
    if (force === b.id && !m) { $(`.spine[data-id="${b.id}"]`)?.classList.add('fresh'); fresh++; continue; } // ?ink=<book> shows the glow, for checking
    if (!m) continue;
    state.ink[b.id] = m;
    if (force === b.id || (seen && seen !== m)) { $(`.spine[data-id="${b.id}"]`)?.classList.add('fresh'); fresh++; }
    else if (!seen) localStorage.setItem(inkKey(b.id), m); // first visit: note today's ink quietly
  }
  if (fresh && state.inRoom && !state.open) say('book-new-ink');
}
function inkRead(id) {
  const el = $(`.spine[data-id="${id}"]`); if (!el || !el.classList.contains('fresh')) return;
  el.classList.remove('fresh'); if (state.ink[id]) localStorage.setItem(inkKey(id), state.ink[id]);
}
function openBook(id) {
  const b = id === 'heroes' ? HERO_BOOK : BOOKS.find((x) => x.id === id); if (!b || b.status !== 'published') return;
  activity(); A.unlock();
  state.open = b; state.page = 0; state.trail = []; pose('point'); inkRead(id);
  const spine = $(`.spine[data-id="${id}"]`); spine && spine.classList.add('out');
  const layer = $('#bookLayer'); layer.hidden = false;
  layer.innerHTML = `<div id="book" class="book ${b.kind || ''}" role="dialog" aria-modal="true" aria-label="${esc(b.title)}">${bookMarkup(b)}</div>`;
  pageCount = $('#book').querySelectorAll('.page').length;
  const book = $('#book');
  const L = b.leather;
  for (const [k, v] of Object.entries({ base: L.base, dark: L.dark, tool: L.tool, band: L.band })) book.style.setProperty(`--${k}`, v);
  sizeBook(); showPage(0, false);
  // A book with a painted cover arrives closed, then its cover swings open
  const still = reduced || document.body.classList.contains('still');
  const flip = book.querySelector('.coverflip');
  // The cover only swings open once its painting is ready; otherwise the book simply opens, so a cover's
  // title never floats over the pages. Whatever happens, the cover is gone a moment after the swing.
  const coverReady = flip && flip.querySelector('img').complete && flip.querySelector('img').naturalWidth > 0;
  if (flip && !still && coverReady) {
    book.classList.add('closed');
    const done = () => { if (!flip.isConnected) return; book.classList.remove('closed'); flip.remove(); };
    flip.addEventListener('animationend', (e) => { if (e.animationName === 'coverGone') done(); });
    setTimeout(done, 3200);
  }
  else if (flip) flip.remove();
  // Fly out of the shelf: start at the spine and grow into place
  if (spine && !reduced) {
    const s = spine.getBoundingClientRect(); const r = book.getBoundingClientRect();
    const dx = s.left + s.width / 2 - (r.left + r.width / 2), dy = s.top + s.height / 2 - (r.top + r.height / 2);
    book.style.setProperty('--from', `translate(${dx}px, ${dy}px) scale(${Math.max(0.08, s.height / r.height * 0.9)}) rotateY(70deg)`);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('show')));
  A.sfx.slide(); setTimeout(() => A.sfx.thud(), reduced ? 0 : 520); setTimeout(() => A.sfx.page(), reduced ? 0 : (flip ? 1300 : 780));
  state.song = null;
  if (b.preview) A.playPreview(b.preview);
  const n = (state.opens[id] = (state.opens[id] || 0) + 1);
  // opening a book is a new scene: the room's line gives way so the caption always matches what is on screen
  if (b.kind === 'heroes') say(n === 1 ? 'heroes-open' : 'heroes-again', { cut: true });
  else say(n === 1 ? b.select : b.margin[(n - 2) % 2], { cut: true });
  if (location.hash.slice(1) !== id) history.replaceState(null, '', `#${id}`);
  book.querySelector('.close').addEventListener('click', closeBook);
  book.querySelector('.margin')?.addEventListener('click', () => {
    const m = book.dataset.m === '1' ? 1 : 0; say(b.margin[m]);
    book.dataset.m = m ? '0' : '1';
    book.querySelector('.mq q').textContent = LINES[b.margin[m ? 0 : 1]][1];
  });
  book.querySelector('.prev').addEventListener('click', () => { activity(); showPage(state.page - (book.classList.contains('single') ? 1 : 2)); });
  book.querySelector('.next').addEventListener('click', () => { activity(); showPage(state.page + (book.classList.contains('single') ? 1 : 2)); });
  book.querySelectorAll('.rib').forEach((r) => r.addEventListener('click', () => { activity();
    if (r.dataset.go === 'back') { if (state.trail.length) showPage(state.trail.pop(), true, true); } else showPage(+r.dataset.go); }));
  book.querySelector('.begin')?.addEventListener('click', (e) => { e.preventDefault(); begin(b); });
  book.querySelectorAll('.hxb').forEach((x) => x.addEventListener('click', () => { activity(); showPage(+x.dataset.go); }));
  book.querySelectorAll('.hs-talk').forEach((x) => x.addEventListener('click', (e) => { e.stopPropagation(); activity(); A.unlock(); talkTo(x.dataset.talk); }));
  const ti = book.querySelector('.toindex'); if (ti) ti.addEventListener('click', () => { activity(); showPage(0); });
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
  const id = state.open.id; state.open = null; restPose();
  const layer = $('#bookLayer'); layer.classList.remove('show');
  $(`.spine[data-id="${id}"]`)?.classList.remove('out');
  A.stopPreview(); A.sfx.thud(); say('book-close', { cut: true });
  history.replaceState(null, '', location.pathname + location.search);
  setTimeout(() => { if (!state.open) { layer.hidden = true; layer.innerHTML = ''; } }, reduced ? 0 : 650);
  if (state.kbd) $(`.spine[data-id="${id}"]`)?.focus({ preventScroll: true });
}
async function begin(b) {
  A.sfx.seal(); $('#book .begin').classList.add('pressed');
  $('#flare').classList.remove('go'); void $('#flare').offsetWidth; $('#flare').classList.add('go');
  sessionStorage.setItem('lib-left', b.id);
  const spoken = say(b.begin, { cut: true });
  await Promise.race([spoken, wait(3200)]);
  await wait(reduced ? 0 : 250);
  location.href = b.url;
}

// ---------------- Visitors and idle talk ----------------
function activity() { state.lastActivity = Date.now(); }
// Visits and idle lines come from shuffled decks: each plays once before any repeats, a fresh shuffle
// never opens with the line just heard, and the decks carry over to the next visit.
function deck(name, size) {
  const keyName = `lib-deck-${name}`;
  return () => {
    let d; try { d = JSON.parse(localStorage.getItem(keyName)); } catch { d = null; }
    if (!d || !Array.isArray(d.left) || d.size !== size) d = { size, left: [], last: -1 };
    if (!d.left.length) {
      d.left = [...Array(size).keys()];
      for (let i = size - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [d.left[i], d.left[j]] = [d.left[j], d.left[i]]; }
      if (size > 1 && d.left[0] === d.last) d.left.push(d.left.shift());
    }
    const n = d.left.shift(); d.last = n; localStorage.setItem(keyName, JSON.stringify(d)); return n;
  };
}
const nextVisit = deck('visit', VISITS.length), nextIdle = deck('idle', IDLE.length);
const idleLine = () => IDLE[nextIdle()];
// A hero's page in the ledger has a button to talk with them: each press plays the next of their exchanges
const talkDecks = {};
function talkTo(id) {
  const t = TALK[id]; if (!t) return;
  const d = talkDecks[id] || (talkDecks[id] = deck(`talk-${id}`, t.length));
  if (id === 'alance') alanceFly();
  say(t[d()]);
}
// A visitor at once: touch Ouldeon's quill on the shelf, press V, or open the library with ?visit (or ?visit=fox, pike, erwin, gideon, eryss, simonus)
function visitNow(who) {
  if (!state.inRoom || state.open) return;
  const pick = who && VISITS.find((v) => v[0].startsWith(`visit-${who}`));
  activity(); say(pick || VISITS[nextVisit()]);
}
setInterval(() => {
  if (!state.inRoom || state.open || document.hidden || speaking) return;
  if (Date.now() - state.lastActivity < 38000) return;
  if (Math.random() < 0.3) alanceFly();
  say(Math.random() < 0.6 ? VISITS[nextVisit()] : idleLine(), { chatter: true });
  state.lastActivity = Date.now();
}, 4000);

// ---------------- Layout, parallax, controls ----------------
function layout() {
  const W = innerWidth, H = innerHeight;
  const tall = H > W;
  const per = tall ? 1.85 : 2.85; // the books, the quill and the gaps on one shelf, in spine heights (upright phone: the upper shelf)
  const short = !tall && H < 520;
  const sh = Math.min(H * (tall ? 0.25 : short ? 0.56 : 0.46), (W * (tall ? 0.94 : short ? 0.58 : 0.74)) / per, 420);
  shelves(tall);
  document.documentElement.style.setProperty('--spineH', `${Math.round(sh)}px`);
  document.body.classList.toggle('tall', tall);
  document.body.classList.toggle('short', !tall && H < 520);
  sizeBook();
  fitShelf(tall, sh);
  requestAnimationFrame(keeperHit);
}
// Ouldeon sits at the left of the shelf; on some screens (an iPad on its side) his painting reached over the first
// book. The shelf slides right to clear him, and if there is not room for that, the books get smaller until it fits.
function fitShelf(tall, sh) {
  const root = document.documentElement, wrap = $('.shelfwrap'), k = $('#ouldeon');
  root.style.setProperty('--shelfShift', '0px');
  if (tall || !wrap || !k || !state.inRoom) return;
  const kr = k.getBoundingClientRect(); if (!kr.width) return;
  const body = kr.left + kr.width * 0.8 + 14; // his chair and elbow, with a little air
  const sp = [...$('#books').querySelectorAll('.spine')]; if (!sp.length) return;
  const L = sp[0].getBoundingClientRect().left, R = wrap.getBoundingClientRect().right, edge = innerWidth - 14;
  const need = body - L; if (need <= 0) return;
  const shift = Math.min(need, Math.max(0, edge - R));
  root.style.setProperty('--shelfShift', `${Math.round(shift)}px`);
  if (shift >= need) return;
  const room = edge - body, width = R - L;
  const f = Math.max(0.6, room / width);
  root.style.setProperty('--spineH', `${Math.round(sh * f)}px`);
  const L2 = sp[0].getBoundingClientRect().left, R2 = wrap.getBoundingClientRect().right;
  root.style.setProperty('--shelfShift', `${Math.round(Math.max(0, Math.min(body - L2, edge - R2)))}px`);
}
// Ouldeon's painting overlaps the first book on some screens (an iPad on its side), so only the part of him
// left of every book takes a touch: the books always answer to the whole of their spines
function keeperHit() {
  const k = $('#ouldeon'), hit = k && k.querySelector('.hit'); if (!hit) return;
  const kr = k.getBoundingClientRect(); if (!kr.width) return;
  let right = kr.width * 0.78;
  for (const sp of document.querySelectorAll('.spine')) {
    const r = sp.getBoundingClientRect(); if (!r.width || r.bottom < kr.top || r.top > kr.bottom) continue;
    if (r.right > kr.left) right = Math.min(right, r.left - kr.left - 6);
  }
  hit.style.width = `${Math.max(0, Math.round(right))}px`;
}
// On an upright phone the sealed books and the ledger move to a lower shelf beside Ouldeon
const ROW2 = ['adventure-begins', 'untitled', 'heroes'];
function shelves(tall) {
  const top = $('#books'), low = $('#books2'); if (!top || !low) return;
  $('.shelfwrap.row2').hidden = !tall;
  const ink = top.querySelector('.inkwell');
  // the top shelf holds five games on an upright phone; any more join the lower shelf, ahead of the sealed books
  const extra = BOOKS.filter((b) => b.status === 'published').slice(5).map((b) => b.id);
  for (const id of [...extra, ...ROW2]) { const el = document.querySelector(`.spine[data-id="${id}"]`); if (!el) continue;
    if (tall) low.appendChild(el); else top.insertBefore(el, ink); }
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
  if ((e.key === 'v' || e.key === 'V') && !state.open && !e.metaKey && !e.ctrlKey) { visitNow(); return; }
  if (e.key === 'Escape' && !$('#juke').hidden) { closeJuke(); return; }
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

// ---------------- The jukebox ----------------
// Every piece of Wellon music in the art kit, played whole, one after another, until stopped
const P = (id) => `art/portraits/${id}.webp`;
const TRACKS = [
  ['ouldeon-theme', 'Ouldeon Theme', 'Ouldeon', P('ouldeon'), 169], ['gideons-childhood', 'Gideon\u2019s Childhood', 'Gideon', P('gideon'), 156],
  ['erwins-ember', 'Erwin\u2019s Ember', 'Erwin', P('erwin'), 139], ['timeless-resonance', 'Timeless Resonance', 'Simonus', P('simonus'), 176],
  ['the-princess', 'The Princess', 'Eryss', P('eryss'), 204], ['pikes-half-inch', 'Pike\u2019s Half-Inch', 'Pike', P('pike'), 377], ['alance-takes-flight', 'Alance Takes Flight', 'Alance', 'art/lib/alance-portrait.webp', 191],
  ['the-fox', 'The Fox', 'The Fox', P('fox'), 129], ['still-burning-strong', 'Still Burning Strong', '', '', 175],
  ['soaring-horns', 'Soaring Horns of Destiny', '', '', 112], ['a-lush-place', 'A Lush Place', '', '', 117],
  ['its-only-a-game', 'It\u2019s Only a Game', '', '', 231], ['survival-not-victory', 'Survival Not Victory', '', '', 128],
  ['battle-of-anchorhead', 'The Battle of Anchorhead', '', '', 170], ['the-heist', 'The Heist: This Means War', '', '', 141]
];
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function buildJuke() {
  const j = $('#juke');
  j.innerHTML = `<div class="jk-panel" role="dialog" aria-modal="true" aria-label="The jukebox">
    <button class="close jk-close" aria-label="Close the jukebox"><img src="art/ui/ui-close.webp" alt=""></button>
    <header class="jk-head"><h2>The Music of Wellon</h2><p>Touch a song to play it. It plays on through the library until you stop it.</p></header>
    <ol class="jk-list">${TRACKS.map(([, t, who, img, d], i) => `<li><button class="jk-row" data-i="${i}">
      <span class="jk-th">${img ? `<img src="${img}" alt="">` : '<i>\u266A</i>'}</span><b>${esc(t)}</b><em>${who ? `${esc(who)}\u2019s theme` : '&nbsp;'}</em><span class="jk-d">${mmss(d)}</span></button></li>`).join('')}</ol>
    <footer class="jk-now"><div class="jk-title"><b>Nothing playing</b><span>The room\u2019s own music plays</span></div>
      <div class="jk-ctl"><button class="jk-prev" aria-label="Previous song"></button><button class="jk-play" aria-label="Play"></button><button class="jk-next" aria-label="Next song"></button></div>
      <div class="jk-bar" role="slider" aria-label="Position in the song" tabindex="0"><span class="jk-fill"></span></div><span class="jk-time">0:00 / 0:00</span></footer></div>`;
  A.jukeSetup(TRACKS.map(([f]) => `music/juke/${f}.mp3`), jukeShow);
  j.addEventListener('click', (e) => {
    if (e.target === j || e.target.closest('.jk-close')) return closeJuke();
    const row = e.target.closest('.jk-row'); if (row) { A.unlock(); A.jukePlay(+row.dataset.i); return; }
    const st = A.jukeState();
    if (e.target.closest('.jk-play')) { A.unlock(); st.on ? A.jukeStop() : A.jukePlay(st.i < 0 ? 0 : st.i); }
    else if (e.target.closest('.jk-next')) { A.unlock(); A.jukePlay((st.i + 1) % TRACKS.length); }
    else if (e.target.closest('.jk-prev')) { A.unlock(); A.jukePlay((st.i - 1 + TRACKS.length) % TRACKS.length); }
    else if (e.target.closest('.jk-bar')) { const r = e.target.closest('.jk-bar').getBoundingClientRect(); A.jukeSeek(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))); }
  });
}
function jukeShow() {
  const st = A.jukeState(), j = $('#juke'); $('#btnJuke').classList.toggle('playing', st.on);
  j.querySelectorAll('.jk-row').forEach((r, i) => r.classList.toggle('now', i === st.i && st.on));
  const tr = TRACKS[st.i];
  j.querySelector('.jk-title b').textContent = st.on && tr ? tr[1] : 'Nothing playing';
  j.querySelector('.jk-title span').textContent = st.on && tr ? (st.held ? 'Waiting while a book\u2019s music plays' : tr[2] ? `${tr[2]}\u2019s theme` : 'Music of Wellon') : 'The room\u2019s own music plays';
  j.querySelector('.jk-play').classList.toggle('on', st.on); j.querySelector('.jk-play').setAttribute('aria-label', st.on ? 'Stop' : 'Play');
  const d = st.d || (tr ? tr[4] : 0);
  j.querySelector('.jk-fill').style.width = `${d ? (st.t / d) * 100 : 0}%`;
  j.querySelector('.jk-time').textContent = `${mmss(st.t)} / ${mmss(d)}`;
}
function openJuke() { activity(); A.unlock(); A.sfx.page(); if (!jukeGreeted) { jukeGreeted = true; say('juke-open', { chatter: true }); } $('#juke').hidden = false; jukeShow(); requestAnimationFrame(() => $('#juke').classList.add('in')); $('#juke .jk-close').focus(); }
function closeJuke() { const j = $('#juke'); j.classList.remove('in'); setTimeout(() => { j.hidden = true; }, 250); $('#btnJuke').focus(); }
// Leaving by the door: the library forgets this device's knock, so coming back takes the runes again
async function leave() {
  if (!state.inRoom || state.leaving) return; state.leaving = true;
  activity(); A.unlock(); quiet(); if (state.open) closeBook();
  localStorage.removeItem('lib-open'); sessionStorage.removeItem('lib-open');
  A.jukeStop(); A.sfx.door();
  const said = say('leave');
  await Promise.race([said, wait(4200)]);
  document.body.classList.add('leaving');
  await wait(reduced ? 100 : 900);
  location.replace(location.pathname);
}
$('#btnLeave').addEventListener('click', leave);
let jukeGreeted = false;
$('#btnJuke').addEventListener('click', () => ($('#juke').hidden ? openJuke() : closeJuke()));
$('#btnVoice').addEventListener('click', () => { A.unlock(); A.toggle('voice'); hud(); });
$('#ouldeon').addEventListener('click', () => { activity(); A.unlock(); say(idleLine()); });
$('#stair').addEventListener('click', () => { activity(); A.unlock(); say('stair'); });
// Alance, Ouldeon's bird, takes a short turn round the room when touched
function alanceFly() {
  const a = $('#alance'); if (a.classList.contains('flying')) return;
  A.unlock(); A.sfx.slide(); a.classList.add('flying'); setTimeout(() => a.classList.remove('flying'), reduced ? 300 : 2600);
}
$('#alance').addEventListener('click', () => { activity(); const was = $('#alance').classList.contains('flying'); alanceFly(); if (!was && state.inRoom && !state.open) say('alance'); });
// A touch before the runes have woken unlocks sound at once and is kept, then acted on when the door is ready
let earlyTap = false;
function doorTap() { if (!doorReady) { A.unlock(); earlyTap = true; return; } if (gate.locked && !gate.setting && !gate.awake) wakeGate(); else enter(); }
$('#door').addEventListener('click', doorTap);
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
buildDoor(); buildShelf(); buildJuke(); layout(); hud(); motes(); wakeDoor();
$('#ver').textContent = `v${VERSION}`;
if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('claude.ai') && !location.hostname.endsWith('claudeusercontent.com')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
if (new URLSearchParams(location.search).has('still')) document.body.classList.add('still');
// The music and sound medallions stay in reach everywhere: door, room, open book and picture viewer
document.body.appendChild($('.hud'));
if (new URLSearchParams(location.search).has('debug')) window.__lib = { state, openBook, closeBook, say, enter, tapKnot, gate, showPage };
