import test from 'node:test';
import assert from 'node:assert/strict';
import { evidence, lineKind, prose, solid } from '../src/core/evidence.js';
import { health, ownRoute, spoken, stops } from '../src/core/health.js';
import { briefOf, chosen, projectOf } from '../src/core/project.js';
import { put, sentences, survived } from '../src/core/proof.js';
import { slides } from '../src/core/reveal.js';
import { init, update } from '../src/core/update.js';

let t = 5000;
const env = () => ({ now: ++t, ids: Array.from({ length: 90 }, (_, i) => `${t}-${i}`) });
const play = (m, ...msgs) => msgs.reduce(([x, cs], msg) => { const [y, more] = update(x, msg, env()); return [y, [...cs, ...more]]; }, [m, []]);
const DOC = ['Call Analysis', 'Sales Call | Field Service', 'March 3, 2026', 'Stage 1: Capture Inventory', 'NQ-001 (Reuse: 5/5)', 'From: C-001, C-002', 'What We Do', 'How It Works Operationally', 'Slug: /pump-pricing | Cluster: Cost', ...Array.from({ length: 14 }, (_, i) => `The pump has to be primed before every start, and step ${i} is done by hand.`), 'Every start begins with the valve in the open position. The crew then waits.'];
const base = { id: 'p', brief: { kind: 'company', subject: 'Pumps', audience: 'Crews', quotes: DOC.join('\n'), strengthA: 'Force', strengthB: 'Care', story: 's', claim: 'Gentle force', stem: 'We move', signed: 1 }, reason: { about: 'moving', refs: { a: ['Q24'], b: ['Q10'] } },
  routes: [{ id: 'a', title: 'Alpha', ending: 'all of it..', argument: 'Because (Q10, Q11) it does.', lead: 'Sortie', refs: ['Q10'], against: 'No.' }, { id: 'b', title: 'Beta', ending: 'more', argument: 'x', lead: 'Tracer', refs: ['Q11'] }],
  names: [{ id: 'n', name: 'Open', team: 'activity', routeId: 'a', refs: ['Q24'], origin: 'Every start begins with the valve open', state: 'final', card: { why: 'One position starts it all (Q24).' }, proof: { doubts: [{ says: 'Open what?', answer: 'The valve.' }] } }], decision: { nameId: 'n', why: 'fits the valve' } };
const p = projectOf(base), at = q => init && { ...init, projects: { p: q }, ui: { ...init.ui, pid: 'p', view: 'reveal' } };

test('a pasted document gives facts, its headings, codes and dates give nothing', () => {
  assert.deepEqual(p.brief.quotes.slice(0, 9).map(q => lineKind(q, p.brief.quotes)), Array(9).fill('noise'));
  assert.equal(lineKind(p.brief.quotes[23], p.brief.quotes), 'fact'); assert.equal(spoken(p).length, 0);
  assert.ok(!slides(p).some(s => s.kind === 'quote'));
});
test('a short list of quotes is trusted, codes in a sentence included', () => { const b = briefOf({ quotes: 'Bread first | CEO\nThe K-4 is too expensive | Owner\n15 minutes per batch' }); assert.deepEqual(evidence(b).map(e => e.kind), ['Said', 'Said', 'Said']); assert.equal(b.quotes[2].text, '15 minutes per batch'); });
test('numbers stay with their line when lines are taken out, edited or added', () => {
  const [m] = play(at(p), { type: 'Tidy' }), q = m.projects.p;
  assert.equal(q.brief.quotes.length, 15); assert.match(solid(q.brief).find(e => e.id === 'Q24').text, /open position/);
  const lines = q.brief.quotes.map(x => x.text), [n] = play(m, { type: 'Brief', field: 'quotes', value: ['A new first line that nobody had', ...lines.slice(0, -1), `${lines.at(-1)} Always.`].join('\n') }), b = n.projects.p.brief;
  assert.match(evidence(b).find(e => e.id === 'Q24').text, /Always/); assert.equal(evidence(b)[0].id, 'Q25');
  const [o] = play(n, { type: 'Brief', field: 'quotes', value: lines.slice(0, 3).join('\n') }); assert.ok(!evidence(o.projects.p.brief).some(e => e.id === 'Q24'));
  assert.ok(health(o.projects.p).some(h => h.id === 'noRefs'));
});
test('a name never inherits the route it was written next to', () => { assert.equal(p.names[0].routeId, ''); assert.equal(ownRoute(p, p.names[0]), null); });
test('the deck argues for the chosen name, the others share one slide', () => {
  const s = slides(p), after = s.slice(s.findIndex(x => x.kind === 'divider')), text = JSON.stringify(after);
  assert.ok(!/Sortie|Tracer/.test(text)); assert.match(text, /valve open/); assert.match(text, /valve in the open position/);
  assert.equal(s.filter(x => x.kind === 'others').length, 1); assert.deepEqual(s.find(x => x.kind === 'others').items.map(i => i.name), ['Sortie', 'Tracer']);
});
test('evidence numbers never show inside a sentence, and no sentence ends in two full stops', () => { assert.ok(!/\(Q\d/.test(JSON.stringify(slides(p)))); assert.equal(p.routes[0].ending, 'all of it'); assert.equal(prose('It works (Q1, P2), always (N3).'), 'It works, always.'); });
test('connecting a chosen name writes its route, keeps the new fact and closes the gap', () => {
  const [m, cmds] = play(at(p), { type: 'Connect', id: 'n' }), ask = cmds.find(c => c.type === 'Ask'); assert.match(ask.prompt, /fits the valve/);
  const answer = { route: { way: 'moment', title: 'The first move', ending: 'from one position', argument: 'Every start begins there (Q24).', refs: ['Q24', 'Q99'], anchor: 'Everybody opens a valve.', against: 'Open what?' }, origin: 'The position before every start', refs: ['Q24'], fact: 'The crew calls it the open position.', chain: { holds: false, why: 'The story talks about force.', strengthA: 'Start', strengthB: 'Care' } };
  const [n] = play(m, { type: 'Answered', key: ask.key, pid: 'p', text: JSON.stringify(answer), sources: [] }), q = n.projects.p, w = chosen(q);
  assert.equal(ownRoute(q, w).title, 'The first move'); assert.deepEqual(w.refs, ['Q24', 'N1']); assert.equal(q.brief.facts.length, 1); assert.ok(!health(q).some(h => h.id === 'noRoute' || h.id === 'noRefs'));
  assert.ok(health(q).some(h => h.id === 'tension')); const [o] = play(n, { type: 'Adopt', id: 'n' }); assert.equal(o.projects.p.brief.strengthA, 'Start'); assert.ok(!health(o.projects.p).some(h => h.id === 'tension' || h.id === 'routesOld' && h.text.includes('2')));
});
test('a changed chain shows on everything that was built on it', () => {
  const [m, cmds] = play(at(p), { type: 'Proof', id: 'n' }), key = cmds.find(c => c.type === 'Ask').key, paper = JSON.stringify({ doubts: [{ says: 'a', answer: 'b' }], lines: ['x'] });
  const [n] = play(m, { type: 'Answered', key, pid: 'p', text: paper, sources: [] }); assert.ok(!health(n.projects.p).some(h => h.id === 'proofOld'));
  const [o] = play(n, { type: 'Brief', field: 'story', value: 'Something else' }); assert.ok(health(o.projects.p).some(h => h.id === 'proofOld'));
  const [q] = play(o, { type: 'StillFits', what: 'proof', id: 'n' }); assert.ok(!health(q.projects.p).some(h => h.id === 'proofOld'));
});
test('another choice takes its own reason along and flags texts written for the old name', () => {
  const two = projectOf({ ...base, names: [...base.names, { id: 'k', name: 'Kern', team: 'own', refs: ['Q24'], state: 'final' }], launch: { nameId: 'n', story: 's' } }), [m] = play(at(two), { type: 'Decide', id: 'k' });
  assert.equal(m.projects.p.decision.why, ''); assert.equal(m.projects.p.names[0].why, 'fits the valve'); const [b] = play(m, { type: 'Decide', id: 'n' }); assert.equal(b.projects.p.decision.why, 'fits the valve');
});
test('the test sentences follow what people get, and the client\u2019s own sentences win', () => {
  const of = brief => sentences('Open', projectOf({ id: 'x', brief })).map(s => s.text);
  assert.ok(of({ kind: 'product', forms: ['software'] }).includes('It is all in Open.')); assert.ok(of({ kind: 'product', forms: ['service'] }).includes('We booked Open for Tuesday.')); assert.ok(of({ kind: 'company' }).includes('I work at Open.'));
  assert.deepEqual(of({ kind: 'company', uses: ['Send a ___ over'] }), ['Send an Open over']); assert.equal(put('Bring a ___.', 'LEVEL'), 'Bring a LEVEL.');
});
test('a name that breaks more often than it holds is stopped, and a rule can save it', () => {
  const marks = { work: 'breaks', phone: 'breaks', again: 'breaks', ask: 'holds' }, q = projectOf({ ...base, names: [{ ...base.names[0], proof: { ...base.names[0].proof, marks } }] });
  assert.ok(survived(q.names[0], q).fails); assert.ok(stops(q).some(h => h.id === 'fails'));
  const [m, cmds] = play(at(q), { type: 'Repair', id: 'n' }), key = cmds.find(c => c.type === 'Ask').key, [n] = play(m, { type: 'Answered', key, pid: 'p', text: JSON.stringify({ cause: 'An adjective.', rule: 'Always say Open Valve.', form: 'Open Valve', lines: ['a', 'b', 'c'], verdict: 'use' }), sources: [] }), [o] = play(n, ...[0, 1, 2].map(i => ({ type: 'Mark', id: 'n', key: `fix:${i}`, value: 'holds' })));
  assert.ok(!survived(o.projects.p.names[0], o.projects.p).fails);
});
test('comma lists become entries, sentences with a comma stay whole', () => { const b = briefOf({ future: 'Cities, defense', competitors: 'One, Two Inc, Three', words: 'Early\nWe work hard for everybody in the field, every day' }); assert.deepEqual(b.future, ['Cities', 'defense']); assert.equal(b.competitors.length, 3); assert.equal(b.words.length, 2); });
test('bending the chain leaves nothing of the old strengths behind', () => {
  const q = projectOf({ ...base, reason: { ...p.reason, overlap: 'Force needs care', promiseA: 'It moves', riskA: 'Rough' }, names: base.names.map(n => ({ ...n, routed: true, tension: { why: 'It pulls to the start.', chain: { strengthA: 'Start', story: 'New', claim: 'Open first' } } })) });
  const [m, cmds] = play(at(q), { type: 'Adopt', id: 'n' }), o = m.projects.p, deck = JSON.stringify(slides(o));
  assert.equal(o.reason.overlap, ''); assert.equal(o.reason.promiseA, ''); assert.deepEqual(o.reason.refs.a, chosen(q).refs);
  assert.ok(!deck.includes('Gentle force')); assert.ok(deck.includes('Open first'));
  assert.ok(health(o).some(h => h.id === 'proofOld')); assert.ok(cmds.some(c => c.type === 'Toast' && c.undo));
});
test('a verdict belongs to the words that were said aloud', () => {
  const [m] = play(at(p), { type: 'Mark', id: 'n', key: 'claim', value: 'breaks' }, { type: 'Mark', id: 'n', key: 'work', value: 'holds' }), [n] = play(m, { type: 'Brief', field: 'claim', value: 'Open first' });
  assert.deepEqual(chosen(m.projects.p).proof.marks, { ...chosen(p).proof.marks, claim: 'breaks', work: 'holds' });
  assert.equal(chosen(n.projects.p).proof.marks.claim, undefined); assert.equal(chosen(n.projects.p).proof.marks.work, 'holds');
});
test('what stood in the old place field becomes a fact', () => { const b = briefOf({ place: 'field and outside', facts: 'One' }); assert.deepEqual(b.facts, ['One', 'Where it is used: field and outside']); assert.deepEqual(briefOf(JSON.parse(JSON.stringify(b))).facts, b.facts); });
