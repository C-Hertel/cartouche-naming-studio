import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ahead, coldFor, coldOf, lead, soreFrom } from '../src/core/cold.js';
import { insider } from '../src/core/prompts.js';
import { wall } from '../src/core/decode.js';
import { projectOf } from '../src/core/project.js';
import { health } from '../src/core/health.js';

const names = ['Overtime', 'Handshake', 'Relay'], brief = { subject: 'An app for swapping shifts', audience: 'Nurses', pressure: 'They dread the call on a day off.', quotes: [{ text: 'I wrote eleven messages to be there for my daughter.' }], markets: ['en'] };
const cold = sore => ({ at: 1, names, bench: ['Shiftly'], votes: [1, 2, 3].map(() => ({ who: 'customer', ranking: ['Overtime', 'Handshake', 'Shiftly', 'Relay'] })), sore });
const both = ['insider-1', 'insider-2'].map(who => ({ who, name: 'Overtime', why: 'It is the call on a day off.', dread: 'yes' })), one = both.slice(0, 1);
const project = sore => projectOf({ id: 'p', title: 'Swap', brief, names: names.map((name, i) => ({ id: `n${i}`, name, refs: ['Q1'], scored: true })), cold: cold(sore), door: names });

test('people on the job answer for names on the table only, each name once', () => {
  assert.deepEqual(soreFrom({ sore: [{ name: 'overtime', why: 'The call on a day off' }, { name: 'Overtime', why: 'twice' }, { name: 'Elsewhere', why: 'x' }, { name: 'Relay', why: '' }] }, coldOf(cold([])), 'insider-1').map(s => s.name), ['Overtime']);
  assert.deepEqual(soreFrom('nonsense', coldOf(cold([])), 'insider-1'), []);
});
test('one groan is a remark, two groans take a name out of the lead', () => {
  assert.equal(lead(project(one)), 'Overtime'); assert.equal(lead(project(both)), 'Handshake');
  assert.equal(coldFor(project(one).cold, 'Overtime').sore, false); assert.equal(coldFor(project(both).cold, 'Overtime').sore, true);
  assert.equal(ahead(project([]).cold), 2); assert.equal(ahead(project(both).cold), 1);
});
test('a sore subject people get over is a remark, too', () => { const p = project(both.map(s => ({ ...s, dread: 'No' }))); assert.equal(lead(p), 'Overtime'); assert.equal(coldFor(p.cold, 'Overtime').sore, false); assert.equal(coldFor(p.cold, 'Overtime').pain.length, 2); assert.ok(health(projectOf({ ...p, decision: { nameId: 'n0', why: '', by: '' } })).some(x => x.id === 'wince')); });
test('a sore word is no card, and the reason stands next to it', () => {
  const card = name => ({ name, say: 'A line.', kill: 'An objection.' }), w = wall({ cards: [card('Overtime'), card('Handshake')], passed: [], next: [] }, project(both));
  assert.deepEqual(w.cards.map(c => c.name), ['Handshake']); assert.deepEqual(w.passed.map(c => [c.name, c.why]), [['Overtime', 'It is the call on a day off.']]);
  assert.deepEqual(wall({ cards: [card('Overtime'), card('Handshake')], next: [] }, project(one)).cards.length, 2);
});
test('whoever decides for a sore word reads it before the reveal', () => {
  const p = { ...project(both), decision: { nameId: 'n0', why: '', by: '' } };
  assert.ok(health(projectOf(p)).some(x => x.id === 'sore' && x.level === 'stop'));
});
test('the insider knows the dread and the words, and nobody asks for taste', () => {
  const t = insider(project([]), 'insider-1', names); assert.match(t, /call on a day off/); assert.match(t, /eleven messages/); assert.match(t, /An empty list is a good answer/);
});
