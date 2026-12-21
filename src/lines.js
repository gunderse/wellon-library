// Every spoken line in the library. The game shows `text`; voice/<key>.mp3 plays when it exists.
// Claude's drafts, 21 Dec 2026. The voice script with expression tags is in voice/script.json.
export const CAST = {
  ouldeon: { name: 'Ouldeon', portrait: 'art/portraits/ouldeon.webp' },
  erwin: { name: 'Erwin', portrait: 'art/portraits/erwin.webp' },
  eryss: { name: 'Eryss', portrait: 'art/portraits/eryss.webp' },
  gideon: { name: 'Gideon', portrait: 'art/portraits/gideon.webp' },
  simonus: { name: 'Simonus', portrait: 'art/portraits/simonus.webp' },
  pike: { name: 'Pike', portrait: 'art/portraits/pike.webp' },
  fox: { name: 'The Fox', portrait: 'art/portraits/fox.webp' }
};

const O = 'ouldeon';
export const LINES = {
  'door-ask': [O, 'Good evening. This door does not open for everyone. Three feelings, in their order.'],
  'door-ask-return': [O, 'The runes, if you please. Three of them. The oak is listening.'],
  'door-wrong-1': [O, 'No. That was a knock, but it was not ours.'],
  'door-wrong-2': [O, 'The oak is patient. I am less so. Three runes, in their order.'],
  'door-rest': [O, 'Sit a moment. The oak is thinking, and it thinks slowly.'],
  'heroes-open': [O, 'My ledger of the people worth a page. Do not tell them I keep it.'],
  'heroes-again': [O, 'Back to the ledger. Looking for yourself? You are not in it yet.'],
  'door-first': [O, 'You know the runes. Then you were expected. Come in.'],
  'door-return': [O, 'You again. The runes remember how you felt.'],
  'welcome-first': [O, 'A visitor. Wipe your feet. The tree remembers mud.'],
  'welcome-return': [O, 'Back so soon. The books said you would be.'],
  'welcome-night': [O, 'It is late. The best books are always read when you should be asleep.'],
  'welcome-morning': [O, 'The light shines upon us today. I would keep your voice down.'],
  'idle-1': [O, 'Take your time. I have had an indecent amount of it.'],
  'idle-2': [O, 'Every book on these shelves was written by someone who thought they knew the ending.'],
  'idle-3': [O, 'Alance does not care for staring. Neither do I.'],
  'idle-4': [O, 'You are allowed to touch them. That is what they are for.'],
  'book-dtr-select': [O, 'A small fire on a long road. Everyone watches the fire. Watch the road.'],
  'book-dtr-begin': [O, 'Hold the road, Reeve. Begin.'],
  'book-sw-select': [O, 'A castle that stands because one woman will not sleep. Count the nights slowly.'],
  'book-sw-begin': [O, 'Light the candle. Begin.'],
  'book-bow-select': [O, 'Steel, spoils, and the Wither at the door. Some people enjoy that sort of thing.'],
  'book-bow-begin': [O, 'Try not to bleed on the pages. Begin.'],
  'book-roads-select': [O, 'Bones, barley and a long winter. Never trust a game that calls itself only a game.'],
  'book-roads-begin': [O, 'Count your bones. Begin.'],
  'book-rpg-sealed': [O, 'Not finished. The author keeps rewriting the first chapter. I know the feeling.'],
  'book-world-sealed': [O, 'Blank pages. The most dangerous kind.'],
  'book-new-ink': [O, 'Someone has been writing. There is fresh ink on that one.'],
  'book-close': [O, 'Back on the shelf, then. Books are patient. People are not.'],
  'return-from-game': [O, 'You came back. Most do. Eventually.'],
  'stair': [O, 'Up there? No. Not yet.'],
  'alance': [O, 'He says you have crumbs on your sleeve. I am translating loosely.'],
  'install': [O, 'If you mean to stay, keep the library in your pocket. I will not tell anyone.'],
  'offline': [O, 'The roads are dark tonight. The books you have already opened will still read.'],

  // The voice in each book's margin
  'book-dtr-erwin-1': ['erwin', 'Keep the fire small and the road clear. The rest is just hammering.'],
  'book-dtr-erwin-2': ['erwin', 'Every Reeve thinks the towers hold the road. It\u2019s the people behind them.'],
  'book-sw-eryss-1': ['eryss', 'Eighteen nights. I have counted every one of them twice.'],
  'book-sw-eryss-2': ['eryss', 'My mother wrote that the castle stands because someone stays awake. Tonight, that\u2019s you.'],
  'book-bow-gideon-1': ['gideon', 'I was not enough. I came anyhow.'],
  'book-bow-gideon-2': ['gideon', 'Bring a bow, a good cloak and more patience than you think. The Wither doesn\u2019t hurry.'],
  'book-roads-simonus-1': ['simonus', 'Every road has a song. I just can\u2019t remember where I learned this one.'],
  'book-roads-simonus-2': ['simonus', 'Lay the bones, sow the field, sing when winter comes. It helps. I think.'],

  // Visitors who drop by the library
  'visit-pike-1': ['pike', 'Ouldeon! I need a library card. Or I could just make one.'],
  'visit-pike-2': [O, 'We do not have library cards. Please stop making them.'],
  'visit-fox-1': ['fox', 'Lovely collection. Shame if one went missing.'],
  'visit-fox-2': [O, 'Put it back, Cassius.'],
  'visit-fox-3': ['fox', 'Worth a try.'],
  'visit-erwin-1': ['erwin', 'Brought you a new hinge for the stair. It squeaked.'],
  'visit-erwin-2': [O, 'It squeaks because I want it to.'],
  'visit-gideon-1': ['gideon', 'Any word from Alance?'],
  'visit-gideon-2': [O, 'He is on the top shelf, glaring at you. That is the word.'],
  'visit-eryss-1': ['eryss', 'Your star charts are out of date, Ouldeon.'],
  'visit-eryss-2': [O, 'The stars have not complained.'],
  'visit-simonus-1': ['simonus', 'Shall I play something?'],
  'visit-simonus-2': [O, 'Something short.'],
  'visit-simonus-3': ['simonus', 'They\u2019re all short. I just forget where they end.'],
  // Spoken when you ask a hero to talk from their page in the ledger (Claude's drafts, 21 Dec 2026)
  'talk-gideon-1': ['gideon', 'The forest is quieter than it used to be. I don\u2019t trust quiet.'],
  'talk-gideon-2': [O, 'You never did.'],
  'talk-gideon-3': ['gideon', 'If anyone asks, I was never here.'],
  'talk-gideon-4': [O, 'Then I will write that down.'],
  'talk-erwin-1': ['erwin', 'The forge is lit. It always is.'],
  'talk-erwin-2': [O, 'Even while you sleep?'],
  'talk-erwin-3': ['erwin', 'Someone keeps it. That\u2019s the job.'],
  'talk-erwin-4': ['erwin', 'Anything need mending? Hinges, hooks, the odd blade.'],
  'talk-erwin-5': [O, 'Only my patience.'],
  'talk-eryss-1': ['eryss', 'Greyveil is quiet tonight. I left a candle in every window anyway.'],
  'talk-eryss-2': [O, 'Wise.'],
  'talk-eryss-3': ['eryss', 'Eleven wardens before me, and every one of them kept a ledger like yours.'],
  'talk-eryss-4': [O, 'Theirs had worse handwriting.'],
  'talk-pike-1': ['pike', 'Galley sends regards from the Wren.'],
  'talk-pike-2': [O, 'Galley still owes me a book.'],
  'talk-pike-3': ['pike', 'This signature in your ledger? Bit shaky. I could tidy it up.'],
  'talk-pike-4': [O, 'Leave my signature alone, Pike.'],
  'talk-fox-1': ['fox', 'I was never here, of course. I was at a very dull dinner.'],
  'talk-fox-2': [O, 'Of course you were.'],
  'talk-fox-3': ['fox', 'Your door has a very good lock. I only checked.'],
  'talk-fox-4': [O, 'I know. The oak told me.'],
  'talk-simonus-1': ['simonus', 'Olen says I should write my songs down before I lose them.'],
  'talk-simonus-2': [O, 'Olen is right.'],
  'talk-simonus-3': ['simonus', 'Have we met? You have a face I almost know.'],
  'talk-simonus-4': [O, 'Many faces feel that way to you, Simonus.'],
  'talk-alance-1': [O, 'He says the third shelf is his, and you are standing in his light.'],
  'talk-alance-2': [O, 'He wants to know if you brought seeds. He always wants to know that.']
};

export const VISITS = [
  ['visit-pike-1', 'visit-pike-2'],
  ['visit-fox-1', 'visit-fox-2', 'visit-fox-3'],
  ['visit-erwin-1', 'visit-erwin-2'],
  ['visit-gideon-1', 'visit-gideon-2'],
  ['visit-eryss-1', 'visit-eryss-2'],
  ['visit-simonus-1', 'visit-simonus-2', 'visit-simonus-3']
];

export const IDLE = ['idle-1', 'idle-2', 'idle-3', 'idle-4'];

// Talking to a hero from their page in the ledger: each press plays the next of their exchanges, shuffled
export const TALK = {
  gideon: [['visit-gideon-1', 'visit-gideon-2'], ['talk-gideon-1', 'talk-gideon-2'], ['talk-gideon-3', 'talk-gideon-4']],
  ouldeon: [['idle-1'], ['idle-2'], ['idle-3'], ['idle-4']],
  alance: [['alance'], ['talk-alance-1'], ['talk-alance-2']],
  erwin: [['visit-erwin-1', 'visit-erwin-2'], ['talk-erwin-1', 'talk-erwin-2', 'talk-erwin-3'], ['talk-erwin-4', 'talk-erwin-5']],
  simonus: [['visit-simonus-1', 'visit-simonus-2', 'visit-simonus-3'], ['talk-simonus-1', 'talk-simonus-2'], ['talk-simonus-3', 'talk-simonus-4']],
  eryss: [['visit-eryss-1', 'visit-eryss-2'], ['talk-eryss-1', 'talk-eryss-2'], ['talk-eryss-3', 'talk-eryss-4']],
  pike: [['visit-pike-1', 'visit-pike-2'], ['talk-pike-1', 'talk-pike-2'], ['talk-pike-3', 'talk-pike-4']],
  fox: [['visit-fox-1', 'visit-fox-2', 'visit-fox-3'], ['talk-fox-1', 'talk-fox-2'], ['talk-fox-3', 'talk-fox-4']]
};
