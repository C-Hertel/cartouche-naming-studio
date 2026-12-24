/** The proof. A name leaves the list and goes into the world: the catalogue, a phone call, a sentence at a trade fair. */
import { obj, arr, oneOf, str, uniqBy } from './fp.js';
import { prose } from './evidence.js';
import { numberAt } from './ledger.js';
import { plain, syllables } from './names.js';
import { FORMS } from '../data/method.js';
import { speech } from '../data/speech.js';

const an = w => (/^[aeiou]/i.test(w) ? 'an' : 'a'), SLOT = /_{2,}/;
/** Puts a name into a sentence with a slot and mends the article. */
export const put = (t, name) => t.replace(/\b([Aa])n? _{2,}/g, (_, a) => `${a === 'A' ? an(name).replace('a', 'A') : an(name)} ${name}`).replace(/_{2,}/g, name);
export const hasSlot = t => SLOT.test(t);
const short = s => s.length > 0 && s.length <= 24 && s.split(/\s+/).length < 4;
/** The languages a name gets tested in: the one the room speaks, then every market we have sentences for. */
export const spokenIn = b => uniqBy([b.lang, ...['en', 'de'].filter(l => b.markets.includes(l))], l => l);
/** Real sentences. The ones from the brief win: they come from the customer's own day. Without them, the sentences follow from what people get. Keys stay stable, so a verdict survives a change elsewhere. */
export const sentences = (name, p) => {
  const b = p.brief, own = b.uses.filter(hasSlot), forms = b.forms.length ? b.forms : b.kind === 'company' || b.kind === 'merger' ? ['company'] : ['device'], claim = b.claim.replace(/[.\s]+$/, '');
  const base = own.length ? own.map(t => ({ key: `u:${plain(t).slice(0, 40)}`, where: 'Your sentence', text: put(t, name) })) : spokenIn(b).flatMap(lang => FORMS.filter(f => forms.includes(f.id)).flatMap(f => f.uses.map(([key, where, t], i) => (lang === 'de' ? { key: `de-${key}`, lang, where, text: put(f.de[i][1], name) } : { key, lang, where, text: put(t, name) }))));
  const firm = b.kind === 'company' || b.kind === 'merger', de = b.lang === 'de';
  return [
    ...base,
    ...(firm ? own.length ? [] : [{ key: 'is', where: 'The introduction', text: de ? `Wir hei\u00dfen jetzt ${name}.` : `We are called ${name} now.` }] : short(b.thing) ? [{ key: 'is', where: 'The introduction', text: de ? `Und das hier hei\u00dft ${name}.` : `Our new ${b.thing} is called ${name}.` }] : []),
    ...(claim ? [{ key: 'claim', where: 'On the page', text: `${name}. ${claim}.` }] : []),
    ...[...b.carries, ...b.future].filter(short).slice(0, 6).map(l => ({ key: `line:${plain(l)}`, where: b.carries.includes(l) ? 'Today' : 'Tomorrow', text: `${name} ${l}` })),
  ];
};
/** The name on every product. inside: the product already carries the word. */
export const catalogue = (name, p) => p.brief.products.map((x, i) => ({ ref: numberAt(p.brief, 'P', i), product: x.name, reads: [name, x.line, x.name].filter(Boolean).join(' '), inside: plain(name).length > 2 && plain(x.name).includes(plain(name)) }));
/** What the letters do before anybody knows the meaning. */
export const letters = (name, lang = 'en') => {
  const t = speech(lang).letters, s = plain(name).toUpperCase(), n = s.length, off = [...s].filter((c, i) => c !== s[n - 1 - i]).length / 2, vowel = c => 'AEIOUY'.includes(c);
  const turns = n > 2 && [...s].every((c, i) => !i || vowel(c) !== vowel(s[i - 1])), twice = uniqBy([...s].filter((c, i) => s.indexOf(c) !== i), c => c);
  return [
    t.count(n, syllables(name)),
    ...(n > 3 && off === 0 ? [t.same] : n > 3 && off <= 1 ? [t.almost] : []),
    ...(turns ? [t.turns] : []),
    ...(n > 3 && [...s].every(c => 'AEFHIKLMNTVWXYZ'.includes(c)) ? [t.straight] : []),
    ...(n > 3 && [...s].every(c => 'AHIMOTUVWXY'.includes(c)) ? [t.mirror] : []),
    ...(twice.length ? [t.twice(twice.slice(0, 2))] : []),
  ];
};
const text = v => prose(str(v));
export const proofOf = x => {
  const p = obj(x), marks = obj(p.marks);
  return { on: str(p.on), marks: Object.fromEntries(Object.entries(marks).filter(([, v]) => v === 'holds' || v === 'breaks')), meanings: arr(p.meanings).map(m => ({ as: str(obj(m).as), text: text(obj(m).text) })).filter(m => m.text).slice(0, 6), already: text(p.already), contains: text(p.contains), ads: arr(p.ads).map(a => (typeof a === 'string' ? { head: text(a), body: '' } : { head: text(obj(a).head), body: text(obj(a).body) })).filter(a => a.head).slice(0, 4), lines: arr(p.lines).map(text).filter(Boolean).slice(0, 8), doubts: arr(p.doubts).map(d => ({ says: text(obj(d).says), answer: text(obj(d).answer) })).filter(d => d.says).slice(0, 5) };
};
/** The rule for using a name whose sentences broke: a form that works, the repaired sentences, or the honest advice to let it go. */
export const usageOf = x => { const u = obj(x); return str(u.cause) || str(u.rule) ? { cause: text(u.cause), rule: text(u.rule), form: str(u.form).trim(), verdict: oneOf(['use', 'drop'], 'use')(u.verdict), lines: arr(u.lines).map(text).filter(Boolean).slice(0, 8), instead: arr(u.instead).map(i => ({ name: str(obj(i).name), why: text(obj(i).why) })).filter(i => i.name).slice(0, 4) } : null; };
/** Every sentence a name has to live in: from the brief, from the paper, and the repaired ones. */
export const allSentences = (n, p) => [...sentences(n.name, p), ...n.proof.lines.map((t, i) => ({ key: `own:${i}`, where: 'Overheard', text: t })), ...(n.usage?.lines ?? []).map((t, i) => ({ key: `fix:${i}`, where: 'With the rule', text: t }))];
export const survived = (n, p) => {
  const all = allSentences(n, p), of = v => all.filter(s => n.proof.marks[s.key] === v).length, holds = of('holds'), breaks = of('breaks'), answered = n.proof.doubts.filter(d => d.answer.trim()).length;
  return { all: all.length, holds, breaks, open: all.length - holds - breaks, doubts: n.proof.doubts.length, answered, fails: holds + breaks >= 4 && breaks > holds, done: holds + breaks >= 5 && holds >= breaks && n.proof.doubts.length > 0 && answered === n.proof.doubts.length };
};
