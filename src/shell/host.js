/** The imperative shell: storage, Claude, files, clipboard. The only code that performs effects. Nothing in core imports it. */
import { err, ok } from '../core/fp.js';

const use = name => { const c = window.claude; return c?.use ? c.use(name).catch(() => null) : Promise.resolve(null); };
const within = (ms, p, fallback) => Promise.race([p, new Promise(r => setTimeout(() => r(fallback), ms))]);
const copyOf = a => JSON.parse(JSON.stringify(a));

/* ---- storage: a private space per person in the artifact's database, or this browser ---- */
const KEY = 'cartouche:v1', SIZE = 150;
let db = null, uid = '';
const written = new Map();
const readLocal = () => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}'); } catch { return {}; } };
const writeLocal = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch { return false; } };
const base = list => db.collection(`data/users/${uid}/lists/${list}`);
const docs = snap => (snap.docs ?? []).map(d => copyOf(d.data()));
/** A pool can hold hundreds of names, so names are stored in parts of 150 beside the project. */
const parts = p => Array.from({ length: Math.max(1, Math.ceil(p.names.length / SIZE)) }, (_, i) => ({ id: `${p.id}-${i}`, pid: p.id, i, names: p.names.slice(i * SIZE, i * SIZE + SIZE) }));
const join = (projects, pools) => Object.fromEntries(projects.map(p => [p.id, { ...p, names: pools.filter(x => x.pid === p.id && x.i < (p.parts ?? 99)).sort((a, b) => a.i - b.i).flatMap(x => x.names) }]));

/** Somebody who opens a public link may read the page and not write to it. He works in his browser, and the page tells him how to get a copy. */
let guest = false;
const openCloud = async () => {
  const [d, u] = await Promise.all([use('db'), use('user')]);
  const id = d && u ? await u.id() : null;
  if (!id) return null;
  guest = (await Promise.resolve(u.can?.('data.write')).catch(() => null)) === false;
  if (guest) return null;
  db = d; uid = id;
  const [projects, pools] = await Promise.all([base('projects').get(), base('pools').get()]);
  return { mode: 'cloud', projects: join(docs(projects), docs(pools)) };
};
/** Does the page run inside Claude, or from a folder? */
export const hosted = () => !!window.claude?.use;
export const load = async () => {
  if (window.claude?.use) { try { const cloud = await within(12000, openCloud(), null); if (cloud) return cloud; } catch { /* fall through to this browser */ } }
  db = null;
  return { mode: 'local', guest, projects: readLocal().projects ?? {} };
};
const setDoc = async (list, id, value) => { const text = JSON.stringify(value), key = `${list}/${id}`; if (written.get(key) === text) return; await base(list).doc(id).set(JSON.parse(text)); written.set(key, text); };
export const save = async project => {
  if (!db) { const o = readLocal(); return writeLocal({ ...o, projects: { ...o.projects, [project.id]: project } }) ? ok(null) : err('This browser does not allow saving. Export the project before you close the page.'); }
  try { const ps = parts(project), { names, ...rest } = project; for (const x of ps) await setDoc('pools', x.id, x); await setDoc('projects', project.id, { ...rest, parts: ps.length }); return ok(null); } catch { return err('Could not save. Check your connection, then change something to try again.'); }
};
/** What a person deletes is gone: the project and the lists of its names. */
export const remove = async (id, example) => {
  if (example) return save({ id, gone: true, names: [] });
  if (!db) { const o = readLocal(); writeLocal({ ...o, projects: Object.fromEntries(Object.entries(o.projects ?? {}).filter(([k]) => k !== id)) }); return ok(null); }
  try {
    const lists = docs(await base('pools').get()).filter(x => x.pid === id).map(x => x.id);
    await base('projects').doc(id).delete(); written.delete(`projects/${id}`);
    for (const x of lists) { await base('pools').doc(x).delete(); written.delete(`pools/${x}`); }
    return ok(null);
  } catch { return err('Could not delete. Try again.'); }
};
export const remember = pid => { try { localStorage.setItem(KEY + ':open', pid); } catch { /* a convenience only */ } };
export const remembered = () => { try { return localStorage.getItem(KEY + ':open') ?? ''; } catch { return ''; } };

/* ---- Claude ---- */
let sampler, stopper = new AbortController();
export const hasClaude = async () => { if (sampler === undefined) sampler = window.claude?.use ? await within(20000, use('sample'), null) : null; return !!sampler; };
export const canSearch = async () => { try { return !!(await sampler?.limits?.())?.webSearch; } catch { return false; } };
const explain = e => {
  switch (e?.code) {
    case 'rate_limited': return [e.reason === 'usage_limit' ? 'You have reached your Claude usage limit. Try again when it resets.' : 'Claude is busy with other requests from this app. Wait a minute and run it again.', e.reason === 'usage_limit'];
    case 'not_granted': return ['Claude access was not granted for this app. Allow it and run it again.', true];
    case 'session_expired': return ['Your Claude session expired. Sign in again and run it again.', true];
    case 'sampling_disabled': return ['Claude is not available for this account.', true];
    case 'prompt_too_large': return ['That text is too long for one request. Paste a shorter part.', true];
    case 'aborted': return ['', true];
    default: return [e?.name === 'AbortError' ? '' : e?.message ?? 'Claude did not answer. Run it again.', false];
  }
};
/* Claude answers a few requests at a time. When it is busy, the request waits its turn here, and nobody has to press a button again. */
const PAUSES = [15, 30, 45, 60];
const pause = (s, signal) => new Promise(done => { const t = setTimeout(done, s * 1000); signal.addEventListener('abort', () => { clearTimeout(t); done(); }, { once: true }); });
/* The slowest answer ever measured took under four minutes. What takes seven is lost, gets asked once more, and then reported. */
const LIMIT = 420;
export const ask = async (cmd, onText, onWait = () => {}, tries = 0, again = 0) => {
  const { prompt, tier, stream, web } = cmd, { signal: stop } = stopper, own = new AbortController(), pass = () => own.abort(), { signal } = own;
  stop.addEventListener('abort', pass, { once: true });
  let late = false; const clock = setTimeout(() => { late = true; own.abort(); }, LIMIT * 1000), done = () => { clearTimeout(clock); stop.removeEventListener('abort', pass); };
  try {
    const r = await sampler(prompt, { modelTier: tier, cache: false, signal, ...(web ? { webSearch: true } : {}), ...(stream ? { onText: ({ text }) => onText(text) } : {}) });
    if (r.truncated && !stream) return { tag: 'err', error: 'The answer was cut off. Run it again.', stop: false };
    return ok({ text: r.text, sources: (r.sources ?? []).map(s => s.url) });
  } catch (e) {
    if (late) { if (!again) return ask(cmd, onText, onWait, tries, 1); return { tag: 'err', error: 'Claude did not answer. Run it again.', stop: false }; }
    if (e?.code === 'rate_limited' && e.reason !== 'usage_limit' && tries < PAUSES.length) { done(); onWait(PAUSES[tries]); await pause(PAUSES[tries], stop); return stop.aborted ? { tag: 'err', error: '', stop: true } : ask(cmd, onText, onWait, tries + 1, again); }
    const [error, end] = explain(e); return { tag: 'err', error, stop: end };
  } finally { done(); }
};
export const cancel = () => { stopper.abort(); stopper = new AbortController(); };

/* ---- files, clipboard, desktop ---- */
export const download = async (filename, data) => {
  const d = window.claude?.use ? await use('downloads') : null;
  if (d) { try { await d.save({ filename, data }); return ok('Saved'); } catch (e) { return e?.code === 'declined' ? ok('') : err('The file could not be saved here. Copy the text instead.'); } }
  if (window.claude?.use) return err('Downloads are not available in this view. Copy the text instead.');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data])), download: filename }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return ok('Saved');
};
export const copy = async text => { try { await navigator.clipboard.writeText(text); return ok('Copied'); } catch { return err('Copy is blocked here. Select the text instead.'); } };
