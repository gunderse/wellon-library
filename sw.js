// The library's own service worker. Its scope is only this site's folder, so it never touches a game's files.
const V = 'lib-0.7.21';
const SHELL = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'src/main.js', 'src/books.js', 'src/lock.js', 'src/knock.js', 'src/heroes.js', 'src/runes.js', 'src/lines.js', 'src/audio.js', 'src/emblems.js',
  'fonts/im-fell-english-sc-latin-400-normal.woff2', 'fonts/nunito-latin-700-normal.woff2',
  'art/portraits/ouldeon.webp', 'art/ui/ui-ring-gold.webp', 'art/ui/ui-ring.webp', 'art/ui/ui-close.webp', 'art/ui/ui-rule.webp',
  'art/ui/ui-md-music.webp', 'art/ui/ui-md-sound.webp', 'art/ui/ui-md-juke.webp', 'art/ui/ui-md-leave.webp', 'art/ui/rune-label.webp', 'art/ui/jk-prev.webp', 'art/ui/jk-play.webp', 'art/ui/jk-pause.webp', 'art/ui/jk-next.webp', 'icons/icon-192.png',
  'sfx/library/rune-1.mp3', 'sfx/library/rune-2.mp3', 'sfx/library/rune-3.mp3', 'sfx/library/rune-4.mp3', 'sfx/library/rune-5.mp3', 'sfx/library/runes-wake.mp3', 'sfx/library/granted.mp3', 'sfx/library/knock.mp3', 'sfx/library/wrong.mp3', 'sfx/library/book-slide.mp3', 'sfx/library/book-close.mp3', 'sfx/ui/quill.mp3', 'sfx/ui/page-turn.mp3', 'sfx/ui/seal.mp3', 'sfx/keys/door-creak.mp3',
  'sfx/birds/wingbeats.mp3', 'sfx/books/leather-journal-pick-up.mp3', 'sfx/books/leather-tome-pick-up.mp3', 'sfx/books/leather-open.mp3', 'sfx/books/leather-close.mp3', 'sfx/doors/wood-oak-open.mp3'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  if (e.request.headers.get('range')) return; // let the browser stream music directly
  const shell = e.request.mode === 'navigate' || /\.(js|css|html|webmanifest)$/.test(u.pathname);
  if (shell) {
    // Network first for code, past the browser's own short-term cache, so a new version shows on the next load; cache as the fallback when offline.
    e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then((r) => { const c = r.clone(); if (r.ok) caches.open(V).then((ca) => ca.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then((m) => m || caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(e.request).then((m) => m || fetch(e.request).then((r) => {
      if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then((ca) => ca.put(e.request, c)); }
      return r;
    })));
  }
});
