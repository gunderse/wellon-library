// Music, voice and sound effects. Web Audio gain nodes so volume works on iPhone too.
const MUSIC = 0.55, DUCKED = 0.18, PREVIEW = 0.5, SFX_LEVEL = 0.55; // effects sit lower than they did (Eric, 27 Dec: a little loud)
let ctx = null, master, musicBus, sfxBus, voiceBus;
const prefs = JSON.parse(localStorage.getItem('lib-audio') || '{"music":true,"voice":true}');
const save = () => localStorage.setItem('lib-audio', JSON.stringify(prefs));
let speaking = false;

function track(src, loop) {
  const el = new Audio(); el.src = src; el.loop = loop; el.preload = 'auto'; el.crossOrigin = 'anonymous';
  const node = ctx.createMediaElementSource(el); const g = ctx.createGain(); g.gain.value = 0;
  node.connect(g).connect(musicBus);
  return { el, g, src };
}
const bed = {}; let preview = null; const previews = {};

// iPhone and iPad: Safari plays Web Audio as "ambient" sound, which the system can silence (silent mode) while plain
// audio files still play, so the room could be silent while spoken lines in other games were heard. Asking for
// "playback" makes it play like a music app. Older Safari has no audioSession and ignores this.
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* not supported */ }

// The room's music starts a moment after the door is touched (after the knock, or a timer), outside the touch itself.
// iPhone and iPad only let an audio file start later if it was started once inside a touch, so every touch that
// unlocks sound also starts these beds silently (their gain is 0) and stops them again, until each has been started.
const ROOM_BEDS = ['music/door.mp3', 'music/ouldeon.mp3'];
function primeBeds() {
  for (const src of ROOM_BEDS) {
    if (!bed[src]) bed[src] = track(src, src !== 'music/door.mp3');
    const t = bed[src];
    if (t.primed || t.on) continue;
    const p = t.el.play();
    if (p && p.then) p.then(() => { t.primed = true; if (!t.on) t.el.pause(); }).catch(() => {});
  }
}

const RUNE_NOTES = [392, 220, 587.33, 293.66, 440, 196, 329.63, 261.63, 659.25, 523.25, 783.99, 880]; // G3 to A5, C major pentatonic
export function unlock() {
  if (ctx) { ctx.resume(); primeBeds(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.connect(ctx.destination);
  musicBus = ctx.createGain(); musicBus.gain.value = prefs.music ? MUSIC : 0; musicBus.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = SFX_LEVEL; sfxBus.connect(master);
  voiceBus = ctx.createGain(); voiceBus.gain.value = 1; voiceBus.connect(master);
  for (const k in voiceRaw) decodeVoice(k);
  loadSfx();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });
  primeBeds();
}

function ramp(g, v, t = 1.2) {
  const now = ctx.currentTime; g.gain.cancelScheduledValues(now);
  g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(v, now + t);
}
function setMusicLevel(t = 0.4) { if (ctx) ramp(musicBus, prefs.music ? (speaking ? DUCKED : MUSIC) : 0, t); }

export function playBed(src, { once = false } = {}) {
  if (!ctx) return;
  const key = src;
  if (!bed[key]) bed[key] = track(src, !once);
  for (const k in bed) if (k !== key) { ramp(bed[k].g, 0, 1.5); }
  const t = bed[key]; t.on = true;
  // A book's music or the jukebox may already be playing (the room's theme starts a few seconds after the door
  // opens): then the room waits silently and comes in when that music stops, so two songs never play at once.
  if (preview || (juke.on && !juke.held)) return t;
  t.el.play().catch(() => {}); ramp(t.g, 1, 1.5);
  return t;
}
// The room's music fades right out and stops while other music plays (Eric, 27 Dec: two songs at once).
function hushBeds(time = 1.2) {
  for (const k in bed) { const b = bed[k]; ramp(b.g, 0, time); setTimeout(() => { if (preview || (juke.on && !juke.held)) b.el.pause(); }, time * 1000 + 100); }
}
export function stopBed(src, time = 2) { if (bed[src]) ramp(bed[src].g, 0, time); }

export function playPreview(src, start = 0) {
  if (!ctx) return;
  hushBeds(1.2);
  holdJuke();
  if (preview && preview !== src) { const old = previews[preview]; ramp(old.g, 0, 1); setTimeout(() => { if (preview !== old.src) old.el.pause(); }, 1100); }
  if (!previews[src]) previews[src] = track(src, true);
  const t = previews[src]; t.el.currentTime = start; t.el.play().catch(() => {}); ramp(t.g, PREVIEW / MUSIC, 1.5);
  preview = src;
}
export function stopPreview() {
  if (!ctx || !preview) return;
  ramp(previews[preview].g, 0, 1.2); const p = previews[preview];
  setTimeout(() => p.el.pause(), 1400); preview = null;
  if (juke.held) { juke.held = false; resumeJuke(); return; }
  for (const k in bed) if (bed[k].el.loop && bed[k].on) { bed[k].el.play().catch(() => {}); ramp(bed[k].g, 1, 1.5); }
}

// The jukebox: plays one track after another, in place of the room's music, until it is stopped.
// A book's or hero's own music takes over while it plays, then the jukebox carries on.
const juke = { el: null, g: null, list: [], i: -1, on: false, held: false, onchange: null };
function jukeEl() {
  if (juke.el) return juke.el;
  const el = new Audio(); el.preload = 'auto'; el.crossOrigin = 'anonymous';
  const node = ctx.createMediaElementSource(el); juke.g = ctx.createGain(); juke.g.gain.value = 0; node.connect(juke.g).connect(musicBus);
  el.addEventListener('ended', () => jukePlay((juke.i + 1) % juke.list.length));
  ['play', 'pause', 'timeupdate', 'loadedmetadata'].forEach((ev) => el.addEventListener(ev, () => juke.onchange && juke.onchange()));
  juke.el = el; return el;
}
export function jukeSetup(list, onchange) { juke.list = list; juke.onchange = onchange; }
export function jukePlay(i) {
  if (!ctx || !juke.list.length) return;
  const el = jukeEl();
  if (i !== juke.i) { juke.i = i; el.src = juke.list[i]; el.currentTime = 0; }
  juke.on = true; juke.held = false;
  if (preview) { ramp(previews[preview].g, 0, 0.8); const p = previews[preview]; setTimeout(() => p.el.pause(), 900); preview = null; }
  hushBeds(1.2);
  el.play().catch(() => {}); ramp(juke.g, 1, 1.2); juke.onchange && juke.onchange();
}
export function jukeStop() {
  if (!ctx || !juke.el) return;
  juke.on = false; juke.held = false; ramp(juke.g, 0, 1); const el = juke.el; setTimeout(() => { if (!juke.on) el.pause(); }, 1100);
  if (!preview) for (const k in bed) if (bed[k].el.loop && bed[k].on) { bed[k].el.play().catch(() => {}); ramp(bed[k].g, 1, 1.5); }
  juke.onchange && juke.onchange();
}
function holdJuke() { if (juke.on && juke.el) { juke.held = true; ramp(juke.g, 0, 1); const el = juke.el; setTimeout(() => { if (juke.held) el.pause(); }, 1100); } }
function resumeJuke() { if (!juke.on || !juke.el) return; hushBeds(1); juke.el.play().catch(() => {}); ramp(juke.g, 1, 1.5); }
export function jukeSeek(f) { if (juke.el && juke.el.duration) juke.el.currentTime = f * juke.el.duration; }
export const jukeState = () => ({ i: juke.i, on: juke.on, held: juke.held, t: juke.el ? juke.el.currentTime : 0, d: juke.el && isFinite(juke.el.duration) ? juke.el.duration : 0 });

// Voice: plays voice/<key>.mp3 if it exists; resolves when done (or at once if there is no file).
// Voices are fetched ahead and decoded into memory, then played straight from Web Audio.
// A phone then starts a line the instant it is asked for, with nothing left to buffer, and its end
// is known exactly, so a caption never outlasts or cuts short its voice.
const voiceRaw = {}, voiceBuf = {};
let voiceNow = null;
function fetchVoice(key) {
  if (!voiceRaw[key]) voiceRaw[key] = fetch(`voice/${key}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
  return voiceRaw[key];
}
function decodeVoice(key) {
  if (!voiceBuf[key]) voiceBuf[key] = fetchVoice(key).then((ab) => (ab && ctx ? new Promise((res) => ctx.decodeAudioData(ab.slice(0), res, () => res(null))) : null));
  return voiceBuf[key];
}
export function preloadVoice(keys) { for (const k of keys) { fetchVoice(k); if (ctx) decodeVoice(k); } }
// Resolves when the line has finished (true), or at once with false if it has no voice.
// onStart runs the moment the sound begins, so the caption can appear with it.
export function voice(key, onStart, waitMs = 2500) {
  return new Promise((resolve) => {
    if (!ctx || !prefs.voice) { onStart && onStart(); return resolve(false); }
    let started = false, timedOut = false;
    const t = setTimeout(() => { timedOut = true; if (!started) { onStart && onStart(); resolve(false); } }, waitMs);
    decodeVoice(key).then((buf) => {
      if (timedOut) return; clearTimeout(t);
      if (!buf) { onStart && onStart(); return resolve(false); }
      if (ctx.state !== 'running') ctx.resume();
      stopVoice(true);
      const src = ctx.createBufferSource(); src.buffer = buf; src.connect(voiceBus);
      const me = { src, done: (ok) => { if (voiceNow === me) voiceNow = null; speaking = false; setMusicLevel(0.8); resolve(ok); } };
      src.onended = () => me.done(true);
      voiceNow = me; started = true; speaking = true; setMusicLevel(0.3);
      src.start(ctx.currentTime + 0.03); onStart && onStart();
    });
  });
}
export function stopVoice(keepLevel) {
  const v = voiceNow; voiceNow = null;
  if (v) { v.src.onended = null; try { v.src.stop(); } catch {} v.done(false); }
  speaking = false; if (!keepLevel) setMusicLevel(0.6);
}

export const audioPrefs = () => ({ ...prefs });
export function toggle(which) { prefs[which] = !prefs[which]; save(); setMusicLevel(0.3); if (which === 'voice' && !prefs.voice) stopVoice(); return prefs[which]; }

// ---- Sound effects, made in code (the fallback while Eric's sounds load) ----
function noise(dur) {
  const b = ctx.createBuffer(1, Math.max(1, ctx.sampleRate * dur | 0), ctx.sampleRate);
  const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = b; return s;
}
function env(g, t0, a, peak, rel) {
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + rel);
}
const synth = {
  knot(i) { // a soft bell for each rune: each rings one note of a pentatonic scale, so any three in a row sound well together
    if (!ctx) return; const t = ctx.currentTime; const base = RUNE_NOTES[i % 12];
    [1, 2.01, 3.02].forEach((m, k) => { const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = base * m; env(g, t, 0.01, [0.16, 0.05, 0.025][k], 1.6 - k * 0.4);
      o.connect(g).connect(sfxBus); o.start(t); o.stop(t + 2); });
  },
  awake() { // the runes answer: a quiet rising shimmer that says the door is listening
    if (!ctx) return; const t0 = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => { const t = t0 + k * 0.09; const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f; env(g, t, 0.02, 0.05, 1.4); o.connect(g).connect(sfxBus); o.start(t); o.stop(t + 1.6); });
  },
  granted() { // a right knock: light runs round the door's edge with a warm, swelling chord
    if (!ctx) return; const t0 = ctx.currentTime;
    [261.63, 392, 523.25, 659.25, 783.99].forEach((f, k) => { const t = t0 + k * 0.12; const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = k < 2 ? 'triangle' : 'sine'; o.frequency.value = f; env(g, t, 0.25, [0.09, 0.07, 0.06, 0.045, 0.035][k], 1.9);
      o.connect(g).connect(sfxBus); o.start(t); o.stop(t + 2.3); });
    const n = noise(1.4); const fl = ctx.createBiquadFilter(); fl.type = 'highpass'; fl.frequency.value = 5000;
    const g2 = ctx.createGain(); env(g2, t0 + 0.5, 0.4, 0.03, 0.9); n.connect(fl).connect(g2).connect(sfxBus); n.start(t0 + 0.5);
  },
  knock() { // three raps of a knuckle on old oak
    if (!ctx) return; const t0 = ctx.currentTime;
    [0, 0.2, 0.42].forEach((dt, i) => { const t = t0 + dt;
      const o = ctx.createOscillator(); const g = ctx.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(190 - i * 8, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.12);
      env(g, t, 0.003, 0.55, 0.16); o.connect(g).connect(sfxBus); o.start(t); o.stop(t + 0.25);
      const n = noise(0.09); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 2.5;
      const g2 = ctx.createGain(); env(g2, t, 0.002, 0.28, 0.06); n.connect(f).connect(g2).connect(sfxBus); n.start(t); });
  },
  quill() { // a nib scratching across paper
    if (!ctx) return; const t = ctx.currentTime; const n = noise(0.55); const f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(2600, t); f.frequency.linearRampToValueAtTime(4200, t + 0.2); f.frequency.linearRampToValueAtTime(3000, t + 0.5);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
    [0, 0.17, 0.33].forEach((d) => { g.gain.exponentialRampToValueAtTime(0.09, t + d + 0.03); g.gain.exponentialRampToValueAtTime(0.01, t + d + 0.14); });
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.52); n.connect(f).connect(g).connect(sfxBus); n.start(t);
  },
  door() {
    if (!ctx) return; const t = ctx.currentTime;
    const n = noise(2.2); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 6;
    f.frequency.setValueAtTime(140, t); f.frequency.linearRampToValueAtTime(90, t + 2);
    const g = ctx.createGain(); env(g, t, 0.3, 0.5, 1.8); n.connect(f).connect(g).connect(sfxBus); n.start(t);
    const o = ctx.createOscillator(); const g2 = ctx.createGain(); o.frequency.setValueAtTime(60, t + 1.6);
    o.frequency.exponentialRampToValueAtTime(30, t + 2.2); env(g2, t + 1.6, 0.01, 0.5, 0.6);
    o.connect(g2).connect(sfxBus); o.start(t + 1.6); o.stop(t + 2.4);
  },
  slide() {
    if (!ctx) return; const t = ctx.currentTime; const n = noise(0.35); const f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2; const g = ctx.createGain(); env(g, t, 0.04, 0.12, 0.28);
    n.connect(f).connect(g).connect(sfxBus); n.start(t);
  },
  page() {
    if (!ctx) return; const t = ctx.currentTime; const n = noise(0.5); const f = ctx.createBiquadFilter();
    f.type = 'highpass'; f.frequency.setValueAtTime(1500, t); f.frequency.linearRampToValueAtTime(4000, t + 0.4);
    const g = ctx.createGain(); env(g, t, 0.06, 0.18, 0.38); n.connect(f).connect(g).connect(sfxBus); n.start(t);
  },
  thud() {
    if (!ctx) return; const t = ctx.currentTime; const o = ctx.createOscillator(); const g = ctx.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.25); env(g, t, 0.005, 0.45, 0.3);
    o.connect(g).connect(sfxBus); o.start(t); o.stop(t + 0.4); synth.slide();
  },
  seal() {
    if (!ctx) return; synth.thud(); const t = ctx.currentTime; const n = noise(1.6); const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(6000, t + 1.4);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 1.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6); n.connect(f).connect(g).connect(sfxBus); n.start(t);
  },
  shake() {
    if (!ctx) return; const t = ctx.currentTime; for (let i = 0; i < 3; i++) { const n = noise(0.08); const g = ctx.createGain();
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; env(g, t + i * 0.09, 0.005, 0.2, 0.07);
      n.connect(f).connect(g).connect(sfxBus); n.start(t + i * 0.09); }
  }
};

// ---- Eric's sound effects (27 Dec), from the art kit's export/sfx: fetched once sound is unlocked; until one is
// ready, the made-in-code sound above plays in its place.
const SFX = ["library/rune-1", "library/rune-2", "library/rune-3", "library/rune-4", "library/rune-5", "library/runes-wake", "library/granted", "library/knock", "library/wrong", "library/book-slide", "library/book-close", "ui/quill", "ui/page-turn", "ui/seal", "keys/door-creak",
  // Eric's village set (27 Dec): leather for taking a book down and shutting it
  "books/leather-tome-pick-up", "books/leather-close",
  // Eric's batch 9 (27 Dec), made for the library: Alance's wings, a fingertip on a spine, a cover opening, a tale beginning
  "library/alance-wings", "library/book-touch", "library/book-open", "library/begin"];
const bufs = new Map(); let sfxLoading = false;
function loadSfx() {
  if (sfxLoading || !ctx) return; sfxLoading = true;
  for (const n of SFX) fetch(`sfx/${n}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : null))
    .then((ab) => ab && new Promise((ok) => ctx.decodeAudioData(ab, ok, () => ok(null)))).then((b) => { if (b) bufs.set(n, b); }).catch(() => {});
}
const lastAt = new Map(); let fannedAt = -9;
function snd(name, { vol = 1, rate = 1, gap = 0.05, max = 0 } = {}) {
  if (!ctx) return true;
  loadSfx();
  const b = bufs.get(name); if (!b) return false;
  const now = ctx.currentTime; if (now - (lastAt.get(name) || -9) < gap) return true; lastAt.set(name, now);
  const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
  const g = ctx.createGain(); g.gain.value = vol; s.connect(g).connect(sfxBus); s.start(now);
  // max: stop after this many seconds with a short fade (a long recording used for a brief touch)
  if (max && max < b.duration) { g.gain.setValueAtTime(vol, now + max - 0.12); g.gain.linearRampToValueAtTime(0, now + max); s.stop(now + max + 0.02); }
  return true;
}
// The five rune bells are C, D, E, G and A in one octave; each rune plays the bell of its own note, an octave up or
// down where it needs to be.
const BELL = { 261.63: 1, 293.66: 2, 329.63: 3, 392: 4, 440: 5 };
function runeBell(i) {
  const f = RUNE_NOTES[i % 12];
  for (const [base, k] of Object.entries(BELL)) for (const oct of [0.5, 1, 2]) if (Math.abs(base * oct - f) < 1.5) return snd(`library/rune-${k}`, { rate: oct, vol: 0.8, gap: 0 });
  return false;
}
export const sfx = {
  knot(i) { runeBell(i) || synth.knot(i); },
  awake() { snd('library/runes-wake', { vol: 0.8 }) || synth.awake(); },
  granted() { snd('library/granted') || synth.granted(); },
  knock() { snd('library/knock') || synth.knock(); },
  quill() { snd('ui/quill', { vol: 0.8 }) || synth.quill(); },
  door() { snd('keys/door-creak') || synth.door(); },
  slide() { snd('library/book-slide', { vol: 0.35, gap: 0.25 }) || synth.slide(); },
  page() { if (ctx && ctx.currentTime - fannedAt < 1.5) return; snd('ui/page-turn', { vol: 0.8 }) || synth.page(); },
  thud() { snd('books/leather-close', { vol: 0.8 }) || snd('library/book-close') || synth.thud(); },
  // A fingertip on a leather spine as the pointer passes over a book
  touch() { snd('library/book-touch', { vol: 0.45, gap: 0.25 }) || snd('library/book-slide', { vol: 0.35, gap: 0.25 }) || synth.slide(); },
  // Taking a book down and opening its cover
  lift() { snd('books/leather-tome-pick-up', { vol: 0.6 }) || snd('library/book-slide', { vol: 0.35 }) || synth.slide(); },
  // The cover lifts and its pages fan, so the page turn that follows an opening is left out
  open() { if (snd('library/book-open', { vol: 0.8 })) { if (ctx) fannedAt = ctx.currentTime; } else if (!snd('library/book-close')) synth.thud(); },
  wings() { snd('library/alance-wings', { vol: 0.75 }) || synth.slide(); },
  begin() { snd('library/begin', { vol: 0.8 }) || snd('ui/seal') || synth.seal(); },
  seal() { snd('ui/seal') || synth.seal(); },
  shake() { snd('library/wrong') || synth.shake(); },
};
