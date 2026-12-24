import test from 'node:test';
import assert from 'node:assert/strict';
import { evidence, inCatalogue, refsOf, sameness, sieve } from '../src/core/evidence.js';
import { catalogue, letters, sentences, survived } from '../src/core/proof.js';
import { briefOf, projectOf, reasonGaps, structure } from '../src/core/project.js';
import * as ask from '../src/core/prompts.js';
import { FIELDS } from '../src/data/method.js';

const brief = briefOf({ quotes: [{ text: 'It has to be exact', who: 'Sales' }], products: 'Waterlevel | shows the tilt of a wall | Site\nCrosslevel | shows two walls at once | Site\nChalkline | marks a floor | Shop', words: ['Levels', 'Regional', 'Early', 'AI'], competitors: 'One | Level by level\nTwo | Regional roots', audience: 'Builders', future: ['Cities'], carries: ['Site'], claim: 'Dead straight.', uses: ['Which ___ do you use?', 'Every site needs a ___.', 'This is my new ___ level.'] });
test('everything in the brief gets a number, and only real numbers count', () => {
  assert.deepEqual(evidence(brief).map(e => e.id), ['Q1', 'P1', 'P2', 'P3', 'C1', 'C2', 'K1', 'F1']);
  assert.deepEqual(refsOf('Q1, p2 and Q9', brief), ['Q1', 'P2']); assert.deepEqual(refsOf(null, brief), []);
});
test('words the rivals use as well are found in any form', () => assert.deepEqual(sameness(brief).filter(w => w.rivals.length).map(w => w.word), ['Levels', 'Regional']));
test('one word in two forms is one word, a longer word is another', () => {
  const shared = (word, claim) => sameness(briefOf({ words: [word], competitors: `Rival | ${claim}` }))[0].rivals.length === 1;
  assert.ok(['Lamps|The best lamp', 'Fresh|Freshly baked', 'Quality|Qualities you see', 'sicher|Sicherheit zuerst'].every(x => shared(...x.split('|'))));
  assert.ok(!['Tool|One toolbox', 'Car|We care', 'Bread|Broad range'].some(x => shared(...x.split('|'))));
});
test('a word part the products share is found without its linking vowel', () => {
  assert.deepEqual(inCatalogue(brief).map(x => x.part), ['level']);
  assert.deepEqual(inCatalogue(briefOf({ products: 'Phonograph\nHeliograph' })).map(x => x.part), ['graph']);
  assert.deepEqual(inCatalogue(briefOf({ products: 'Night train\nLate train' })), []);
});
test('the sieve names its reason', () => {
  const p = projectOf({ id: 'x', brief, obvious: ['Levelo'] }), of = (name, refs) => sieve({ name, refs }, p);
  assert.deepEqual([of('LEVEL', 'P1'), of('LEVEL', ''), of('Levelo', 'Q1'), of('Lumina', 'Q1'), of('Measurify', 'Q1')], ['', 'nolink', 'obvious', 'generic', 'generic']);
});
test('a name is put into real sentences and onto real products', () => {
  const p = projectOf({ id: 'x', brief }), all = sentences('LEVEL', p).map(s => s.text);
  ['Which LEVEL do you use?', 'Every site needs a LEVEL.', 'This is my new LEVEL level.', 'LEVEL. Dead straight.', 'LEVEL Cities'].forEach(t => assert.ok(all.includes(t), t));
  assert.deepEqual(catalogue('LEVEL', p).map(c => c.inside), [true, true, false]); assert.ok(letters('LEVEL').some(l => /same backwards/.test(l)));
  assert.deepEqual(structure('LEVEL', brief), ['LEVEL', 'LEVEL Site', 'LEVEL Site Waterlevel', 'LEVEL Cities']);
});
test('a proof is only done when the objections are answered', () => {
  const marks = { 'u:whichdoyouuse': 'holds', 'u:everysiteneedsa': 'holds', claim: 'holds', 'line:cities': 'holds', 'u:thisismynewlevel': 'breaks' }, of = answer => { const p = projectOf({ id: 'x', brief, names: [{ id: 'n', name: 'LEVEL', proof: { marks, doubts: [{ says: 'Boring.', answer }] } }] }); return survived(p.names[0], p).done; };
  assert.equal(of(''), false); assert.equal(of('Simple.'), true);
});
test('every creative prompt carries the evidence with its numbers', () => {
  const p = projectOf({ id: 'x', brief: { ...brief, strengthA: 'A', strengthB: 'B' }, names: [{ id: 'n', name: 'LEVEL' }] });
  [ask.reason(p), ask.routes(p), ask.generate(p, ask.plan(p, 120)[0], []), ask.score(p, p.names), ask.proof(p, p.names[0])].forEach(t => { assert.match(t, /P2 \(product, Site\): Crosslevel/); assert.match(t, /"level" sits in Waterlevel, Crosslevel/); });
});
test('the volume is spread over all seven search fields', () => { const p = projectOf({ id: 'x', brief }), jobs = ask.plan(p, 240); assert.deepEqual(new Set(jobs.map(j => j.team)), new Set(FIELDS.map(f => f.id))); assert.ok(Math.abs(jobs.reduce((a, j) => a + j.n, 0) - 240) <= 24); });
test('a project from the first version still opens', () => { const p = projectOf({ id: 'x', brief: { competitors: ['Namelix'], strengthA: 'A' }, names: [{ id: 'n', name: 'Kern', team: 'informed', scores: { feeling: 4 } }], routes: [{ id: 'r', title: 'T', at: 10 }] }); assert.deepEqual(p.brief.competitors, [{ name: 'Namelix', why: '' }]); assert.equal(p.names[0].team, 'own'); assert.ok(reasonGaps(p).length); });
test('a claim keeps its punctuation when it is stored and read again', () => { const b = briefOf({ competitors: 'Rival | Ladders: light, long - and cheap' }); assert.deepEqual(b.competitors, [{ name: 'Rival', why: 'Ladders: light, long - and cheap' }]); assert.deepEqual(briefOf(b).competitors, b.competitors); });
