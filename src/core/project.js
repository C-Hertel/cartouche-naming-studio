/** The domain: a naming project, its decoders and its gates. All values are immutable; every function returns a new one. */
import { arr, clamp, groupBy, num, obj, oneOf, range, sortBy, str, uniqBy } from './fp.js';
import { inspect, plain, tidy, toneFit } from './names.js';
import { evidence, inside, prose, refsOf, solid } from './evidence.js';
import { numbersOf } from './ledger.js';
import { benchOf, chiefOf, spots } from './craft.js';
import { proofOf, survived, usageOf } from './proof.js';
import { coldOf } from './cold.js';
import { CRITERIA, FIELDS, FORMS, FRESH, KINDS, SECOND, TYPES, WAYS } from '../data/method.js';
import { LANGS } from '../data/traps.js';

const lines = x => (Array.isArray(x) ? x.map(str) : str(x).split('\n')).map(s => s.trim()).filter(Boolean);
/** "name | why" or "name: why" on one line. */
/** "Cities, defense" on one line are two entries. A sentence with a comma stays one. */
const spread = (xs, plainOf = x => x, make = x => x) => xs.flatMap(x => { const t = plainOf(x), parts = t.split(/\s*[,;]\s*/).filter(Boolean); return parts.length > 1 && parts.every(w => w.split(/\s+/).length < 4) ? parts.map(w => make(w, x)) : [x]; });
const listOf = x => spread(lines(x ?? []));
const alone = ps => spread(ps, p => (p.why ? '' : p.name), name => ({ name: tidy(name), why: '' }));
const pair = l => { const at = l.match(/\s*[|\u2014\u2013]\s*|\s+-\s+|:\s+/); return at ? { name: tidy(l.slice(0, at.index)), why: l.slice(at.index + at[0].length).trim() } : { name: tidy(l), why: '' }; };
export const pairs = x => (Array.isArray(x) ? x.map(p => (typeof p === 'string' ? pair(p) : { name: tidy(str(obj(p).name || obj(p).text)), why: str(obj(p).why || obj(p).who) })) : lines(x).map(pair)).filter(p => p.name);
export const unpairs = ps => ps.map(p => (p.why ? `${p.name} | ${p.why}` : p.name)).join('\n');
/** A claim somebody heard without catching the name still counts: it shows which words are taken. */
const anon = xs => (Array.isArray(xs) ? xs.map((x, i) => (typeof x === 'object' && x && !str(x.name).trim() && str(x.why).trim() ? { ...x, name: xs.length > 1 ? `Rival ${i + 1}` : 'A rival' } : x)) : xs);
/** Bullets, list numbers and quotation marks go. Figures and the full stop stay. */
const bare = t => t.replace(/^[\s\-*\u2022"\u201c\u201e]+|^\d{1,2}[.)]\s+/g, '').replace(/[\s"\u201d]+$/g, '').trim();
export const quotesOf = x => (Array.isArray(x) ? x.map(q => ({ text: str(obj(q).text), who: str(obj(q).who) })) : lines(x).map(l => { const [a, ...b] = l.split(/\s*[|—–]\s*/); return { text: bare(a), who: b.join(' ').trim() }; })).filter(q => q.text);

/** Products, one a line: "Night loaf | dark bread | Bread". */
export const productsOf = x => (Array.isArray(x) ? x.map(p => ({ name: str(obj(p).name) || str(p), does: str(obj(p).does), line: str(obj(p).line) })) : lines(x).map(l => { const [name = '', does = '', line = ''] = l.split('|').map(s => s.trim()); return { name, does, line }; })).map(p => ({ ...p, name: tidy(p.name) })).filter(p => p.name);
export const unproducts = ps => ps.map(p => [p.name, p.does, p.line].join(' | ').replace(/[ |]+$/, '')).join('\n');

const kinds = KINDS.map(k => k[0]), langs = LANGS.map(l => l[0]), types = TYPES.map(t => t.id), ways = WAYS.map(w => w.id);
const blank = { kind: 'company', subject: '', audience: '', pressure: '', objective: '', quotes: [], products: [], words: [], competitors: [], strengthA: '', strengthB: '', story: '', claim: '', stem: '', win: '', have: '', need: '', say: '', markets: ['en', 'de'], where: '', maxSyllables: 4, maxLetters: 12, tone: { hard: 60, large: 40 }, types, admired: [], rejected: [], avoid: [], notBe: [], old: [], carries: [], future: [], facts: [], forms: [], uses: [], thing: '', lang: 'en', focus: ['match', 'familiar'], signed: 0, edited: 0 };
export const emptyBrief = { ...blank, no: numbersOf({}, blank) };
export const briefOf = x => {
  const b = obj(x), t = obj(b.tone);
  const brief = {
    kind: oneOf(kinds, 'company')(b.kind), subject: str(b.subject), audience: str(b.audience), pressure: str(b.pressure), objective: str(b.objective), quotes: quotesOf(b.quotes ?? []), products: productsOf(b.products ?? []), words: listOf(b.words), competitors: alone(pairs(anon(b.competitors ?? []))),
    strengthA: str(b.strengthA), strengthB: str(b.strengthB), story: prose(str(b.story)), claim: str(b.claim), stem: str(b.stem), win: str(b.win), have: str(b.have), need: str(b.need), say: str(b.say),
    markets: uniqBy(arr(b.markets).filter(m => langs.includes(m)), m => m), where: str(b.where), maxSyllables: clamp(0, 9, num(b.maxSyllables, 4)), maxLetters: clamp(0, 30, num(b.maxLetters, 12)),
    tone: { hard: clamp(0, 100, num(t.hard, 60)), large: clamp(0, 100, num(t.large, 40)) }, types: arr(b.types).filter(v => types.includes(v)).length ? arr(b.types).filter(v => types.includes(v)) : types,
    admired: alone(pairs(b.admired ?? [])), rejected: alone(pairs(b.rejected ?? [])), avoid: listOf(b.avoid), notBe: listOf(b.notBe), old: listOf(b.old), carries: listOf(b.carries), future: listOf(b.future), facts: [...lines(b.facts ?? []), ...(str(b.place).trim() ? [`Where it is used: ${str(b.place).trim()}`] : [])] /* the first versions had one narrow field for the place */, uses: lines(b.uses ?? []), thing: str(b.thing),
    forms: arr(b.forms).filter(f => FORMS.some(x => x.id === f)), lang: oneOf(['en', 'de'], 'en')(b.lang),
    focus: arr(b.focus ?? emptyBrief.focus).filter(f => CRITERIA.some(c => c.id === f)), signed: num(b.signed), edited: num(b.edited),
  };
  return { ...brief, no: numbersOf(b.no, brief) };
};
/** What people get. A company is one by itself, everything else has to be said. */
export const formsOf = b => (b.forms.length ? b.forms : b.kind === 'company' || b.kind === 'merger' ? ['company'] : []);
/** A name for a line or a product is short. Anything longer is a description and never goes onto a slide next to the new name. */
export const isLabel = s => s.length > 0 && s.length <= 24 && s.split(/\s+/).length < 4;
/** The chain between the evidence and the name. Strengths, story, claim and stem live in the brief, because every prompt needs them. */
export const emptyReason = { about: '', drive: [], promiseA: '', riskA: '', promiseB: '', riskB: '', overlap: '', client: '', units: [], refs: { about: [], a: [], b: [] }, on: '' };
const capital = s => s.charAt(0).toUpperCase() + s.slice(1);
export const reasonOf = (x, b) => { const r = obj(x), f = obj(r.refs); return { about: capital(str(r.about)), on: str(r.on), drive: lines(r.drive ?? []).map(prose).slice(0, 4), promiseA: prose(str(r.promiseA)), riskA: prose(str(r.riskA)), promiseB: prose(str(r.promiseB)), riskB: prose(str(r.riskB)), overlap: prose(str(r.overlap)), client: prose(str(r.client)), units: arr(r.units).map(u => ({ word: tidy(str(obj(u).word)), kind: str(obj(u).kind), why: prose(str(obj(u).why)), refs: refsOf(obj(u).refs, b) })).filter(u => u.word).slice(0, 8), refs: { about: refsOf(f.about, b), a: refsOf(f.a, b), b: refsOf(f.b, b) } }; };

export const LETTERS = 'ABCDEFGHIJKL';
/** A route finishes the sentence the brief starts. Some writers repeat the start, and then the slide would say it twice. */
const finish = (ending, stem) => { const s = stem.trim(), cut = e => s && e.toLowerCase().startsWith(`${s.toLowerCase()} `) ? cut(e.slice(s.length).trim()) : e; return cut(ending); };
export const routeOf = (x, b = emptyBrief, stem = b?.stem ?? '') => { const r = obj(x); return { id: str(r.id), way: oneOf(ways, 'activity')(r.way), title: str(r.title), ending: finish(prose(str(r.ending)).replace(/[\s.\u2026]+$/, ''), stem), argument: prose(str(r.argument)), anchor: prose(str(r.anchor)), against: prose(str(r.against)), refs: refsOf([...refsOf(r.refs, null), ...inside(r.argument)], b), on: str(r.on), at: clamp(0, 100, num(r.at, 50)), lead: str(r.lead), alternates: lines(r.alternates ?? []), claim: str(r.claim), state: oneOf(['open', 'kept', 'dropped'], 'open')(r.state) }; };
export const wayOf = r => WAYS.find(w => w.id === r.way);
/** How a name runs down to the single product: the group, a line, a product in the line. Descriptions stay out. */
export const structure = (name, b) => { const line = [...b.carries, ...b.products.map(p => p.line)].find(isLabel) ?? '', goods = b.products.filter(p => isLabel(p.name)), prod = goods.find(p => p.line === line) ?? goods[0], next = b.future.find(isLabel); return uniqBy([name, ...(line ? [`${name} ${line}`] : []), ...(prod ? [[name, isLabel(prod.line) ? prod.line : '', prod.name].filter(Boolean).join(' ')] : []), ...(next ? [`${name} ${next}`] : [])], x => x); };
export const systemOf = xs => arr(xs).map(x => ({ line: prose(str(obj(x).line)), name: str(obj(x).name) })).filter(s => s.line || s.name);

const SCORE0 = Object.fromEntries(CRITERIA.map(c => [c.id, 0]));
export const nameOf = (x, b = emptyBrief) => {
  const n = obj(x), s = obj(n.scores), v = obj(n.votes), c = obj(n.clearance);
  return {
    id: str(n.id), name: tidy(str(n.name)), type: oneOf(types, 'coined')(n.type), team: oneOf([...FIELDS.map(f => f.id), FRESH.id, SECOND.id, 'own'], 'own')(n.team), routeId: n.routed || n.scored || n.team === 'own' ? str(n.routeId) : '', routed: !!(n.routed || n.scored || n.team === 'own') && !!n.routeId, origin: prose(str(n.origin)), anchor: prose(str(n.anchor)), refs: refsOf(n.refs, b), why: str(n.why), sent: str(n.sent),
    scores: Object.fromEntries(CRITERIA.map(k => [k.id, clamp(0, 5, Math.round(num(s[k.id])))])), scored: !!n.scored, flag: oneOf(['', 'ok', 'risk', 'bold', 'out'], '')(n.flag), note: str(n.note),
    state: oneOf(['pool', 'short', 'final', 'out'], 'pool')(n.state), votes: { up: num(v.up), safe: num(v.safe), no: num(v.no) },
    card: n.card ? cardOf(n.card) : null, quick: quickOf(n.quick), proof: proofOf(n.proof), usage: usageOf(n.usage), tension: tensionOf(n.tension),
    clearance: { passes: arr(c.passes).map(passOf), registers: arr(c.registers).map(str), verdict: oneOf(['', 'green', 'yellow', 'red'], '')(c.verdict), note: str(c.note) },
  };
};
export const passOf = x => { const p = obj(x); return { at: num(p.at), found: arr(p.found).map(f => ({ name: str(obj(f).name), what: str(obj(f).what), url: /^https:\/\//.test(str(obj(f).url)) ? str(obj(f).url) : '', near: !!obj(f).near })).filter(f => f.name), language: str(p.language), domain: str(p.domain), advice: str(p.advice), verdict: oneOf(['yellow', 'red'], 'yellow')(p.verdict) }; };
/** The first look on the web, over the whole shortlist at once. */
export const quickOf = x => { const q = obj(x), kind = oneOf(['', 'taken', 'near', 'open'], '')(q.kind); return kind ? { kind, who: str(q.who), url: /^https:\/\//.test(str(q.url)) ? str(q.url) : '', at: num(q.at) } : null; };
/** What the creative director turned over, and where he sends the team next. */
export const wallOf = x => { const w = obj(x); return x ? { at: num(w.at), round: num(w.round), size: num(w.size), lost: prose(str(w.lost)), passed: arr(w.passed).map(x => ({ name: tidy(str(obj(x).name)), why: prose(str(obj(x).why)) })).filter(x => x.name && x.why).slice(0, 6), cards: arr(w.cards).map(c => ({ name: tidy(str(obj(c).name)), say: prose(str(obj(c).say)), kill: prose(str(obj(c).kill)) })).filter(c => c.name && c.say).slice(0, 5), next: arr(w.next).map(d => ({ where: prose(str(obj(d).where)), near: lines(obj(d).near ?? []).map(tidy) })).filter(d => d.where).slice(0, 3) } : null; };
/** A question only the client can answer. A yes turns the sentence behind it into evidence. */
export const askOf = x => { const a = obj(x); return { id: str(a.id), q: prose(str(a.q)), fact: prose(str(a.fact)), from: str(a.from) }; };
export const cardOf = x => { const c = obj(x), t = k => prose(str(c[k])); return { why: t('why'), sound: t('sound'), apart: t('apart'), grow: t('grow'), concern: t('concern'), split: t('split'), claim: t('claim'), line: t('line'), system: systemOf(c.system) }; };
/** Where a name pulls against the chain, and the chain that would carry it. */
export const tensionOf = x => { const t = obj(x), c = obj(t.chain); return str(t.why) ? { why: prose(str(t.why)), chain: { ...Object.fromEntries(['about', 'strengthA', 'strengthB', 'promiseA', 'riskA', 'promiseB', 'riskB', 'overlap', 'client', 'story', 'claim'].map(k => [k, prose(str(c[k]))])), about: capital(prose(str(c.about))), drive: lines(c.drive ?? []).map(prose).slice(0, 4) } } : null; };
export const launchOf = x => { const l = obj(x); return { nameId: str(l.nameId), on: str(l.on), story: str(l.story), intro: str(l.intro), internal: str(l.internal), press: str(l.press), wordmark: str(l.wordmark), faq: arr(l.faq).map(f => ({ q: str(obj(f).q), a: str(obj(f).a) })).filter(f => f.q) }; };
export const caseOf = xs => arr(xs).map(x => ({ title: str(obj(x).title), text: str(obj(x).text) })).filter(c => c.title);

export const newName = (id, name, extra = {}, b = emptyBrief) => nameOf({ id, name, ...extra }, b);
export const newProject = (id, title, now) => ({ id, title, at: now, example: false, about: '', brief: emptyBrief, reason: emptyReason, obvious: [], plain: [], door: [], sieve: { written: 0, nolink: 0, generic: 0, obvious: 0 }, routes: [], names: [], caseFor: [], asks: [], wall: null, cold: null, bench: benchOf({}), chief: null, launch: null, deck: 'decision', decision: { nameId: '', why: '', by: '' } });
export const projectOf = x => {
  const p = obj(x), d = obj(p.decision), v = obj(p.sieve), brief = briefOf(p.brief);
  return { id: str(p.id), title: str(p.title) || 'Untitled', at: num(p.at), example: !!p.example, about: str(p.about), brief, reason: reasonOf(p.reason, null), deck: oneOf(['decision', 'routes'], 'decision')(p.deck), obvious: lines(p.obvious ?? []).slice(0, 80), plain: lines(p.plain ?? []).slice(0, 12), door: lines(p.door ?? []).slice(0, 24), sieve: { written: num(v.written), nolink: num(v.nolink), generic: num(v.generic), obvious: num(v.obvious) }, routes: arr(p.routes).map(r => routeOf(r, null, brief.stem)).filter(r => r.id), names: arr(p.names).map(n => nameOf(n, null)).filter(n => n.id && n.name), caseFor: caseOf(p.caseFor), asks: arr(p.asks).map(askOf).filter(a => a.id && a.q).slice(0, 20), wall: wallOf(p.wall), cold: coldOf(p.cold), bench: benchOf(p.bench), chief: chiefOf(p.chief), launch: p.launch ? launchOf(p.launch) : null, decision: { nameId: str(d.nameId), why: str(d.why), by: str(d.by) } };
};

/* ---- what was built on what ---- */
const print = xs => { const h = [...xs.join('\u0001')].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7); return (h >>> 0).toString(36); };
/** A fingerprint of the evidence and one of the chain. Whatever gets built later keeps the print it was built on, so a change upstream shows downstream. */
export const evidencePrint = p => print(solid(p.brief).map(e => e.id + e.text));
/** A print of every line the room will read about the chosen name. */
export const linesPrint = p => { const n = chosen(p); return print(n ? spots(p, n, p.routes.find(r => r.id === n.routeId) ?? null).map(s => s.key + s.text) : []); };
export const chainPrint = p => print([p.brief.strengthA, p.brief.strengthB, p.brief.story, p.brief.stem, p.reason.about]);

/* ---- scoring ---- */
export const isRename = b => b.kind === 'merger' || b.old.length > 0;
export const criteriaFor = b => CRITERIA.filter(c => !c.renameOnly || isRename(b));
/** Weighted 0 to 100. Criteria named in the brief as most important count double. */
export const total = (n, brief) => {
  const cs = criteriaFor(brief).filter(c => n.scores[c.id] > 0), w = c => (brief.focus.includes(c.id) ? 2 : 1), all = cs.reduce((s, c) => s + w(c), 0);
  return all ? Math.round((100 * cs.reduce((s, c) => s + w(c) * (n.scores[c.id] - 1), 0)) / (4 * all)) : 0;
};
/** Before Claude scores anything, the letters decide which names are worth its time: inside the limits, near the wanted tone, spread over routes, teams and types. */
export const worthScoring = (names, brief, limit) => {
  const open = names.filter(n => n.state === 'pool' && !n.scored).map(n => ({ n, r: inspect(n.name, brief) })).filter(x => x.r.level !== 'out');
  const ranked = sortBy(open, x => -(toneFit(x.n.name, brief.tone) - (x.r.level === 'risk' ? 0.25 : 0)));
  const lanes = Object.values(groupBy(ranked, x => `${x.n.team}|${x.n.type}|${x.n.routeId}`)), depth = Math.max(0, ...lanes.map(l => l.length));
  return range(depth).flatMap(i => lanes.flatMap(l => (l[i] ? [l[i].n] : []))).slice(0, limit);
};
/** Who stands in front of the strangers: the cards, the shortlist, the best of the second round, the boldest, the names said outright, then the best of all. */
export const forStrangers = (p, most = 18) => {
  const kept = new Map((p.door ?? []).map((x, i) => [plain(x), i])), both = new Set(p.plain.slice(0, 6).map(plain));
  const best = sortBy(p.names.filter(n => n.state !== 'out' && n.flag !== 'out' && n.scored && n.quick?.kind !== 'taken'), n => -total(n, p.brief)), cards = new Set((p.wall?.cards ?? []).map(c => plain(c.name))), of = (f, k) => best.filter(f).slice(0, k);
  return uniqBy([...p.names.filter(n => n.id === p.decision.nameId || n.state === 'final'), ...best.filter(n => cards.has(plain(n.name))), ...p.names.filter(n => both.has(plain(n.name)) && n.state !== 'out' && n.flag !== 'out'), ...sortBy(p.names.filter(n => kept.has(plain(n.name)) && n.state !== 'out' && n.flag !== 'out' && n.quick?.kind !== 'taken'), n => kept.get(plain(n.name))).slice(0, 12), ...of(n => n.team === SECOND.id, kept.size ? 2 : 6), ...of(n => n.state !== 'pool', 3), ...of(n => n.flag === 'bold', 2), ...best], n => n.id).slice(0, most);
};
/** Who gets the quick look on the web: the cards, the shortlist, the best of the second round, then the best of all. */
export const toCheck = (p, most = 14) => {
  const best = sortBy(p.names.filter(n => n.state !== 'out' && n.flag !== 'out' && n.scored && !n.quick), n => -total(n, p.brief)), cards = new Set((p.wall?.cards ?? []).map(c => plain(c.name)));
  return uniqBy([...best.filter(n => cards.has(plain(n.name)) || n.state !== 'pool'), ...best.filter(n => n.team === SECOND.id).slice(0, 5), ...best.filter(n => n.flag === 'bold').slice(0, 3), ...best], n => n.id).slice(0, most);
};
/** Up to `per` names a route, no construction type more than twice in a route, plus the boldest names whatever they score. */
export const autoShortlist = (names, brief, per = 3, bold = 2) => {
  const scored = sortBy(names.filter(n => n.scored && n.state !== 'out' && n.flag !== 'out' && inspect(n.name, brief).level !== 'out'), n => -total(n, brief));
  const pick = xs => xs.reduce((acc, n) => (acc.length < per && acc.filter(a => a.type === n.type).length < 2 ? [...acc, n] : acc), []);
  const base = Object.values(groupBy(scored, n => n.routeId)).flatMap(pick), ids = new Set(base.map(n => n.id));
  return [...base, ...scored.filter(n => n.flag === 'bold' && !ids.has(n.id)).slice(0, bold)].map(n => n.id);
};

/* ---- the room ---- */
const VERDICT = { quiet: ['Not shown yet', ''], energy: ['Energy', 'good'], split: ['Split room', 'warn'], comfort: ['Comfort', ''], cold: ['Cold', 'bad'] };
/** up: sat up. safe: fine, no reaction. no: a clear no. A split is a strong yes and a strong no in the same room. */
export const room = votes => {
  const all = votes.up + votes.safe + votes.no, up = all ? votes.up / all : 0, no = all ? votes.no / all : 0, safe = all ? votes.safe / all : 0;
  const key = !all ? 'quiet' : up >= 0.3 && no >= 0.3 ? 'split' : up >= 0.5 ? 'energy' : no >= 0.5 ? 'cold' : safe >= 0.5 ? 'comfort' : up >= no ? 'energy' : 'cold';
  return { key, label: VERDICT[key][0], tone: VERDICT[key][1], all, up, safe, no, energy: up + 0.6 * Math.min(up, no) - 0.25 * safe };
};

/* ---- clearance ---- */
/** Web searches can end in yellow or red. Green needs two searches, all four registers ticked by a person, and that person's word. */
export const clearance = c => {
  const red = c.verdict === 'red' || (c.verdict === '' && c.passes.some(p => p.verdict === 'red')), full = c.passes.length >= 2 && c.registers.length >= 4;
  if (red) return { key: 'red', label: 'Conflict', tone: 'bad', full };
  if (c.verdict === 'green' && full) return { key: 'green', label: 'Clear', tone: 'good', full };
  return c.passes.length ? { key: 'yellow', label: full ? 'Ready for your call' : 'Open checks', tone: 'warn', full } : { key: 'none', label: 'Not checked', tone: '', full };
};

/* ---- gates ---- */
const gap = xs => xs.filter(([miss]) => miss).map(([, label, field]) => ({ label, field }));
export const briefGaps = b => gap([
  [!b.subject, 'What is being named', 'subject'], [!formsOf(b).length, 'What people get: a device, software, a service', 'forms'], [solid(b).filter(e => 'QN'.includes(e.id[0])).length < 2, 'Two sentences people said, or two facts', 'quotes'], [!b.products.some(p => isLabel(p.name)), 'A product or service by its short name', 'products'], [b.competitors.filter(c => c.why).length < 2, 'Two rivals with their claims', 'competitors'], [b.words.length < 3, 'Three words you use about yourself', 'words'],
  [!b.audience, 'Who has to remember it', 'audience'], [!b.pressure, 'What puts the customer under pressure', 'pressure'], [!b.future.length, 'What the name must be ready for', 'future'], [!b.markets.length, 'At least one market', 'markets'], [!b.admired.length, 'One name you admire, and why', 'admired'], [isRename(b) && !b.old.length, 'The old name', 'old'],
]);
export const reasonGaps = p => gap([
  [!p.reason.about, 'What it is all about, in one word', 'about'], [!(p.brief.strengthA && p.brief.strengthB), 'Two strengths', 'strengthA'], [!(p.reason.riskA && p.reason.riskB), 'The weakness of each strength', 'riskA'], [!p.reason.overlap, 'Why the two belong together', 'overlap'], [!p.brief.story, 'The story in one sentence', 'story'], [!p.brief.claim, 'The claim', 'claim'], [!p.brief.stem, 'The sentence every route finishes', 'stem'],
]);
export const kept = p => p.routes.filter(r => r.state === 'kept');
export const live = p => p.routes.filter(r => r.state !== 'dropped');
export const shortlist = p => p.names.filter(n => n.state === 'short' || n.state === 'final');
export const finalists = p => p.names.filter(n => n.state === 'final');
export const chosen = p => p.names.find(n => n.id === p.decision.nameId) ?? null;
export const routeName = (p, id) => { const i = p.routes.findIndex(r => r.id === id); return i < 0 ? '' : `${LETTERS[i]} ${p.routes[i].title}`; };
export const progress = p => ({ brief: p.brief.signed > 0, reasoning: !reasonGaps(p).length, routes: live(p).length >= 2, names: shortlist(p).length >= 3, proof: shortlist(p).some(n => survived(n, p).done), room: shortlist(p).some(n => room(n.votes).all > 0), clearance: finalists(p).some(n => clearance(n.clearance).full), reveal: !!chosen(p) });
/** The one thing to do next, in words. */
export const nextStep = p => {
  const g = briefGaps(p.brief), r = reasonGaps(p), d = progress(p);
  if (!d.brief) return { stage: 'brief', text: g.length ? `${g.length} answers missing in the brief` : 'The brief is complete. Sign it off.' };
  if (!d.reasoning) return { stage: 'reasoning', text: r.length < 7 ? `${r.length} links missing in the reasoning` : 'Build the reasoning from the evidence' };
  if (!d.routes) return { stage: 'routes', text: 'Find the arguments a name could stand on' };
  if (!d.names) return { stage: 'names', text: p.names.length ? 'Score the pool and pick a shortlist' : 'Write names from the evidence' };
  if (!d.proof) return { stage: 'proof', text: 'Put the shortlist into real sentences and write the case against it' };
  if (!d.room) return { stage: 'room', text: 'Show the shortlist and count the reactions' };
  if (!d.clearance) return { stage: 'clearance', text: finalists(p).length ? 'Finish the checks on the finalists' : 'Pick up to five finalists and check them' };
  return d.reveal ? { stage: 'reveal', text: 'Decided. Present it.' } : { stage: 'reveal', text: 'Make the decision and build the reveal' };
};
export const sameName = (a, b) => plain(a) === plain(b);
