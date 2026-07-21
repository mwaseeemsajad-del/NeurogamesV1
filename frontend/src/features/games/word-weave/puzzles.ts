import type { Puzzle } from './types'

// Hand-curated anagram puzzle bank.
// Every word is a common English word (3+ letters) buildable from the puzzle's
// letters without reusing any letter more times than it appears.

export const SIX_LETTER_PUZZLES: Puzzle[] = [
  {
    id: 'garden',
    letters: 'garden',
    words: ['garden', 'danger', 'gander', 'grand', 'grade', 'range', 'anger', 'rage', 'gear', 'dare', 'dear', 'read', 'earn', 'near', 'rang', 'darn', 'den', 'end', 'age', 'ran'],
  },
  {
    id: 'stream',
    letters: 'stream',
    words: ['stream', 'master', 'tamers', 'steam', 'smart', 'teams', 'mates', 'rates', 'tears', 'stare', 'team', 'meat', 'rest', 'star', 'arts', 'seat', 'east', 'arm', 'art', 'tea'],
  },
  {
    id: 'planet',
    letters: 'planet',
    words: ['planet', 'plant', 'plate', 'petal', 'leapt', 'plane', 'panel', 'plea', 'pale', 'leap', 'tale', 'late', 'lane', 'lean', 'neat', 'pane', 'plan', 'ant', 'pet', 'tan'],
  },
  {
    id: 'silent',
    letters: 'silent',
    words: ['silent', 'listen', 'tinsel', 'enlist', 'inlet', 'lines', 'tiles', 'nest', 'line', 'tile', 'lent', 'sent', 'list', 'silt', 'tens', 'ten', 'net', 'sit', 'tin', 'lie'],
  },
  {
    id: 'orange',
    letters: 'orange',
    words: ['orange', 'anger', 'range', 'organ', 'groan', 'rage', 'gear', 'gone', 'earn', 'near', 'rang', 'oar', 'ago', 'age', 'ear', 'nag', 'ore', 'one', 'ran'],
  },
  {
    id: 'friend',
    letters: 'friend',
    words: ['friend', 'finder', 'diner', 'fired', 'fried', 'fine', 'find', 'dine', 'ride', 'rind', 'fern', 'fire', 'dire', 'end', 'fin', 'red', 'rid', 'die', 'den'],
  },
  {
    id: 'winter',
    letters: 'winter',
    words: ['winter', 'twine', 'write', 'wren', 'went', 'wine', 'wire', 'twin', 'rent', 'tire', 'wet', 'win', 'tin', 'ten', 'net', 'wit', 'new', 'tie'],
  },
  {
    id: 'castle',
    letters: 'castle',
    words: ['castle', 'cleats', 'steal', 'slate', 'least', 'tales', 'scale', 'cleat', 'case', 'lace', 'salt', 'seal', 'tale', 'late', 'east', 'seat', 'cast', 'act', 'sea', 'let'],
  },
  {
    id: 'thread',
    letters: 'thread',
    words: ['thread', 'hatred', 'heart', 'earth', 'trade', 'death', 'hated', 'heard', 'hard', 'dart', 'hate', 'heat', 'read', 'dear', 'date', 'rate', 'tear', 'hat', 'red'],
  },
  {
    id: 'bridge',
    letters: 'bridge',
    words: ['bridge', 'ridge', 'bride', 'bird', 'ride', 'grid', 'bred', 'bid', 'big', 'dig', 'rib', 'rid', 'red', 'beg', 'bed', 'die'],
  },
  {
    id: 'flower',
    letters: 'flower',
    words: ['flower', 'lower', 'wolf', 'fowl', 'flew', 'flow', 'fore', 'lore', 'role', 'wore', 'few', 'foe', 'low', 'owe', 'owl', 'row', 'woe'],
  },
  {
    id: 'spring',
    letters: 'spring',
    words: ['spring', 'rings', 'grins', 'pings', 'grips', 'ring', 'grin', 'grip', 'spin', 'snip', 'pins', 'rips', 'sign', 'sing', 'pig', 'pin', 'rip', 'sip', 'sir'],
  },
  {
    id: 'market',
    letters: 'market',
    words: ['market', 'maker', 'taker', 'tamer', 'mate', 'team', 'meat', 'rate', 'tear', 'take', 'make', 'mark', 'term', 'mare', 'arm', 'art', 'ear', 'eat', 'tea', 'ram'],
  },
  {
    id: 'pirate',
    letters: 'pirate',
    words: ['pirate', 'irate', 'taper', 'pear', 'pair', 'part', 'trap', 'trip', 'ripe', 'rate', 'tear', 'pier', 'tape', 'air', 'ate', 'rip', 'tip', 'pat', 'pit'],
  },
  {
    id: 'copper',
    letters: 'copper',
    words: ['copper', 'crop', 'cope', 'core', 'rope', 'pore', 'prop', 'pep', 'pop', 'cop', 'ore', 'pro'],
  },
  {
    id: 'singer',
    letters: 'singer',
    words: ['singer', 'resign', 'reigns', 'signer', 'rinse', 'reign', 'rings', 'singe', 'sign', 'sing', 'ring', 'rise', 'grin', 'gin', 'sin', 'sir'],
  },
  {
    id: 'wonder',
    letters: 'wonder',
    words: ['wonder', 'downer', 'drone', 'owned', 'endow', 'down', 'word', 'worn', 'done', 'node', 'drew', 'nerd', 'rode', 'wore', 'won', 'now', 'own', 'red', 'one'],
  },
  {
    id: 'bottle',
    letters: 'bottle',
    words: ['bottle', 'belt', 'bolt', 'blot', 'lobe', 'tote', 'toe', 'lot', 'let', 'bet', 'tot'],
  },
  {
    id: 'camera',
    letters: 'camera',
    words: ['camera', 'cream', 'mace', 'race', 'care', 'cram', 'mare', 'acre', 'area', 'came', 'arm', 'car', 'ear', 'era', 'ace', 'arc', 'ram'],
  },
  {
    id: 'person',
    letters: 'person',
    words: ['person', 'snore', 'prone', 'pores', 'ropes', 'spore', 'opens', 'prose', 'rose', 'nose', 'open', 'rope', 'pore', 'sore', 'ones', 'pens', 'son', 'pen', 'one', 'ore'],
  },
]

export const SEVEN_LETTER_PUZZLES: Puzzle[] = [
  {
    id: 'teacher',
    letters: 'teacher',
    words: ['teacher', 'cheater', 'create', 'teach', 'cheat', 'reach', 'heart', 'earth', 'trace', 'cater', 'crate', 'eater', 'chart', 'each', 'hate', 'heat', 'race', 'care', 'tear', 'here'],
  },
  {
    id: 'kitchen',
    letters: 'kitchen',
    words: ['kitchen', 'thicken', 'ethnic', 'think', 'thick', 'chin', 'thin', 'kite', 'hike', 'hint', 'inch', 'itch', 'nice', 'neck', 'tick', 'nick', 'kin', 'hit', 'ten', 'net'],
  },
  {
    id: 'plastic',
    letters: 'plastic',
    words: ['plastic', 'splat', 'clips', 'clasp', 'claps', 'slap', 'clip', 'clap', 'list', 'slit', 'spit', 'past', 'pail', 'sail', 'tail', 'salt', 'lips', 'cast', 'pits', 'cat'],
  },
  {
    id: 'thunder',
    letters: 'thunder',
    words: ['thunder', 'hunted', 'hunter', 'under', 'tuned', 'herd', 'hurt', 'hunt', 'turn', 'tune', 'rude', 'nude', 'hue', 'hut', 'red', 'run', 'nut', 'ten', 'the'],
  },
  {
    id: 'crystal',
    letters: 'crystal',
    words: ['crystal', 'clays', 'salty', 'trays', 'scaly', 'carts', 'scary', 'clay', 'stay', 'tray', 'star', 'cart', 'cast', 'last', 'salt', 'rays', 'arts', 'cry', 'say', 'car'],
  },
  {
    id: 'blanket',
    letters: 'blanket',
    words: ['blanket', 'blank', 'table', 'bleat', 'taken', 'ankle', 'knelt', 'bake', 'lake', 'take', 'tank', 'bank', 'lane', 'lean', 'neat', 'bean', 'beat', 'late', 'tale'],
  },
  {
    id: 'journey',
    letters: 'journey',
    words: ['journey', 'enjoy', 'your', 'euro', 'jury', 'rune', 'joy', 'one', 'ore', 'our', 'run', 'urn', 'yen'],
  },
  {
    id: 'morning',
    letters: 'morning',
    words: ['morning', 'minor', 'groin', 'ring', 'grin', 'iron', 'morn', 'grim', 'norm', 'inn', 'rim', 'rig', 'ion', 'nor'],
  },
  {
    id: 'lantern',
    letters: 'lantern',
    words: ['lantern', 'learnt', 'antler', 'rental', 'tanner', 'learn', 'alter', 'later', 'alert', 'lane', 'lean', 'earn', 'near', 'neat', 'rant', 'tale', 'late', 'real', 'tear', 'ant'],
  },
  {
    id: 'diamond',
    letters: 'diamond',
    words: ['diamond', 'domain', 'nomad', 'amid', 'maid', 'main', 'mind', 'moan', 'aid', 'aim', 'dim', 'din', 'mad', 'man', 'nod', 'and', 'add'],
  },
  {
    id: 'captain',
    letters: 'captain',
    words: ['captain', 'catnip', 'antic', 'paint', 'pain', 'pact', 'pant', 'anti', 'cat', 'cap', 'can', 'nap', 'pan', 'pat', 'pin', 'pit', 'ant', 'act', 'tan', 'tin'],
  },
  {
    id: 'servant',
    letters: 'servant',
    words: ['servant', 'taverns', 'starve', 'tavern', 'ravens', 'raven', 'avert', 'stern', 'rants', 'earns', 'vase', 'vest', 'save', 'rave', 'nest', 'rent', 'star', 'earn', 'near', 'neat'],
  },
  {
    id: 'holiday',
    letters: 'holiday',
    words: ['holiday', 'daily', 'hail', 'halo', 'hold', 'dial', 'laid', 'lady', 'idol', 'oily', 'load', 'day', 'had', 'hay', 'lid', 'oil', 'old'],
  },
  {
    id: 'monster',
    letters: 'monster',
    words: ['monster', 'mentors', 'mentor', 'stone', 'notes', 'snore', 'terms', 'storm', 'stern', 'stem', 'nest', 'rest', 'note', 'rose', 'sore', 'torn', 'most', 'tone', 'nose', 'tons'],
  },
  {
    id: 'picture',
    letters: 'picture',
    words: ['picture', 'crept', 'cuter', 'truce', 'erupt', 'price', 'ripe', 'pure', 'cure', 'cute', 'pier', 'trip', 'true', 'cite', 'rice', 'tier', 'cup', 'cut', 'tie', 'rip'],
  },
  {
    id: 'fortune',
    letters: 'fortune',
    words: ['fortune', 'often', 'front', 'tenor', 'route', 'outer', 'tuner', 'four', 'fort', 'font', 'fret', 'tone', 'note', 'tore', 'turn', 'tune', 'rent', 'torn', 'fun', 'out'],
  },
]

const ALL_PUZZLES: Puzzle[] = [...SIX_LETTER_PUZZLES, ...SEVEN_LETTER_PUZZLES]

/** Pick `count` random distinct puzzles whose letter count is allowed. */
export function pickPuzzles(letterCounts: number[], count: number): Puzzle[] {
  const pool = ALL_PUZZLES.filter(p => letterCounts.includes(p.letters.length))
  const shuffled = [...pool]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled.slice(0, count)
}
