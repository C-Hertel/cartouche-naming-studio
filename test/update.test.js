import test from 'node:test';
import assert from 'node:assert/strict';
import { init, update, visitor } from '../src/core/update.js';
import { EXAMPLE } from '../src/data/example.js';

let t = 1000;
const env = () => ({ now: ++t, ids: Array.from({ length: 90 }, (_, i) => `${t}-${i}`) });
const play = (m, ...msgs) => msgs.reduce(([x, cs], msg) => { const [y, more] = update(x, msg, env()); return [y, [...cs, ...more]]; }, [m, []]);
const open = play(init, { type: 'Loaded', mode: 'local', projects: {}, pid: '', examples: [EXAMPLE] }, { type: 'Open', id: 'example' })[0];
const deepFreeze = o => { Object.values(o).forEach(v => { if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v); }); return Object.freeze(o); };

test('update never changes the model it receives', () => {
  deepFreeze(open);
  const id = open.projects.example.names[0].id;
  assert.doesNotThrow(() => play(open, { type: 'Vote', id, field: 'up', by: 1 }, { type: 'State', id, value: 'out' }, { type: 'Generate' }, { type: 'Brief', field: 'avoid', value: 'a\nb' }));
});
test('every edit to a project leaves a save command', () => assert.ok(play(open, { type: 'Title', value: 'New' })[1].some(c => c.type === 'Save' && c.project.title === 'New')));
/** The first round, right after the three writers without the file have answered with nothing. */
const begun = () => { const [m, cmds] = play(open, { type: 'Generate' }, ...[0, 1, 2].map(i => ({ type: 'Answered', key: `fresh:${i}`, pid: 'example', text: '', sources: [] }))); return [m, cmds.filter(c => !String(c.key).startsWith('fresh'))]; };
test('generation runs two requests at a time and finishes', () => {
  let [m, cmds] = begun();
  const total = m.run.jobs.length, before = m.projects.example.names.length; let asked = cmds.filter(c => c.type === 'Ask'), seen = 0;
  assert.equal(asked.length, 2);
  while (asked.length) { const [c, ...rest] = asked; seen++; const [n, more] = update(m, { type: 'Answered', key: c.key, pid: c.pid, text: `Zorblat${seen} | coined | P1 | from the drawing | a box`, sources: [] }, env()); m = n; asked = [...rest, ...more.filter(x => x.type === 'Ask')]; assert.ok(asked.length <= 2); }
  assert.equal(seen, total); assert.equal(m.run, null); assert.ok(m.projects.example.names.length > before);
});
test('a late answer after Stop is dropped', () => {
  const [m, cmds] = begun(), ask = cmds.find(c => c.type === 'Ask');
  const [n] = play(m, { type: 'Stop' }, { type: 'Answered', key: ask.key, pid: ask.pid, text: 'Zorblat | coined | P1 | x | y', sources: [] });
  assert.equal(n.projects.example.names.length, open.projects.example.names.length);
});
test('one failed request does not end the run, a usage limit does', () => {
  const [m, cmds] = begun(), key = cmds.find(c => c.type === 'Ask').key;
  assert.ok(update(m, { type: 'Failed', key, pid: 'example', error: 'x', stop: false }, env())[0].run);
  assert.equal(update(m, { type: 'Failed', key, pid: 'example', error: 'x', stop: true }, env())[0].run, null);
});
test('a reason for a rejection becomes a rule in the brief', () => {
  const n = open.projects.example.names[3], [m] = play(open, { type: 'Reject', id: n.id, why: 'Sounds like a bank' });
  assert.ok(m.projects.example.brief.rejected.some(r => r.name === n.name && r.why === 'Sounds like a bank'));
});
test('no more than five finalists', () => {
  const ids = open.projects.example.names.filter(n => n.state === 'pool').slice(0, 8).map(n => n.id), [m] = play(open, ...ids.map(id => ({ type: 'State', id, value: 'final' })));
  assert.equal(m.projects.example.names.filter(n => n.state === 'final').length, 5);
});
test('an unusable answer changes nothing and says so', () => {
  const [m, cmds] = play(open, { type: 'Answered', key: 'launch', pid: 'example', text: 'Sorry, no.', sources: [] });
  assert.deepEqual(m.projects, open.projects); assert.equal(cmds[0].type, 'Toast');
});
test('the names everybody would offer come first and go off the table', () => {
  const blank = play(open, { type: 'New' }, { type: 'Brief', field: 'products', value: 'Night loaf | dark bread | Bread' })[0], pid = blank.ui.pid;
  const [m, cmds] = play(blank, { type: 'Generate' }), ask = cmds.find(c => c.type === 'Ask');
  assert.equal(ask.key, 'obvious:go'); assert.equal(m.run, null);
  const [n, more] = play(m, { type: 'Answered', key: ask.key, pid, text: '1. BreadCo\n- OvenHub', sources: [] });
  assert.deepEqual(n.projects[pid].obvious, ['BreadCo', 'OvenHub']); assert.equal(n.run.kind, 'fresh'); assert.deepEqual(more.filter(c => c.type === 'Ask').map(c => c.key), ['fresh:0', 'fresh:1']);
  const sheet = (i, xs) => ({ type: 'Answered', key: `fresh:${i}`, pid, text: xs.join('\n'), sources: [] }), [q, picked] = play(n, sheet(0, ['Mudline', 'Rootbox', 'Clay Clock', 'Furrow', 'Spade']), sheet(1, ['Mudline', 'Loam', 'Tilth', 'Dewpoint', 'Wellhead']), sheet(2, ['Plumb', 'Dowser', 'Fallow', 'Marl']));
  assert.equal(q.run.picking, true); assert.equal(picked.at(-1).key, 'pick:go'); assert.match(picked.at(-1).prompt, /Tilth/);
  const [r, jobs] = play(q, { type: 'Answered', key: 'pick:go', pid, text: 'Tilth\nNeverwritten\nMudline', sources: [] }), first = r.run.jobs.filter(j => j.team === 'fresh');
  assert.deepEqual(first.map(j => j.list.length), [5, 4, 4]); assert.deepEqual(first.map(j => j.best), [['Mudline'], ['Tilth'], []]); assert.match(jobs.find(c => c.key === 'generate:1').prompt, /loved to write himself: Tilth\./); assert.doesNotMatch(jobs.find(c => c.key === 'generate:1').prompt, /Neverwritten/); assert.equal(jobs.filter(c => c.type === 'Ask').length, 2);
  const [lost] = play(q, { type: 'Failed', key: 'pick:go', pid, error: 'gone', stop: false }); assert.equal(lost.run.kind, 'generate'); assert.equal(play(q, { type: 'Stop' }, { type: 'Answered', key: 'pick:go', pid, text: 'Tilth', sources: [] })[0].run, null);
});
test('a name without a link, a generic one and an obvious one never reach the pool, and the count says why', () => {
  const [m, cmds] = begun(), ask = cmds.find(c => c.type === 'Ask'), before = open.projects.example;
  const text = ['Zorblat | coined | P1 | from the box | a box', 'Grimble | coined | Q99 | nothing | nothing', 'Nexus | real | P1 | x | y', `${before.obvious[0]} | coined | P1 | x | y`].join('\n');
  const p = play(m, { type: 'Answered', key: ask.key, pid: 'example', text, sources: [] })[0].projects.example, names = new Set(p.names.map(n => n.name));
  assert.ok(names.has('Zorblat')); assert.ok(!names.has('Grimble') && !names.has('Nexus') && !names.has(before.obvious[0]));
  assert.deepEqual([p.sieve.written, p.sieve.nolink, p.sieve.generic, p.sieve.obvious].map((v, i) => v - Object.values(before.sieve)[i]), [4, 1, 1, 1]);
});
test('a chain that points at no evidence is not offered', () => {
  const chain = (refsA, a) => ({ strengthA: a, strengthB: 'B', story: 's', refsA, refsB: [], units: [] });
  const [m] = play(open, { type: 'Answered', key: 'reason', pid: 'example', text: JSON.stringify({ options: [chain(['Q1'], 'Linked'), chain(['Q88'], 'Invented')] }), sources: [] });
  assert.deepEqual(m.ui.options.map(o => o.strengthA), ['Linked']);
  const [n] = play(m, { type: 'PickChain', option: m.ui.options[0] }); assert.equal(n.projects.example.brief.strengthA, 'Linked'); assert.deepEqual(n.projects.example.reason.refs.a, ['Q1']);
});
test('an example stored by the first version makes room for the new one, a real project stays', () => {
  const [m] = play(init, { type: 'Loaded', mode: 'cloud', pid: '', examples: [EXAMPLE], projects: { example: { id: 'example', example: true, title: 'Old' }, mine: { id: 'mine', title: 'Mine' } } });
  assert.equal(m.projects.example.title, EXAMPLE.title); assert.equal(m.projects.mine.title, 'Mine');
});
test('a visitor is somebody on the public link who has no Claude or may not save', () => {
  const at = (hosted, on, guest = false, mode = 'local') => visitor(play(init, { type: 'Loaded', mode, hosted, guest, projects: {}, pid: '', examples: [EXAMPLE] }, { type: 'Ai', on })[0]);
  assert.deepEqual([at(true, false), at(true, true), at(true, true, true), at(true, false, false, 'cloud'), at(false, false)], [true, false, true, false, false]);
  assert.ok(!visitor({ ...init, hosted: true }));
});
test('a request that searches the web knows the names and the field, and nothing else about the project', () => {
  const secret = { ...EXAMPLE, brief: { ...EXAMPLE.brief, subject: 'A secret plan nobody may read', pressure: 'The board meets in May', thing: 'naming tool' } };
  const m = play(init, { type: 'Loaded', mode: 'local', projects: {}, pid: '', examples: [secret] }, { type: 'Open', id: 'example' })[0];
  const id = m.projects.example.names.find(n => n.state === 'final')?.id ?? m.projects.example.names[0].id, asked = [...play(m, { type: 'Quick' })[1], ...play(m, { type: 'Clear', id })[1]].filter(c => c.web);
  assert.ok(asked.length); asked.forEach(c => { assert.doesNotMatch(c.prompt, /secret plan|board meets/); assert.match(c.prompt, /naming tool/); });
});
