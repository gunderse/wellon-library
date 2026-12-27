// The shelf. To add a game: one entry here, a plate in art/plates/, a preview in music/, and lines in lines.js.
// Every description below is drawn from the game's own text and data (21 Dec 2026).
const P = (k) => `art/portraits/${k}.webp`;
// A book with shelved: false stays out of the library for now (Eric, 27 Dec 2026: The Adventure Begins)
const ALL = [
  {
    id: 'defend-the-realm', status: 'published', short: 'dtr',
    title: 'Defend the Realm', kind: 'Tower defense',
    url: 'https://gunderse.github.io/wellon-defenders/',
    devices: ['Phone', 'Tablet', 'Computer'],
    plate: 'art/plates/dtr.webp', preview: 'music/preview-dtr.mp3',
    shots: [
      ['art/shots/dtr-1', 'The title fire: choose a hero and a year, then Begin.'],
      ['art/shots/dtr-2', 'Who stands on the road with you: Erwin, Gideon and the heroes still to come.'],
      ['art/shots/dtr-3', 'Greenrise, wave one: the Processed march into Erwin and the towers.'],
      ['art/shots/dtr-4', 'The hamlet between runs: build, learn talents and read the tales.']
    ],
    overview: 'Hold one road across the Far Reach for a whole year. Build and upgrade towers, send a hero onto the road, and keep the hearth burning.',
    tale: [
      'Ouldeon names you Reeve of a Far Reach: keeper of one road and one hearth, whose fire was lit from an ember Erwin\u2019s mother gave him. East of the Reach the trees have gone grey, and the well water tastes of copper.',
      'What comes up the road were farmers once. Behind them, Lord Breck smells a profit, and someone paid him before he ever marched. Four seasons and the Long Night will tell you who.'
    ],
    features: [
      'Seven towers, each with upgrades, a choice of two master forms and a power of its own',
      'Six heroes to choose from; the ones you leave home drop in to help',
      'Four seasons and the Long Night, with a boss at the end of each',
      'A hamlet that grows between years: buildings, deeds and talents',
      'A campaign of seven stages, from Dove\u2019s Landing to Anchorhead Fields'
    ],
    facts: [['Heroes', '6'], ['Towers', '7'], ['Stages', '7']],
    cast: { title: 'The heroes', items: [
      { name: 'Erwin Teluron', line: 'The blacksmith', img: P('erwin') },
      { name: 'Gideon Castell', line: 'The Last Forestman', img: P('gideon') },
      { name: 'Simonus', line: 'The bard', img: P('simonus') },
      { name: 'Pike Daggert', line: 'The forger', img: P('pike') },
      { name: 'The Fox', line: 'Nobleman by day, thief by night', img: P('fox') },
      { name: 'Eryss', line: 'Warden of Greyveil', img: P('eryss') }
    ] },
    foes: { title: 'Up the road', items: [
      { name: 'Lord Breck', line: 'Takes your crowns as he walks the road', img: 'art/foes/dtr-breck.webp' },
      { name: 'The great brown Auger', line: 'Takes wing, and calls Augers after', img: 'art/foes/dtr-greatauger.webp' },
      { name: 'Dreid', line: 'Armoured, with stone golems behind', img: 'art/foes/dtr-dreid.webp' },
      { name: 'Vile', line: 'Heavy armour, and the Processed march behind', img: 'art/foes/dtr-vile.webp' }
    ] },
    voice: 'erwin', select: 'book-dtr-select', begin: 'book-dtr-begin', margin: ['book-dtr-erwin-1', 'book-dtr-erwin-2'],
    leather: { base: '#e6dcc2', dark: '#b9ab88', band: '#2f5a35', tool: '#b8902e', ink: '#2f2416' }, emblem: 'fire'
  },
  {
    id: 'solitary-warden', status: 'published', short: 'sw',
    title: 'Solitary Warden', kind: 'Solitaire roguelite',
    url: 'https://gunderse.github.io/solutide-pages/',
    devices: ['Phone', 'Tablet', 'Computer'],
    plate: 'art/plates/sw.webp', preview: 'music/preview-sw.mp3',
    shots: [
      ['art/shots/sw-1', 'Castle Greyveil, above the fog.'],
      ['art/shots/sw-2', 'Ouldeon opens the tale by the fire.'],
      ['art/shots/sw-3', "A letter from Queen Morwen for Eryss's first night alone."],
      ['art/shots/sw-4', "The First Watch: the Warden's deck laid out on the table."]
    ],
    overview: 'A cozy vigil of cards in a castle that stands because you do. Win each night\u2019s hands to hold the ward of Greyveil until dawn.',
    tale: [
      'Eryss is the twelfth warden of Greyveil Castle. Each night the ward must be kept, and she keeps it the only way a warden can: by staying awake, one hand of cards at a time.',
      'Letters from her mother, Queen Morwen, find her through the vigil, and Ouldeon watches from the margins. Hold all eighteen nights and dawn breaks over Greyveil.'
    ],
    features: [
      'Six acts, each a different solitaire: Klondike, Tri-Peaks, Pyramid, FreeCell, Spider and Yukon',
      'Score Ward Strength against each night\u2019s target to hold the ward',
      'Vigil Candles, Rewinds and Keepsakes that bend the rules of a night',
      'A new Daily Deal every day'
    ],
    facts: [['Nights', '18'], ['Acts', '6'], ['Solitaires', '6']],
    cast: { title: 'At Greyveil', items: [
      { name: 'Eryss', line: 'Twelfth warden of Greyveil', img: P('eryss') },
      { name: 'Queen Morwen', line: 'Her mother, whose letters find her', img: P('morwen') },
      { name: 'Ouldeon', line: 'Who tells the tale', img: P('ouldeon') }
    ] },
    acts: { title: 'The six acts', items: [
      ['I', 'The Vigil Begins', 'Klondike'], ['II', 'The Three Ridges', 'Tri-Peaks'], ['III', 'The Gallery of Queens', 'Pyramid'],
      ['IV', 'The Heart of the Ward', 'FreeCell'], ['V', 'The Grey Web', 'Spider'], ['VI', 'The Long Night', 'Yukon']
    ] },
    voice: 'eryss', select: 'book-sw-select', begin: 'book-sw-begin', margin: ['book-sw-eryss-1', 'book-sw-eryss-2'],
    leather: { base: '#1d2a4a', dark: '#111a31', band: '#0b1224', tool: '#c8ced8', ink: '#e8ecf2' }, emblem: 'candle'
  },
  {
    id: 'battle-of-wellon', status: 'published', short: 'bow',
    title: 'The Battle of Wellon', kind: 'Action RPG',
    url: 'https://gunderse.github.io/battle-of-wellon/',
    devices: ['Tablet', 'Computer'],
    plate: 'art/plates/bow.webp', preview: 'music/preview-bow.mp3',
    shots: [
      ['art/shots/bow-1', 'The road into the Wither.'],
      ['art/shots/bow-2', 'Choose your wanderer: Vanguard, Forestman or Keeper.'],
      ['art/shots/bow-3', "Ouldeon begins the tale at Dove's Landing."],
      ['art/shots/bow-4', "Dove's Landing Gate: bandits and banners in the fog."]
    ],
    overview: 'An action RPG where the loot is the star. Choose a wanderer, fight through three acts of the Wither\u2019s lands, and find a better piece of gear every few minutes.',
    tale: [
      'In the east of Wellon there is a wound in the air that the farmers call the Wither. The forestmen\u2019s village has burned, the dead walk in the old barrows, and no carts have reached Dove\u2019s Landing in a week.',
      'South lies the Saltmere, where a Holdfast is half swallowed by the tide. North, the winter never ended, and in Greyveil Castle a woman with a brass telescope has marked a date in the margin of a map.'
    ],
    features: [
      'Three wanderers to choose from: Vanguard, Forestman and Keeper',
      'Your attacks fire on their own; you move, dodge and drink',
      'Random loot with rarities and affixes, always an upgrade in reach',
      'Three acts: the Outer Reach, the Saltmere Reach and the Greyveil Marches',
      'Every level offers a pick of three upgrades'
    ],
    facts: [['Wanderers', '3'], ['Acts', '3'], ['Offline', 'Yes']],
    cast: { title: 'Choose your wanderer', tall: true, items: [
      { name: 'Vanguard', line: 'A levy soldier of the Reach. Armoured melee that cleaves through packs.', img: 'art/classes/vanguard.webp' },
      { name: 'Forestman', line: 'A forestman of the burned wood. Bow, traps and a catapult.', img: 'art/classes/forestman.webp' },
      { name: 'Keeper', line: 'A Keeper of the old fires and wards. Fire, frost and lightning.', img: 'art/classes/keeper.webp' }
    ] },
    foes: { title: 'At the end of each act', items: [
      { name: 'The Barrow King', line: 'Act I, where the dead have woken in the old graves', img: 'art/foes/bow-barrow-king.webp' },
      { name: 'The Ashen Keeper', line: 'Act II. She burned the Wither out of her flock, then kept burning', img: 'art/foes/bow-ashen-keeper.webp' },
      { name: 'The Herald of the Wither', line: 'Act III, in the frozen vaults beneath Greyveil', img: 'art/foes/bow-herald.webp' }
    ] },
    voice: 'gideon', select: 'book-bow-select', begin: 'book-bow-begin', margin: ['book-bow-gideon-1', 'book-bow-gideon-2'],
    leather: { base: '#6b1d1a', dark: '#431110', band: '#2a2523', tool: '#b9bec4', ink: '#f1e4d0' }, emblem: 'shield'
  },
  {
    id: 'roads-of-wellon', status: 'published', short: 'roads',
    title: 'The Roads of Wellon', kind: 'Domino roguelite',
    url: 'https://gunderse.github.io/boneyard-harvest/',
    devices: ['Phone', 'Tablet', 'Computer'],
    plate: 'art/plates/roads.webp', preview: 'music/preview-roads.mp3',
    shots: [
      ['art/shots/roads-1', "Ouldeon's welcome and the rules of the road."],
      ['art/shots/roads-2', 'Spring, year one: lay the road from the mine toward the well.'],
      ['art/shots/roads-3', 'The Topple: flick the first domino when the needle hits the gold.'],
      ['art/shots/roads-4', 'The hamlet keeps what every Topple brings home.']
    ],
    overview: 'Lay a road of dominoes out from the Hearth, topple it, and let the cascade bring the harvest in. Choose Wellon in its Settings, under Story.',
    tale: [
      'Each year you build a road of bones across a new valley. Rivers, crags and fairy rings change what every stone is worth, and the quota grows with every season.',
      'Then the winter lords come. Lord Breck takes the first of every harvest as his due, Deepcold freezes the streams, and at the very end the Wither itself pulls your road apart. Win, and they will say your name at the Reaping fair.'
    ],
    features: [
      'Match numbers to lay dominoes, then topple the road to score Chips times Mult',
      'Beat each season\u2019s quota to move on',
      'Buy dominoes, buildings and villagers at the market',
      'A hamlet that keeps what you build between runs'
    ],
    facts: [['Story', 'Wellon'], ['Offline', 'Yes']],
    cast: { title: 'The winter lords', items: [
      { name: 'Lord Breck', line: 'The Hearth and the first three dominoes score no Chips', img: 'art/foes/roads-miser.webp' },
      { name: 'Deepcold', line: 'Water sides score nothing and make no ley links', img: 'art/foes/roads-frost.webp' },
      { name: 'The Processed Thane', line: 'Doubles score no Chips', img: 'art/foes/roads-hollow.webp' },
      { name: 'The Tollmaster', line: 'Ley links give only half their Mult', img: 'art/foes/roads-warden.webp' }
    ] },
    foes: { title: 'At the end of the road', items: [
      { name: 'Dreid', line: 'Dreid\u2019s road races yours to the cairn. Get there first, or block it', img: 'art/foes/roads-rival.webp' },
      { name: 'The Wither itself', line: 'A second cascade falls backward from the far end of your road', img: 'art/foes/roads-unravel.webp' }
    ] },
    voice: 'simonus', select: 'book-roads-select', begin: 'book-roads-begin', margin: ['book-roads-simonus-1', 'book-roads-simonus-2'],
    leather: { base: '#b9873a', dark: '#8a6024', band: '#5a3a1a', tool: '#f3dc9a', ink: '#2a1a0c' }, emblem: 'domino'
  },
  {
    // The Company of the Oak: words drawn from the game's own text (gunderse/wellon-company-dev v0.6.1, 24 Dec 2026)
    id: 'company-of-the-oak', status: 'published', short: 'coo',
    title: 'The Company of the Oak', kind: 'Match-3 adventure',
    url: 'https://gunderse.github.io/wellon-company/',
    devices: ['Phone', 'Tablet', 'Computer'],
    plate: 'art/plates/coo.webp', preview: 'music/preview-coo.mp3',
    shots: [
      ['art/shots/coo-1', 'The watchtower at dusk: choose how hard, then begin the tale.'],
      ['art/shots/coo-2', 'Chapter 1, Dove\u2019s Landing: the road from the camp to the Great Auger.'],
      ['art/shots/coo-3', 'The company of four against the Great Auger and a seer.'],
      ['art/shots/coo-4', 'A heist: clear the locks before a guard sounds the alarm.']
    ],
    overview: 'Match gems to fight beside the company: four heroes, four chapters, and the Wither still spreading from the east, told by Ouldeon one evening at a time.',
    tale: [
      'Dove\u2019s Landing was a village of millers and one blacksmith, Erwin Teluron, who mended everything the village broke. Then the Wither came over the eastern hills, and the people it touched came back black-eyed and strange.',
      'A blacksmith and a forestman against all that. Along the road a forger and a masked thief fall in beside them, and four, as Ouldeon has always held, is the smallest number that can be called a company.'
    ],
    features: [
      'Match gems to fill each hero\u2019s mana, and line up Blades to strike',
      'Four heroes with two abilities each: Erwin, Gideon, Pike and The Fox',
      'Four chapters on painted maps, from Dove\u2019s Landing to the rooftops of Aldenmere',
      'Battles, forgeries against the clock, and heists before the alarm sounds',
      'A camp between fights: forge weapons and armor, and carry charms and keepsakes'
    ],
    facts: [['Heroes', '4'], ['Chapters', '4'], ['Fights', '21']],
    cast: { title: 'The company', items: [
      { name: 'Erwin Teluron', line: 'The blacksmith', img: P('erwin') },
      { name: 'Gideon Castell', line: 'The Last Forestman', img: P('gideon') },
      { name: 'Pike Daggert', line: 'The forger', img: P('pike') },
      { name: 'The Fox', line: 'Nobleman by day, thief by night', img: P('fox') }
    ] },
    foes: { title: 'Against them', items: [
      { name: 'The Great Auger', line: 'Twice the height of the others; watch which move it shows', img: 'art/foes/coo-greatauger.webp' },
      { name: 'The Warcaller', line: 'Its cry calls the others and greys the ground', img: 'art/foes/coo-warcaller.webp' },
      { name: 'The stone golem', line: 'Nine feet tall, out of the harbour', img: 'art/foes/coo-golem.webp' },
      { name: 'Lord Breck', line: 'Does not fight; he steals, and he runs', img: 'art/foes/coo-breck.webp' }
    ] },
    voice: 'fox', select: 'book-coo-select', begin: 'book-coo-begin', margin: ['book-coo-fox-1', 'book-coo-fox-2'],
    leather: { base: '#6e4a2a', dark: '#4a3018', band: '#2e4a2c', tool: '#d6a645', ink: '#2a1a0c' }, emblem: 'oak'
  },
  {
    // The Lost Reach: words drawn from the game's own text (gunderse/wellon-lost-reach-dev v0.9.0, 25 Dec 2026)
    id: 'lost-reach', status: 'published', short: 'lr',
    title: 'The Lost Reach', kind: 'Kingdom builder',
    url: 'https://gunderse.github.io/wellon-lost-reach/',
    devices: ['Phone', 'Tablet', 'Computer'],
    plate: 'art/plates/lr.webp', preview: 'music/preview-lr.mp3',
    shots: [
      ['art/shots/lr-1', 'The bridge is open again: begin a Reach, or carry on with your own.'],
      ['art/shots/lr-2', 'Year two in Goldturn: fields, cottages and granaries around the keep.'],
      ['art/shots/lr-3', 'The Fox comes to the Reach and keeps watch from the rooftops.'],
      ['art/shots/lr-4', 'Ouldeon brings the crown\u2019s charter: Lord Protector of the East.']
    ],
    overview: 'Resettle a province lost east of the Cresswall Bridge and grow it through the Wellon year, from Seedfall to Thawrise, while Augers raid from their eyries and the Wither creeps in from the east.',
    tale: [
      'A falling star split the Cresswall Bridge, and Wellon lost three provinces. Now the way east is open again, and one of them is yours to settle, with a keep, a charter and a handful of folk.',
      'Fields first, then cottages, granaries and timber. As the Reach grows, heroes come to settle its quarters, and Ouldeon brings each new title from the crown, from Charter-holder to Lord Protector of the East.'
    ],
    features: [
      'Twelve months from Seedfall to Thawrise: plant, harvest and feed everyone to the next Longlight',
      'Fields, cottages, granaries, woodcutters, quarries, counting houses and markets',
      'Four quarters, each settled by a hero: Erwin, Pike, The Fox and Simonus',
      'Muster bands to turn back Auger flocks, break their eyries, and bring the grey wanderers home',
      'Five titles and three roads to the crown\u2019s charter'
    ],
    facts: [['Heroes', '4'], ['Titles', '5'], ['Roads', '3']],
    cast: { title: 'The heroes of the Reach', items: [
      { name: 'Erwin', line: 'Smith of the forge-yard', img: P('erwin') },
      { name: 'Pike', line: 'Trader at Saltmere dock, with Galley', img: P('pike') },
      { name: 'The Fox', line: 'Watcher on the rooftops', img: P('fox') },
      { name: 'Simonus', line: 'Minstrel of the hall', img: P('simonus') }
    ] },
    foes: { title: 'Against the Reach', items: [
      { name: 'Augers', line: 'Raiders from a cliff eyrie, fast and in flocks; they carry off grain', img: 'art/foes/lr-auger.webp' },
      { name: 'The eyries', line: 'Their nests on the high rocks; break them on the Iron Road', img: 'art/foes/lr-eyrie.webp' },
      { name: 'The grey wanderers', line: 'Folk emptied by the Wither; they can be brought back', img: 'art/foes/lr-processed.webp' },
      { name: 'The Wither', line: 'Creeping in from the east, a few tiles deeper every season', img: 'art/foes/lr-wither.webp' }
    ] },
    voice: 'pike', select: 'book-lr-select', begin: 'book-lr-begin', margin: ['book-lr-pike-1', 'book-lr-pike-2'],
    leather: { base: '#3f4b52', dark: '#262f34', band: '#7a3424', tool: '#c9a45a', ink: '#1a1612' }, emblem: 'keep'
  },
  {
    id: 'adventure-begins', status: 'sealed', shelved: false,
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
export const BOOKS = ALL.filter((b) => b.shelved !== false);
