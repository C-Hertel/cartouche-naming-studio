/** The reveal. A project goes in, slides and documents come out. The order is the argument: what people said, the words everybody uses, what it is really about, two strengths, one sentence, the routes, the name, the case against it. */
import { chunk, sortBy } from './fp.js';
import { byRef, excerpt, sameness, solid, touches } from './evidence.js';
import { evidenceOf, ownRoute, spoken } from './health.js';
import { numberAt } from './ledger.js';
import { similarity } from './names.js';
import { allSentences, catalogue, letters, survived } from './proof.js';
import { chosen, clearance, criteriaFor, finalists, isLabel, isRename, LETTERS, live, room, routeName, shortlist, structure, total, wayOf } from './project.js';
import { limits } from './craft.js';
import { CASE, KINDS, REGISTERS } from '../data/method.js';
import { CASE_DE, docWord, speech, WAY_DE } from '../data/speech.js';

const words = xs => xs.filter(Boolean), cap = t => t.charAt(0).toUpperCase() + t.slice(1), first = t => t.split(/\n/)[0];
/** As many whole sentences as fit on a slide. The full text stays in the paper. */
const fit = (t, max) => { const parts = t.match(/[^.!?]+(?:[.!?]+(?=\s|$)|$)/g) ?? [t]; return parts.reduce((a, x) => (a.done || (a.out && (a.out + x).length > max) ? { ...a, done: true } : { ...a, out: a.out + x }), { out: '', done: false }).out.trim(); };
export const systemFor = (p, n) => {
  const b = p.brief, base = (n?.card?.system?.length ? n.card.system : b.carries.map(line => ({ line, name: n ? `${n.name} ${cap(line)}` : line }))).filter(x => isLabel(x.line) && x.name !== n?.name);
  const later = n ? b.future.filter(f => isLabel(f) && !base.some(x => similarity(x.line, f) >= 0.7)).map(line => ({ line: cap(line), name: `${n.name} ${cap(line)}`, later: true })) : [];
  return [...base, ...later].slice(0, 10);
};
const wayNote = (p, r) => { const w = wayOf(r); return `${p.brief.lang === 'de' ? WAY_DE[w.id] : w.label}, ${speech(p.brief.lang).kinds[w.kind]}`; };
/** The argument for a chosen name. Its own route when there is one. Otherwise everything that is known about it, and never the argument of another name. */
export const argumentFor = (p, n) => {
  const r = ownRoute(p, n), t = speech(p.brief.lang), sentence = r?.ending ? words([p.brief.stem, r.ending]).join(' ') : '';
  return { title: r?.title || t.from, note: r ? wayNote(p, r) : '', sentence: sentence || cap(n.origin || p.decision.why || n.name), text: r?.argument || n.card?.why || p.decision.why || n.proof.already, anchor: r?.anchor || n.anchor, own: !!r };
};
/** The chain from the evidence to the claim, as slides. */
const chain = p => {
  const b = p.brief, t = speech(b.lang), r = p.reason, own = sameness(b), shared = own.filter(w => w.rivals.length), strength = id => words([r.refs.a.includes(id) && b.strengthA, r.refs.b.includes(id) && b.strengthB]);
  return [
    ...spoken(p).slice(0, 6).map(q => ({ kind: 'quote', text: q.text, who: q.from, marks: strength(q.id) })),
    ...(own.length > 2 ? [{ kind: 'words', title: t.ours, items: own.map(w => ({ text: w.word, off: false })) }] : []),
    ...(shared.length ? [{ kind: 'words', title: t.theirs, items: own.map(w => ({ text: w.word, off: w.rivals.length > 0 })), notes: b.competitors.filter((c, i) => c.why && own.some(w => w.rivals.includes(numberAt(b, 'C', i)))).slice(0, 6).map(c => ({ title: c.why, text: c.name })), foot: t.shared }] : []),
    ...(r.about ? [{ kind: 'about', lead: t.about, text: r.about, items: r.drive }] : []),
    ...(b.strengthA && b.strengthB && (r.promiseA || r.promiseB) ? [{ kind: 'strengths', title: t.strengths, a: { name: b.strengthA, promise: r.promiseA, risk: r.riskA && t.risk(r.riskA, b.strengthB) }, b: { name: b.strengthB, promise: r.promiseB, risk: r.riskB && t.risk(r.riskB, b.strengthA) }, text: r.overlap }] : []),
    ...(r.client ? [{ kind: 'line', lead: t.client, text: r.client }] : []),
    ...(b.story ? [{ kind: 'line', lead: spoken(p).length ? t.storyThere : t.story, text: b.story }] : []),
    ...(b.strengthA && b.strengthB ? [{ kind: 'equation', a: b.strengthA, b: b.strengthB, c: b.claim }] : []),
  ];
};
/** What stands behind the chosen name, in the order a board asks for it. */
const proofSlides = (p, n) => {
  const x = n.proof, lang = p.brief.lang, t = speech(lang), [carries, itself, sounds, apart, grows, watch] = t.reasons, inside = catalogue(n.name, p).filter(c => c.inside), all = allSentences(n, p).filter(s => !s.key.startsWith('line:') && s.key !== 'claim' && (!s.lang || s.lang === lang)), held = all.filter(s => x.marks[s.key] === 'holds'), good = (held.length > 1 || survived(n, p).breaks > 0 ? held : all).map(s => s.text);
  return [
    ...(x.meanings.length ? [{ kind: 'dictionary', name: n.name, items: x.meanings.slice(0, 5).map(m => ({ ...m, as: t.as[m.as.toLowerCase()] ?? m.as })), foot: letters(n.name, lang).slice(0, 2).join('. ') }] : []),
    ...(x.already ? [{ kind: 'line', lead: inside.length ? t.catalogue : t.along, text: x.already, marked: inside.slice(0, 5).map(c => c.product), part: n.name }] : inside.length ? [{ kind: 'line', lead: t.catalogue, text: inside.map(c => c.product).join(', '), marked: inside.slice(0, 5).map(c => c.product), part: n.name }] : []),
    ...(good.length > 1 ? [{ kind: 'said', title: t.use, items: good.slice(0, 6), foot: n.usage?.rule ?? '' }] : []),
    ...x.ads.slice(0, 3).map((a, i) => ({ kind: 'ad', lead: i ? '' : t.ads, head: a.head, text: a.body, name: n.name })),
    ...(n.card ? [{ kind: 'reasons', title: t.why(n.name), items: words([[carries, argumentFor(p, n).text === n.card.why ? '' : n.card.why], [itself, x.contains], [sounds, n.card.sound], [apart, n.card.apart], [grows, n.card.grow], [watch, n.card.concern]].map(([title, text]) => (text ? { title, text: fit(text, 190) } : null))) }] : p.decision.why ? [{ kind: 'line', lead: t.why(n.name), text: p.decision.why }] : []),
    /* an answer is never cut short: long ones get a slide for two */
    ...chunk(x.doubts.slice(0, 4), x.doubts.every(q => q.says.length < 121 && q.answer.length < 171) ? 4 : 2).map((items, i) => ({ kind: 'against', title: i ? t.more : t.against, items })),
  ];
};
/** Slide kinds: cover, quote, words, about, strengths, line, equation, case, spectrum, argument, source, name, options, others, divider, count, dictionary, said, reasons, against, system, status, close.
 *  Before a decision the deck walks through every route. After it, the deck argues for the chosen name, and the other routes shrink to one slide. "routes" brings the long version back. */
export const slides = p => {
  const b = p.brief, t = speech(b.lang), win = chosen(p), mine = win && ownRoute(p, win), long = !win || p.deck === 'routes', letter = r => LETTERS[p.routes.indexOf(r)], rs = live(p).filter(r => long || r !== mine);
  const spec = (list, on) => ({ kind: 'spectrum', title: t.routes, stem: b.stem, a: b.strengthA, b: b.strengthB, items: list.map(r => ({ letter: letter(r), title: r.title, ending: r.ending, at: r.at, on: on && r === mine })) });
  const others = rs.filter(r => r.lead && r !== mine), arg = win && argumentFor(p, win), from = win ? evidenceOf(p, win.refs).filter(e => e.kind !== 'Rival').filter((e, i) => !i || touches(e.text, `${win.name} ${win.origin}`)).slice(0, 2) : [];
  return [
    { kind: 'cover', title: win ? t.cover : t.coverRoutes, sub: win ? '' : first(b.subject) || p.title },
    ...chain(p),
    ...(isRename(b) ? [{ kind: 'case', title: t.case, items: p.caseFor.length ? p.caseFor : b.lang === 'de' ? CASE_DE : CASE }] : []),
    ...(long ? [
      ...(rs.length > 1 ? [spec(rs, false)] : []),
      ...rs.flatMap(r => {
        const own = shortlist(p).filter(n => n.routeId === r.id && n !== win), lead = r.lead || own[0]?.name || '', alts = [...new Set(words([...r.alternates, ...own.map(n => n.name)]))].filter(n => n !== lead).slice(0, 6);
        return [{ kind: 'argument', letter: letter(r), title: r.title, note: wayNote(p, r), sentence: words([b.stem, r.ending]).join(' '), text: r.argument }, ...(lead ? [{ kind: 'name', name: lead }, ...(alts.length || r.claim || r.against ? [{ kind: 'options', name: lead, claim: r.claim, alts, runs: structure(lead, b), against: r.against, or: t.or, objection: t.objection }] : [])] : [])];
      }),
    ] : others.length ? [{ kind: 'others', title: t.looked, items: others.slice(0, 6).map(r => ({ name: r.lead, sentence: words([b.stem, r.ending]).join(' '), against: fit(r.against, 130) })) }] : []),
    ...(win ? [
      { kind: 'divider', title: t.recommend },
      ...(long && mine ? [] : [{ kind: 'argument', letter: '', title: arg.title, note: arg.note, sentence: arg.sentence, text: fit(arg.text, 420) }]),
      ...(from.length && from.some(e => e.kind === 'Document' || e.kind === 'Fact' || e.kind === 'Said') ? [{ kind: 'source', title: t.source, items: from.map(e => ({ id: e.id, text: excerpt(e.text, `${win.origin} ${win.proof.already}`), from: e.from })) }] : []),
      { kind: 'count' },
      { kind: 'name', name: win.name, final: true, claim: b.claim || mine?.claim || win.card?.claim || '' },
      ...proofSlides(p, win),
      ...(systemFor(p, win).length ? [{ kind: 'system', title: t.system, name: win.name, items: systemFor(p, win) }] : []),
      ...(long && rs.length > 1 && mine ? [spec(rs, true)] : []),
      { kind: 'status', title: t.status, items: statusRows(win, b.lang) },
    ] : []),
    { kind: 'close', title: win ? t.close(win.name) : t.closeRoutes, sub: win ? b.claim || win.card?.claim || '' : '' },
  ];
};
export const statusRows = (n, lang = 'en') => {
  const c = n.clearance, t = speech(lang);
  return [
    { label: t.searches, value: t.done(c.passes.length), done: c.passes.length >= 2 },
    ...REGISTERS.map(r => ({ label: r.label, value: c.registers.includes(r.id) ? t.checked : t.open, done: c.registers.includes(r.id) })),
    { label: t.counsel, value: t.before, done: false },
  ];
};

/* ---- documents ---- */
const md = s => s.replace(/\|/g, '/').replace(/\n/g, ' ');
const section = (title, body) => (body && body.length ? `\n## ${title}\n\n${Array.isArray(body) ? body.join('\n') : body}\n` : '');
export const dossier = p => {
  const b = p.brief, q = p.reason, w = docWord(b.lang), win = chosen(p), l = p.launch, kind = KINDS.find(k => k[0] === b.kind)[1], cs = criteriaFor(b), part = (title, body, more = '') => section(`${w(title)}${more}`, body), item = (k, v) => v && `- ${w(k)}: ${v}`, bound = limits(b);
  return `# ${p.title}\n\n${b.lang === 'de' ? '' : `${kind}. `}${b.subject}\n`
    + (win ? part('Decision', [`**${win.name}**${p.decision.by ? `, ${w('decided by')} ${p.decision.by}` : ''}`, '', `${argumentFor(p, win).sentence}. ${argumentFor(p, win).text}`, '', p.decision.why]) : '')
    + part('Evidence', solid(b).map(e => `- **${e.id}** ${e.text}${e.from ? ` (${e.from})` : ''}`))
    + part('Where the evidence sets a limit', bound.map(x => `- **${x.id}** ${x.text}`))
    + part('Brief', words([item('Audience', b.audience), item('Why now', b.objective), item('Winning looks like', b.win), item('We have', b.have), item('We need', b.need), item('The name has to say', b.say), item('Never to be seen as', b.notBe.join(', ')), item('Rejected', b.rejected.map(r => r.name + (r.why ? ` (${r.why})` : '')).join(', '))]))
    + part('Reasoning', words([item('Words the rivals use as well', sameness(b).filter(x => x.rivals.length).map(x => x.word).join(', ')), item('It is all about', q.about), b.strengthA && `- ${b.strengthA}: ${q.promiseA} ${w('Can look')}: ${q.riskA}`, b.strengthB && `- ${b.strengthB}: ${q.promiseB} ${w('Can look')}: ${q.riskB}`, item('Together', q.overlap), item('Story', b.story), item('Claim', b.claim), item('Basic units', q.units.map(u => `${u.word} (${u.why})`).join('; '))]))
    + part('Routes', p.routes.map((r, i) => `- **${LETTERS[i]} ${r.title}** (${wayNote(p, r)}${r.refs.length ? `, ${r.refs.join(' ')}` : ''}). ${b.stem} ${r.ending}. ${r.argument}${r.lead ? ` ${w('Lead')}: ${r.lead}.` : ''}${r.against ? ` ${w('Against')}: ${r.against}` : ''}`))
    + part('Shortlist', shortlist(p).length ? ['| Name | Route | Type | Score | Room | Clearance | Note |', '| --- | --- | --- | --- | --- | --- | --- |', ...sortBy(shortlist(p), n => -total(n, b)).map(n => `| ${n.name} | ${md(routeName(p, n.routeId))} | ${n.type} | ${n.scored ? total(n, b) : ''} | ${room(n.votes).all ? room(n.votes).label : ''} | ${clearance(n.clearance).label} | ${md(n.note)} |`), '', `Score: ${cs.map(c => c.label).join(', ')}, 1 to 5 each, shown as 0 to 100.`] : [])
    + shortlist(p).filter(n => n.proof.meanings.length || n.proof.doubts.length).map(n => { const s = survived(n, p); return part('Proof', words([item('From', n.refs.map(id => `${id} ${byRef(b, id)?.text ?? ''}`).join('; ')), ...n.proof.meanings.map(m => `- ${m.as}: ${m.text}`), item('Already', n.proof.already), item('Contains', n.proof.contains), ...n.proof.ads.map(a => item('Lets us write', words([a.head, a.body]).join(' / '))), s.holds + s.breaks > 0 && `- ${w('Sentences')}: ${s.holds} ${w('hold')}, ${s.breaks} ${w('break')}, ${s.open} ${w('open')}`, item('Rule', n.usage?.rule), ...n.proof.doubts.map(d => `- ${w('Against')}: ${d.says} ${w('Answer')}: ${d.answer || w('open')}`)]), `: ${n.name}`); }).join('')
    + finalists(p).map(n => part('Clearance', [`${w('Status')}: ${clearance(n.clearance).label}`, '', ...n.clearance.passes.flatMap((x, i) => [`${w('Search')} ${i + 1}: ${x.advice}`, ...x.found.map(f => `- ${f.name}: ${f.what}${f.url ? ` ${f.url}` : ''}`)]), '', `${w('Registers checked')}: ${n.clearance.registers.map(id => REGISTERS.find(r => r.id === id)?.label).join(', ') || w('none yet')}`], `: ${n.name}`)).join('')
    + (l ? part('Name story', l.story) + part('Introduction', l.intro) + part('Message to the team', l.internal) + part('Press paragraph', l.press) + part('Wordmark', l.wordmark) + part('Questions people will ask', l.faq.map(f => `**${f.q}** ${f.a}\n`)) : '')
    + `\n${w('Preliminary clearance only. Final registration needs trademark counsel.')}\n`;
};
const cell = s => { const v = String(s ?? ''), safe = /^[=+\-@\t]/.test(v) ? "'" + v : v; return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe; };
export const csv = p => [['Name', 'Route', 'Search field', 'Type', 'Evidence', 'Origin', 'Known', 'State', 'Score', ...criteriaFor(p.brief).map(c => c.label), 'Flag', 'Note', 'Sat up', 'Safe', 'No', 'Clearance'], ...p.names.map(n => [n.name, routeName(p, n.routeId), n.team, n.type, n.refs.join(' '), n.origin, n.anchor, n.state, n.scored ? total(n, p.brief) : '', ...criteriaFor(p.brief).map(c => n.scores[c.id] || ''), n.flag, n.note, n.votes.up, n.votes.safe, n.votes.no, clearance(n.clearance).label])].map(r => r.map(cell).join(',')).join('\n');
export const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'names';
