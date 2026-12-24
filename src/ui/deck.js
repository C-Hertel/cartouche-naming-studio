/** Slides as DOM. The same function draws the thumbnails, the presentation and the exported file. */
import { h } from './h.js';
import { lift } from './common.js';
import { cart, spectrum } from './parts.js';

const DARK = new Set(['cover', 'name', 'divider', 'close', 'count', 'about']);
const paint = x => {
  switch (x.kind) {
    case 'cover': return [h('h2', { class: 'd1' }, x.title), x.sub ? h('p', { class: 'd-sub' }, x.sub) : null];
    case 'quote': return [h('blockquote', { class: 'd2' }, `\u201c${x.text}\u201d`), h('p', { class: 'd-who' }, x.who ? h('span', null, x.who) : null, (x.marks ?? []).map(k => h('b', null, k)))];
    case 'words': return [h('h2', { class: 'd3' }, x.title), h('div', { class: 'd-words' }, x.items.map(i => h('span', { class: i.off ? 'off' : null }, i.text))), x.notes?.length ? h('div', { class: 'd-notes' }, x.notes.map(i => h('span', null, i.title))) : null, x.foot ? h('p', { class: 'd-body' }, x.foot) : null];
    case 'about': return [h('p', { class: 'd-lead' }, x.lead), h('h2', { class: 'd0' }, `${x.text}.`), x.items.length ? h('div', { class: 'd-notes' }, x.items.map(i => h('span', null, i))) : null];
    case 'strengths': return [h('h2', { class: 'd3' }, x.title), h('div', { class: 'd-two' }, [x.a, x.b].map(i => h('div', null, h('b', null, i.name), h('p', null, i.promise), i.risk ? h('p', { class: 'risk' }, i.risk) : null))), x.text ? h('p', { class: 'd-body' }, x.text) : null];
    case 'count': return [h('div', { class: 'd-count' }, ['3', '2', '1'].map(n => h('span', null, n)))];
    case 'dictionary': return [h('h2', { class: 'd3' }, x.name), h('dl', { class: 'd-dict' }, x.items.map(i => [h('dt', null, i.as), h('dd', null, i.text)])), x.foot ? h('p', { class: 'd-lead' }, `${x.foot}.`) : null];
    case 'said': return [h('h2', { class: 'd3' }, x.title), h('div', { class: 'd-said' }, x.items.map(i => h('p', null, i))), x.foot ? h('p', { class: 'd-body' }, x.foot) : null];
    case 'ad': return [x.lead ? h('p', { class: 'd-lead' }, x.lead) : null, h('p', { class: 'd-head' }, x.head), x.text ? h('p', { class: 'd-body' }, x.text) : null, h('div', { class: 'd-sign' }, cart(x.name))];
    case 'against': return [h('h2', { class: 'd3' }, x.title), h('div', { class: x.items.length < 3 ? 'd-against two' : 'd-against' }, x.items.map(i => h('div', null, h('b', null, i.says), h('p', null, i.answer))))];
    case 'line': return [h('p', { class: 'd-lead' }, x.lead), x.marked?.length ? h('div', { class: 'd-marked' }, x.marked.map(w => h('span', null, lift(w, x.part)))) : null, h('p', { class: 'd2' }, x.text)];
    case 'equation': return [h('div', { class: 'd-eq' }, h('span', null, x.a), h('i', null, '+'), h('span', null, x.b)), h('div', { class: 'd-eq sum' }, h('i', null, '='), h('b', null, x.c || '\u2026'))];
    case 'case': case 'reasons': return [h('h2', { class: 'd3' }, x.title), h('div', { class: 'd-six' }, x.items.slice(0, 6).map(i => h('div', null, h('b', null, i.title), h('p', null, i.text))))];
    case 'spectrum': return [h('h2', { class: 'd3' }, x.stem ? `${x.stem} \u2026` : x.title), spectrum(x.a, x.b, x.items), h('div', { class: 'd-ends' }, x.items.slice(0, 6).map(i => h('div', { class: i.on ? 'on' : null }, h('i', null, i.letter), h('span', null, i.ending || i.title))))];
    case 'argument': return [h('p', { class: 'd-lead' }, x.letter ? h('i', { class: 'd-letter' }, x.letter) : null, x.title, x.note ? h('span', { class: 'd-tag' }, x.note) : null), h('p', { class: 'd2' }, x.sentence ? x.sentence.replace(/[.\s]+$/, '') + '.' : x.title), h('p', { class: 'd-body' }, x.text)];
    case 'name': return [cart(x.name, 'giant'), x.claim ? h('p', { class: 'd-claim' }, x.claim) : null];
    case 'options': return [h('p', { class: 'd-lead' }, x.name), x.claim ? h('p', { class: 'd2' }, x.claim) : null, x.alts.length ? h('div', { class: 'd-alts' }, h('i', null, x.or), x.alts.map(a => cart(a))) : null, h('div', { class: 'd-foot' }, x.runs?.length > 1 ? h('p', null, x.runs.slice(1).map(r => h('span', null, r))) : null, x.against ? h('p', { class: 'risk' }, `${x.objection}${x.against}`) : null)];
    case 'others': return [h('h2', { class: 'd3' }, x.title), h('div', { class: x.items.length > 4 ? 'd-others three' : 'd-others' }, x.items.map(i => h('div', null, cart(i.name), h('p', null, `${i.sentence}.`), h('p', { class: 'risk' }, i.against))))];
    case 'source': return [h('p', { class: 'd-lead' }, x.title), h('div', { class: 'd-source' }, x.items.map(i => h('div', null, h('p', { class: x.items.length > 1 ? 'd3' : 'd2' }, i.text), i.from ? h('p', { class: 'd-who' }, i.from) : null)))];
    case 'divider': return [h('h2', { class: 'd1' }, x.title)];
    case 'system': return [h('h2', { class: 'd3' }, x.title), h('div', { class: 'd-sys' }, x.items.map(i => h('div', { class: i.later ? 'later' : null }, h('span', null, i.line), h('b', null, i.name))))];
    case 'status': return [h('h2', { class: 'd3' }, x.title), h('div', { class: 'd-sys' }, x.items.map(i => h('div', { class: i.done ? 'on' : null }, h('span', null, i.label), h('b', null, i.value))))];
    default: return [h('h2', { class: 'd1' }, x.title), x.sub ? h('p', { class: 'd-sub' }, x.sub) : null];
  }
};
export const slideNode = x => h('div', { class: `slide k-${x.kind}${DARK.has(x.kind) ? ' dark' : ''}` }, h('div', { class: 's-in' }, paint(x)));

/** Full screen presentation. Arrow keys, space, Escape. */
export const present = (list, start, onClose) => {
  const back = document.activeElement, stage = h('div', { id: 'stage', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Presentation' }), count = h('span', { class: 's-n' });
  const show = n => { at = Math.max(0, Math.min(list.length - 1, n)); const node = slideNode(list[at]); node.classList.add('live'); view.replaceChildren(node); count.textContent = `${at + 1} / ${list.length}`; stage.classList.toggle('dark', DARK.has(list[at].kind)); };
  const close = () => { document.removeEventListener('keydown', key, true); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); stage.remove(); back?.focus?.(); onClose(at); };
  const key = e => { const step = { ArrowRight: 1, ArrowDown: 1, ' ': 1, PageDown: 1, Enter: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (e.key === 'Escape') { e.preventDefault(); close(); } else if (step && !(e.target.closest?.('.s-bar') && (e.key === 'Enter' || e.key === ' '))) { e.preventDefault(); show(at + step); } };
  const full = () => (document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.())?.catch?.(() => {});
  const b = (label, on, text) => h('button', { type: 'button', 'aria-label': label, onclick: on }, text);
  let at = start;
  const view = h('div', { class: 's-view', tabindex: '-1', onclick: () => show(at + 1) });
  stage.append(view, h('div', { class: 's-bar' }, b('Previous slide', () => show(at - 1), '\u2190'), count, b('Next slide', () => show(at + 1), '\u2192'), b('Full screen', full, 'Full screen'), b('Close the presentation', close, 'Close')));
  document.addEventListener('keydown', key, true); document.body.append(stage); show(start); view.focus();
  return close;
};

/** One file that opens anywhere: the slides, their styles and a few lines of script. */
export const deckHtml = (title, list, css, lang = 'en') => {
  const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const body = list.map(x => slideNode(x).outerHTML).join('\n');
  return `<!DOCTYPE html>\n<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${css}\nbody{margin:0;background:#14110f}.slide{display:none;height:100vh}.slide.here{display:grid}@media print{@page{size:297mm 167mm;margin:0}.slide{display:grid;height:167mm;break-after:page}}</style></head><body>\n${body}\n<script>{const s=[...document.querySelectorAll('.slide')];let i=0;const go=n=>{i=Math.max(0,Math.min(s.length-1,n));s.forEach((e,k)=>e.classList.toggle('here',k===i))};go(0);addEventListener('keydown',e=>{if(['ArrowRight',' ','PageDown'].includes(e.key))go(i+1);if(['ArrowLeft','PageUp'].includes(e.key))go(i-1)});addEventListener('click',()=>go(i+1))}</script></body></html>`;
};

