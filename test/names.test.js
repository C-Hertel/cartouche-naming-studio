import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, inspect, parseNames, plain, similarity, syllables, tidy, traps } from '../src/core/names.js';
import { emptyBrief } from '../src/core/project.js';

test('syllables are close enough to filter with', () => {
  assert.deepEqual(['Bread', 'Kettle', 'Arriva', 'Podium'].map(syllables).map((n, i) => Math.abs(n - [1, 2, 3, 3][i]) <= 1), [true, true, true, true]);
});
test('a word that means something bad in a chosen market is flagged', () => {
  assert.ok(traps('Gift', ['de']).some(t => /poison/.test(t.means)));
  assert.ok(inspect('Gift', { ...emptyBrief, markets: ['de'] }).notes.length > 0);
});
test('a name over the limits or on the rejected list is out', () => {
  assert.equal(inspect('Extraordinarily', { ...emptyBrief, maxLetters: 8 }).level, 'out');
  assert.equal(inspect('Breadly', { ...emptyBrief, rejected: [{ name: 'Breadly', why: 'sounds like everyone' }] }).level, 'out');
});
test('similarity is symmetric, bounded and high for near twins', () => {
  assert.equal(similarity('Kelvo', 'Talvo'), similarity('Talvo', 'Kelvo'));
  assert.ok(similarity('Cartago', 'Cartouche') < similarity('Nominal', 'Nominel'));
  assert.equal(similarity('Kettle', 'Kettle'), 1);
});
test('a streamed answer never yields a half written last line', () => {
  const text = 'Kern | real | German, core\nDatum | real | Latin\nHalfwr';
  assert.deepEqual(parseNames(text, false).map(n => n.name), ['Kern', 'Datum']);
});
test('numbering, bullets and quotes fall off a name', () => {
  assert.equal(tidy('12. "Kern"'), 'Kern');
  assert.equal(tidy('- Datum'), 'Datum');
});
test('fresh drops repeats regardless of case and accents', () => {
  const list = fresh([{ name: 'Kern' }, { name: 'KERN' }, { name: 'Pragung' }], [{ name: 'Prägung' }]);
  assert.deepEqual(list.map(n => n.name), ['Kern']);
  assert.equal(plain('Prägung'), plain('pragung'));
});
