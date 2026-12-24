/** What every stage screen shares: the open project, the way on, and the numbers that tie a line to its evidence. */
import { nextStep } from '../core/project.js';
import { byRef } from '../core/evidence.js';
import { plain } from '../core/names.js';
import { health } from '../core/health.js';
import { tells } from '../core/craft.js';
import { STAGES } from '../data/method.js';
import { h, icon } from './h.js';
import { btn, live, work } from './parts.js';

export const here = m => m.projects[m.ui.pid];
/** The way on: one line and one button, shown once the current stage has done its job. */
export const onward = (m, d, stage) => live('onward', x => { const n = nextStep(here(x)), i = STAGES.findIndex(s => s.id === stage), j = STAGES.findIndex(s => s.id === n.stage); return j > i ? h('div', { class: 'panel filled row onward' }, h('p', { class: 'lead' }, n.text), h('span', { class: 'spacer' }), btn(`Go to ${STAGES[j].label}`, '', () => d({ type: 'Go', view: n.stage }), 'chevron_right')) : null; });
/** One number from the evidence. The line behind it shows on hover and on a tap. */
export const ref = (b, d, id) => { const e = byRef(b, id), text = e ? `${e.text}${e.from ? ` (${e.from})` : ''}` : 'This line is gone from the brief.'; return h('button', { type: 'button', class: 'ref', title: text, 'aria-label': `${id}: ${text}`, onclick: () => d({ type: 'Say', text: `${id}  ${text}` }) }, id); };
export const refs = (b, d, ids) => (ids.length ? h('span', { class: 'refs' }, ids.map(id => ref(b, d, id))) : null);
/** Lifts a part of a word out of its word, whatever the capitals. */
export const lift = (text, part) => { const at = part ? plain(text).length === text.length ? plain(text).indexOf(plain(part)) : text.toLowerCase().indexOf(part.toLowerCase()) : -1; return at < 0 ? [text] : [text.slice(0, at), h('mark', null, text.slice(at, at + part.length)), text.slice(at + part.length)]; };
/** Which busy key a step runs under, so its button turns into the progress line. */
const keyOf = (m, msg) => ({ ReadQuotes: 'read:quotes', Connect: `connect:${msg.id}`, Proof: `proof:${msg.id}`, Repair: `repair:${msg.id}`, Launch: 'launch', Reason: 'reason', Chief: `chief:${here(m)?.decision.nameId}`, Claims: 'claims', Quick: 'quick', Director: 'director' })[msg.type] ?? '-';
const finding = (m, d) => x => h('li', { class: x.level }, icon(x.level === 'stop' ? 'link_off' : 'info'), h('p', null, x.text), h('div', { class: 'row' }, x.also ? btn(x.also[0], 'text', () => d(x.also[1])) : null, work(m, keyOf(m, x.act[1]), x.act[0], '', () => d(x.act[1]), null)));
/* what stops the reveal comes first, then the chosen name, then the housekeeping of the brief */
const rank = x => (x.level === 'stop' ? 0 : 3) + (x.stage === 'brief' ? 2 : x.id === 'noRoute' ? 0 : 1);
/** What does not fit together here, with the step that mends it. Without a stage it shows everything. */
export const checks = (m, d, stage, title) => live(`checks-${stage ?? 'all'}`, x => { const list = health(here(x)).filter(y => !stage || y.stage === stage).sort((a, b) => rank(a) - rank(b)); return list.length ? h('section', { class: 'panel checks' }, title ? h('h2', null, title) : null, h('ul', null, list.map(finding(x, d)))) : title ? h('section', { class: 'panel checks ok' }, h('ul', null, h('li', { class: 'good' }, icon('check'), h('p', null, 'Everything is connected. The deck argues for the chosen name from the brief to the last slide.')))) : null; });
/** What gives a line away, said next to the line while somebody is still typing. */
export const hear = (key, read) => live(`hear-${key}`, x => { const p = here(x), t = tells(read(p), p.brief.lang); return t.length ? h('p', { class: 'hear' }, icon('graphic_eq'), h('span', null, `Reads like a machine: ${t.join(', ')}.`)) : null; });
/** What only the client knows. An answer becomes evidence with a number, a no becomes a limit. */
export const theCall = (m, d, p, title = 'Only the client can answer') => (p.asks.length ? h('section', { class: 'panel filled', id: 'asks', tabindex: '-1' }, h('div', { class: 'row' }, h('h2', null, title), h('span', { class: 'spacer' }), btn('Copy the questions', 'text', () => d({ type: 'CopyText', text: p.asks.map((a, i) => `${i + 1}. ${a.q}`).join('\n') }), 'content_copy')),
  h('p', { class: 'mute' }, 'Whoever wrote these lines would like to say more than your evidence allows. One call settles it.'),
  h('ol', { class: 'asks' }, p.asks.map(a => { const id = `ask-${a.id}`, said = () => document.getElementById(id).value.trim(); return h('li', null, h('p', null, h('b', null, a.q)), h('div', null, h('label', null, h('span', { class: 'sr' }, 'The answer as a fact'), h('textarea', { id, rows: 2, value: a.fact, placeholder: 'The answer in one sentence' })), h('div', { class: 'row' }, btn(a.fact ? 'Yes, that is so' : 'Write it down', '', () => d({ type: 'Yes', id: a.id, value: said() }), 'check'), btn(a.fact ? 'No' : 'Skip it', 'text', () => d({ type: 'No', id: a.id }))))); }))) : null);
/** The person\u2019s own reason for a name, and the step that turns it into an argument. */
export const connectBox = (m, d, n, route) => h('div', { class: 'col' }, h('label', null, `Where does ${n.name} come from? One sentence is enough`, h('textarea', { id: 'why-name', rows: 2, value: n.why || (here(m).decision.nameId === n.id ? here(m).decision.why : ''), placeholder: 'Everybody presses that button before every weighing', oninput: e => d({ type: 'Why', id: n.id, value: e.target.value, quiet: true }) })), h('div', { class: 'row' }, work(m, `connect:${n.id}`, route ? 'Work it out again' : 'Connect it', route ? '' : 'pri', () => d({ type: 'Connect', id: n.id }), 'link'), h('span', { class: 'small mute' }, 'Writes its route, finds the evidence and puts new facts into the brief.')));
