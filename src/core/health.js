/** The connections. One function looks at the whole project and says where a change in one place has not arrived in another. Every finding comes with the step that mends it. */
import { plain } from './names.js';
import { alive, byRef, evidence, inUse, isDocument, solid } from './evidence.js';
import { survived } from './proof.js';
import { slips } from './craft.js';
import { barOf, coldFor, everybodyGets } from './cold.js';
import { chainPrint, chosen, clearance, evidencePrint, isLabel, linesPrint, live, shortlist } from './project.js';

const go = (view, id) => ({ type: 'Go', view, id });
/** The route a name really argues with. A route that leads with another name argues for that one. */
export const ownRoute = (p, n) => { const r = p.routes.find(x => x.id === n?.routeId); return r && [r.lead, ...r.alternates].some(x => plain(x) === plain(n.name)) ? r : null; };
export const noise = p => { const used = inUse(p); return evidence(p.brief).filter(e => e.kind === 'Noise' && !used.has(e.id)); };
const some = (when, make) => (when ? [make()] : []);
const quote = s => `\u201c${s.length > 46 ? `${s.slice(0, 44).trim()} \u2026` : s}\u201d`;

const slipText = (p, n, route) => { const k = slips(p, n, route).length; return k ? `Nobody has read the deck with a red pen yet. ${k === 1 ? 'One line sounds' : `${k} lines sound`} like a machine.` : 'Nobody has read the deck with a red pen yet.'; };
/** stop: the reveal would argue for the wrong thing. look: something upstream moved, or a gap shows in front of the client. */
export const health = p => {
  const b = p.brief, r = p.reason, now = chainPrint(p), old = on => on && on !== now, junk = noise(p), long = b.products.find(x => !isLabel(x.name)), lineLong = [...b.carries, ...b.future].find(x => !isLabel(x));
  const n = chosen(p), route = ownRoute(p, n), s = n && survived(n, p), c = n && clearance(n.clearance), cold = n && coldFor(p.cold, n.name), theirs = n && barOf(p.cold), lost = shortlist(p).filter(x => !alive(x.refs, b).length && x !== n);
  const chainRefs = [...r.refs.a, ...r.refs.b], staleRoutes = live(p).filter(x => old(x.on));
  return [
    /* brief */
    ...some(junk.length > 3, () => ({ id: 'junk', stage: 'brief', level: 'look', text: `${junk.length} of ${b.quotes.length} pasted lines are headings, dates or codes. Nothing stands on them.`, act: ['Take them out', { type: 'Tidy' }] })),
    ...some(isDocument(b.quotes) && (!b.pressure || !b.words.length || !b.facts.length && !b.products.length), () => ({ id: 'fill', stage: 'brief', level: 'look', text: 'You pasted a whole document into the quotes. The empty fields of the brief can be filled from it.', act: ['Fill the empty fields', { type: 'ReadQuotes' }] })),
    ...some(!!long, () => ({ id: 'long', stage: 'brief', level: 'look', text: `${quote(long.name)} is a description. A product needs the short name a customer would order.`, act: ['Open the field', { type: 'Focus', view: 'brief', field: 'b-products' }] })),
    ...some(!!lineLong, () => ({ id: 'lineLong', stage: 'brief', level: 'look', text: `${quote(lineLong)} is too long to stand behind a name. Use one to three words.`, act: ['Open the field', { type: 'Focus', view: 'brief', field: b.carries.includes(lineLong) ? 'b-carries' : 'b-future' }] })),
    ...some(b.signed > 0 && b.edited > b.signed, () => ({ id: 'signed', stage: 'brief', level: 'look', text: 'The brief changed after it was signed off.', act: ['Sign it off again', { type: 'Resign' }] })),
    /* reasoning */
    ...some(b.strengthA && chainRefs.length > 0 && !alive(chainRefs, b).length, () => ({ id: 'chainRefs', stage: 'reasoning', level: 'stop', text: 'The two strengths stand on lines that are gone from the brief.', act: ['Go to Reasoning', go('reasoning')] })),
    ...some(!!r.on && r.on !== evidencePrint(p), () => ({ id: 'chainOld', stage: 'reasoning', level: 'look', text: 'The evidence changed after the reasoning was built.', act: ['It still holds', { type: 'StillFits', what: 'reason' }], also: ['Build it again', { type: 'Reason' }] })),
    /* routes */
    ...some(staleRoutes.length > 0, () => ({ id: 'routesOld', stage: 'routes', level: 'look', text: `${staleRoutes.length === 1 ? 'One route was' : `${staleRoutes.length} routes were`} written for an earlier version of the reasoning.`, act: ['They still fit', { type: 'StillFits', what: 'routes' }] })),
    /* names */
    ...some(lost.length > 0, () => ({ id: 'lost', stage: 'names', level: 'look', text: `${lost.map(x => x.name).slice(0, 3).join(', ')} ${lost.length === 1 ? 'points' : 'point'} at nothing in the brief.`, act: ['Go to Names', go('names')] })),
    /* the decision and everything behind it */
    ...(n ? [
      ...some(!alive(n.refs, b).length, () => ({ id: 'noRefs', stage: 'reveal', level: 'stop', text: `${n.name} points at nothing in the brief. Say where it comes from, and it gets connected.`, act: ['Connect it', { type: 'Connect', id: n.id }] })),
      ...some(!route, () => ({ id: 'noRoute', stage: 'reveal', level: n.proof.doubts.length ? 'look' : 'stop', text: `${n.name} has no argument of its own yet, so the deck uses what is known about it. Connecting writes its route${n.proof.doubts.length ? '' : ' and its paper'}, finds the evidence and tests the reasoning against it.`, act: ['Connect it', { type: 'Connect', id: n.id }] })),
      ...some(!!route && route.state === 'dropped', () => ({ id: 'dropped', stage: 'reveal', level: 'stop', text: `${n.name} was chosen, and its route is dropped.`, act: ['Keep the route', { type: 'RouteState', id: route.id, value: 'kept' }] })),
      ...some(!!n.tension, () => ({ id: 'tension', stage: 'reasoning', level: 'look', text: n.tension.why, act: ['Bend the reasoning to the name', { type: 'Adopt', id: n.id }], also: ['Leave it', { type: 'Leave', id: n.id }] })),
      ...some(!!route && !n.proof.doubts.length, () => ({ id: 'noProof', stage: 'proof', level: 'stop', text: `Nobody has argued against ${n.name} yet.`, act: ['Write the paper', { type: 'Proof', id: n.id }] })),
      ...some(old(n.proof.on), () => ({ id: 'proofOld', stage: 'proof', level: 'look', text: `The paper for ${n.name} was written for an earlier version of the reasoning.`, act: ['Write it again', { type: 'Proof', id: n.id }], also: ['It still fits', { type: 'StillFits', what: 'proof', id: n.id }] })),
      ...some(s.fails, () => ({ id: 'fails', stage: 'proof', level: 'stop', text: `${n.name} breaks in ${s.breaks} of ${s.holds + s.breaks} sentences.${n.usage ? '' : ' Either the sentences are wrong for it, or it needs a rule.'}`, act: n.usage ? ['Go to Proof', go('proof', n.id)] : ['Find out why', { type: 'Repair', id: n.id }] })),
      ...some(!s.fails && s.holds + s.breaks < 5 && n.proof.doubts.length > 0, () => ({ id: 'unjudged', stage: 'proof', level: 'look', text: `${s.open} sentences with ${n.name} are waiting for your ear.`, act: ['Go to Proof', go('proof', n.id)] })),
      ...some(s.doubts > s.answered, () => ({ id: 'doubts', stage: 'proof', level: 'look', text: `${s.doubts - s.answered} objections against ${n.name} have no answer.`, act: ['Go to Proof', go('proof', n.id)] })),
      ...some(n.proof.doubts.length > 0 && !n.proof.ads.length, () => ({ id: 'noAds', stage: 'proof', level: 'look', text: `Nobody has written a line with ${n.name} yet.`, act: ['Write the paper again', { type: 'Proof', id: n.id }] })),
      ...some(!!p.chief && p.chief.nameId === n.id && p.chief.notes.length > 0, () => ({ id: 'notes', stage: 'reveal', level: 'look', text: `${p.chief.notes.length} ${p.chief.notes.length === 1 ? 'note' : 'notes'} from the copy chief ${p.chief.notes.length === 1 ? 'is' : 'are'} open.`, act: ['Go through them', { type: 'Focus', view: 'reveal', field: 'chief' }] })),
      ...some(n.proof.doubts.length > 0 && (!p.chief || p.chief.nameId !== n.id), () => ({ id: 'noChief', stage: 'reveal', level: 'look', text: slipText(p, n, route), act: ['Call the copy chief', { type: 'Chief' }] })),
      ...some(!!p.chief && p.chief.nameId === n.id && !p.chief.notes.length && p.chief.on !== '' && p.chief.on !== linesPrint(p), () => ({ id: 'chiefOld', stage: 'reveal', level: 'look', text: 'The deck changed after the copy chief read it.', act: ['Have it read again', { type: 'Chief' }] })),
      ...some(cold && theirs && cold.place > theirs.place, () => ({ id: 'behind', stage: 'names', level: 'look', text: `Strangers put ${n.name} at place ${cold.place} of ${cold.of}, behind \u201c${theirs.name}\u201d, which everybody gets from one plain question. You need a good reason.`, act: ['See what they heard', { type: 'Focus', view: 'names', field: 'cold' }] })),
      ...some(everybodyGets(p, n.name), () => ({ id: 'free', stage: 'names', level: 'look', text: `${n.name} also comes out of one plain question to an AI. That is no fault of the name, only a reason to be quick with the register.`, act: ['Go to Clearance', { type: 'Go', view: 'clearance' }] })),
      ...some(cold?.sore, () => ({ id: 'sore', stage: 'names', level: 'stop', text: `People who do the job dread the word ${n.name}: ${cold.pain[0]}`, act: ['See what they heard', { type: 'Focus', view: 'names', field: 'cold' }] })),
      ...some(cold?.pain.length > 0 && !cold.sore, () => ({ id: 'wince', stage: 'names', level: 'look', text: `Somebody who does the job winced at ${n.name}: ${cold.pain[0]}`, act: ['See what they heard', { type: 'Focus', view: 'names', field: 'cold' }] })),
      ...some(cold?.trade, () => ({ id: 'trade', stage: 'names', level: 'look', text: `Most strangers say ${n.name} only names the trade. Every rival may use the word, and a register may refuse it.`, act: ['See what they heard', { type: 'Focus', view: 'names', field: 'cold' }] })),
      ...some(!cold && n.proof.doubts.length > 0, () => ({ id: 'unheard', stage: 'names', level: 'look', text: `No stranger has heard ${n.name} yet. You know the story, they do not.`, act: ['Let five strangers hear it', { type: 'Cold' }] })),
      ...some(n.quick?.kind === 'taken' && c.key !== 'green', () => ({ id: 'taken', stage: 'clearance', level: 'stop', text: `${n.name} seems to be taken${n.quick.who ? `: ${n.quick.who.replace(/[.\s]+$/, '')}` : ''}.`, act: ['Check it properly', go('clearance')] })),
      ...some(c.key === 'red', () => ({ id: 'conflict', stage: 'clearance', level: 'stop', text: `${n.name} has a conflict in the clearance.`, act: ['Go to Clearance', go('clearance')] })),
      ...some((c.key === 'none' && n.quick?.kind !== 'taken') || c.key === 'yellow', () => ({ id: 'unchecked', stage: 'clearance', level: 'look', text: c.key === 'none' ? `Nobody has checked whether ${n.name} is taken.` : `The checks on ${n.name} are not finished.`, act: ['Go to Clearance', go('clearance')] })),
      ...some(!!p.launch && p.launch.nameId !== '' && p.launch.nameId !== n.id, () => ({ id: 'launchOther', stage: 'reveal', level: 'stop', text: 'The launch texts were written for another name.', act: ['Write them again', { type: 'Launch' }] })),
      ...some(!!p.launch && p.launch.nameId === n.id && old(p.launch.on), () => ({ id: 'launchOld', stage: 'reveal', level: 'look', text: 'The reasoning changed after the launch texts were written.', act: ['Write them again', { type: 'Launch' }] })),
      ...some(p.asks.length > 0, () => ({ id: 'asks', stage: 'reveal', level: 'look', text: `${p.asks.length} ${p.asks.length === 1 ? 'question' : 'questions'} only the client can answer ${p.asks.length === 1 ? 'is' : 'are'} open.`, act: ['Go through them', { type: 'Focus', view: 'brief', field: 'asks' }] })),
      ...some(!p.decision.by.trim(), () => ({ id: 'by', stage: 'reveal', level: 'look', text: 'Nobody is named who decided.', act: ['Fill it in', { type: 'Focus', view: 'reveal', field: 'db' }] })),
    ] : []),
  ];
};
export const stops = p => health(p).filter(h => h.level === 'stop');
/** Quotes for a slide: sentences somebody said, the ones in use first. A document has none, however long it is. */
export const spoken = p => { const used = inUse(p), said = solid(p.brief).filter(e => e.kind === 'Said'); return [...said.filter(e => used.has(e.id)), ...said.filter(e => !used.has(e.id))]; };
export const evidenceOf = (p, refs) => alive(refs, p.brief).map(id => byRef(p.brief, id));
