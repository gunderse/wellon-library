# The Library in the Great Oak

Ouldeon's library of Wellon games. Each book on his shelf is a published Wellon game; opening a book and pressing **Begin** launches it.

Plan: https://claude.ai/artifact/3UW6SaiEQmmJ77NpmSK2kN

## What's here (v0.2.0)

- The door of twelve knots, which light as the library loads; touching it opens the library and starts the music.
- The library: a shelf of six books (four live games, two sealed), Ouldeon in his medallion, visitors from the cast who drop by, captions for every line.
- The open book: four spreads with ribbon tabs and page turns. Title (key art, a line from the book's hero, Ouldeon's epigraph, an overview), Overview (the tale, how it plays, key facts), Characters (heroes, wanderers or acts, and the bosses) and Pictures (four screenshots from the game, tipped in like plates; tap one to see it full size), with the wax seal that reads Begin on every spread. Every description is drawn from the game's own text.
- Screenshots live in `art/shots/` as `<book>-<n>.webp` (1280x720) and `<book>-<n>-s.webp` (640x360), captured from the published games; captions are in `src/books.js`.
- Music: Ouldeon Theme in the room, and a preview of each game's music while its book is open. Music dips while someone speaks.
- Works on phone, tablet and computer; installs as an app; plays offline once visited.

Stand-in art for now: the room and spines are drawn in code, portraits and frames come from wellon-art-kit. The painted art (prompts lib-01 to lib-06 in the plan) replaces them when it exists.

## Adding a game

1. Add an entry to `src/books.js`.
2. Put its key art in `art/plates/` and a 60-second music preview in `music/`.
3. Add Ouldeon's two lines and the main character's two margin lines to `src/lines.js` and `voice/script.json`.

## Voices

`voice/script.json` lists every line (Ouldeon and the cast). Record it in wellon-art-kit with `node tools/voice-gen.mjs voice/library/script.json`, then copy the MP3s into this repo's `voice/` folder. A line with no file just shows its caption.

## Publishing

GitHub Pages, deployed from the `main` branch root. No build step.

## Checks

`?debug` in the address exposes `window.__lib` for browser checks.

## The knock (door code)

The door can require three knots, touched in their order, before it opens. Only a salted PBKDF2-SHA256 hash
of the knock (300,000 rounds) is kept in `src/lock.js`; the knock itself is never in the page or the repo.
Knots are numbered like a clock face: 12 at the top, then 1 to 11 going clockwise.

To set or change the knock:

1. Open the library with `?knock` at the end of the address (for example `https://gunderse.github.io/wellon-library/?knock`).
2. Touch the three knots of the new knock, then the same three again.
3. Copy the line it shows and paste it over the `export const LOCK = ...` line in `src/lock.js`, then commit and push.

`LOCK = null` leaves the door open to a single touch. Once the right knock is given, the door stays open for that
browser tab's session (until the tab closes), so coming back from a game doesn't ask again.

Limits: this keeps casual visitors out, and nobody can read the knock from the page. It is not strong security:
three knots of twelve allow only 1,728 knocks, so someone determined could try them all against the hash, and the
games themselves stay public at their own addresses.

## The art (v0.5.0)

Eric's paintings from the art kit (`sheets/lib-01` to `lib-06`) are cut into `art/lib/`: the room and the door
(the twelve knots are drawn over the painted door so they can be tapped), Ouldeon in his chair in four poses
(reading, speaking, pointing while a book is open, amused), Alance (touch him and he flies), the six spines,
the candles, the parchment pages, the four covers (each opens as its book arrives), the wax seal and the brass corners.

## The Heroes of Wellon

The green ledger lying at the end of the shelf opens Ouldeon's character sheets for the main cast: Ouldeon, Erwin,
Gideon, Simonus, Eryss, Pike, The Fox and Alance. Each sheet has the character's calling, home, background, look,
six abilities, life and signature skill (from Defend the Realm where they are playable), gear and nature, and plays
their theme (`music/heroes/`, 60-second cuts from the art kit). Content is in `src/heroes.js`; the ability scores and
the traits are Claude's drafts.

## v0.5.1 (21 Dec)

- Simonus's scribe is Olenchial (Olen for short). Alance is "he" everywhere.
- Heroes in the ledger run Gideon, Ouldeon, Alance, Erwin, then Simonus, Eryss, Pike and The Fox.
- The ledger has a Back ribbon that returns to the page you came from, beside Index.
- Alance's medallion uses a portrait cut around his head (art/lib/alance-portrait.webp).
- The brass corners now point the right way at the top left and bottom right.
- A book with a painted cover arrives closed; the cover swings all the way open, shows its endpaper, then gives way to the first page.

## v0.6.0 (21 Dec)

- Shelf: no more rectangles around the painted spines. Each title sits on a small tooled leather label in the space its spine leaves, set on two lines when long. The untitled bundle has its name inked on the paper.
- The Heroes of Wellon is a painted green ledger with iron bands lying on its side (art/lib/tome-spine.webp, made from the Battle of Wellon spine, recoloured), with a paper label.
- Hero sheets: each hero now has two spreads set on one grid (I The Person, II Their Tale, III The Reckoning, IV Arms and Nature). The Reckoning draws the six abilities as a wheel of virtues with the exact scores beneath; Life is a heraldic shield beside the hero's deed. One unit (--u) scales every page by its shorter side.
