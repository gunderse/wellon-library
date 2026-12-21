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
