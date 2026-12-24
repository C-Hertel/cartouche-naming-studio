/** The copy desk. Which words give a machine away, which lines of the evidence forbid a promise, and every line the room will read, with the place it lives in. */
import { arr, num, obj, oneOf, sortBy, str, uniqBy } from './fp.js';
import { prose, solid, STOP } from './evidence.js';
import { plain, similarity } from './names.js';

/* ---- the kill list ---- */
/** Each entry: what to look for, and what a colleague would say about it. The two languages share the first group. */
const ANY = [
  [/[\u2014]|\s\u2013\s/, 'a dash where a full stop belongs'],
  [/!/, 'an exclamation mark'],
  [/^([\p{L}\d' ]{2,22})\.\s+(?:[\p{L}\d' ]{2,22})\.?$/u, 'two chopped halves'],
  [/(?:^|[.!?]\s)[\p{L}]+\.\s[\p{L}]+\.\s[\p{L}]+\.|^[\p{L}]+, [\p{L}]+(?:,| and| und|, and) [\p{L}]+\.?$/u, 'three words in a row for the sound of it'],
];
const EN = [
  [/\bnot (just|only|merely|simply)\b|,\s+not\s+(?:a|an|the|just|by|for|in|with)?\s*[\p{L}]+[.!?]?$|\b(?:isn['\u2019]t|is not|aren['\u2019]t|are not)\b[^.!?]{2,60}[,;.]\s+(?:it|they|we)(?:['\u2019]s|['\u2019]re| is| are)\b/iu, 'the pattern "X, not Y"'],
  [/\b(evokes?|conveys?|exudes?|embod(?:y|ies)|symboli[sz]es?|resonates?|underlines|underscores|speaks to|stands? for|serves as|a testament to)\b/i, 'a word that explains the effect'],
  [/\b(?:signals|reflects|captures|suggests) (?:that|trust|confidence|quality|strength|speed|precision|the essence|our)\b/i, 'a word that explains the effect'],
  [/\b(?:no|without(?: any)?) (?:further )?explanation (?:is )?(?:needed|required|necessary)\b|\bneeds no explanation\b/i, 'a line that says it needs no explanation'],
  [/,\s+(?:ensuring|enabling|allowing|making|giving|helping|providing|delivering|creating|turning|setting|positioning)\b/i, 'a tail that explains the sentence'],
  [/\b(revolutionary|seamless(?:ly)?|cutting[- ]edge|state[- ]of[- ]the[- ]art|game[- ]chang\w+|unleash\w*|unlock\w*|elevat(?:e|es|ing)|empower\w*|next[- ]generation|world[- ]class|best[- ]in[- ]class|synerg\w+|holistic|leverag\w+|robust|innovative|trusted partner|timeless|vibrant|transformative)\b/i, 'a word from every brochure'],
  [/\b[\p{L}]+-(?:ready|led|driven|based|grade|class|friendly|wide|proof|focused|powered|oriented|first)\b/iu, 'a hyphenated adjective'],
];
const DE = [
  [/\bnicht (?:nur|blo\u00df|lediglich)\b|\bnicht [^.!?]{2,60},? sondern\b|,\s+nicht\s+(?:ein|eine|der|die|das|nur|mit|bei)?\s*[\p{L}]+[.!?]?$/iu, 'das Muster \u201eX, nicht Y\u201c'],
  [/\b(verk\u00f6rpert|symbolisiert|vermittelt|unterstreicht|spiegelt|suggeriert|steht f\u00fcr|stehen f\u00fcr)\b/i, 'ein Wort, das die Wirkung erkl\u00e4rt'],
  [/\b(?:bedarf|braucht) keiner?(?:lei)? (?:weiteren )?Erkl\u00e4rung\b|\bselbsterkl\u00e4rend\b/i, 'eine Zeile, die sagt, dass sie keine Erkl\u00e4rung braucht'],
  [/\b(innovativ\w*|ganzheitlich\w*|ma\u00dfgeschneidert\w*|zukunftssicher\w*|zukunftsweisend\w*|wegweisend\w*|nahtlos\w*|einzigartig\w*|revolution\w*|Mehrwert\w*|Synergie\w*|leistungsstark\w*|Rundum\w*|Komplettl\u00f6sung\w*|auf Augenh\u00f6he)\b/i, 'ein Wort aus jeder Brosch\u00fcre'],
  [/\b[\p{L}]+(?:ung|heit|keit|ion) der [\p{L}]+(?:ung|heit|keit|ion)\b/iu, 'eine Kette aus Hauptw\u00f6rtern'],
];
/** What gives a line away. An empty list is no proof of a good line, a full one is proof of a bad one. */
export const tells = (text, lang = 'en') => uniqBy([...ANY, ...(lang === 'de' ? DE : EN)].filter(([re]) => re.test(String(text).trim())).map(([, label]) => label), x => x);

/* ---- the limits ---- */
const BOUND = /\b(?:do(?:es)? not (?:guarantee|certif\w+|promise|provide|control|assume|replace|cover|offer|include|warrant)|(?:never|no|not) guarantee\w*|cannot (?:guarantee|promise|proceed|be used)|(?:rests?|lies?) with the|most time[- ]consuming|takes? (?:the )?longest|at (?:the )?(?:customer|owner|operator)['\u2019]?s? (?:own )?risk|unless|only (?:if|when|after)|bottleneck|not so here:?)\b|\b(?:garantier\w*\b[^.!?]{0,40}\b(?:nicht|kein\w*)|keine (?:Garantie|Gew\u00e4hr|Haftung|Zusage)|(?:\u00fcbernehmen|haften) (?:wir )?(?:nicht|keine\w*)|nur (?:wenn|falls|nach|sofern)|es sei denn|stimmt hier nicht:?|am l\u00e4ngsten dauert|h\u00e4ngt (?:davon )?ab|liegt (?:beim|bei der) (?:Kunden|Kundin|Betreiber|Versicherer))\b/i;
/** The sentences of the evidence that forbid a promise: what the client does not guarantee, what somebody else decides, the step that really takes the time. */
export const limits = b => uniqBy(solid(b).filter(e => 'QN'.includes(e.id[0])).flatMap(e => (e.text.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) ?? [e.text]).map(t => t.trim()).filter(t => BOUND.test(t) && t.length > 12).map(text => ({ id: e.id, text: text.replace(/[.\s]+$/, '') + '.' }))), x => plain(x.text).slice(0, 60))
  .reduce((acc, x) => (acc.some(y => similarity(plain(y.text), plain(x.text)) >= 0.7) ? acc : [...acc, x]), []);
const stems = t => new Set(String(t).toLowerCase().split(/[^\p{L}]+/u).filter(w => w.length > 3 && !STOP.has(w)).map(w => plain(w).slice(0, 6)));
/** The same lines, the ones that touch a promise already made first, and one of each kind before the second of any. */
export const limitsFor = p => {
  const r = p.reason, b = p.brief, said = stems([r.promiseA, r.promiseB, r.overlap, r.client, b.story, b.claim, ...r.drive].join(' ')), all = sortBy(limits(b).map(x => ({ x, s: [...stems(x.text)] })), y => -y.s.filter(w => said.has(w)).length);
  const [lead, rest] = all.reduce(([keep, later], y) => (keep.some(k => k.s.filter(w => y.s.includes(w)).length >= 2) ? [keep, [...later, y]] : [[...keep, y], later]), [[], []]);
  return [...lead, ...rest].map(y => y.x);
};

const ABSOLUTE = /\b(every|all|always|any|never|guarantee\w*|jede\w*|alle\w*|immer|nie|garantier\w*)\b/i;
/* the very thing they say they do not do or do not guarantee: the words right behind the refusal */
const REFUSAL = /\b(?:(?:do(?:es)?|can|will)(?:n['\u2019]t| not)|never|cannot|no) (guarantee\w*|promise\w*|certify|\p{L}+)((?: [\p{L}-]+){0,7})|\b(garantier\w*)((?: [\p{L}-]+){0,7})/giu;
const LOOSE = /^(control|provide|assume|offer|include|replace|transfer|lock|cover)$/i, PLEDGE = /^(guarant|promis|certif|garant)/i;
const refused = t => [...t.matchAll(REFUSAL)].flatMap(([, verb = '', rest = '', de = '', after = '']) => (LOOSE.test(verb) ? [] : [...stems(`${PLEDGE.test(verb) ? '' : verb} ${rest} ${de ? after : ''}`)]));
/* words the whole field uses all day prove nothing: a line shares them with everything */
const common = new WeakMap();
const everyday = b => { if (!common.has(b)) { const n = solid(b), by = new Map(); n.forEach(e => stems(e.text).forEach(w => by.set(w, (by.get(w) ?? 0) + 1))); common.set(b, new Set([...by].filter(([, k]) => k > Math.max(3, n.length * 0.2)).map(([w]) => w))); } return common.get(b); };
/** The limit a line runs into, or null: an absolute word next to two words of the very thing the evidence refuses. What it cannot see, the copy chief does. */
export const overreach = (text, b) => { if (!ABSOLUTE.test(text) || BOUND.test(text)) return null; const often = everyday(b), said = [...stems(text)].filter(w => !often.has(w)); return said.length < 2 ? null : limits(b).find(x => { const no = refused(x.text); return said.filter(w => no.includes(w)).length >= 2; }) ?? null; };

/* ---- the claims bench ---- */
/** Claims come as lines: claim | what makes it true only here. What a rival also says, what gives a machine away and what runs too long stays out. */
export const claimLines = (text, b) => {
  const all = String(text).split('\n').map(l => l.split('|').map(s => s.trim())).map(([c = '', why = '']) => ({ text: c.replace(/^[-*\d.)\s]+|["\u201c\u201d\u201e]/g, '').trim(), why })).filter(c => c.text.length > 2);
  const theirs = b.competitors.map(c => plain(c.why)).filter(Boolean);
  const good = uniqBy(all, c => plain(c.text)).filter(c => c.text.split(/\s+/).length <= 7 && !tells(c.text, b.lang).length && !overreach(c.text, b) && plain(c.text) !== plain(b.claim) && !theirs.some(t => similarity(t, plain(c.text)) >= 0.7));
  return { written: all.length, list: good.slice(0, 20) };
};
export const benchOf = x => { const c = obj(x); return { written: num(c.written), list: arr(c.list).map(y => ({ text: str(obj(y).text), why: prose(str(obj(y).why)) })).filter(y => y.text).slice(0, 20) }; };

/* ---- everything the room will read ---- */
const put = (o, k, v) => ({ ...o, [k]: v }), at = (xs, i, f) => xs.map((x, j) => (j === i ? f(x) : x));
/** One line: its key, where the room meets it, its text, and how a new text gets back to where it came from. */
const spot = (key, where, text, set) => ({ key, where, text, set });
export const spots = (p, n, route) => {
  const b = p.brief, r = p.reason, inBrief = k => t => q => ({ ...q, brief: put(q.brief, k, t) }), inReason = k => t => q => ({ ...q, reason: put(q.reason, k, t) });
  const inName = f => t => q => ({ ...q, names: q.names.map(x => (x.id === n.id ? f(x, t) : x)) }), card = k => inName((x, t) => ({ ...x, card: put(x.card, k, t) })), proof = k => inName((x, t) => ({ ...x, proof: put(x.proof, k, t) }));
  const inRoute = k => t => q => ({ ...q, routes: q.routes.map(x => (x.id === route.id ? put(x, k, t) : x)) });
  return [
    ...r.drive.map((t, i) => spot(`drive:${i}`, 'It is all about', t, v => q => ({ ...q, reason: put(q.reason, 'drive', at(q.reason.drive, i, () => v)) }))),
    spot('promiseA', b.strengthA, r.promiseA, inReason('promiseA')), spot('promiseB', b.strengthB, r.promiseB, inReason('promiseB')), spot('overlap', 'Why the two belong together', r.overlap, inReason('overlap')),
    spot('client', 'What it means for the customer', r.client, inReason('client')), spot('story', 'The story', b.story, inBrief('story')), spot('claim', 'The claim', b.claim, inBrief('claim')),
    ...(n && route ? [spot('ending', `The argument, after \u201c${b.stem}\u201d`, route.ending, inRoute('ending')), spot('argument', 'The argument', route.argument, inRoute('argument'))] : []),
    ...(n ? [
      spot('already', 'It was there all along', n.proof.already, proof('already')), spot('contains', 'What it already says', n.proof.contains, proof('contains')),
      ...(n.card ? [['why', 'It carries the story'], ['sound', 'It sounds right'], ['apart', 'It stands apart'], ['grow', 'It can grow'], ['concern', 'What to watch']].map(([k, w]) => spot(k, w, n.card[k], card(k))) : []),
      ...n.proof.ads.map((a, i) => spot(`ad:${i}`, 'A line it lets us write', a.head, inName((x, t) => ({ ...x, proof: put(x.proof, 'ads', at(x.proof.ads, i, y => ({ ...y, head: t }))) })))),
      ...n.proof.lines.map((t, i) => spot(`own:${i}`, 'In use', t, inName((x, v) => ({ ...x, proof: put(x.proof, 'lines', at(x.proof.lines, i, () => v)) })))),
      ...n.proof.doubts.map((x, i) => spot(`doubt:${i}`, `Answer to \u201c${x.says.length > 60 ? `${x.says.slice(0, 58).trim()} \u2026` : x.says}\u201d`, x.answer, inName((y, t) => ({ ...y, proof: put(y.proof, 'doubts', at(y.proof.doubts, i, z => ({ ...z, answer: t }))) })))),
    ] : []),
  ].filter(s => s.text.trim());
};
/** Lines on the slides that give a machine away, found without asking anybody. */
export const slips = (p, n, route) => spots(p, n, route).map(s => ({ ...s, tells: [...tells(n && s.text.startsWith(`${n.name}. `) ? s.text.slice(n.name.length + 2) : s.text, p.brief.lang), ...(x => (x ? [`a promise ${x.id} rules out`] : []))(overreach(s.text, p.brief))] })).filter(s => s.tells.length);
/** Puts a new text where the old one stood. */
export const redline = (p, n, route, key, text) => { const s = spots(p, n, route).find(x => x.key === key); return s ? s.set(text)(p) : p; };

/* ---- the copy chief ---- */
export const FAULTS = { beyond: 'Says more than the evidence', anyone: 'Anybody could say it', written: 'Sounds written', borrowed: 'Borrowed', buried: 'Buries the point' };
const fault = oneOf(Object.keys(FAULTS), 'written');
export const chiefOf = x => { const c = obj(x); return c.at ? { at: num(c.at), nameId: str(c.nameId), on: str(c.on), say: prose(str(c.say)), best: prose(str(c.best)), notes: arr(c.notes).map(n => { const y = obj(n); return { key: str(y.key), kind: fault(y.kind), old: str(y.old), why: prose(str(y.why)), better: prose(str(y.better)), q: prose(str(y.q)), fact: prose(str(y.fact)) }; }).filter(y => y.key && y.better), settled: arr(c.settled).map(s => ({ key: str(obj(s).key), text: str(obj(s).text) })).filter(s => s.key) } : null; };
/** Lines the chief and the team have agreed on. A line somebody has changed since is open again. */
export const settledKeys = (p, n, route) => { if (!p.chief || p.chief.nameId !== n.id) return []; const now = new Map(spots(p, n, route).map(s => [s.key, s.text])); return p.chief.settled.filter(s => now.get(s.key) === s.text).map(s => s.key); };
/** Closes the notes on these keys: the line that stands now is the agreed one. */
export const settle = (p, n, route, keys) => { const now = new Map(spots(p, n, route).map(s => [s.key, s.text])), done = keys.filter(k => now.has(k)).map(key => ({ key, text: now.get(key) })); return { ...p, chief: { ...p.chief, notes: p.chief.notes.filter(x => !keys.includes(x.key)), settled: [...p.chief.settled.filter(s => !keys.includes(s.key)), ...done] } }; };
/** The notes that count: they point at a line that exists, change it, and bring no new tell along. */
export const chiefNotes = (v, p, n, route) => {
  const all = new Map(spots(p, n, route).map(s => [s.key, s.text])), agreed = new Set(settledKeys(p, n, route));
  return uniqBy(chiefOf({ ...obj(v), at: 1 }).notes.filter(y => all.has(y.key) && plain(all.get(y.key)) !== plain(y.better) && !tells(y.better, p.brief.lang).length && (y.kind === 'beyond' || !agreed.has(y.key))).map(y => ({ ...y, old: all.get(y.key) })), y => y.key).slice(0, 16);
};

/* ---- the swap ---- */
const quoteRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Puts another name into a line. When the line still works, it said nothing about the first one. */
export const swap = (line, name, other) => (name && other ? line.replace(new RegExp(quoteRe(name), 'giu'), hit => (hit === hit.toUpperCase() && hit.length > 1 ? other.toUpperCase() : hit === hit.toLowerCase() ? other.toLowerCase() : other)) : line);
