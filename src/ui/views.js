/** Projects, name check and method. */
import { inspect, soundWord, sound, traps } from '../core/names.js';
import { chosen, emptyBrief, nextStep, progress } from '../core/project.js';
import { CASE, CRITERIA, EDITS, FIELDS, FRESH, LINES, QUESTIONS, SOUNDS, STAGES, STRANGERS, TYPES, WAYS } from '../data/method.js';
import { visitor } from '../core/update.js';
import { EXAMPLES } from '../data/example.js';
import { h, icon } from './h.js';
import { btn, card, cart, empty, equation, head, iconBtn, modal, rows, soundPad, status, work } from './parts.js';

const reduced = () => window.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
/** The cards of the examples, one after the other in the same frame. */
const CARDS = EXAMPLES.flatMap(p => (p.wall?.cards ?? []).map(c => c.name));
const rolling = () => {
  const el = cart(CARDS[0], 'huge');
  if (!reduced()) { const step = i => setTimeout(() => { if (!el.isConnected) return; el.classList.add('turn'); setTimeout(() => { const n = CARDS[i % CARDS.length]; el.style.setProperty('--n', Math.max(3, n.length)); el.firstChild.textContent = n; el.classList.remove('turn'); step(i + 1); }, 260); }, 2400); step(1); }
  return el;
};
const importProject = d => modal('Import a project', h('label', null, 'Project file (.json)', h('input', { type: 'file', id: 'imp', accept: '.json,application/json' })), [['Import', () => { const f = document.querySelector('#imp').files[0]; if (!f) return false; f.text().then(t => { try { d({ type: 'Import', data: JSON.parse(t) }); } catch { d({ type: 'Say', text: 'That file is not a project from this tool.' }); } }); }]]);

/** What a visitor of the public link reads, and how he gets a copy of his own. */
const welcome = d => h('div', { class: 'panel filled', id: 'visitor' },
  h('div', { class: 'col' }, h('h2', null, 'You are looking at the public page'), h('p', null, 'The playground project is a whole run on an invented client: the evidence, the chain, the names, what strangers heard and what speaks against the winner. Open it and click through. What you change here stays in this browser.'), h('div', { class: 'row' }, btn('Open the playground project', '', () => d({ type: 'Open', id: EXAMPLES[0].id, view: 'reasoning' })))),
  h('div', { class: 'col' }, h('h2', null, 'Name something of your own'), h('ol', { class: 'steps-in' }, ['Sign in to Claude.', 'Choose \u201cMake your own\u201d on this page, or \u201cDuplicate\u201d in its menu.', 'Open your copy and start a brief. It is private and runs on your own Claude plan.'].map(x => h('li', null, x)))));

export const home = (m, d) => {
  const list = Object.values(m.projects).sort((a, b) => Number(a.example) - Number(b.example) || b.at - a.at);
  const row = p => { const n = nextStep(p), done = Object.values(progress(p)).filter(Boolean).length, win = chosen(p); return h('div', { class: 'pj' }, h('button', { class: 'li', type: 'button', onclick: () => d({ type: 'Open', id: p.id, view: p.example ? 'reasoning' : n.stage }) }, h('span', { class: 't' }, h('b', null, p.title), h('span', null, p.example ? p.about : n.text)), win ? cart(win.name) : null, h('span', { class: 'steps', role: 'img', 'aria-label': `${done} of 8 steps done` }, STAGES.map((st, i) => h('i', { class: i < done ? 'on' : null })))), p.example ? status('Example', 'acc') : null, iconBtn('delete', `Delete ${p.title}`, () => modal('Delete this project?', h('p', null, `${p.title} with ${p.names.length} names will be removed.`), [['Delete', () => d({ type: 'RemoveProject', id: p.id }), 'danger']]))); };
  return [
    h('div', { class: 'two hero' },
      h('div', { class: 'hero-l' }, h('h1', { class: 'statement' }, h('span', { class: 'k' }, 'Ten years of naming organizations and products, in one tool.')), h('p', { class: 'lead' }, 'Start with what people say and what you sell. The tool builds the reasoning, writes the names and tries them in real sentences. Finalists go through two searches and four trademark registers.'), h('div', { class: 'row' }, btn('Start a brief', 'pri', () => d({ type: 'New' }), 'add'), m.projects[EXAMPLES[0].id] ? btn(`See how it reasons: ${EXAMPLES[0].title}`, '', () => d({ type: 'Open', id: EXAMPLES[0].id, view: 'reasoning' })) : null)),
      h('button', { class: 'panel tonal hero-r', type: 'button', onclick: () => d(m.projects[EXAMPLES[0].id] ? { type: 'Open', id: EXAMPLES[0].id, view: 'names' } : { type: 'Go', view: 'method' }), 'aria-label': 'See where these names come from' }, rolling(), h('span', { class: 'cap' }, 'Names from the examples'))),
    visitor(m) ? welcome(d) : null,
    h('div', { class: 'head' }, h('h2', null, 'Projects'), h('span', { class: 'spacer' }), btn('Import', 'text', () => importProject(d), 'upload_file')),
    list.length ? h('div', { class: 'panel flush' }, list.map(row)) : empty('Your naming projects appear here.', btn('Start a brief', '', () => d({ type: 'New' }), 'add')),
    h('h2', null, 'How a name gets made'),
    h('ol', { class: 'path eight' }, STAGES.map(st => h('li', null, icon(st.icon), h('b', null, st.label), h('span', null, st.job)))),
  ];
};

export const check = (m, d) => {
  const { name, answer } = m.ui.check, p = m.projects[m.ui.pid], brief = p ? p.brief : { ...emptyBrief, markets: [], maxLetters: 0, maxSyllables: 0 };
  if (!name) return [...head('Check a name', 'Type any name into the field at the top.'), empty('Letters, syllables, sound, traps in ten languages and look-alikes appear here at once. Claude adds a verdict when you ask for it.')];
  const r = inspect(name, brief), hits = traps(name, []);
  return [
    ...head('Check a name', p ? `Measured against the brief of ${p.title}.` : 'Measured on its letters and sound. Open a project to measure it against a brief.', p ? btn(`Add to ${p.title}`, '', () => d({ type: 'AddNames', value: name, state: 'short' }), 'add') : null, work(m, 'judge', answer ? 'Ask again' : 'Ask Claude for a verdict', 'pri', () => d({ type: 'Judge' }))),
    h('div', { class: 'two' },
      h('div', { class: 'panel tonal show' }, cart(name, 'huge')),
      h('div', { class: 'panel' }, h('div', { class: 'split' }, soundPad(name, p ? brief.tone : null), rows([['Letters', String(r.letters)], ['Syllables', `about ${r.syllables}`], ['Sounds', soundWord(sound(name))], ...(p ? [['Limits', r.level === 'out' ? 'Breaks the brief' : 'Inside the brief']] : [])])))),
    h('div', { class: 'two half' },
      card('What the letters say', r.notes.length || hits.length ? h('ul', null, r.notes.map(x => h('li', null, x.text)), hits.filter(t => !r.notes.some(x => x.text.includes(`"${t.word}"`))).map(t => h('li', null, `${t.langName}: "${t.word}" means ${t.means}`))) : h('p', null, 'No trap in the ten languages on file, no famous mark that sounds the same.'), h('p', { class: 'small mute' }, 'A first filter. A native speaker checks the finalists.')),
      card('What Claude hears', answer ? rows([['Origin', answer.origin], ['People know', answer.known], ['Best', answer.good], ['Against it', answer.bad], ['Sound', answer.sounds], ['Languages', answer.languages], ['Ask next', answer.ask]].filter(x => x[1])) : h('p', { class: 'mute' }, 'Origin, the best thing about it, the most serious problem and the one question to answer next.'))),
  ];
};

export const method = () => [
  ...head('Method', 'What the tool works from. Every prompt reads the same page.'),
  h('div', { class: 'two half' }, card('The rule', h('p', { class: 'lead' }, 'A name without a link to the evidence has no place here.'), h('p', null, 'Quotes, products, claims of rivals, customers and future lines get numbers. Every strength, every route and every name carries them. The code throws out what has none, what every AI offers, and what stood on the list of the obvious.')), card('The test for fiction', h('p', { class: 'lead' }, 'It has to borrow something everybody already knows.'), h('p', null, 'A literal name says what is there. A fictional one needs a picture that is in every head before the first explanation, and the picture has to support the argument.'))),
  card('How a line gets judged', rows(EDITS, 'long')),
  h('h2', null, 'Seven search fields'), h('div', { class: 'grid' }, FIELDS.map(t => card(t.label, h('p', null, t.job), h('p', { class: 'small mute' }, `${Math.round(t.share * 100)}% of the volume`))), card(FRESH.label, h('p', null, FRESH.job), h('p', { class: 'small mute' }, 'Three sheets of forty in the first round'))),
  h('h2', null, 'Who hears the names first'), h('div', { class: 'grid' }, card('Eight readers at the door', h('p', null, 'They go over the whole pool once and keep fifteen names each: the five strangers and three heads of other agencies. That is how a plain word the screener overlooked gets its chance.')), card('Five strangers in the room', h('p', null, `${STRANGERS.map(s => s.label.toLowerCase()).join(', ').replace(/^a/, 'A').replace(/, ([^,]*)$/, ' and $1')} hear the best names twice, without a word of explanation. Three names from one plain question to Claude are mixed in. The best of them is the bar.`)), card('Two people who do the job', h('p', null, 'They look for one thing only: a word that already hurts where the name will be used, like the word for the call on a day off. When both dread the word, the name is no card, whoever loves it. A smaller wince stands next to the name as a remark.'))),
  h('div', { class: 'two half' }, card('Literal routes', rows(WAYS.filter(w => w.kind === 'literal').map(w => [w.label, w.note]))), card('Fiction with a known picture', rows(WAYS.filter(w => w.kind === 'fiction').map(w => [w.label, w.note])))),
  card('Sound', h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, ['Group', 'Letters', 'Evokes', 'Use for'].map(x => h('th', null, x)))), h('tbody', null, SOUNDS.map(x => h('tr', null, [x.group, x.letters, x.evokes, x.use].map(c => h('td', null, c)))))))),
  card('Construction', h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, ['Type', 'Examples', 'When it works'].map(x => h('th', null, x)))), h('tbody', null, TYPES.map(x => h('tr', null, h('td', null, h('b', null, x.label)), h('td', null, x.example), h('td', { class: 'wrap' }, x.note))))))),
  card('What gets scored', rows(CRITERIA.map(c => [c.label + (c.renameOnly ? ' (renames)' : ''), c.high]))),
  h('div', { class: 'two half' }, card('Holding the room', rows(LINES, 'long')), card('Questions to close with', h('ul', null, QUESTIONS.map(x => h('li', null, x))))),
  card('The case for a new name', h('div', { class: 'parts3' }, CASE.map(c => h('div', null, h('b', null, c.title), h('p', null, c.text))))),
];

