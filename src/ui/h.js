/** Builds DOM nodes from data. Text always goes in as text nodes, never as markup. */
import { ICONS } from './icons.js';
const flat = k => (Array.isArray(k) ? k.flatMap(flat) : k == null || k === false || k === true ? [] : [typeof k === 'number' ? String(k) : k]);
const fill = (e, props, kids) => {
  const entries = Object.entries(props ?? {}).filter(([, v]) => v != null && v !== false);
  entries.filter(([k]) => k !== 'value').forEach(([k, v]) => {
    if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else if (k === 'checked' || k === 'disabled') e[k] = !!v;
    else e.setAttribute(k, v === true ? '' : String(v));
  });
  e.append(...kids.flatMap(flat));
  const value = entries.find(([k]) => k === 'value');
  if (value) e.value = String(value[1]);
  return e;
};
export const h = (tag, props, ...kids) => fill(document.createElement(tag), props, kids);
export const s = (tag, props, ...kids) => fill(document.createElementNS('http://www.w3.org/2000/svg', tag), props, kids);
export const $ = (sel, root = document) => root.querySelector(sel);
export const icon = name => s('svg', { class: 'ms', viewBox: '0 -960 960 960', 'aria-hidden': 'true' }, s('path', { d: ICONS[name] ?? '' }));
