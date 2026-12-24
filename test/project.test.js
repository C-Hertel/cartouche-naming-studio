import test from 'node:test';
import assert from 'node:assert/strict';
import { autoShortlist, briefGaps, clearance, criteriaFor, emptyBrief, newName, nextStep, projectOf, room, total } from '../src/core/project.js';
import { extractJson, getOrElse } from '../src/core/fp.js';
import { mergeBrief, scoreLines } from '../src/core/decode.js';
import { csv, dossier, slides } from '../src/core/reveal.js';
import { EXAMPLE } from '../src/data/example.js';

const example = projectOf(EXAMPLE);
test('anything decodes into a valid project', () => {
  [null, 7, 'x', [], {}, { names: [null, 4, { name: 5 }], brief: { kind: 'nonsense', tone: 'loud' } }].forEach(v => { const p = projectOf(v); assert.ok(Array.isArray(p.names)); assert.ok(p.brief.kind); });
});
test('decoding is stable: a stored project comes back unchanged', () => assert.deepEqual(projectOf(JSON.parse(JSON.stringify(example))), example));
test('clear needs two searches, four registers and a person', () => {
  const pass = { found: [], language: '', domain: '', advice: '', verdict: 'yellow', at: 1 }, regs = ['a', 'b', 'c', 'd'];
  assert.notEqual(clearance({ passes: [pass, pass], registers: regs, verdict: '', note: '' }).key, 'green');
  assert.notEqual(clearance({ passes: [pass], registers: regs, verdict: 'green', note: '' }).key, 'green');
  assert.notEqual(clearance({ passes: [pass, pass], registers: ['a'], verdict: 'green', note: '' }).key, 'green');
  assert.equal(clearance({ passes: [pass, pass], registers: regs, verdict: 'green', note: '' }).key, 'green');
});
test('a divided room and a comfortable room read differently', () => {
  assert.notEqual(room({ up: 5, safe: 0, no: 4 }).key, room({ up: 0, safe: 6, no: 0 }).key);
  assert.equal(room({ up: 0, safe: 0, no: 0 }).all, 0);
});
test('a focus criterion counts double', () => {
  const n = { ...newName('1', 'Kern', {}), scored: true, scores: Object.fromEntries(criteriaFor(emptyBrief).map(c => [c.id, c.id === 'memory' ? 5 : 1])) };
  assert.ok(total(n, { ...emptyBrief, focus: ['memory'] }) > total(n, { ...emptyBrief, focus: [] }));
});
test('the bridge is scored for renames only', () => {
  assert.ok(criteriaFor({ ...emptyBrief, kind: 'merger' }).some(c => c.id === 'bridge'));
  assert.ok(!criteriaFor({ ...emptyBrief, kind: 'product' }).some(c => c.id === 'bridge'));
});
test('a new project starts at the brief with every gap open', () => { const p = projectOf({ id: 'x' }); assert.equal(nextStep(p).stage, 'brief'); assert.ok(briefGaps(p.brief).length >= 5); });
test('reading a text never overwrites what a person wrote', () => {
  const next = mergeBrief({ ...emptyBrief, subject: 'Mine' }, { subject: 'Theirs', audience: 'Drivers' });
  assert.equal(next.subject, 'Mine'); assert.equal(next.audience, 'Drivers');
});
test('score lines for unknown names or with missing numbers are ignored', () => {
  const p = projectOf({ id: 'x', names: [{ id: 'n', name: 'Kern' }] }), k = criteriaFor(p.brief).length, nums = Array(k).fill(4).join(' ');
  assert.equal(scoreLines(`Kern | - | ${nums} | ok | short\nGhost | - | ${nums} | ok | x\nKern | - | 4 4 | ok | x`, p).length, 1);
});
test('JSON is found inside prose and code fences', () => assert.deepEqual(getOrElse(extractJson('Sure:\n```json\n{"a": [1, 2]}\n```\nDone'), null), { a: [1, 2] }));
test('the reveal ends on the recommendation, and the suggested shortlist only holds pool names', () => {
  const kinds = slides(example).map(s => s.kind);
  assert.equal(kinds[0], 'cover'); assert.equal(kinds.at(-1), 'close'); assert.ok(kinds.indexOf('divider') > kinds.indexOf('others')); assert.ok(kinds.indexOf('argument') > kinds.indexOf('divider'));
  const all = slides({ ...example, deck: 'routes' }).map(s => s.kind); assert.ok(all.indexOf('argument') < all.indexOf('divider')); assert.ok(all.length > kinds.length);
  const pool = new Set(example.names.map(n => n.id)); assert.ok(autoShortlist(example.names, example.brief).every(id => pool.has(id)));
});
test('exports name the decision and guard spreadsheet formulas', () => {
  assert.match(dossier(example), /\*\*Cartouche\*\*/);
  assert.ok(!/(^|,)"?[=+@]/m.test(csv(projectOf({ id: 'x', names: [{ id: 'n', name: 'Kern', origin: '=1+1' }] }))));
});
