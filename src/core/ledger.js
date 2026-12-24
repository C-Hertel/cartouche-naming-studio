/** Numbers that stay. Every line of evidence keeps its number for life: lines can be edited, moved or deleted, and no reference ever slides onto a neighbor. */
import { arr, num, obj, range, uniqBy } from './fp.js';
import { plain, similarity } from './names.js';

/** The lists of the brief that hand out numbers. K1 and K2 are fixed: who it is for, and the pressure they are under. */
export const LISTS = { Q: 'quotes', N: 'facts', P: 'products', C: 'competitors', F: 'future' };
const text = x => (typeof x === 'string' ? x : x.text ?? x.name ?? '');
const key = x => plain(text(x)).slice(0, 80);
const count = n => ({ next: n + 1, seq: range(n).map(i => i + 1) });
/** Stored numbers are only trusted when they match the list: right length, whole, no repeats. Anything else is counted afresh. */
export const numbersOf = (x, b) => Object.fromEntries(Object.entries(LISTS).map(([k, list]) => {
  const o = obj(obj(x)[k]), seq = arr(o.seq).map(v => num(v)), n = b[list].length;
  return [k, seq.length === n && seq.every(v => Number.isInteger(v) && v > 0) && uniqBy(seq, v => v).length === n ? { next: Math.max(num(o.next), ...seq.map(v => v + 1), 1), seq } : count(n)];
}));
/** Matches the old list with the new one. Same text keeps its number, an edited line keeps its number, a new line gets the next free one. */
const renumber = ({ next, seq }, before, after) => {
  const open = new Map(); before.forEach((x, i) => open.set(key(x), [...(open.get(key(x)) ?? []), i]));
  const same = after.map(x => { const at = open.get(key(x)); return at?.length ? at.shift() : -1; }), taken = new Set(same), gone = before.map((_, i) => i).filter(i => !taken.has(i)), fresh = after.map((_, i) => i).filter(i => same[i] < 0);
  const one = gone.length === 1 && fresh.length === 1;
  const pairs = fresh.reduce((acc, i) => { const j = gone.find(g => !acc.used.has(g) && (one || similarity(key(before[g]), key(after[i])) >= 0.6)); return j === undefined ? acc : { used: new Set([...acc.used, j]), at: { ...acc.at, [i]: j } }; }, { used: new Set(), at: {} }).at;
  return after.reduce((acc, _, i) => { const j = same[i] >= 0 ? same[i] : pairs[i]; return j === undefined ? { next: acc.next + 1, seq: [...acc.seq, acc.next] } : { ...acc, seq: [...acc.seq, seq[j]] }; }, { next, seq: [] });
};
export const reledger = (old, b) => ({ ...b, no: Object.fromEntries(Object.entries(LISTS).map(([k, list]) => [k, old[list] === b[list] ? old.no[k] : renumber(old.no[k], old[list], b[list])])) });
export const numberAt = (b, k, i) => `${k}${b.no?.[k]?.seq[i] ?? i + 1}`;
