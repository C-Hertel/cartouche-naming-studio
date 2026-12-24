/** The file of evidence. Everything a name may stand on gets a number: what people said, what the products are, what rivals claim, who buys and what comes next. */
import { groupBy, sortBy, uniqBy } from './fp.js';
import { numberAt } from './ledger.js';
import { plain, similarity } from './names.js';
import { genericWhy } from '../data/generic.js';

/* ---- what kind of line is it ---- */
const SPOKEN = /(^|[^\p{L}])(i|we|you|it|they|he|she|my|our|your|us|me|is|are|was|has|have|need|needs|want|wants|can|cannot|must|should|ich|wir|sie|es|ihr|man|ist|sind|hat|haben|muss|kann|brauchen|nicht)(?=$|[^\p{L}])/iu;
const ENDS = /[.!?\u2026"\u201d\u2019']$/;
/** A date, an address, a list of codes: material nobody said and nothing can stand on. */
const code = t => /^\p{L}+ \d{1,2},? \d{4}$|^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}$|^(https?:|www\.|\/)|(^|\s)\/[a-z0-9]+(-[a-z0-9]+)+/iu.test(t);
const codes = t => (t.match(/\b[A-Z]{1,3}-\d+/g) ?? []).length / t.split(/\s+/).length >= 0.25;
const heading = t => { const w = t.split(/\s+/), long = w.filter(x => x.length > 3), caps = long.filter(x => /^\p{Lu}/u.test(x)).length; return !ENDS.test(t) && ((w.length < 10 && !SPOKEN.test(t)) || (w.length < 14 && long.length > 0 && caps / long.length > 0.6)); };
const label = t => /^[\p{L} ]{2,24}\d*:\s/u.test(t) && !ENDS.test(t) && t.split(/\s+/).length < 9;
/** More than twenty lines at once are a pasted document. Its sentences are facts. Its headings are noise. */
export const isDocument = qs => qs.length > 20;
export const lineKind = (q, qs) => (code(q.text) || code(`${q.text} ${q.who}`) ? 'noise' : !isDocument(qs) ? 'said' : codes(`${q.text} ${q.who}`) || heading(q.text) || label(q.text) ? 'noise' : q.who && q.text.length < 220 ? 'said' : 'fact');
const KIND = { said: 'Said', fact: 'Document', noise: 'Noise' };

const build = b => [
  ...b.quotes.map((q, i) => ({ id: numberAt(b, 'Q', i), kind: KIND[lineKind(q, b.quotes)], text: q.text, from: q.who })),
  ...b.facts.map((t, i) => ({ id: numberAt(b, 'N', i), kind: 'Fact', text: t, from: '' })),
  ...b.products.map((p, i) => ({ id: numberAt(b, 'P', i), kind: 'Product', text: p.name + (p.does ? `: ${p.does}` : ''), from: p.line })),
  ...b.competitors.map((c, i) => ({ id: numberAt(b, 'C', i), kind: 'Rival', text: c.why ? `${c.name}: ${c.why}` : c.name, from: '' })),
  ...[['K1', b.audience], ['K2', b.pressure]].filter(([, t]) => t).map(([id, text]) => ({ id, kind: 'Customer', text, from: '' })),
  ...b.future.map((t, i) => ({ id: numberAt(b, 'F', i), kind: 'Future', text: t, from: '' })),
];
/* a brief never changes in place, so its evidence is worked out once */
const seen = new WeakMap();
const of = b => { if (!seen.has(b)) { const list = build(b); seen.set(b, { list, by: new Map(list.map(e => [e.id, e])) }); } return seen.get(b); };
export const evidence = b => of(b).list;
export const byRef = (b, id) => of(b).by.get(id);
/** Evidence somebody can stand on. */
export const solid = b => evidence(b).filter(e => e.kind !== 'Noise');
/** Numbers in the right form. With a brief, only the ones that exist: a reference to nothing is no reference. */
export const refsOf = (x, b) => uniqBy((Array.isArray(x) ? x.join(' ') : String(x ?? '')).toUpperCase().match(/\b[QNPCKF]\d+\b/g) ?? [], r => r).filter(r => !b || of(b).by.has(r));
export const alive = (refs, b) => refs.filter(r => of(b).by.has(r));
/** Numbers belong next to a text, never inside it. */
const INSIDE = /\s*[([]\s*[QNPCKF]\d+(?:\s*(?:,|;|\/|&|and|und)\s*[QNPCKF]\d+)*\s*[)\]]/g;
export const prose = s => String(s ?? '').replace(INSIDE, '').replace(/ +([.,;:])/g, '$1').trim();
export const inside = s => refsOf((String(s ?? '').match(INSIDE) ?? []).join(' '), null);
/* a line says 3, a name says Three */
const COUNT = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], ZAHL = ['null', 'eins', 'zwei', 'drei', 'vier', 'f\u00fcnf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zw\u00f6lf'];
const counted = w => COUNT[/^\d{1,2}$/.test(w) ? Number(w) : ZAHL.indexOf(w)] ?? w;
const token = s => new Set(words(String(s).toLowerCase()).map(counted).filter(w => w.length > 2 && !STOP.has(w)).map(stem));
/** Whether a line speaks of the same thing as a hint. */
export const touches = (text, hint) => { const want = token(hint); return [...token(text)].some(w => want.has(w)); };
/** The one sentence of a long line that carries the link. */
export const excerpt = (text, hint, max = 220) => {
  const parts = text.match(/[^.!?]+(?:[.!?](?=\s|$)|$)/g)?.map(t => t.trim()).filter(Boolean) ?? [text], want = token(hint), no = t => /\b(not|never|nicht|kein\w*)\b/i.test(t), best = sortBy(parts, t => -[...token(t)].filter(w => want.has(w)).length + (no(t) && !no(String(hint)) ? 1.5 : 0))[0] ?? text;
  return best.length > max ? `${best.slice(0, max).replace(/\s+\S*$/, '')} \u2026` : best;
};

const words = s => String(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const stem = w => { const s = plain(w); return s.length > 6 ? s.slice(0, 6) : s; };
/** Which of our own words the rivals use as well. A word they share describes the category and cannot carry a name. */
/** Lamp and lamps, fresh and freshly, sensor and sensors: one word in two forms. Toolbox is another word than tool. */
const oneWord = (x, y) => { const [a, b] = [plain(x), plain(y)].sort((p, q) => p.length - q.length); return a.length > 2 && (stem(a) === stem(b) || (a.length > 3 && b.length - a.length < 3 && b.startsWith(a))); };
export const sameness = b => {
  const said = b.competitors.map((c, i) => ({ id: numberAt(b, 'C', i), words: words(`${c.name} ${c.why}`) }));
  return b.words.map(w => ({ word: w, rivals: said.filter(c => words(w).some(x => c.words.some(y => oneWord(x, y)))).map(c => c.id) }));
};

const LANGUAGE = /^(tion|tions|ment|ments|ness|able|ical|ings?|sing|ring|ting|ence|ance|sion|ture|ware|lity|ator|ation|system|systems|sensor|sensors|device|devices|product|products|station|unit|units)$/;
const shared = (tokens, cut) => {
  const at = tokens.flatMap(t => [4, 5, 6, 7, 8, 9].filter(n => t.s.length >= n).map(n => ({ part: cut(t.s, n), t })));
  const sets = Object.entries(groupBy(at, x => x.part)).map(([part, xs]) => ({ part, in: uniqBy(xs.map(x => x.t), t => t.s) })).filter(x => x.in.length > 1 && !LANGUAGE.test(x.part));
  const key = x => x.in.map(t => t.s).sort().join();
  return Object.values(groupBy(sets, key)).map(xs => sortBy(xs, x => -x.part.length)[0]);
};
/** Drops the linking vowel in front of an ending: heli-o-graph shares "graph". */
const unlink = part => (part.length > 5 && /^[aeiou][^aeiou]/.test(part) ? part.slice(1) : part);
/** Word parts that several product names already share, such as "step" in stepladder and doorstep. The strongest names are often lying in the catalogue. */
export const inCatalogue = b => {
  const tokens = uniqBy(b.products.flatMap((p, i) => words(p.name).map(w => ({ s: plain(w), word: w, ref: numberAt(b, 'P', i) })).filter(t => t.s.length > 3 && /^[a-z]+$/.test(t.s))), t => t.s + t.ref);
  const all = sortBy([...shared(tokens, (s, n) => s.slice(-n)).map(x => ({ ...x, part: unlink(x.part), kind: 'ending' })), ...shared(tokens, (s, n) => s.slice(0, n)).map(x => ({ ...x, kind: 'opening' }))], x => -x.in.length, x => -x.part.length);
  const kept = all.reduce((acc, x) => (acc.some(a => (x.part.includes(a.part) || a.part.includes(x.part)) && x.in.every(t => a.in.some(u => u.s === t.s))) ? acc : [...acc, x]), []);
  return kept.slice(0, 4).map(x => ({ part: x.part, kind: x.kind, in: uniqBy(x.in.map(t => t.word), w => plain(w)), refs: uniqBy(x.in.map(t => t.ref), r => r) }));
};
export const STOP = new Set('about after again also always because been before being both could does done each else even ever every from gets give have having into just know like made make makes many more most much must need needs only other over people really same should show some such take than that their them then there these they thing things this those through used uses using very want wants well were what when where which while will with without work works would your yours unsere eine einen einer nicht auch oder aber wird werden sind haben ihre mit und der die das für von auf ist'.split(' '));
/** Words that come back in different places: said by several people or used for several products. */
export const comingBack = b => {
  const lines = solid(b).filter(e => 'QNPK'.includes(e.id[0])), hits = lines.flatMap(e => uniqBy(words(e.text).filter(w => plain(w).length > 4 && !STOP.has(w.toLowerCase())).map(w => ({ k: stem(w), w: w.toLowerCase(), id: e.id })), x => x.k));
  return sortBy(Object.values(groupBy(hits, x => x.k)).filter(xs => xs.length > 1 && xs.length <= Math.max(6, lines.length / 6)), xs => -xs.length).slice(0, 8).map(xs => ({ word: sortBy(xs, x => x.w.length)[0].w, refs: xs.map(x => x.id) }));
};

/** Why a generated name never reaches the pool, or an empty string. */
export const sieve = (n, p) => !refsOf(n.refs, p.brief).some(r => byRef(p.brief, r).kind !== 'Noise') ? 'nolink'
  : p.obvious.some(o => similarity(o, n.name) >= 0.9) ? 'obvious'
    : genericWhy(plain(n.name)) ? 'generic' : '';
/** Everything a project points at, so that nothing in use is ever tidied away. */
export const inUse = p => new Set([p.reason.refs.about, p.reason.refs.a, p.reason.refs.b, ...p.reason.units.map(u => u.refs), ...p.routes.map(r => r.refs), ...p.names.map(n => n.refs)].flat());
/** For the prompts. A long document is cut line by line, so the evidence stays readable. */
export const evidenceText = b => solid(b).map(e => `${e.id} (${e.kind.toLowerCase()}${e.from ? `, ${e.from}` : ''}): ${e.text.length > 420 ? `${e.text.slice(0, 420)} \u2026` : e.text}`).join('\n');
