// The Tales of Wellon: audiobooks read aloud in Ouldeon's library.
// The tale plays from a plain audio element, not through Web Audio, so it keeps playing on a phone
// with the screen locked, and the lock screen's own controls work. The room's music and the jukebox
// fall silent while a tale plays, and nobody in the room talks over it.
// The list comes from audio/tales/tales.json: [{ file, title, duration, bytes }] (or { tales: [...] }).
const BASE = 'audio/tales/';
const KEY = 'lib-tales';
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const SPEEDS = [1, 1.25, 1.5, 0.85];
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clock = (t) => {
  t = Math.max(0, Math.floor(t || 0));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
};
const mins = (t) => (t >= 3600 ? `${Math.floor(t / 3600)} hr ${Math.round((t % 3600) / 60)} min` : `${Math.max(1, Math.round(t / 60))} min`);

let list = [];
let el = null;
let cur = -1;
let hooks = { onStart: () => {}, onStop: () => {}, opened: () => {} };
let mem = load();
let lastSave = 0;
let dragging = false;

function load() {
  try { const m = JSON.parse(localStorage.getItem(KEY) || '{}'); return { last: m.last ?? null, pos: m.pos || {}, done: m.done || {}, speed: m.speed || 1 }; }
  catch { return { last: null, pos: {}, done: {}, speed: 1 }; }
}
function store() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {} }
const idOf = (t) => t.file;

export const taleOn = () => !!(el && !el.paused && cur >= 0);

/** Loads the list of tales. Resolves to true when there are tales to hear. */
export async function loadTales() {
  try {
    const r = await fetch(`${BASE}tales.json`, { cache: 'no-cache' });
    if (!r.ok) return false;
    const j = await r.json();
    list = (Array.isArray(j) ? j : j.tales || []).filter((t) => t && t.file && t.title);
  } catch { list = []; }
  return list.length > 0;
}

function audio() {
  if (el) return el;
  el = new Audio(); el.preload = 'metadata';
  el.addEventListener('timeupdate', () => {
    if (cur < 0) return;
    const now = Date.now();
    if (now - lastSave > 4000) { lastSave = now; mem.pos[idOf(list[cur])] = el.currentTime; store(); }
    if (!dragging) paint();
  });
  el.addEventListener('play', () => { hooks.onStart(); paint(); });
  el.addEventListener('pause', () => { if (cur >= 0 && !el.ended) { mem.pos[idOf(list[cur])] = el.currentTime; store(); } hooks.onStop(); paint(); });
  el.addEventListener('loadedmetadata', paint);
  el.addEventListener('ended', () => {
    const t = list[cur]; mem.done[idOf(t)] = true; mem.pos[idOf(t)] = 0; store();
    if (cur + 1 < list.length) play(cur + 1, true); else { hooks.onStop(); paint(); }
  });
  addEventListener('pagehide', () => { if (cur >= 0 && el) { mem.pos[idOf(list[cur])] = el.currentTime; store(); } });
  media();
  return el;
}

/** Plays tale i from where the listener left it (or from the start once it was finished). */
export function play(i, fromStart = false) {
  const a = audio(); const t = list[i]; if (!t) return;
  if (i !== cur) {
    if (cur >= 0 && !a.ended) mem.pos[idOf(list[cur])] = a.currentTime;
    cur = i; mem.last = idOf(t); store();
    a.src = BASE + t.file;
    const at = fromStart ? 0 : mem.pos[idOf(t)] || 0;
    const seek = () => { if (at > 1 && at < (a.duration || t.duration || 0) - 5) a.currentTime = at; };
    if (a.readyState >= 1) seek(); else a.addEventListener('loadedmetadata', seek, { once: true });
  }
  a.playbackRate = mem.speed; a.defaultPlaybackRate = mem.speed;
  a.play().catch(() => {});
  meta(); paint();
}
export function pause() { if (el && !el.paused) el.pause(); }
function toggle() { if (taleOn()) pause(); else play(cur >= 0 ? cur : lastIndex()); }
function lastIndex() { const i = list.findIndex((t) => idOf(t) === mem.last); return i >= 0 ? i : 0; }
function skip(s) { if (!el || cur < 0) return; el.currentTime = Math.max(0, Math.min((el.duration || 0) - 1, el.currentTime + s)); paint(); }
function seekTo(f) { if (!el || cur < 0 || !el.duration) return; el.currentTime = f * el.duration; paint(); }

// The phone's lock screen and headphone buttons
function media() {
  const ms = navigator.mediaSession; if (!ms) return;
  const h = (a, fn) => { try { ms.setActionHandler(a, fn); } catch {} };
  h('play', () => play(cur >= 0 ? cur : lastIndex()));
  h('pause', pause);
  h('seekbackward', () => skip(-15));
  h('seekforward', () => skip(30));
  h('previoustrack', () => { if (cur > 0) play(cur - 1); });
  h('nexttrack', () => { if (cur + 1 < list.length) play(cur + 1); });
  h('seekto', (d) => { if (el && d.seekTime != null) el.currentTime = d.seekTime; });
}
function meta() {
  const ms = navigator.mediaSession; if (!ms || !window.MediaMetadata || cur < 0) return;
  ms.metadata = new MediaMetadata({
    title: list[cur].title, artist: 'Tales of Wellon', album: 'The Library in the Great Oak',
    artwork: [{ src: new URL('icons/icon-512.png', location.href).href, sizes: '512x512', type: 'image/png' }],
  });
}

// ---------------- The panel ----------------
export function buildTales(root, h) {
  hooks = { ...hooks, ...h };
  root.innerHTML = `<div class="jk-panel tl-panel" role="dialog" aria-modal="true" aria-label="The Tales of Wellon">
    <button class="close jk-close tl-close" aria-label="Close the tales"><img src="art/ui/ui-close.webp" alt=""></button>
    <header class="jk-head"><h2>The Tales of Wellon</h2><p>${COUNT[list.length] || list.length} tales, read aloud. Each one waits where you left it.</p></header>
    <ol class="tl-list">${list.map((t, i) => `<li><button class="tl-row" data-i="${i}">
      <span class="tl-seal"><img src="art/lib/wax.webp" alt=""><i>${ROMAN[i] || i + 1}</i></span>
      <b>${esc(t.title)}</b><em class="tl-st"></em><span class="tl-d">${t.duration ? mins(t.duration) : ''}</span>
      <span class="tl-prog"><span></span></span></button></li>`).join('')}</ol>
    <footer class="jk-now tl-now"><div class="jk-title"><b></b><span></span></div>
      <div class="jk-ctl tl-ctl"><button class="tl-back" aria-label="Back 15 seconds"><span>15</span></button><button class="jk-prev" aria-label="Previous tale"></button><button class="jk-play" aria-label="Play"></button><button class="jk-next" aria-label="Next tale"></button><button class="tl-fwd" aria-label="Forward 30 seconds"><span>30</span></button></div>
      <div class="tl-barrow"><span class="tl-t">0:00</span><div class="jk-bar tl-bar" role="slider" aria-label="Position in the tale" tabindex="0"><span class="jk-fill"></span><span class="tl-knob"></span></div><span class="tl-left">0:00</span><button class="tl-speed" aria-label="Reading speed">1\u00D7</button></div>
    </footer></div>`;
  root.addEventListener('click', (e) => {
    if (e.target === root || e.target.closest('.tl-close')) return hooks.close();
    const row = e.target.closest('.tl-row');
    if (row) { const i = +row.dataset.i; if (i === cur && taleOn()) pause(); else play(i); return; }
    if (e.target.closest('.jk-play')) toggle();
    else if (e.target.closest('.jk-next')) { if (cur + 1 < list.length) play(cur + 1); }
    else if (e.target.closest('.jk-prev')) { if (el && el.currentTime > 10) { el.currentTime = 0; paint(); } else if (cur > 0) play(cur - 1); }
    else if (e.target.closest('.tl-back')) skip(-15);
    else if (e.target.closest('.tl-fwd')) skip(30);
    else if (e.target.closest('.tl-speed')) {
      mem.speed = SPEEDS[(SPEEDS.indexOf(mem.speed) + 1) % SPEEDS.length]; store();
      if (el) { el.playbackRate = mem.speed; el.defaultPlaybackRate = mem.speed; } paint();
    }
  });
  // Drag along the bar to find a place; the time follows the finger and the tale moves on release
  const bar = root.querySelector('.tl-bar');
  const frac = (e) => { const r = bar.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); };
  bar.addEventListener('pointerdown', (e) => {
    if (cur < 0 || !el || !el.duration) return;
    dragging = true; bar.setPointerCapture(e.pointerId); show(frac(e));
  });
  bar.addEventListener('pointermove', (e) => { if (dragging) show(frac(e)); });
  const end = (e) => { if (!dragging) return; dragging = false; seekTo(frac(e)); };
  bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', () => { dragging = false; paint(); });
  bar.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') skip(-15); else if (e.key === 'ArrowRight') skip(30); else return; e.preventDefault(); });
  const show = (f) => {
    const d = el.duration; root.querySelector('.tl-now .jk-fill').style.width = `${f * 100}%`;
    root.querySelector('.tl-knob').style.left = `${f * 100}%`;
    root.querySelector('.tl-t').textContent = clock(f * d); root.querySelector('.tl-left').textContent = `\u2212${clock(d - f * d)}`;
  };
  paint();
}

export function paint() {
  const root = document.getElementById('tales'); if (!root || !root.firstChild) return;
  const on = taleOn(), i = cur >= 0 ? cur : lastIndex(), t = list[i]; if (!t) return;
  root.querySelectorAll('.tl-row').forEach((r, k) => {
    const tk = list[k], id = idOf(tk), p = k === cur && el ? el.currentTime : mem.pos[id] || 0, d = (k === cur && el && el.duration) || tk.duration || 0;
    r.classList.toggle('now', k === cur); r.classList.toggle('playing', k === cur && on); r.classList.toggle('done', !!mem.done[id] && !(p > 1));
    r.querySelector('.tl-st').textContent = k === cur && on ? 'Playing' : p > 1 ? `Stopped at ${clock(p)}` : mem.done[id] ? 'Heard to the end' : '';
    r.querySelector('.tl-prog span').style.width = `${d ? Math.min(100, (p / d) * 100) : mem.done[id] ? 100 : 0}%`;
  });
  const pos = cur >= 0 && el ? el.currentTime : mem.pos[idOf(t)] || 0;
  const d = (cur >= 0 && el && el.duration) || t.duration || 0;
  root.querySelector('.jk-title b').textContent = t.title;
  root.querySelector('.jk-title span').textContent = `Tale ${ROMAN[i] || i + 1} of ${ROMAN[list.length - 1] || list.length}${on ? '' : pos > 1 ? ' \u00B7 waiting where you left it' : ''}`;
  const pl = root.querySelector('.jk-play'); pl.classList.toggle('on', on); pl.setAttribute('aria-label', on ? 'Pause' : 'Play');
  root.querySelector('.jk-prev').disabled = i === 0 && !(pos > 10);
  root.querySelector('.jk-next').disabled = i >= list.length - 1;
  if (!dragging) {
    const f = d ? Math.min(1, pos / d) : 0;
    root.querySelector('.tl-now .jk-fill').style.width = `${f * 100}%`; root.querySelector('.tl-knob').style.left = `${f * 100}%`;
    root.querySelector('.tl-t').textContent = clock(pos); root.querySelector('.tl-left').textContent = `\u2212${clock(d - pos)}`;
  }
  root.querySelector('.tl-speed').textContent = `${mem.speed}\u00D7`;
  hooks.opened(on);
}
