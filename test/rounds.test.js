import test from 'node:test';
import assert from 'node:assert/strict';
import { inFront, init, ROUNDS, THIRD, update } from '../src/core/update.js';
import { briefOf, newProject, projectOf } from '../src/core/project.js';
import * as ask from '../src/core/prompts.js';
import { asked, chains, mergeBrief, quickLines, wall } from '../src/core/decode.js';
import { settledKeys } from '../src/core/craft.js';
import { ahead, barOf, coldFor, coldOf, coldRank, doorOrder, everybodyGets, hearing, lead, mix, voteFrom } from '../src/core/cold.js';
import { health } from '../src/core/health.js';
import { inspect, parseNames } from '../src/core/names.js';

let n = 0;
const env = () => ({ now: 1000 + n, ids: Array.from({ length: 90 }, () => `i${n++}`) });
const brief = { subject: 'A bakery that opens at four', lang: 'en', quotes: [{ text: 'We come before the shift starts.', who: 'Driver' }], facts: ['The oven is lit at one.', 'The first loaf goes to the drivers.'], products: [{ name: 'Night loaf', does: 'a dark bread', line: 'Bread' }], signed: 5 };
const start = (over = {}) => { const p = projectOf({ ...newProject('p1', 'Bakery', 1), brief, ...over }); return { ...init, mode: 'local', ai: 'yes', projects: { p1: p }, ui: { ...init.ui, pid: 'p1', volume: 120 } }; };
const WORDS = ['Yeasty', 'Oatfield', 'Millstone', 'Granary', 'Proving', 'Sheaf', 'Bakestone', 'Lantern', 'Crust', 'Ember', 'Ladle', 'Kneader', 'Doorbell', 'Shiftling', 'Firstloaf', 'Hearthen', 'Paddle', 'Rackwork', 'Tinder', 'Scale', 'Bench', 'Rooster', 'Porter', 'Ovenlight', 'Wicker', 'Sourdine', 'Batchen', 'Morrow', 'Knock', 'Flourish', 'Stoker', 'Peel', 'Cinder', 'Loafer', 'Nightcart', 'Proofer', 'Basket', 'Tray', 'Awning', 'Bellpull', 'Doorstep', 'Hatch', 'Trolley', 'Apron', 'Mitten', 'Sifter', 'Whisk', 'Firebrick', 'Chimney', 'Draught', 'Poolish', 'Barm', 'Leaven'];
const BENCH = ['Bakeline', 'Oven & Co', 'Dawnbread', 'Loafly'];
let at = 0, harsh = false;
const answer = cmd => {
  const tag = cmd.key.split(':')[0], names = () => [...cmd.prompt.matchAll(/^([A-Z][a-z]+)\b.*\(N\d/gm)].map(m => m[1]);
  if (tag === 'obvious') return 'BreadCo\nBakeHouse';
  if (tag === 'generate') return Array.from({ length: 4 }, () => `${WORDS[at++ % WORDS.length]} | real | N1 | from the oven | a thing people know | -`).join('\n');
  if (tag === 'score') return cmd.prompt.split('Names:\n')[1].split('\n\nOutput')[0].split('\n').map(l => `${l.split(' (')[0]} | - | ${'3 '.repeat(9).trim()} | ok | fine`).join('\n');
  if (tag === 'director') return JSON.stringify({ cards: names().slice(0, 5).map(x => ({ name: x, say: 'The drivers stand at the door before the light is on.', kill: 'Nobody wakes up for this.' })).concat([{ name: 'Neverwritten', say: 'x', kill: 'y' }]), lost: 'Crust stays.', next: [{ where: 'The first loaf (N2).', near: ['Crust'] }] });
  if (tag === 'fresh') return [['Milkman', 'Early Door', 'Night Oven', 'First Light', 'Back Door'], ['Paperboy', 'Four Sharp', 'Warm Bag', 'Side Street', 'Dough Hour'], ['Lamplighter', 'Cockcrow', 'Daybreak', 'Milk Run', 'Elevenses']][Number(cmd.key.split(':')[1]) % 3].join('\n');
  if (tag === 'pick') return 'Cockcrow\nMilkman\nNeverwritten';
  if (tag === 'plain') return '1. Bakeline\nOven & Co\nDawnbread\nLoafly';
  if (tag === 'cold' && !cmd.prompt.includes('who made them:')) return '{"sore": []}';
  if (tag === 'cold') { const xs = cmd.prompt.split('who made them:\n')[1].split('\n')[0].split(', '); return JSON.stringify({ hears: xs.map(x => ({ name: x, as: 'a bakery' })), ranking: [...xs].sort((a, b) => (BENCH.includes(a) - BENCH.includes(b)) * (harsh ? -1 : 1) || a.localeCompare(b)), shame: [xs[0], 'Nobody asked'], best: 'I would buy there.', worst: 'Sounds like a bank.' }); }
  if (tag === 'door') return cmd.prompt.split('written this list:\n')[1].split('\n')[0].split(', ').slice(-20).concat('Neverwritten').join('\n');
  if (tag === 'quick') return 'Lantern | taken | Lantern Bakery in Ohio | https://example.com/a\nCrust | open | - | ';
  return '{}';
};
/** Plays Claude until nothing is left to ask. */
const play = (m, msg, wrong = () => null) => { const keys = [], queue = []; const push = ([x, cmds]) => { m = x; queue.push(...cmds.filter(c => c.type === 'Ask')); }; push(update(m, msg, env())); while (queue.length) { const c = queue.shift(), bad = wrong(c, keys); keys.push(c.key); push(update(m, bad ?? { type: 'Answered', key: c.key, pid: c.pid, text: answer(c), sources: [] }, env())); } return [m, keys]; };

test('both rounds run on their own, in order, and end with cards', () => {
  const [m, keys] = play(start(), { type: 'Rounds' }), tags = keys.map(k => k.split(':')[0]).filter((k, i, a) => k !== a[i - 1]), p = m.projects.p1;
  assert.deepEqual(tags, ['ready', 'obvious', 'fresh', 'pick', 'generate', 'score', 'plain', 'door', 'cold', 'director', 'generate', 'score', 'quick', 'door', 'cold', 'director']); assert.ok(p.door.length >= 15 && p.door.length <= 24); assert.equal(keys.filter(k => k.startsWith('door:')).length, 16); assert.ok(!p.door.includes('Neverwritten'));
  assert.equal(m.auto, null); assert.equal(m.run, null); assert.deepEqual(m.busy, {});
  assert.equal(p.wall.round, 2); assert.ok(p.wall.cards.length > 0 && p.wall.cards.length <= 5);
  assert.equal(p.cold.votes.length, 10); assert.equal(p.cold.bench.length, 3); assert.ok(p.names.some(x => x.team === 'second')); assert.equal(p.names.find(x => x.name === 'Lantern').quick.kind, 'taken');
});
test('when strangers still prefer what everybody gets, the team goes back once more and then stops', () => {
  harsh = true; const [m, keys] = play(start(), { type: 'Rounds' }); harsh = false;
  assert.equal(m.auto, null); assert.equal(m.projects.p1.wall.round, 3); assert.equal(keys.filter(k => k === 'director').length, 3); assert.equal(inFront(m.projects.p1), 0);
});
test('a lost look at the door does not end the run', () => { const [m] = play(start(), { type: 'Rounds' }, c => (c.key.startsWith('door:') ? { type: 'Failed', key: c.key, pid: c.pid, error: 'gone', stop: false } : null)); assert.equal(m.auto, null); assert.equal(m.projects.p1.wall.round, 2); assert.equal(m.projects.p1.cold.votes.length, 10); });
test('a card for a name nobody wrote is no card', () => assert.deepEqual(wall({ cards: [{ name: 'Ghost', say: 'a', kill: 'b' }], next: [] }, start().projects.p1).cards, []));
test('a request that is lost for good ends the run and leaves nothing hanging', () => {
  const [m] = play(start(), { type: 'Rounds' }, c => (c.key === 'director' ? { type: 'Failed', key: c.key, pid: c.pid, error: 'gone', stop: true } : null));
  assert.equal(m.auto, null); assert.equal(m.run, null); assert.deepEqual(m.busy, {}); assert.ok(m.projects.p1.names.length > 0);
});
test('without web search both rounds still finish', () => {
  const [m, keys] = play(start(), { type: 'Rounds' }, c => (c.key === 'ready' ? { type: 'Failed', key: c.key, pid: c.pid, error: 'declined', stop: true } : null));
  assert.ok(!keys.includes('quick')); assert.equal(m.auto, null); assert.equal(m.projects.p1.wall.round, 2);
});
test('one lost batch gets a second chance and does not end the run', () => {
  const [m, keys] = play(start(), { type: 'Rounds' }, c => (c.key === 'generate:1' ? { type: 'Failed', key: c.key, pid: c.pid, error: 'once', stop: false } : null));
  assert.ok(keys.indexOf('generate:8') > keys.indexOf('generate:7')); const [m2] = play(start(), { type: 'Rounds' }, c => (/^cold:[1-9]/.test(c.key) ? { type: 'Failed', key: c.key, pid: c.pid, error: 'x', stop: false } : null)); assert.equal(m2.auto, null); assert.equal(m2.run, null); assert.equal(m2.projects.p1.cold.votes.length, 1);
  assert.equal(m.auto, null); assert.equal(m.projects.p1.wall.round, 2);
});
test('stopping ends everything at once', () => { const [a] = update(start(), { type: 'Rounds' }, env()), [b, cmds] = update(a, { type: 'Stop' }, env()); assert.equal(b.auto, null); assert.deepEqual(b.busy, {}); assert.ok(cmds.some(c => c.type === 'Cancel')); });
test('the rounds stay with their project when the person opens another one', () => {
  const base = start(), other = projectOf({ ...newProject('p2', 'Other', 1), brief }), m0 = { ...base, projects: { ...base.projects, p2: other } };
  let [m, cmds] = update(m0, { type: 'Rounds' }, env()); [m] = update(m, { type: 'Open', id: 'p2' }, env());
  const queue = cmds.filter(c => c.type === 'Ask'); while (queue.length) { const c = queue.shift(); assert.equal(c.pid, 'p1'); const [x, more] = update(m, { type: 'Answered', key: c.key, pid: c.pid, text: answer(c), sources: [] }, env()); m = x; queue.push(...more.filter(y => y.type === 'Ask')); }
  assert.equal(m.ui.pid, 'p2'); assert.equal(m.projects.p2.names.length, 0); assert.equal(m.projects.p1.wall.round, 2);
});
test('every round has a label', () => [...ROUNDS, ...THIRD].forEach(([type, label]) => assert.ok(type && label)));

test('a yes becomes evidence with a number, a no becomes a limit, and the chain does not grow old', () => {
  const asks = asked([{ q: 'Do the drivers knock?', fact: 'The drivers knock twice.' }, { q: 'Is it warm?', fact: 'The shop is warm.' }, { q: 'Do the drivers knock?', fact: 'again' }], [], 'routes', ['a1', 'a2', 'a3']);
  assert.equal(asks.length, 2);
  const m0 = start({ asks }), [m1] = update(m0, { type: 'Yes', id: 'a1' }, env()), [m2] = update(m1, { type: 'No', id: 'a2' }, env()), p = m2.projects.p1;
  assert.deepEqual(p.brief.facts.slice(-2), ['The drivers knock twice.', 'Not so here: The shop is warm.']); assert.equal(p.asks.length, 0);
});
test('the first text decides the markets, later the person does', () => {
  const p = newProject('x', 'x', 1), a = mergeBrief(p.brief, { subject: 'Payroll', markets: ['en'] }); assert.deepEqual(a.markets, ['en']);
  assert.deepEqual(mergeBrief(a, { subject: 'Payroll', markets: ['fr'] }).markets, ['en']); assert.deepEqual(mergeBrief(p.brief, { subject: 'Payroll', markets: [] }).markets, ['en']); assert.equal(mergeBrief(p.brief, { subject: 'Payroll', where: 'United States only' }).where, 'United States only'); assert.deepEqual(mergeBrief(p.brief, { subject: 'Lohn', lang: 'de' }).markets, ['de']);
});
test('quick lines read what a search says and drop what is not an address', () => {
  const p = start({ names: [{ id: 'n1', name: 'Lantern' }, { id: 'n2', name: 'Crust' }] }).projects.p1, out = quickLines('1. Lantern | Taken | A bakery | http://bad.example\nCrust | open | none |\nGhost | taken | x | y', p, 7);
  assert.deepEqual(out, [['n1', { kind: 'taken', who: 'A bakery', url: '', at: 7 }], ['n2', { kind: 'open', who: '', url: '', at: 7 }]]);
});
test('a line the chief and the team agreed on stays settled until somebody changes it', () => {
  const name = { id: 'n1', name: 'Lantern', state: 'final', refs: ['N1'], proof: { doubts: [{ says: 'Too dark.', answer: 'It is lit.' }], contains: 'A light somebody carries.' } };
  const m0 = start({ names: [name], decision: { nameId: 'n1' }, chief: { at: 1, nameId: 'n1', notes: [{ key: 'contains', kind: 'written', old: 'A light somebody carries.', why: 'Stiff.', better: 'A light you can carry.' }] } });
  const [m1] = update(m0, { type: 'TakeNote', key: 'contains' }, env()), p = m1.projects.p1, w = p.names[0];
  assert.equal(w.proof.contains, 'A light you can carry.'); assert.deepEqual(settledKeys(p, w, null), ['contains']);
  const back = { notes: [{ key: 'contains', kind: 'written', why: 'Again.', better: 'A lamp for the road.' }] }, [m2] = update(m1, { type: 'Answered', key: 'chief:n1', pid: 'p1', text: JSON.stringify(back), sources: [] }, env());
  assert.equal(m2.projects.p1.chief.notes.length, 0);
  const [m3] = update(m1, { type: 'Answered', key: 'chief:n1', pid: 'p1', text: JSON.stringify({ notes: [{ ...back.notes[0], kind: 'beyond' }] }), sources: [] }, env()); assert.equal(m3.projects.p1.chief.notes.length, 1);
});
test('a claim without a company name stays on file', () => { const p = projectOf({ id: 'x', brief: { competitors: [{ name: '', why: 'Payroll made simple' }, { name: 'Toast', why: '' }] } }); assert.deepEqual(p.brief.competitors, [{ name: 'Rival 1', why: 'Payroll made simple' }, { name: 'Toast', why: '' }]); });
test('a chain that hands back the worked example is no chain, unless the client says both words', () => {
  const o = { options: [{ strengthA: 'Footing', strengthB: 'Height', story: 's', refsA: ['Q1'] }, { strengthA: 'Reach', strengthB: 'Focus', story: 's', refsA: ['Q1'] }] }, p = start().projects.p1;
  assert.deepEqual(chains(o, p.brief).map(x => x.strengthA), ['Reach']); assert.equal(chains(o, { ...p.brief, words: ['Height', 'Footing'] }).length, 2);
});
test('strangers get every name once, in an order of their own, and the same order when the run is repeated', () => {
  const xs = ['a', 'b', 'c', 'd', 'e', 'f']; assert.deepEqual([...mix(xs, 5)].sort(), xs); assert.deepEqual(mix(xs, 5), mix(xs, 5)); assert.notDeepEqual(mix(xs, 5), mix(xs, 6));
});
test('the bar is the best name a plain question brings', () => {
  const cold = coldOf({ at: 1, names: ['Lantern', 'Crust'], bench: ['Bakeline'], votes: [] }), v1 = voteFrom({ ranking: ['crust', 'Bakeline', 'Ghost', 'Lantern'], shame: ['Lantern'], hears: [{ name: 'CRUST', as: 'bread' }], best: 'Bread.', worst: 'Dark.' }, cold, 'editor'), v2 = voteFrom({ ranking: ['Bakeline', 'Crust'] }, cold, 'boss'), full = { ...cold, votes: [v1, v2] };
  assert.deepEqual(v1.ranking, ['Crust', 'Bakeline', 'Lantern']); assert.deepEqual(coldRank(full).map(x => x.name), ['Crust', 'Bakeline', 'Lantern'].sort((a, b) => coldRank(full).find(x => x.name === a).mean - coldRank(full).find(x => x.name === b).mean));
  const l = coldFor(full, 'lantern'); assert.equal(l.place, 3); assert.equal(l.shame, 1); assert.deepEqual(l.said, ['Dark.']); assert.equal(coldFor(full, 'Crust').hears[0], 'bread');
  assert.equal(ahead({ ...cold, votes: [v1] }), 1); assert.equal(ahead({ ...cold, votes: [v2] }), 0); assert.deepEqual(coldRank(null), []);
  const said = { ...cold, bench: ['Breadshop', 'Bakeline'], votes: [1, 2, 3].map(() => voteFrom({ ranking: ['Breadshop', 'Crust', 'Bakeline', 'Lantern'], trade: ['Breadshop'] }, { ...cold, bench: ['Breadshop', 'Bakeline'] }, 'boss')) };
  assert.equal(barOf(said).name, 'Bakeline'); assert.equal(ahead(said), 1); assert.equal(coldFor(said, 'Breadshop').trade, true); assert.equal(barOf(null), null);
});
test('a chosen name that strangers put behind the bar has to explain itself', () => {
  const name = { id: 'n1', name: 'Lantern', state: 'final', refs: ['N1'], routeId: 'r1', scored: true }, votes = [{ who: 'boss', ranking: ['Bakeline', 'Lantern'] }], p = start({ names: [name], routes: [{ id: 'r1', title: 'Light', argument: 'x', lead: 'Lantern', refs: ['N1'] }], decision: { nameId: 'n1' }, cold: { at: 1, names: ['Lantern'], bench: ['Bakeline'], votes } }).projects.p1;
  assert.ok(health(p).some(h => h.id === 'behind' && h.text.includes('Bakeline')));
});

test('a German brief gets the room German names need, until the person sets a limit', () => {
  const de = { subject: 'Ein Bringdienst', lang: 'de', markets: ['de'] }, own = { ...briefOf({}), maxLetters: 8 };
  assert.deepEqual([mergeBrief(briefOf({}), de).maxLetters, mergeBrief(briefOf({}), de).maxSyllables], [14, 5]);
  assert.equal(mergeBrief(own, de).maxLetters, 8); assert.equal(mergeBrief(briefOf({}), { subject: 'A bakery', lang: 'en', markets: ['en'] }).maxLetters, 12);
  const p = projectOf({ id: 'x', brief: { ...de, stem: 'Wir' } }), q = projectOf({ id: 'y', brief: { subject: 'A bakery', lang: 'en', markets: ['en'] } }), job = { team: 'outright', routeId: '', n: 12, lean: 'real', part: 0 };
  assert.match(ask.generate(p, job, []), /German grows its names/); assert.doesNotMatch(ask.generate(q, job, []), /German grows its names/);
});
test('names written in capitals speak at the same volume as all others', () => assert.deepEqual(parseNames('FRIDAY | real | N1 | a | b | -\nTIP JAR | two words | N1 | a | b | -\nFAQ | real | N1 | a | b | -\niPod | coined | N1 | a | b | -', true).map(n => [n.name, n.type]), [['Friday', 'real'], ['Tip Jar', 'pair'], ['FAQ', 'real'], ['iPod', 'coined']]));
test('a card with a deadly objection leaves the table and says why', () => {
  const p = start({ names: ['Lantern', 'Crust', 'Ember'].map((name, i) => ({ id: `n${i}`, name })) }).projects.p1;
  const w = wall({ cards: [{ name: 'Lantern', say: 'a', kill: 'Everybody expects a lamp.', fatal: 'yes' }, { name: 'Crust', say: 'b', kill: 'Dry.', fatal: 'no' }], passed: [{ name: 'Ember', why: 'Sounds like ash.' }, { name: 'Crust', why: 'x' }, { name: 'Ghost', why: 'y' }], next: [] }, p);
  assert.deepEqual(w.cards.map(c => c.name), ['Crust']); assert.deepEqual(w.passed, [{ name: 'Lantern', why: 'Everybody expects a lamp.' }, { name: 'Ember', why: 'Sounds like ash.' }]);
});
test('a name everybody gets is marked, also when the team found it alone', () => {
  const name = { id: 'n1', name: 'Lantern', state: 'final', refs: ['N1'], routeId: 'r1', scored: true }, p = start({ names: [name], plain: ['LANTERN', 'Bakeline'], routes: [{ id: 'r1', title: 'Light', argument: 'x', lead: 'Lantern', refs: ['N1'] }], decision: { nameId: 'n1' } }).projects.p1;
  assert.ok(everybodyGets(p, 'lantern')); assert.ok(!everybodyGets(p, 'Crust')); assert.ok(health(p).some(h => h.id === 'free'));
});
test('a short phrase gets more room than a single word', () => {
  const b = briefOf({ markets: ['en'] }); assert.equal(inspect('Lantern in Hand', b).level, 'ok'); assert.equal(inspect('Lanternkeeping', b).level, 'out'); assert.equal(inspect('Lantern Bread Company House', b).level, 'out');
});
test('a name on many lists beats a name at the top of one', () => assert.deepEqual(doorOrder([['A', 'B', 'C'], ['D', 'B', 'C'], ['E', 'B']]).slice(0, 2), ['B', 'C']));
test('after the first reading a card needs a hearing', () => {
  const names = ['Lantern', 'Crust', 'Ember'].map((name, i) => ({ id: `n${i}`, name })), cold = { at: 1, names: ['Lantern', 'Crust'], bench: ['Bakeline'], votes: [{ who: 'boss', ranking: ['Lantern', 'Bakeline', 'Crust'] }] }, cards = ['Lantern', 'Crust', 'Ember'].map(name => ({ name, say: 'a', kill: 'b' }));
  assert.equal(wall({ cards, next: [] }, start({ names, cold }).projects.p1).cards.length, 3);
  assert.deepEqual(wall({ cards, next: [] }, start({ names, cold, wall: { round: 1, cards: [{ name: 'Lantern', say: 'a', kill: 'b' }] } }).projects.p1).cards.map(c => c.name), ['Lantern', 'Crust']);
});
test('readers and strangers decide the first card', () => {
  const votes = [1, 2, 3].map(() => ({ who: 'boss', ranking: ['Bakestuff', 'Lantern', 'Crust'], trade: ['Bakestuff'] })), p = start({ door: ['Crust', 'Lantern'], cold: { at: 1, names: ['Lantern', 'Crust', 'Bakestuff'], bench: [], votes } }).projects.p1;
  assert.deepEqual(hearing(p).map(x => x.name), ['Lantern', 'Crust', 'Bakestuff']); assert.equal(lead(p), 'Lantern'); assert.match(ask.director(p), /It is Lantern/); assert.equal(lead(start().projects.p1), '');
});

test('a route finishes the sentence and never says its start twice', () => {
  const p = projectOf({ id: 'x', brief: { subject: 'Wirte', lang: 'de', stem: 'Bei uns brennt' }, routes: [{ id: 'a', title: 'Licht', ending: 'Bei uns brennt Bei uns brennt die Laterne.' }, { id: 'b', title: 'Topf', ending: 'nur an zwei Abenden Licht' }, { id: 'c', title: 'Kurz', ending: 'Bei uns brennt' }] });
  assert.deepEqual(p.routes.map(r => r.ending), ['die Laterne', 'nur an zwei Abenden Licht', 'Bei uns brennt']);
});
