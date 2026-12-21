// The shelf. To add a game: one entry here, a plate in art/plates/, a preview in music/, and lines in lines.js.
export const BOOKS = [
  {
    id: 'defend-the-realm', status: 'published',
    title: 'Defend the Realm', kind: 'Tower defense',
    url: 'https://gunderse.github.io/wellon-defenders/',
    devices: ['Phone', 'Tablet', 'Computer'],
    plate: 'art/plates/dtr.webp', preview: 'music/preview-dtr.mp3',
    how: 'Build towers along the road, choose a hero, and hold the hearth through four seasons and the Long Night.',
    cast: 'erwin', select: 'book-dtr-select', begin: 'book-dtr-begin', margin: ['book-dtr-erwin-1', 'book-dtr-erwin-2'],
    leather: { base: '#e6dcc2', dark: '#b9ab88', band: '#2f5a35', tool: '#c9a24a', ink: '#2f2416' }, emblem: 'fire'
  },
  {
    id: 'solitary-warden', status: 'published',
    title: 'Solitary Warden', kind: 'Solitaire roguelite',
    url: 'https://gunderse.github.io/solutide-pages/',
    devices: ['Phone', 'Tablet', 'Computer'],
    plate: 'art/plates/sw.webp', preview: 'music/preview-sw.mp3',
    how: 'Play out each night\u2019s cards to keep the ward of Greyveil Castle burning until dawn, eighteen nights in six acts.',
    cast: 'eryss', select: 'book-sw-select', begin: 'book-sw-begin', margin: ['book-sw-eryss-1', 'book-sw-eryss-2'],
    leather: { base: '#1d2a4a', dark: '#111a31', band: '#0b1224', tool: '#c8ced8', ink: '#e8ecf2' }, emblem: 'candle'
  },
  {
    id: 'battle-of-wellon', status: 'published',
    title: 'The Battle of Wellon', kind: 'Action RPG',
    url: 'https://gunderse.github.io/battle-of-wellon/',
    devices: ['Tablet', 'Computer'],
    plate: 'art/plates/bow.webp', preview: 'music/preview-bow.mp3',
    how: 'Fight through the lands the Wither has taken, gather gear as you go, and face what waits at the end of each act.',
    cast: 'gideon', select: 'book-bow-select', begin: 'book-bow-begin', margin: ['book-bow-gideon-1', 'book-bow-gideon-2'],
    leather: { base: '#6b1d1a', dark: '#431110', band: '#2a2523', tool: '#9aa0a6', ink: '#f1e4d0' }, emblem: 'shield'
  },
  {
    id: 'roads-of-wellon', status: 'published',
    title: 'The Roads of Wellon', kind: 'Domino roguelite',
    url: 'https://gunderse.github.io/boneyard-harvest/',
    devices: ['Phone', 'Tablet', 'Computer'],
    plate: 'art/plates/roads.webp', preview: 'music/preview-roads.mp3',
    how: 'Lay bones to grow your valley through the seasons and outlast the winter lords. Choose Wellon in its Settings, under Story.',
    cast: 'simonus', select: 'book-roads-select', begin: 'book-roads-begin', margin: ['book-roads-simonus-1', 'book-roads-simonus-2'],
    leather: { base: '#b9873a', dark: '#8a6024', band: '#5a3a1a', tool: '#f0d48a', ink: '#2a1a0c' }, emblem: 'domino'
  },
  {
    id: 'adventure-begins', status: 'sealed',
    title: 'The Adventure Begins', kind: 'First-person adventure',
    sealed: 'book-rpg-sealed',
    leather: { base: '#5a4330', dark: '#3e2e20', band: '#3a6a8c', tool: '#dcc6a0', ink: '#e8dcc4' }, emblem: 'seal'
  },
  {
    id: 'untitled', status: 'sealed',
    title: 'Untitled', kind: 'Blank pages',
    sealed: 'book-world-sealed',
    leather: { base: '#cdb99a', dark: '#a8916f', band: '#6b5236', tool: '#6b5236', ink: '#4a3a26' }, emblem: 'quill'
  }
];
