/** Runtime. Holds the one mutable cell (the current model), feeds messages to the pure update, runs the commands it returns, and draws. */
import { init, update, VIEWS, STAGE_VIEWS } from './core/update.js';
import { slides, slug } from './core/reveal.js';
import { EXAMPLES } from './data/example.js';
import * as host from './shell/host.js';
import { $, h } from './ui/h.js';
import { buildChrome } from './ui/chrome.js';
import { modal, refreshLive, resetLive, toast } from './ui/parts.js';
import { check, home, method } from './ui/views.js';
import { brief, reasoning, routes } from './ui/think.js';
import { proof } from './ui/prove.js';
import { clearanceView, names, reveal, roomView } from './ui/stages.js';
import { deckHtml, present } from './ui/deck.js';

const PAGES = { home, check, method, brief, reasoning, routes, names, proof, room: roomView, clearance: clearanceView, reveal };
let model = init, lastPage = '', lastName = '', stage = null, sync = () => {};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const env = () => ({ now: Date.now(), ids: Array.from({ length: 90 }, uid) });
const viewOf = hash => { const v = hash.replace(/^#/, ''); return VIEWS.includes(v) ? v : 'home'; };

/* Redraws keep the focus, the caret and the scroll position. */
const draw = () => {
  const main = $('#main');
  if (model.mode === 'loading') { main.replaceChildren(h('div', null, h('div', { class: 'progress', role: 'status', 'aria-label': 'Opening your projects' }))); return; }
  const page = `${model.ui.view}|${model.ui.pid}`, fresh = page !== lastPage, a = document.activeElement, id = a?.id, caret = a && 'selectionStart' in a ? [a.selectionStart, a.selectionEnd] : null, y = window.scrollY;
  lastPage = page;
  resetLive();
  const at = model.ui.view, body = h('div', { class: 'v-' + at }, PAGES[STAGE_VIEWS.includes(at) && !model.projects[model.ui.pid] ? 'home' : at](model, dispatch));
  main.replaceChildren(body);
  refreshLive(model);
  tick();
  if (fresh) { window.scrollTo(0, 0); main.classList.add('enter'); setTimeout(() => main.classList.remove('enter'), 900); }
  else { window.scrollTo(0, y); const next = id && document.getElementById(id); if (next && next !== document.activeElement) { next.focus({ preventScroll: true }); if (caret && caret[0] != null) try { next.setSelectionRange(...caret); } catch { /* not a text field */ } } }
  if (model.ui.nameId && model.ui.nameId !== lastName && innerWidth < 1200) $('.detail')?.scrollIntoView({ block: 'start' });
  lastName = model.ui.nameId;
  sync(model);
};
let queued = false;
const drawSoon = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } };

const saves = new Map();
const saveSoon = project => { clearTimeout(saves.get(project.id)); saves.set(project.id, setTimeout(() => { saves.delete(project.id); const p = model.projects[project.id]; if (p) host.save(p).then(r => { if (r.tag === 'err') toast(r.error); }); }, 900)); };
const flush = () => [...saves.keys()].forEach(id => { clearTimeout(saves.get(id)); saves.delete(id); const p = model.projects[id]; if (p) host.save(p); });

/* Without Claude every step still works: copy the prompt, paste the answer. Prompts wait in line, one dialog at a time. */
const line = [];
let open = false;
const byHand = () => {
  if (open || !line.length) return;
  open = true;
  const cmd = line.shift(); let used = false;
  modal('Ask Claude yourself', h('div', { class: 'col' }, h('p', null, 'Claude cannot be reached from this page. Copy the prompt into a chat, then paste the answer here.'), h('label', null, 'Prompt', h('textarea', { rows: 5, readonly: true, value: cmd.prompt })), h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => host.copy(cmd.prompt).then(r => toast(r.tag === 'ok' ? 'Prompt copied' : r.error)) }, 'Copy the prompt')), h('label', null, 'Answer', h('textarea', { id: 'answer', rows: 6 }))),
    [['Use this answer', () => { const text = $('#answer').value.trim(); if (!text) return false; used = true; dispatch({ type: 'Answered', key: cmd.key, pid: cmd.pid, text, sources: [] }); }]],
    () => { open = false; if (!used) { line.length = 0; dispatch({ type: 'Failed', key: cmd.key, pid: cmd.pid, error: '', stop: true }); } byHand(); });
};

/* A clock beside every waiting line, so nobody wonders whether something still happens. */
const since = new Map();
const tick = () => document.querySelectorAll('time[data-key]').forEach(t => { const s = since.get(t.dataset.key), n = s ? Math.floor((Date.now() - s) / 1000) : 0; t.textContent = n ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : ''; });
setInterval(tick, 1000);
const run = cmd => {
  switch (cmd.type) {
    case 'Save': return saveSoon(cmd.project);
    case 'Remove': return host.remove(cmd.id, cmd.example).then(r => { if (r.tag === 'err') toast(r.error); });
    case 'Remember': return host.remember(cmd.pid);
    case 'Hash': if (viewOf(location.hash) !== cmd.view) history.replaceState(null, '', '#' + cmd.view); return undefined;
    case 'Focus': return setTimeout(() => { const el = document.getElementById(cmd.field); el?.scrollIntoView({ block: 'center' }); el?.focus({ preventScroll: true }); }, 120);
    case 'Toast': return toast(cmd.text, cmd.undo ? () => dispatch(cmd.undo) : null);
    case 'RunDone': return model.auto ? undefined : toast(cmd.kind === 'cold' ? 'The strangers have heard the names' : cmd.kind === 'generate' ? `${cmd.got} new names in the pool` : `${cmd.got} names scored`);
    case 'Cancel': line.length = 0; return host.cancel();
    case 'Ask': {
      if (model.ai !== 'yes') return host.hasClaude().then(on => { if (on) { dispatch({ type: 'Ai', on: true }); run(cmd); } else { line.push(cmd); byHand(); } });
      let last = 0;
      since.set(cmd.key, Date.now());
      return host.ask(cmd, text => { const now = performance.now(); if (now - last > 400 && text.includes('|')) { last = now; dispatch({ type: 'Streamed', key: cmd.key, pid: cmd.pid, text }); } }, s => toast(`Claude is busy. The next try starts by itself in ${s} seconds`))
        .then(r => dispatch(r.tag === 'ok' ? { type: 'Answered', key: cmd.key, pid: cmd.pid, text: r.value.text, sources: r.value.sources } : { type: 'Failed', key: cmd.key, pid: cmd.pid, error: r.error, stop: r.stop }));
    }
    default: return undefined;
  }
};
const said = r => toast(r.tag === 'ok' ? r.value : r.error);
/* Three messages end in the browser and never touch the model. */
const outside = msg => {
  if (msg.type === 'CopyText') return host.copy(msg.text).then(said);
  if (msg.type === 'File') return host.download(msg.name, msg.data).then(said);
  if (msg.type === 'DeckFile') { const p = model.projects[model.ui.pid], sheet = [...document.styleSheets].find(x => x.href?.endsWith('styles/deck.css')); return host.download(`${slug(p.title)}-reveal.html`, deckHtml(p.title, slides(p), [...(sheet?.cssRules ?? [])].map(r => r.cssText).join('\n'), p.brief.lang)).then(said); }
  return null;
};
export function dispatch(msg) {
  if (outside(msg)) return;
  const [next, cmds] = update(model, msg, env());
  const same = next === model;
  model = next;
  cmds.forEach(run);
  if (model.ui.slide >= 0 && !stage) stage = present(slides(model.projects[model.ui.pid]), model.ui.slide, () => { stage = null; dispatch({ type: 'Slide', value: -1 }); });
  if (msg.type === 'Answered' || msg.type === 'Failed') since.delete(msg.key);
  if (msg.quiet) { refreshLive(model); sync(model); } else if (!same) drawSoon();
}

sync = buildChrome($('#chrome'), () => model, dispatch);
model = { ...init, ui: { ...init.ui, view: viewOf(location.hash) } };
draw();
sync(model);
addEventListener('hashchange', () => { const v = viewOf(location.hash); if (v !== model.ui.view) dispatch({ type: 'Go', view: v }); });
addEventListener('keydown', e => {
  if (e.defaultPrevented || e.target.closest?.('input,textarea,select,.overlay,#stage') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'G' && e.shiftKey) document.documentElement.classList.toggle('showgrid');
  else if (e.key === '/') { e.preventDefault(); $('#q').focus(); }
  else if (model.ui.view === 'room' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) dispatch({ type: 'At', value: model.ui.at + (e.key === 'ArrowRight' ? 1 : -1) });
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
addEventListener('pagehide', flush);
host.load().then(({ mode, projects, guest }) => dispatch({ type: 'Loaded', mode, projects, guest, hosted: host.hosted(), pid: host.remembered(), examples: EXAMPLES }));
host.hasClaude().then(on => dispatch({ type: 'Ai', on }));
