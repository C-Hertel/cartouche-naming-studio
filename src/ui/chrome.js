/** The application frame, built once and synced to the model. */
import { STAGES } from '../data/method.js';
import { health } from '../core/health.js';
import { progress } from '../core/project.js';
import { visitor } from '../core/update.js';
import { $, h, icon } from './h.js';
import { chip } from './parts.js';

export const buildChrome = (root, model, d) => {
  const shut = () => drawer.classList.remove('open');
  const item = (view, label, ic, stage) => h('a', { class: 'nav-i' + (stage ? ' stage' : ''), href: '#' + view, 'data-view': view, onclick: e => { e.preventDefault(); shut(); d({ type: 'Go', view }); } }, icon(ic), h('span', { class: 'l' }, label), stage ? h('span', { class: 'tick', hidden: true }, icon('check'), icon('link_off')) : null);
  const fab = id => h('button', { class: 'fab', id, type: 'button', 'aria-label': 'New name', onclick: () => { shut(); d({ type: 'New' }); } }, icon('add'), h('span', null, 'New name'));
  const drawer = h('nav', { id: 'drawer', 'aria-label': 'Main' }, h('a', { class: 'brand', href: '#home', onclick: e => { e.preventDefault(); shut(); d({ type: 'Go', view: 'home' }); } }, h('i', { class: 'mk' }), h('span', null, 'Cartouche')), fab('dfab'),
    item('home', 'Projects', 'home'), h('div', { class: 'nav-h', id: 'pname' }), STAGES.map(st => item(st.id, st.label, st.icon, true)), h('div', { class: 'nav-h' }, 'Library'), item('method', 'Method', 'menu_book'),
    h('a', { class: 'by', href: 'https://christianhertel.com', target: '_blank', rel: 'noopener' }, 'Christian Hertel'));
  const q = h('input', { type: 'search', id: 'q', 'aria-label': 'Check a name', placeholder: 'Check any name', enterkeyhint: 'go', autocomplete: 'off', onkeydown: e => { const v = q.value.trim(); if (e.key === 'Enter' && v) { d({ type: 'Check', name: v }); q.value = ''; q.blur(); } } });
  const mode = h('span', { class: 'chip', id: 'mode' }, 'Loading'), ai = h('span', { class: 'chip', id: 'auto' }, '');
  root.replaceChildren(drawer, h('div', { id: 'scrim', onclick: shut }), h('div', { id: 'content' }, h('header', { class: 'top' }, h('div', { class: 'search' }, icon('search'), q), ai, mode), h('main', { id: 'main', tabindex: '-1' })),
    h('nav', { id: 'bbar', 'aria-label': 'Main' }, item('home', 'Projects', 'home'), item('names', 'Names', 'text_fields'), item('proof', 'Proof', 'gavel'), item('room', 'Room', 'groups'), item('method', 'Method', 'menu_book'), h('button', { class: 'nav-i', type: 'button', onclick: () => drawer.classList.add('open') }, icon('menu'), h('span', { class: 'l' }, 'More'))), fab('mfab'));
  return m => {
    const p = m.projects[m.ui.pid], done = p ? progress(p) : {}, open = new Set(p ? health(p).filter(x => x.level === 'stop').map(x => x.stage) : []);
    root.querySelectorAll('.nav-i[data-view]').forEach(a => { if (a.dataset.view === m.ui.view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); if (a.classList.contains('stage')) { a.hidden = !p; const t = $('.tick', a), bad = open.has(a.dataset.view); t.hidden = !done[a.dataset.view] && !bad; t.classList.toggle('bad', bad); t.title = bad ? 'Something here is not connected' : ''; } });
    root.querySelectorAll('#bbar [data-view=names],#bbar [data-view=proof],#bbar [data-view=room]').forEach(a => { a.hidden = !p; }); $('#bbar [data-view=method]').hidden = !!p;
    $('#pname').hidden = !p; $('#pname').textContent = p ? p.title : '';
    mode.textContent = visitor(m) ? 'Public page' : m.mode === 'cloud' ? 'Private workspace' : m.mode === 'local' ? 'This browser only' : 'Loading';
    ai.textContent = m.ai === 'yes' ? 'Claude ready' : m.ai === 'no' ? 'Copy and paste mode' : 'Looking for Claude';
    ai.title = m.ai === 'no' ? 'Claude cannot be reached from this page. Every step gives you the prompt to copy and takes the answer back.' : '';
  };
};
