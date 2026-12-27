# The Library in the Great Oak

Ouldeon's library of Wellon games. Each book on his shelf is a published Wellon game; opening a book and pressing **Begin** launches it.

Plan: https://claude.ai/artifact/3UW6SaiEQmmJ77NpmSK2kN

## What's here (v0.2.0)

- The door of twelve runes, one for each feeling, which light as the library loads; touching it opens the library and starts the music.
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

The door can require three runes, touched in their order, before it opens. Only a salted PBKDF2-SHA256 hash
of the knock (300,000 rounds) is kept in `src/lock.js`; the knock itself is never in the page or the repo.
Runes sit like a clock face, starting at the top and going clockwise: Joy, Sorrow, Courage, Fear, Hope, Anger, Love, Calm, Wonder, Longing, Pride, Trust (src/runes.js).

To set or change the knock:

1. Open the library with `?knock` at the end of the address (for example `https://gunderse.github.io/wellon-library/?knock`).
2. Touch the three runes of the new knock, then the same three again.
3. Copy the line it shows and paste it over the `export const LOCK = ...` line in `src/lock.js`, then commit and push.

`LOCK = null` leaves the door open to a single touch. Once the right knock is given, the door stays open for that
browser tab's session (until the tab closes), so coming back from a game doesn't ask again.

Limits: this keeps casual visitors out, and nobody can read the knock from the page. It is not strong security:
three runes of twelve allow only 1,728 knocks, so someone determined could try them all against the hash, and the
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
their theme (whole tracks in `music/juke/`, shared with the jukebox). Content is in `src/heroes.js`; the ability scores and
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

## v0.7.0 (21 Dec)

- The door's knots are now twelve carved runes, one for each feeling; the knock is three of them in order. They are drawn in code until Eric's painted runes (kit prompt Library 7) arrive. Ouldeon's door lines speak of runes.
- The Heroes ledger has a round index button beside the close button on every page.
- The music and sound medallions float above everything: the door, the room, an open book and the picture viewer.
- Page IV of a hero's sheet can show the hero full length beside their gear (`figure` in src/heroes.js). Alance has his now; the others wait for kit prompts Library 8 and 9.

## v0.7.1 (21 Dec)

- Eric's painted art from kit sheets Library 7 to 9: the twelve rune roundels on the door (a dimmed copy at rest, the full copy lighting over it), a halo for a chosen rune, ember sockets that count a knock, the painted index button, seven heroes standing full length on page IV of their sheets (one shared scale, so Ouldeon and Pike stand shorter), and the green Heroes ledger on the shelf.

## v0.7.2 (21 Dec)

- The door is sealed with Eric's rune knock (src/lock.js).
- Ouldeon and the heroes speak: the 56 lines Eric recorded with voice-gen (kit voice/library) are in voice/.
- The Heroes ledger's title is inked in the painting's own coordinates, slanted with its label.
- The shelf is Eric's painted shelf (lib-04 cell 15): its carved brackets at the ends, the board repeating between them.
- Page turns: each outer margin of a book is a full-height strip that turns the page, its arrow at the middle of the side.
- Alance's medallion shows his whole beak. The old drawn stair stripes by Alance are gone; the stair is a hidden touch spot.

## v0.7.3 (21 Dec)

- The door's words sit on a dark band below the door's glow, so they read on any screen.
- Each rune rings its own note from one pentatonic scale, so any three in a row sound good together.
- The two candles on the shelf are gone, and the blank books carry no "Untitled".
- The Heroes ledger's grey shadow is cleaned off; a straight-on repaint waits on kit prompt Library 10.
- Clicking Alance: he takes a short flight and Ouldeon translates. Press V in the library for a visitor at once, or open with `?visit` (or `?visit=fox`, `pike`, `erwin`, `gideon`, `eryss`, `simonus`) for one a few seconds after entering.
- Alance is said "Al-Ance" (rhymes with dance); the two lines that name him wait on a re-record.

## v0.7.4 (21 Dec)

- Eric's new Heroes ledger (kit Library 10) stands upright with the other books, its title inked on its paper label. Its painted front cover swings open when the book opens.
- The shelf is one stretched board between its carved brackets, so no seams show.
- On a phone held upright: two shelves. The four games and Ouldeon's quill on top; the sealed books and the ledger below, beside Ouldeon. Spine titles are larger.
- The door waits for a first touch. On a return visit that touch is a knock, a short pause, then Ouldeon. Voice files load ahead, so lines start on time.
- One voice at a time: a line waits for the one before it to finish. Idle chatter never interrupts.
- Visits and idle lines come from shuffled decks: each plays once before any repeats, and the order carries over between visits.
- Touch Ouldeon's quill and inkwell at the end of the shelf for a visitor (V and `?visit` still work).
- The door's words sit on Eric's carved oak plaque.
- Alance's two lines are re-recorded as "Al-Ance".

## v0.7.5 (21 Dec)

- A jukebox: the Simonus medallion beside the music and sound buttons opens The Music of Wellon, all fourteen tracks from the art kit, whole and level-matched (`music/juke/`). A song plays on through the library, one after another, until stopped. A book's or hero's own music takes over while it plays, then the jukebox carries on.
- Every hero's page I has a Speak with button. Each press plays the next of that hero's exchanges, shuffled. 27 new talk lines are in the kit script; until they're recorded they show as captions only.
- Hero sheets play their whole theme. Pike's is now Pike's Half-Inch (the old cut of The Heist began almost silent). Alance has no theme yet.
- On an upright phone the three medallions stand in a column beside the title.

## v0.7.6 (22 Dec)

- Coming back: someone who has knocked rightly stays let in on that device. One touch on the door knocks, and it opens straight to Ouldeon's greeting. A touch while the runes are still waking is kept, not lost.
- Leave by the door: a medallion at the top left of the library. It forgets this device's knock, so coming back takes the runes again.
- Voices are fetched and decoded ahead and played straight from Web Audio, so on phones a line starts the moment it is called and its caption ends with it.
- The Heroes ledger's title sits in the middle of its label, larger; The Adventure Begins and Solitary Warden are set on more lines so their titles are larger. The painted spines' dark cut-out edges are softened.
- Eric's 27 talk lines are in, so every hero's Speak with button is voiced.
- 32 new lines (more visits, two idle lines, Alance coming back, the jukebox, leaving) are written and in the kit script, waiting to be recorded; until then they show as captions. Alance's name is now spelled "Al Lance" in the voice script.

## v0.7.7 (22 Dec)

- Each rune shows its feeling on a small label: on hover with a mouse, and on a phone while the rune is held (a short tap still knocks). The door's words on a phone say so.
- The door's plaque hides when it has no words on it, so no empty plaque shows between a touch and Ouldeon's first line.
- On an upright phone the caption is tall enough for three full lines.
- Eric's 34 new recordings are in: more visits, Ouldeon's new idle lines, Alance coming back, the jukebox, leaving, and Alance's name said as "Al Lance".

## v0.7.8 (22 Dec)

- Alance's theme is Eric's Alance Takes Flight, on his hero sheet and in the jukebox (15 tracks now).
- Fresh ink: when a game has been published again since this device last opened its book, the book glows on the shelf with a drop of ink above it, and Ouldeon remarks on it. Opening the book clears it. The library reads each game's Last-Modified date; the first visit only notes them. `?ink=<book id>` shows the glow for checking.
- The cover only swings open once its painting has loaded, and is always gone a moment after, so a cover's title can never float over the pages.
- Opening or closing a book replaces whatever Ouldeon was saying, so the caption matches what's on screen.
- The Keep (install) button wears the painted gold plate and steps aside while a book or the jukebox is open.
- Kit prompt Library 11 (painted jukebox and Leave medallions, rune label, jukebox buttons) is ready to generate.

## v0.7.9 (22 Dec)
- Painted pieces from kit sheet Library 11: the jukebox medallion (a music box), the Leave medallion (an open door), the leather label that names a held rune, and brass previous, play, pause and next buttons in the jukebox.

## v0.7.10 (23 Dec)
- Sound on iPhone and iPad: the page asks Safari for "playback" audio (`navigator.audioSession`), so Web Audio is not silenced while plain audio files still play (Eric's iPad was silent in the library; spoken lines in other games played).
- The room's music (the door and Ouldeon's theme) is started silently inside the first touches and stopped again, so it can start later on its timer. Before, iPhone played the knock and Ouldeon but no room music until a jukebox track was tapped.

## v0.7.12 (23 Dec)
- The first book answers to a touch over its whole spine on an iPad on its side (and every other size): Ouldeon's painting no longer takes touches where it overlaps the books.

## v0.7.13 (23 Dec)
- Easier on the battery: the dust in the candlelight is drawn 30 times a second instead of at the screen's full rate, and not at all while a book or the jukebox is open (Eric's iPad ran hot). The dust drifts at the same speed as before.

## v0.7.14 (23 Dec)
- The knock screen shows no jukebox and no music or sound buttons; they appear once you are inside the library.

## v0.7.15 (24 Dec)
- The knock is asked again when it is changed, and seven days after a device last knocked rightly, even if that device never left by the door. A device that knocked before this version knocks once more.

## v0.7.16 (25 Dec)
- A seventh book: The Company of the Oak (https://gunderse.github.io/wellon-company/), with the game's overview, tale, features, company of four, foes, four screenshots, the camp painting and a minute of "Survival Not Victory". Its spine and cover are cut from the painted Library 13 sheet (art kit sheets/lib-13-company.png). Its four new lines show as captions until they are voiced.
- Shelf sizes are kept by book id, so a new book can't leave another without a size.

## v0.7.17 (25 Dec)
- An eighth book: The Lost Reach (https://gunderse.github.io/wellon-lost-reach/), with the game's overview, tale, features, four heroes, four threats, four screenshots, the title painting and a minute of "Still Burning Strong". Its spine and cover are cut from the painted Library 14 sheet (art kit sheets/lib-14-books.png). Its four new lines show as captions until they are voiced.
- On an upright phone the top shelf holds five games; any more join the lower shelf, ahead of the sealed books.
- A spare plum-and-silver book from the same sheet waits in `art/lib/spine-spare.webp` and `cover-spare.webp`, unused until a game needs it.

## v0.7.18 (27 Dec)
- The door wakes on a first touch: Ouldeon asks for the knock, and only when he has finished do the runes flare in turn and start taking a knock, so the touch that woke the door is never counted as the first rune.
- A right knock now sends light up both sides of the door's edge to meet at the keystone, and the whole outline blooms before the door opens, with its own chord.
- On a wide screen where Ouldeon's painting reached over the first book (an iPad on its side), the shelf slides right to clear him, and shrinks a little if there is no room to slide.
- The Adventure Begins is off the shelf for now (`shelved: false` in src/books.js brings it back when set to true or removed).
