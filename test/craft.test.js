import test from 'node:test';
import assert from 'node:assert/strict';
import { chiefNotes, claimLines, limits, limitsFor, overreach, redline, slips, spots, swap, tells } from '../src/core/craft.js';
import { ownRoute, health } from '../src/core/health.js';
import { briefOf, chosen, projectOf } from '../src/core/project.js';
import { claims, chief } from '../src/core/prompts.js';
import { sentences, spokenIn } from '../src/core/proof.js';
import { slides } from '../src/core/reveal.js';
import { init, update } from '../src/core/update.js';
import { EXAMPLES } from '../src/data/example.js';
import { SPEECH } from '../src/data/speech.js';

let t = 9000;
const env = () => ({ now: ++t, ids: Array.from({ length: 90 }, (_, i) => `${t}-${i}`) });
const play = (m, ...msgs) => msgs.reduce(([x, cs], msg) => { const [y, more] = update(x, msg, env()); return [y, [...cs, ...more]]; }, [m, []]);
const all = EXAMPLES.map(projectOf), de = all.find(p => p.brief.lang === 'de');
const at = p => ({ ...init, projects: { [p.id]: p }, ui: { ...init.ui, pid: p.id, view: 'reveal' } });

test('the kill list hears a machine and leaves a person alone', () => {
  ['One site. One day.', 'Fast, fair, simple', 'It conveys trust', 'Built for speed, not comfort.', 'A word that needs no explanation', 'We start at noon, ensuring quality.', 'A work-ready team'].forEach(x => assert.ok(tells(x).length, x));
  ['Which LEVEL do you use?', 'Everybody talks about the weather. Somebody brought a LEVEL.', 'The climb takes longer.', 'We do not calculate cash tips.', 'Signal lamps hang over the door.'].forEach(x => assert.deepEqual(tells(x), [], x));
  ['Nicht nur schnell, sondern auch gut', 'Der Name steht f\u00fcr Vertrauen', 'Innovative L\u00f6sungen'].forEach(x => assert.ok(tells(x, 'de').length, x)); assert.deepEqual(tells('Frau Berger ist wieder oben.', 'de'), []);
});
test('the evidence says what may not be promised', () => {
  const b = briefOf({ quotes: 'We do not guarantee that every broker will accept it.\nThe machine is quick.\nThe most time-consuming step is the climb.', facts: 'We do not calculate cash tips unless somebody enters them.' });
  assert.deepEqual(limits(b).map(x => x.id), ['Q1', 'Q3', 'N1']);
  assert.equal(overreach('Accepted by every broker', b).id, 'Q1'); assert.equal(overreach('All cash tips calculated', b).id, 'N1'); assert.equal(overreach('Every inspection starts here', b), null);
  assert.equal(limits(de.brief).length, 1);
  const p = projectOf({ brief: { quotes: 'We do not guarantee that every broker will accept it.\nWe do not guarantee delivery on Sundays.' }, reason: { promiseA: 'Delivery on the day you need it' } }); assert.equal(limitsFor(p)[0].id, 'Q2');
});
test('claims come back as a list and the weak ones stay out', () => {
  const b = briefOf({ claim: 'Old claim', competitors: 'Rival | Payroll made simple', quotes: 'We do not guarantee that every broker will accept it.' });
  const r = claimLines('1. Put the napkin away | where tips are split today\nPayroll made simple | theirs\nFast, fair, simple | drum\nOld claim | known\nAccepted by every broker | wrong\nPut the napkin away | twice', b);
  assert.equal(r.written, 6); assert.deepEqual(r.list.map(c => c.text), ['Put the napkin away']);
  const p = projectOf({ id: 'c', brief: { ...b, strengthA: 'A', strengthB: 'B' } }), [m] = play(at(p), { type: 'Answered', key: 'claims', pid: 'c', text: 'Put the napkin away | x', sources: [] }, { type: 'PickClaim', value: 'Put the napkin away' });
  assert.equal(m.projects.c.brief.claim, 'Put the napkin away'); assert.deepEqual(m.projects.c.bench.list.map(c => c.text), ['Old claim']);
});
test('a note of the copy chief lands exactly where the line came from', () => {
  const n = chosen(de), route = ownRoute(de, n), keys = spots(de, n, route).map(s => s.key);
  ['claim', 'story', 'argument', 'already', 'why', 'ad:0', 'doubt:1', 'own:0'].forEach(k => assert.ok(keys.includes(k), k));
  keys.forEach(k => assert.equal(spots(redline(de, n, route, k, 'Neu'), chosen(redline(de, n, route, k, 'Neu')), ownRoute(redline(de, n, route, k, 'Neu'), n)).find(s => s.key === k).text, 'Neu'));
  const notes = chiefNotes({ notes: [{ key: 'claim', kind: 'beyond', why: 'x', better: 'Bin oben' }, { key: 'nowhere', better: 'y' }, { key: 'story', better: 'Innovative L\u00f6sungen' }, { key: 'why', better: n.card.why }] }, de, n, route); assert.deepEqual(notes.map(x => x.key), ['claim']);
  const [m, cmds] = play(at(de), { type: 'Answered', key: `chief:${n.id}`, pid: de.id, text: JSON.stringify({ notes: [{ key: 'claim', kind: 'beyond', why: 'x', better: 'Bin oben' }, { key: 'story', kind: 'written', why: 'x', better: 'Wir lesen den Fehler und bringen das Teil mit.' }] }), sources: [] }, { type: 'TakeAll' }), q = m.projects[de.id];
  assert.equal(q.brief.claim, 'Bin oben'); assert.equal(q.chief.notes.length, 0); assert.ok(cmds.some(c => c.type === 'Toast' && c.undo)); assert.ok(!health(q).some(h => ['proofOld', 'routesOld', 'chiefOld'].includes(h.id)));
  const [o] = play(m, { type: 'Doubt', id: n.id, i: 0, field: 'answer', value: 'Anders' }); assert.ok(health(o.projects[de.id]).some(h => h.id === 'chiefOld'));
});
test('the swap shows whether a line needs its name', () => { assert.equal(swap('Which LEVEL do you use?', 'Level', 'Nova'), 'Which NOVA do you use?'); assert.equal(swap('Frau Berger ist wieder oben.', 'Oben', 'Gams'), 'Frau Berger ist wieder gams.'); });
test('a German room gets a German deck and German sentences', () => {
  const text = JSON.stringify(slides(de)); assert.ok(text.includes('Unsere Empfehlung.')); assert.ok(!/Our recommendation|Word for word|syllable/.test(text));
  assert.deepEqual(spokenIn(briefOf({ markets: ['en', 'de'] })), ['en', 'de']); const xs = sentences('Oben', projectOf({ brief: { kind: 'company', markets: ['en', 'de'] } })).map(s => s.text); assert.ok(xs.includes('I work at Oben.') && xs.includes('Ich arbeite bei Oben.'));
  assert.deepEqual(Object.keys(SPEECH.en), Object.keys(SPEECH.de)); assert.ok(claims(de).includes('in German')); assert.ok(chief(de, chosen(de), ownRoute(de, chosen(de))).includes('[ad:0]'));
});
test('the examples live by the rules they teach', () => all.forEach(p => { const n = chosen(p); assert.deepEqual(slips(p, n, ownRoute(p, n)).map(s => `${s.key}: ${s.tells}`), [], p.title); /* the playground is a run nobody has touched since, so it shows what stays with a person */ const mine = p.id === 'playground' ? ['routesOld', 'unjudged', 'asks', 'by'] : []; assert.deepEqual(health(p).map(h => h.id).filter(id => !['behind', 'trade', ...mine].includes(id)), ['unchecked']); }));
