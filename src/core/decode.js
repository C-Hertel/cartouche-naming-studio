/** Claude's answers become domain values here. Nothing from a reply is trusted: unknown names, false evidence numbers, bad figures and missing fields fall out. */
import { arr, clamp, extractJson, num, obj, str, uniqBy } from './fp.js';
import { coldFor } from './cold.js';
import { reledger } from './ledger.js';
import { plain, tidy } from './names.js';
import { usageOf } from './proof.js';
import { askOf, briefOf, criteriaFor, emptyBrief, LETTERS, quickOf, reasonOf, routeOf, tensionOf, wallOf } from './project.js';

export const json = text => extractJson(text);

/** Fills only what is still empty, so nothing the person wrote is overwritten. */
export const mergeBrief = (old, incoming) => {
  const named = briefOf({ markets: arr(obj(incoming).markets) }).markets;
  /* the first text decides the markets. When it names no country, its own language does. Afterwards the person decides */
  const spoken = briefOf({ lang: obj(incoming).lang }).lang, next = briefOf({ ...obj(incoming), markets: old.subject ? old.markets : named.length ? named : [spoken], types: old.types, tone: old.tone, maxLetters: old.maxLetters, maxSyllables: old.maxSyllables, focus: old.focus });
  /* German names are longer: Krautreporter has thirteen letters and nobody minds. The limits grow with the language until the person sets his own */
  const room = !old.subject && next.lang === 'de' && next.markets.includes('de') && old.maxLetters === emptyBrief.maxLetters && old.maxSyllables === emptyBrief.maxSyllables ? { maxLetters: 14, maxSyllables: 5 } : {};
  const empty = v => v === '' || (Array.isArray(v) && !v.length);
  const merged = Object.assign(Object.fromEntries(Object.entries(old).map(([k, v]) => [k, (k === 'kind' || k === 'lang' || k === 'markets') && !old.subject ? next[k] : k === 'no' || k === 'edited' || k === 'signed' ? v : empty(v) ? next[k] : v])), room);
  return reledger(old, merged);
};
/* the pairs from the worked examples in the prompt. An answer that hands them back has not looked at this client */
const LENT = [['height', 'footing'], ['strength', 'care for the ground'], ['strength', 'care']];
const echo = (o, b) => { const pair = [o.strengthA, o.strengthB].map(plain), own = plain([...b.words, ...b.quotes.map(q => q.text)].join(' ')); return LENT.some(l => { const xs = l.map(plain); return xs.every(x => pair.includes(x)) && !xs.every(x => own.includes(x)); }); };
/** Three chains to choose from. A chain whose strengths point at no evidence is not offered. */
export const chains = (v, b) => arr(obj(v).options).map(o => {
  const x = obj(o), t = k => str(x[k]);
  return { ...reasonOf({ ...x, refs: { about: x.refsAbout, a: x.refsA, b: x.refsB } }, b), strengthA: t('strengthA'), strengthB: t('strengthB'), story: t('story'), claim: t('claim'), stem: t('stem').replace(/[\s.…]+$/, '') };
}).filter(o => o.strengthA && o.strengthB && o.story && !echo(o, b) && (!b.quotes.length && !b.products.length || o.refs.a.length + o.refs.b.length > 0)).slice(0, 3);
export const nameLines = text => uniqBy(text.split('\n').map(l => tidy(l.split('|')[0])).filter(n => n.length > 1 && n.length < 28 && n.split(' ').length < 4), plain).slice(0, 60);
export const routeList = (v, ids, b = emptyBrief) => arr(obj(v).routes).map((r, i) => routeOf({ ...obj(r), id: ids[i], state: 'open' }, b)).filter(r => r.id && r.title).slice(0, 8);

/** Lines of the form: Name | B | 4 3 5 ... | flag | note. Matched back to the pool by name; a line for an unknown name is ignored. */
export const scoreLines = (text, p) => {
  const cs = criteriaFor(p.brief), byName = new Map(p.names.map(n => [plain(n.name), n]));
  return text.split('\n').flatMap(l => {
    const [name = '', letter = '', nums = '', flag = '', ...note] = l.split('|').map(x => x.trim());
    const hit = byName.get(plain(tidy(name).replace(/\s*\(.*$/, ''))), ns = nums.split(/[\s,]+/).filter(Boolean).map(x => clamp(1, 5, Math.round(num(x, 0))));
    if (!hit || ns.length !== cs.length) return [];
    const route = p.routes[LETTERS.indexOf(letter.toUpperCase()[0] ?? '?')];
    return [{ id: hit.id, routeId: route && route.state !== 'dropped' ? route.id : letter.trim() === '-' ? '' : hit.routeId, routed: true, scores: Object.fromEntries(cs.map((c, i) => [c.id, ns[i]])), flag: ['ok', 'risk', 'bold', 'out'].includes(flag.toLowerCase()) ? flag.toLowerCase() : 'ok', note: note.join(' ').slice(0, 160) }];
  });
};

/** A name and the argument written for it: its route, its links, a fact worth adding to the evidence, and where it pulls against the chain. */
export const connection = (v, n, id, b) => {
  const x = obj(v), r = obj(x.route), c = obj(x.chain), fact = str(x.fact).trim();
  const route = routeOf({ ...r, id, lead: n.name, state: 'kept', refs: [arr(r.refs).join(' '), arr(x.refs).join(' '), n.refs.join(' ')].join(' ') }, b);
  return str(r.argument) ? { route, fact, name: { origin: str(x.origin) || n.origin, anchor: str(x.anchor) || route.anchor || n.anchor, refs: route.refs }, tension: c.holds === false ? tensionOf({ why: c.why, chain: c }) : null } : null;
};
export const repair = v => usageOf(v);

/** The cards the creative director turned over. A card for a name nobody wrote is no card. */
/** A card whose objection makes every customer expect the wrong thing is no card. It goes to the names that were passed over, with the objection as the reason. */
export const wall = (v, p) => {
  const by = new Map(p.names.map(n => [plain(n.name), n.name])), cards = arr(obj(v).cards), deadly = cards.filter(c => /^(yes|ja|true)/i.test(String(obj(c).fatal ?? ''))), w = wallOf({ ...obj(v), cards: cards.filter(c => !deadly.includes(c)), passed: [...deadly.map(c => ({ name: obj(c).name, why: obj(c).kill })), ...arr(obj(v).passed)], at: 1 });
  const own = xs => uniqBy(xs.filter(c => by.has(plain(c.name))).map(c => ({ ...c, name: by.get(plain(c.name)) })), c => plain(c.name)), kept = own(w.cards);
  /* the first reading may bet on a name nobody has heard yet. After that every card has a hearing behind it */
  const known = kept.filter(c => coldFor(p.cold, c.name)), cardsNow = p.wall && known.length > 1 ? known : kept;
  /* a word the people on the job cannot hear any more is no card, whoever loves it */
  const sore = cardsNow.map(c => [c, coldFor(p.cold, c.name)]).filter(([, x]) => x?.sore), cardsLeft = cardsNow.filter(c => !sore.some(([s]) => s === c));
  return { ...w, cards: cardsLeft, passed: uniqBy([...sore.map(([c, x]) => ({ name: c.name, why: x.pain[0] })), ...own(w.passed)], x => plain(x.name)).filter(x => !cardsLeft.some(c => c.name === x.name)) };
};
/** Lines of the form: Name | taken | who | https address. */
export const quickLines = (text, p, now) => { const by = new Map(p.names.map(n => [plain(n.name), n.id])); return text.split('\n').flatMap(l => { const [name = '', kind = '', who = '', url = ''] = l.split('|').map(x => x.trim()), id = by.get(plain(tidy(name.replace(/^[-*\d.)\s]+/, '')))), q = quickOf({ kind: kind.toLowerCase(), who: /^(-|none|nobody|empty|n\/a)$/i.test(who) ? '' : who, url: url.match(/https:\/\/[^\s)\]>]+/)?.[0] ?? '', at: now }); return id && q ? [[id, q]] : []; }); };
/** Questions for the client. The same question asked twice is one question. */
export const asked = (list, old, from, ids) => { const seen = new Set(old.map(a => plain(a.q))); return uniqBy(arr(list).map(x => askOf(typeof x === 'string' ? { q: x } : x)).filter(a => a.q.length > 5 && !seen.has(plain(a.q))), a => plain(a.q)).map((a, i) => ({ ...a, id: ids[i], from })).filter(a => a.id); };
