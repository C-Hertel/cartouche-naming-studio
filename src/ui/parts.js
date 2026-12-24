/** Reusable pieces. Each is a function of its arguments; handlers only dispatch messages. */
import { h, icon, s } from './h.js';
import { sound } from '../core/names.js';

/** Regions that redraw while somebody types, so the field itself is never replaced. */
const regions = new Map();
export const resetLive = () => regions.clear();
export const live = (key, draw, tag = 'div', cls = '') => { const el = h(tag, { class: cls || null }); regions.set(key, { el, draw }); return el; };
export const refreshLive = m => regions.forEach(({ el, draw }) => { if (el.isConnected || !el.childNodes.length) el.replaceChildren(...[draw(m)].flat(9).filter(x => x != null && x !== false)); });

export const btn = (label, cls, on, ic, extra = {}) => h('button', { class: 'btn ' + cls, type: 'button', onclick: on, ...extra }, ic ? icon(ic) : null, label);
export const iconBtn = (ic, label, on, extra = {}) => h('button', { class: 'iconbtn', type: 'button', 'aria-label': label, title: label, onclick: on, ...extra }, icon(ic));
/** A button that starts work and shows the work in its own place. */
export const work = (m, key, label, cls, on, ic = 'draw', extra = {}) => (m.busy[key] ? h('span', { class: 'busy', role: 'status' }, h('i', { class: 'spin' }), h('span', null, m.busy[key]), h('time', { class: 'num', 'data-key': key })) : btn(label, cls, on, ic, extra));
export const chip = (label, on, click, ic) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(!!on), onclick: click }, ic ? icon(ic) : null, label);
export const status = (label, tone) => h('span', { class: 'chip ' + (tone || '') }, label);
export const dial = (options, value, pick, label) => h('div', { class: 'dial', role: 'group', 'aria-label': label }, options.map(([v, l]) => h('button', { type: 'button', 'aria-pressed': String(v === value), onclick: () => pick(v) }, l)));
export const tabs = (items, current, pick) => h('div', { class: 'tabs', role: 'tablist' }, items.map(([k, l]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(k === current), onclick: () => pick(k) }, l)));
export const field = (label, { id, value, on, area, hint, max, wide }) => h('label', { class: wide ? 'wide' : null }, label, area ? h('textarea', { id, rows: area, value, placeholder: hint, oninput: e => on(e.target.value) }) : h('input', { id, type: 'text', value, placeholder: hint, maxlength: max, autocomplete: 'off', oninput: e => on(e.target.value) }));
export const head = (title, sub, ...actions) => [h('div', { class: 'head' }, h('h1', null, title), h('span', { class: 'spacer' }), actions), h('p', { class: 'sub' }, sub)];
export const card = (title, ...body) => h('section', { class: 'panel' }, title ? h('h2', null, title) : null, body);
export const empty = (text, action) => h('div', { class: 'panel filled empty' }, h('p', { class: 'lead' }, text), action);

/** The mark: a name in its frame, with the line at the end. Sizes follow the type size. */
export const cart = (name, cls = '', props = {}) => h('span', { class: 'cart ' + cls, style: `--n:${Math.max(3, name.length)}`, ...props }, h('span', null, name));

/** Two axes of sound. The ring is what the brief asks for, the dot is the name. */
export const soundPad = (name, tone, pick) => {
  const p = name ? sound(name) : null, x = v => 12 + v * 0.76, y = v => 88 - v * 0.76;
  return h('div', { class: 'pad' + (pick ? ' can' : '') },
    s('svg', { viewBox: '0 0 100 100', role: 'img', 'aria-label': name ? `${name} sounds ${p.hard} of 100 hard and ${p.large} of 100 large` : 'The sound the brief asks for', onclick: pick ? e => { const r = e.currentTarget.getBoundingClientRect(), c = v => Math.max(0, Math.min(100, Math.round((v - 0.12) / 0.0076))); pick({ hard: c((e.clientX - r.left) / r.width), large: 100 - c((e.clientY - r.top) / r.height) }); } : null },
      s('path', { class: 'pg', d: 'M50 12V88M12 50H88' }), s('rect', { class: 'pb', x: 12, y: 12, width: 76, height: 76, rx: 3 }),
      tone ? s('circle', { class: 'pt', cx: x(tone.hard), cy: y(tone.large), r: 7 }) : null, p ? s('circle', { class: 'pn', cx: x(p.hard), cy: y(p.large), r: 3.4 }) : null),
    h('span', { class: 'p-l' }, 'Soft'), h('span', { class: 'p-r' }, 'Hard'), h('span', { class: 'p-t' }, 'Large'), h('span', { class: 'p-b' }, 'Small'));
};
/** The range between two strengths with every route on it. */
export const spectrum = (a, b, items, pick) => {
  const lanes = items.reduce((acc, it) => { const lane = acc.findIndex(l => l.every(o => Math.abs(o.at - it.at) >= 16)); return lane < 0 ? [...acc, [it]] : acc.map((l, i) => (i === lane ? [...l, it] : l)); }, []);
  return h('div', { class: 'spec', style: `--lanes:${Math.max(1, lanes.length)}` }, h('b', null, a || 'First strength'), h('div', { class: 'spec-line' }, lanes.flatMap((l, i) => l.map(it => h(pick ? 'button' : 'span', { class: 'spec-dot' + (it.on ? ' on' : ''), type: pick ? 'button' : null, style: `left:${4 + it.at * 0.92}%;--lane:${i}`, onclick: pick ? () => pick(it.id) : null, title: it.title }, h('i', null, it.letter), h('span', null, it.title))))), h('b', null, b || 'Second strength'));
};
export const equation = (a, b, c) => h('div', { class: 'eq' }, h('span', null, a || 'Strength one'), h('i', null, '+'), h('span', null, b || 'Strength two'), h('i', null, '='), h('b', null, c || 'The claim'));
export const rows = (list, cls = '') => h('dl', { class: 'facts ' + cls }, list.flatMap(([k, v]) => [h('dt', null, k), h('dd', null, v)]));

/* ---- dialogs and messages ---- */
export const modal = (title, body, actions = [], closed) => {
  const back = document.activeElement;
  const close = () => { document.removeEventListener('keydown', key); ov.remove(); back?.focus?.(); closed?.(); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  const ov = h('div', { class: 'overlay', onclick: e => { if (e.target === ov) close(); } }, h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('h2', null, title), body,
    h('div', { class: 'row end' }, h('button', { class: 'btn', type: 'button', onclick: close }, 'Close'), actions.map(([label, run, cls = 'pri']) => h('button', { class: 'btn ' + cls, type: 'button', onclick: () => { if (run() !== false) close(); } }, label)))));
  document.addEventListener('keydown', key);
  document.body.append(ov);
  (ov.querySelector('textarea,input') ?? ov.querySelector('button'))?.focus();
  return close;
};
export const toast = (text, action) => {
  const box = document.querySelector('#toast'); if (!box || !text) return;
  while (box.children.length > 1) box.firstChild.remove();
  const el = h('div', null, h('span', null, text), action ? h('button', { type: 'button', onclick: () => { el.remove(); action(); } }, 'Undo') : null);
  box.append(el); setTimeout(() => el.remove(), action ? 7000 : 4500);
};
