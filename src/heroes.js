// The Heroes of Wellon: Ouldeon's own ledger of the main characters, set out like character sheets.
// Facts come from the Wellon story bible, Eric's hero looks (wellon-knowledge, read 20 Dec) and
// Defend the Realm's heroes (life, skill and the Strength, Agility and Lore marks). The six ability
// scores, the traits and some wording are Claude's drafts (21 Dec 2026). Eric's rules kept here:
// Ouldeon's age is never given; Gideon's sword is never named; Simonus doesn't know what his song costs;
// Erwin's mother never carried the ember in her bare hands; always "The Fox".
const P = (k) => `art/portraits/${k}.webp`;
export const ABILITIES = [['might', 'Might'], ['agility', 'Agility'], ['endurance', 'Endurance'], ['lore', 'Lore'], ['wits', 'Wits'], ['presence', 'Presence']];
export const HERO_BOOK = {
  id: 'heroes', kind: 'heroes', status: 'published', title: 'The Heroes of Wellon',
  leather: { base: '#2e4a2c', dark: '#13220f', band: '#6a4a1c', tool: '#e9c46a', ink: '#3a2412' }
};
export const SHEETS = [
  {
    id: 'gideon', name: 'Gideon Castell', title: 'The Last Forestman', portrait: P('gideon'), figure: 'art/heroes/gideon.webp', theme: ['music/juke/gideons-childhood.mp3', 'Gideon\u2019s Childhood'],
    facts: [['Calling', 'Forestman, archer'], ['Home', 'The forestmen\u2019s village, burned'], ['Height', 'Just under six feet'], ['Sworn to', 'The forestmen\u2019s last quest']],
    quote: 'The forestmen are gone, Reeve. All but one.',
    tale: [
      'Dreid\u2019s army burned the forestmen\u2019s village. Gideon survived by swimming downriver, buried everyone, and swore over their graves to finish their last quest.',
      'Alance saved him from a falling boulder at Alancia Peak. Dreid broke him once, and Erwin talked him back. "I was not enough. I came anyhow."'
    ],
    scores: { might: 13, agility: 16, endurance: 13, lore: 10, wits: 14, presence: 12 }, life: 120,
    skill: ['Out of the trees', 'A rain of arrows on every foe in his reach; they walk 40% slower for 5 seconds'],
    gear: ['An oaken longbow across his back', 'A belt of reptile scales', 'A green jerkin with faded gold thread, patched with black', 'A long, travel-stained black wool cape'],
    looks: 'A kind, tired face, tousled dark-brown hair, light stubble, hazel-grey eyes.',
    traits: [['Ideal', 'Finish what the forestmen started'], ['Bond', 'The graves he dug'], ['Flaw', 'Believes he was not enough']]
  },
  {
    id: 'ouldeon', name: 'Ouldeon', title: 'Keeper of the Great Oak', portrait: P('ouldeon'), figure: 'art/heroes/ouldeon.webp', theme: ['music/ouldeon.mp3', 'Ouldeon Theme'],
    facts: [['Calling', 'Wizard, teller of tales'], ['Home', 'Inside the Great Oak'], ['Height', 'Under four feet'], ['Age', 'Nobody has managed to learn']],
    quote: 'Good evening. I would tell you what this story is about, but I do not trust you with it yet.',
    tale: [
      'Ouldeon lives inside the Great Oak, which grows him whatever he asks for, a table, a chair, water, in return for his protection. He opens every tale from his chair and never says what it is about.',
      'He once gave Gideon an arrow that never misses. When he says "The light shines upon us today", it is a warning, not a blessing.'
    ],
    scores: { might: 6, agility: 9, endurance: 14, lore: 20, wits: 19, presence: 17 }, life: null,
    skill: ['Old magic', 'Light, walls of flame, making things vanish, speech that compels ("You will tell no one"), and a white sun that frees the bewitched'],
    gear: ['A gnarled, twisted oak staff taller than himself', 'A faded light-blue robe, patched twice, belted with rope', 'Leather sandals', 'A very large book, always open'],
    traits: [['Ideal', 'Never tell anyone what a story is about'], ['Bond', 'The Great Oak, and Alance'], ['Flaw', 'Grumpy before supper, cryptic after it']]
  },
  {
    id: 'alance', name: 'Alance', title: 'The maroon bird', portrait: 'art/lib/alance-portrait.webp', figure: 'art/lib/alance-perch.webp', theme: ['music/juke/alance-takes-flight.mp3', 'Alance Takes Flight'],
    facts: [['Calling', 'Ouldeon\u2019s companion'], ['Home', 'A cliff nest near Alancia Peak'], ['Size', 'A raven, or a horse'], ['Kind', 'Perhaps the only one']],
    quote: 'A rapid chirp. Ouldeon says it was rude.',
    tale: [
      'Alance is ancient, and may be the only one of his kind. He speaks with Ouldeon in a language no one else knows.',
      'He can grow from the size of a raven to the size of a horse, but at full size he cannot speak: grief costs him his language. He saved Gideon from a falling boulder at the peak that bears his name.'
    ],
    scores: { might: 14, agility: 17, endurance: 15, lore: 16, wits: 15, presence: 13 }, life: null,
    skill: ['Raven or horse', 'Changing size speeds his healing, and a rapid chirp opens the rock to his treasure cave'],
    gear: ['Deep maroon feathers with a faint sheen', 'A hidden treasure cave', 'One feather missing, said to be in a certain hat'],
    traits: [['Ideal', 'Say nothing that matters to anyone but Ouldeon'], ['Bond', 'Ouldeon'], ['Flaw', 'Grief, at full size']]
  },
  {
    id: 'erwin', name: 'Erwin Teluron', title: 'The blacksmith of Dove\u2019s Landing', portrait: P('erwin'), figure: 'art/heroes/erwin.webp', theme: ['music/juke/erwins-ember.mp3', 'Erwin\u2019s Ember'],
    facts: [['Calling', 'Blacksmith'], ['Home', 'Dove\u2019s Landing'], ['Height', 'Over six and a half feet'], ['Kin', 'Aunt Calla, Uncle Aldric']],
    quote: 'Twenty years at the anvil and the fire never once went out. Point me at the road.',
    tale: [
      'When Erwin was eight, his mother Dessa gave him an ember, and he carried it to Dove\u2019s Landing in a pouch at his neck. From that one fire came a forge whose steel never breaks.',
      'When the war came, he split the ember to light five forges and armed five hundred swords. And when Gideon had given up, it was Erwin who told him: "Keep walking."'
    ],
    scores: { might: 18, agility: 11, endurance: 16, lore: 10, wits: 12, presence: 14 }, life: 210,
    skill: ['Split the ember', 'Embers burst around him, and for 7 seconds towers near him hit half again as hard'],
    gear: ['A forging hammer at his belt', 'A blackened, cracked leather apron', 'A small leather pouch on a cord, holding the ember', 'Leather braces over a tan wool tunic'],
    looks: 'Close-cropped brown beard flecked with grey, grey-blue eyes, forearms scarred by the forge.',
    traits: [['Ideal', 'Steel should outlast the hand that made it'], ['Bond', 'The ember his mother gave him'], ['Flaw', 'Tells people to keep walking when they need to sit down']]
  },
  {
    id: 'simonus', name: 'Simonus', title: 'The bard', portrait: P('simonus'), figure: 'art/heroes/simonus.webp', theme: ['music/juke/timeless-resonance.mp3', 'Timeless Resonance'],
    facts: [['Calling', 'Bard'], ['Home', 'None he remembers'], ['Travels with', 'Olenchial (Olen), a scribe'], ['Found', 'In a field, four years ago']],
    quote: 'When I play, people remember who they were. Lovely, isn\u2019t it? Play on, I say.',
    tale: [
      'Simonus woke in a field four years ago with a lute and nothing else. He has never once wondered why. Ouldeon has.',
      'When he plays, the people listening remember who they were, even the grey ones on the road, for a moment. He calls it a gift and plays on.'
    ],
    scores: { might: 10, agility: 13, endurance: 12, lore: 16, wits: 13, presence: 18 }, life: 100,
    skill: ['The ballad of the Reach', 'Every foe in reach stops to listen for a breath, and for 8 seconds towers near the bard hit 60% harder'],
    gear: ['A pale teardrop lute with a carved rosette, SIMON gouged into its back', 'A plum-purple linen tunic', 'A patchwork grey-brown wool cloak with a brass clasp', 'Brown knee boots'],
    looks: 'Short, roughly cut black hair, brown eyes, no facial hair, a calm half-smile.',
    traits: [['Ideal', 'Every road deserves a song'], ['Bond', 'His lute, and Olen'], ['Flaw', 'Never asks where he came from']]
  },
  {
    id: 'eryss', name: 'Eryss', title: 'Warden of Greyveil', portrait: P('eryss'), figure: 'art/heroes/eryss.webp', theme: ['music/juke/the-princess.mp3', 'The Princess'],
    facts: [['Calling', 'Twelfth warden of the Ward-Stone'], ['Home', 'Castle Greyveil'], ['Mother', 'Queen Morwen'], ['Age', 'Late forties']],
    quote: 'The cage is not the castle.',
    tale: [
      'The wardens of Greyveil are always women of one line, twelve generations so far. Her mother, Queen Morwen, kept the ward for sixty years. "We are not royalty, Eryss. We are architecture."',
      'Eryss reads the stars, the Herdsman\u2019s Lantern among them. When it hangs low, she says, it means hold.'
    ],
    scores: { might: 9, agility: 12, endurance: 12, lore: 18, wits: 17, presence: 14 }, life: 100,
    skill: ['The cage is not the castle', 'The ward closes: for 6 seconds every foe in it walks at half speed and takes 45% more harm'],
    gear: ['A brass telescope', 'Star charts and well-thumbed books', 'A thin gold pendant', 'A purple velvet gown, or for the road a dark dress and heavy cloak'],
    looks: 'Brown hair braided into a crown with pearls, dark brown eyes, a soft, freckled face, a calm, weighing gaze.',
    traits: [['Ideal', 'Count everything. Trust the counting'], ['Bond', 'Her mother\u2019s letters'], ['Flaw', 'Reads the stars before she reads people']]
  },
  {
    id: 'pike', name: 'Pike Daggert', title: 'The forger', portrait: P('pike'), figure: 'art/heroes/pike.webp', theme: ['music/juke/pikes-half-inch.mp3', 'Pike\u2019s Half-Inch', 6],
    facts: [['Calling', 'Forger, captain of the Wren'], ['Home', 'The docks of Saltmere'], ['Height', 'Five foot two and a half'], ['First mate', 'Galley Laas']],
    quote: 'I forge papers, Reeve, not swords. But a man who learned his trade on a dock knows how to hold one.',
    tale: [
      'Pike was left on a dock at twelve. Captain Garr Marlin took him in and taught him, and was later lost at sea. Now Pike captains the Wren.',
      'He can make a page say anything, and make anyone believe it. Do not mention the half.'
    ],
    scores: { might: 15, agility: 11, endurance: 16, lore: 11, wits: 17, presence: 15 }, life: 200,
    skill: ['Broadside', 'The Wren\u2019s cannon fires down the road: heavy harm to every foe close by, and a moment of ringing ears'],
    gear: ['A cutlass', 'A quill and inks, and ink on his fingers', 'An olive wide-brim hat with a curled maroon feather', 'A long brown leather frock coat with brass buttons', 'A gold ring'],
    looks: 'Wiry, long grey-streaked hair, a short grey goatee, warm brown eyes, a big grin.',
    traits: [['Ideal', 'Paper beats steel, given time'], ['Bond', 'The Wren, and Galley'], ['Flaw', 'Do not mention the half']]
  },
  {
    id: 'fox', name: 'The Fox', title: 'Nobleman by day, thief by night', portrait: P('fox'), figure: 'art/heroes/fox.webp', theme: ['music/juke/the-fox.mp3', 'The Fox'],
    facts: [['Calling', 'Thief'], ['By day', 'A name Ouldeon will not write down'], ['Mask', 'Made by Keeper Marek'], ['Age', 'About thirty-two']],
    quote: 'Unkind. Accurate, but unkind.',
    tale: [
      'At nineteen he tried to steal the Chalice of Remembered Maren. Keeper Gerren was waiting for him, with tea.',
      'Keeper Marek made his mask, and one ear of it was torn on the rooftops of Aldenmere. He is a thief, not a soldier: quick feet, two knives, and smoke when it matters.'
    ],
    scores: { might: 11, agility: 18, endurance: 12, lore: 12, wits: 16, presence: 16 }, life: 90,
    skill: ['Smoke and knives', 'Smoke over the road: every foe in reach stands lost for 2 seconds, nicked by a knife, and drops 2 crowns'],
    gear: ['Two knives', 'A dark leather fox mask, its left ear torn', 'A black leather jerkin and soft boots', 'A coil of rope and a satchel'],
    looks: 'Lean, swept-back auburn hair, olive-hazel eyes, light stubble, a half-smile.',
    traits: [['Ideal', 'Take only what will not be missed'], ['Bond', 'The mask, and the Keepers'], ['Flaw', 'Cannot leave a locked door alone']]
  }
];
