import test from 'node:test';
import assert from 'node:assert/strict';

/* the shell with a Claude that is busy, silent or gone */
let play = async () => ({ text: 'x' });
const sampler = (prompt, o) => new Promise((done, fail) => { o.signal.addEventListener('abort', () => fail(Object.assign(new Error('a'), { code: 'aborted' })), { once: true }); play(prompt, o).then(done, fail); });
const store = new Map(), space = path => ({ get: async () => ({ docs: [...store].filter(([k]) => k.startsWith(`${path}/`)).map(([k, v]) => ({ id: k.slice(path.length + 1), data: () => v })) }), doc: id => ({ set: async v => { store.set(`${path}/${id}`, v); }, delete: async () => { store.delete(`${path}/${id}`); } }) });
globalThis.window = { claude: { use: async name => ({ sample: sampler, db: { collection: space }, user: { id: async () => 'me' } })[name] ?? null } };
const host = await import('../src/shell/host.js');
await host.hasClaude();
const cmd = { prompt: 'p', tier: 'default' }, flush = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
const busy = n => async () => { if (n-- > 0) throw Object.assign(new Error('b'), { code: 'rate_limited' }); return { text: 'there' }; };

test('a busy Claude gets asked again after a pause, and the person hears about it', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); play = busy(2); const waits = [], r = host.ask(cmd, () => {}, s => waits.push(s));
  await flush(); t.mock.timers.tick(15000); await flush(); t.mock.timers.tick(30000); await flush();
  assert.equal((await r).value.text, 'there'); assert.deepEqual(waits, [15, 30]);
});
test('a used up plan stops at once', async () => { play = async () => { throw Object.assign(new Error('u'), { code: 'rate_limited', reason: 'usage_limit' }); }; const r = await host.ask(cmd, () => {}); assert.equal(r.stop, true); assert.match(r.error, /usage limit/); });
test('a silent Claude is asked once more and then reported', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); let n = 0; play = () => { n++; return new Promise(() => {}); }; const r = host.ask(cmd, () => {});
  await flush(); t.mock.timers.tick(420000); await flush(); t.mock.timers.tick(420000); await flush();
  const x = await r; assert.equal(n, 2); assert.equal(x.stop, false); assert.match(x.error, /did not answer/);
});
test('stopping during a pause ends quietly', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); play = busy(9); const r = host.ask(cmd, () => {}); await flush(); host.cancel(); await flush();
  assert.deepEqual(await r, { tag: 'err', error: '', stop: true });
});
test('deleting a project deletes the lists of its names as well, and nobody else loses one', async () => {
  const project = (id, n) => ({ id, title: id, names: Array.from({ length: n }, (_, i) => ({ id: `${id}${i}`, name: `N${i}` })) });
  assert.equal((await host.load()).mode, 'cloud'); await host.save(project('a', 400)); await host.save(project('b', 10));
  assert.equal(store.size, 6); await host.remove('a', false); assert.deepEqual([...store.keys()].sort(), ['data/users/me/lists/pools/b-0', 'data/users/me/lists/projects/b']);
  await host.save(project('a', 400)); assert.equal((await host.load()).projects.a.names.length, 400);
});
