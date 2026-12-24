/** The method as data. Prompts, screens and documents all read it from here, so it is written down once. */

export const STAGES = [
  { id: 'brief', label: 'Brief', icon: 'description', job: 'What people say, what you sell, what rivals claim' },
  { id: 'reasoning', label: 'Reasoning', icon: 'account_tree', job: 'The chain the name will hang on' },
  { id: 'routes', label: 'Routes', icon: 'alt_route', job: 'Six arguments, each with a name' },
  { id: 'names', label: 'Names', icon: 'text_fields', job: 'A few hundred names, none without a source' },
  { id: 'proof', label: 'Proof', icon: 'gavel', job: 'The name in real life, and the case against it' },
  { id: 'room', label: 'Room', icon: 'groups', job: 'Count who sat up' },
  { id: 'clearance', label: 'Clearance', icon: 'verified', job: 'Two searches and a register check' },
  { id: 'reveal', label: 'Reveal', icon: 'slideshow', job: 'Decide, and tell the story' },
];

export const KINDS = [['company', 'Company'], ['merger', 'Merger or rename'], ['product', 'Product'], ['family', 'Product family'], ['feature', 'Feature']];

export const CRITERIA = [
  { id: 'match', label: 'Match with the products', low: 'Could belong to any company', high: 'The products already carry it' },
  { id: 'fit', label: 'Story', low: 'Contradicts the reasoning', high: 'Carries the whole reasoning in one word' },
  { id: 'familiar', label: 'Familiarity', low: 'Nobody has a picture', high: 'Everybody already knows something about it' },
  { id: 'memory', label: 'Memorability', low: 'Gone after one hearing', high: 'Stays after one hearing' },
  { id: 'distinct', label: 'Distinctiveness', low: 'Blends into the category', high: 'Unmistakable in the category' },
  { id: 'say', label: 'Pronunciation', low: 'Breaks in a key market', high: 'Easy in every key market' },
  { id: 'scale', label: 'Room to grow', low: 'Locks the company into today', high: 'Survives new products and markets' },
  { id: 'mark', label: 'Protectability', low: 'Generic or crowded', high: 'Clear field in its class' },
  { id: 'look', label: 'Wordmark', low: 'Awkward letterforms', high: 'Strong as a wordmark' },
  { id: 'bridge', label: 'Bridge', low: 'Existing customers see no link to the old name', high: 'Existing customers see the link at once', renameOnly: true },
];

/** Search fields. Each one looks in a different place and starts from the evidence. ask goes into the prompt. */
export const FIELDS = [
  { id: 'outright', label: 'Said outright', share: 0.2, job: 'Plain words that say what happens. The name a neighbor would give it.', ask: 'Say it outright. Whoever hears the name once, without a word of explanation, knows what happens here or where it happens, and likes the people behind it. One plain word, or two that grow together as if they had always been one, the way it happened to Volkswagen, Rollerblade, Windbreaker and Facebook. Things people touch, verbs they do with their hands, places, trades, times of day. The words come from the evidence and out of the customer\'s mouth. Nothing from the category drawer: no tech, smart, pro, hub, flow, sense, solution. It sounds as if a person had given it, warm and a little proud.' },
  { id: 'catalogue', label: 'Your catalogue', share: 0.17, job: 'Words and word parts that already sit in your products, manuals and standards.', ask: 'Take the products apart. Use the word parts, units, materials, gestures and shop floor words that already sit in the product names, manuals and standards of this field. The best find is a word customers say every day without noticing it. Look at the symbols, units and abbreviations people in this field write every day as well, and search the ordinary words that carry those letters, the way inch sits in pinch: at least a quarter of your names come from there when the evidence holds such a sign.' },
  { id: 'activity', label: 'The activity', share: 0.17, job: 'The one thing all of it is about: its verb, its tool, its unit, its moment of success.', ask: 'Start from the one activity in the reasoning. Write its verbs, its tools, its smallest unit, its gestures, the word somebody says at the moment it works.' },
  { id: 'role', label: 'The role', share: 0.1, job: 'What plays this part in a body, a house, a ship or an orchestra.', ask: 'Say in five words what this thing does. Then name what plays the same part in a body, a house, a ship, a kitchen, an orchestra or a workshop.' },
  { id: 'known', label: 'Known things', share: 0.17, job: 'Fiction everybody can picture: a place, an object, an animal, a game.', ask: 'Fiction with a familiar picture. Places, objects, animals, weather, games, crafts, food that a ten year old and a professor both know. The picture has to support the argument. No myths that need explaining, no obscure words.' },
  { id: 'roots', label: 'Old roots', share: 0.12, job: 'Latin, Greek and other roots with a word inside that people recognize.', ask: 'Latin, Greek, Nordic, Romance and other real roots. A listener without that language must still recognize a word inside it, the way "audio" sits in Audi. Give the true root and never invent one.' },
  { id: 'odd', label: 'The odd pair', share: 0.07, job: 'A term from the field next to something it never met. Names your rival would not dare.', ask: 'Join a real term of this field with something it never meets: a color, a feeling, a food, a time of day. Write only names the strongest rival would never dare to choose.' },
];
/** The second round has no field of its own. It goes where the creative director points. */
export const SECOND = { id: 'second', label: 'Second round', job: 'Fewer names, a closer look, where the creative director sees a hole.' };
/** Five people who hear a name cold. Nobody explains anything to them, because nobody will explain it to the customer either. */
export const STRANGERS = [
  { id: 'customer', label: 'A customer', who: b => `You are one of these people: ${b.audience || 'the customers of this company'}. ${b.pressure || ''} You are tired of vendors.` },
  { id: 'boss', label: 'The boss', who: () => 'You run the company that will carry this name. You will say it on the phone every day for the next ten years, and you pay for the trademark.' },
  { id: 'counsel', label: 'Trademark counsel', who: () => 'You are a trademark attorney who has seen thousands of filings. You look for names that can be owned and defended in this field and that no client regrets.' },
  { id: 'editor', label: 'An editor', who: () => 'You are the business editor of a good newspaper. You read hundreds of company names a month, and nearly all of them run into each other.' },
  { id: 'neighbor', label: 'A neighbor', who: () => 'You live next door to somebody who works there. You know nothing about this trade, and you hear the name once, over the fence.' },
];
/** Two people who do the job the name is made for. Strangers cannot know which word hurts there. When both groan, the name is no card. */
export const INSIDERS = [
  { id: 'insider-1', label: 'Somebody who does the job', who: b => `You are one of these people, and you have done this for years: ${b.audience || 'the customers of this company'}. You know every word your colleagues say when nobody from the office is listening.` },
  { id: 'insider-2', label: 'The colleague everybody trusts', who: b => `You belong to these people: ${b.audience || 'the customers of this company'}. Your colleagues send you when something has to be said upstairs. You have watched ten new tools and suppliers arrive, and you remember the names that made everybody groan.` },
];
/** The team without the file. It knows two sentences, as a customer does. What it finds has to be carried by the evidence afterwards. */
/** One sheet of forty is a matter of luck. Three writers get the same two sentences, and each has another way of looking. */
export const FRESH_WAYS = [
  { id: 'open', add: '' },
  { id: 'pair', add: ' Every name is made of two short everyday words, or it takes a word of this business and gives it one small turn that makes people smile on the second look.' },
  { id: 'real', add: ' Every name is a word or a short saying that already exists: an old word, a craft word, a word from the region, something people around this business say anyway.' },
];
export const FRESH = { id: 'fresh', label: 'Fresh eyes', job: 'Three writers who know only two sentences about you. The evidence has to carry their names afterwards.' };
/** Who stands at the door: the five strangers, and three heads of other agencies who would love to have had the idea. */
export const DOOR = [...STRANGERS, ...['partner-1', 'partner-2', 'partner-3'].map(id => ({ id, label: 'Another agency', who: () => 'You run a naming agency that competes with whoever made these names. You are honest, also when it hurts, and you know a great name when somebody else has found it.' }))];
export const TEAMS = [...FIELDS, FRESH, SECOND];

/** Ways a route can work. Literal routes name what is there. Fiction borrows something everybody knows. */
export const WAYS = [
  { id: 'unit', kind: 'literal', label: 'The basic unit', note: 'The smallest thing all of it is made of' },
  { id: 'activity', kind: 'literal', label: 'The activity', note: 'What the customer does with it' },
  { id: 'quality', kind: 'literal', label: 'The quality', note: 'The one property that decides' },
  { id: 'moment', kind: 'literal', label: 'The moment', note: 'What somebody says when it works' },
  { id: 'people', kind: 'literal', label: 'The people', note: 'Who stands behind it, and with whom' },
  { id: 'place', kind: 'fiction', label: 'A place', note: 'Somewhere everybody can picture' },
  { id: 'object', kind: 'fiction', label: 'An object', note: 'A thing with the right character' },
  { id: 'nature', kind: 'fiction', label: 'Nature', note: 'An animal, a plant, weather' },
  { id: 'tale', kind: 'fiction', label: 'A story', note: 'A figure or tale most people know' },
  { id: 'founder', kind: 'fiction', label: 'Your own story', note: 'Something true about the founders that explains nothing and stays' },
];

/** What people get when they buy it. It decides in which sentences a name has to live. The German ones are what people say there, written new. */
export const FORMS = [
  { id: 'company', label: 'A company', uses: [['work', 'At a dinner', 'I work at ___.'], ['phone', 'On the phone', '___, good morning.'], ['again', 'In a meeting', 'We are doing this with ___ again.'], ['ask', 'A recommendation', 'Ask ___, they have seen this before.']], de: [['work', 'Ich arbeite bei ___.'], ['phone', '___, guten Morgen.'], ['again', 'Das machen wir wieder mit ___.'], ['ask', 'Frag ___, die kennen das.']] },
  { id: 'device', label: 'A device', uses: [['use', 'Two customers', 'Which ___ do you use?'], ['need', 'A recommendation', 'Every team needs a ___.'], ['bring', 'On site', 'Bring the ___, we start at seven.'], ['shows', 'A discussion', 'My ___ shows something else.']], de: [['use', 'Habt ihr auch ___?'], ['need', 'Wir brauchen noch einen ___.'], ['bring', 'Nimm den ___ mit, um sieben geht es los.'], ['shows', 'Mein ___ zeigt etwas anderes.']] },
  { id: 'software', label: 'Software', uses: [['open', 'At the desk', 'Open ___ and look it up.'], ['in', 'In a meeting', 'It is all in ___.'], ['says', 'A discussion', 'What does ___ say?'], ['login', 'To support', 'I cannot log in to ___.']], de: [['open', 'Mach mal ___ auf.'], ['in', 'Das steht alles in ___.'], ['says', 'Was sagt ___?'], ['login', 'Ich komme nicht in ___ rein.']] },
  { id: 'service', label: 'A service', uses: [['book', 'Planning', 'We booked ___ for Tuesday.'], ['here', 'On site', 'Was ___ here already?'], ['sent', 'Afterwards', '___ sent the report this morning.'], ['call', 'When it is urgent', 'Call ___ before it gets worse.']], de: [['book', 'Wir haben ___ f\u00fcr Dienstag bestellt.'], ['here', 'War ___ schon da?'], ['sent', '___ hat den Bericht heute fr\u00fch geschickt.'], ['call', 'Ruf ___ an, bevor es schlimmer wird.']] },
  { id: 'method', label: 'A method', uses: [['run', 'Planning', 'We run a ___ first.'], ['passed', 'Afterwards', 'Did it pass ___?'], ['standard', 'In a tender', 'Tested with ___.']], de: [['run', 'Wir machen erst ___.'], ['passed', 'Hat es ___ bestanden?'], ['standard', 'Gepr\u00fcft mit ___.']] },
  { id: 'material', label: 'Something used up', uses: [['order', 'Ordering', 'Order two more boxes of ___.'], ['with', 'In the workshop', 'We always do it with ___.'], ['out', 'On site', 'We are out of ___.']], de: [['order', 'Bestell noch zwei Kartons ___.'], ['with', 'Das machen wir immer mit ___.'], ['out', 'Uns geht ___ aus.']] },
];

export const TYPES = [
  { id: 'real', label: 'Real word', example: 'Anchor, Kern, Datum', note: 'An existing word from any language. Works when it can be owned in its class.' },
  { id: 'compound', label: 'Compound', example: 'Fitbit, Messwerk', note: 'Two parts fused, seams sanded down.' },
  { id: 'pair', label: 'Two words', example: 'Rocket Money, Impossible Foods', note: 'One word sticks, the plain one beside it says what you do. The first has to work alone on the phone.' },
  { id: 'coined', label: 'Coined', example: 'Pentium, Swiffer', note: 'No dictionary meaning. Signals new and tends to clear registers more easily.' },
  { id: 'clipped', label: 'Clipped', example: 'Miro from Miró', note: 'A longer word cut to its strongest part.' },
  { id: 'respelled', label: 'Respelled', example: 'Lyft, Vektr', note: 'A known sound in a new spelling.' },
  { id: 'empty', label: 'Empty vessel', example: 'Sonos', note: 'Short and nearly without meaning. The brand fills it over time.' },
];

export const SOUNDS = [
  { group: 'Hard stops', letters: 'K T P', evokes: 'Precision, strength, technology', use: 'Deep tech, tools' },
  { group: 'Voiced stops', letters: 'B D G', evokes: 'Power, impact', use: 'Industrial, bold consumer' },
  { group: 'Airy sounds', letters: 'F V S Z', evokes: 'Speed, flow', use: 'Software, energy, motion' },
  { group: 'Smooth sounds', letters: 'M N L R', evokes: 'Trust, warmth', use: 'Care, finance, food' },
  { group: 'Front vowels', letters: 'I E', evokes: 'Small, fast, precise', use: 'Tools, medicine' },
  { group: 'Back vowels', letters: 'O U', evokes: 'Large, stable, deep', use: 'Infrastructure, security' },
];


/** Eight arguments for a new name, for a board that asks why before it asks which. The tool makes each one specific to the company at hand. */
export const CASE = [
  { id: 'phone', title: 'The name costs a second sentence every day', text: 'Count how often somebody spells it, corrects it or explains it on the phone. That is what the old name costs.' },
  { id: 'list', title: 'It drowns in the list', text: 'Put it between your five nearest rivals and read the list aloud. Where you cannot find yourself, a buyer will not either.' },
  { id: 'grown', title: 'The work has moved on', text: 'The name still promises what the company did when it was chosen. The best thing you sell today does not fit under it.' },
  { id: 'border', title: 'It stops at a border', text: 'A place, a technique or a language sits in the name and closes a market before anybody has made a call.' },
  { id: 'two', title: 'Two names make two companies', text: 'Every invoice, van and vacancy under a second name tells a customer to ask who he is dealing with.' },
  { id: 'inside', title: 'Your own people avoid it', text: 'Listen to what they call the company among themselves. If it is another word, they have already decided.' },
  { id: 'owner', title: 'Somebody else lives there', text: 'A mark you cannot protect, or a firm that sounds the same, turns part of your advertising into theirs.' },
  { id: 'waiting', title: 'Waiting makes it dearer', text: 'Every new product, country and contract under the old name joins the list of things to change later.' },
];

/** How every line gets judged, by the tool and by whoever holds the pen. */
export const EDITS = [
  ['The swap', 'Put a rival\u2019s name into the line. If it still works, it says nothing.'],
  ['The limit', 'Find the line in your evidence that would embarrass the promise. It was there before the promise was.'],
  ['The chair', 'Read it to somebody from the customer\u2019s shop. Say it the way they would.'],
  ['The ear', 'Read it aloud. When you run out of breath or hear a drum, write it again.'],
  ['The cut', 'State the fact and stop. The conclusion belongs to the reader.'],
];

export const LINES = [
  ['A split room is energy', 'If half the room loves a name and half resists it, people are reacting. Look closer at that name before you drop it.'],
  ['Comfort is a warning', 'A name that everybody likes in the first minute asks nothing of anybody. It is often forgotten as fast as it was accepted.'],
  ['The domain comes second', 'Find the right name, then solve the address with a prefix, another ending or a purchase.'],
  ['Clear beats clever', 'A name does not sell on its own. A clear one saves every later sentence from explaining it.'],
  ['A name starts the story', 'It does not have to explain the product. A descriptor next to it can do that during the transition.'],
  ['Every rejection is a rule', 'Write down why a name failed. The reason goes into the brief, and the same direction never comes back.'],
];
export const QUESTIONS = ['Which name made you sit up?', 'Which one could your products have carried all along?', 'Which one feels safe, and is safe what we need?', 'Which story would you enjoy telling an investor?', 'Which one would our strongest competitor never choose?', 'Which one is a clear no? Say it now, it becomes a rule.'];

export const REGISTERS = [
  { id: 'tmview', label: 'TMview', where: 'EU and national registers in one search', url: 'https://www.tmdn.org/tmview/' },
  { id: 'dpma', label: 'DPMAregister', where: 'Germany', url: 'https://register.dpma.de/DPMAregister/marke/basis' },
  { id: 'uspto', label: 'USPTO', where: 'United States', url: 'https://tmsearch.uspto.gov/' },
  { id: 'wipo', label: 'WIPO Global Brand Database', where: 'International', url: 'https://branddb.wipo.int/' },
];
