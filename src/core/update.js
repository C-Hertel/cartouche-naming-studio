/** update(model, msg, env) -> [model, commands]. Pure: time and fresh ids arrive in env, effects leave as values. */
import { arr, getOrElse, obj, range, str, uniqBy } from './fp.js';
import { fresh, inspect, parseNames, plain, tidy } from './names.js';
import { autoShortlist, briefOf, cardOf, caseOf, chainPrint, chosen, evidencePrint, LETTERS, linesPrint, finalists, forStrangers, launchOf, nameOf, newName, newProject, passOf, projectOf, reasonOf, routeOf, shortlist, toCheck, worthScoring } from './project.js';
import { sieve } from './evidence.js';
import { reledger } from './ledger.js';
import { noise, ownRoute } from './health.js';
import { chiefNotes, chiefOf, claimLines, redline, settle as agree } from './craft.js';
import { allSentences, proofOf } from './proof.js';
import * as ask from './prompts.js';
import { barOf, coldFor, coldOf, doorOrder, mix, soreFrom, voteFrom } from './cold.js';
import { DOOR, FRESH_WAYS, INSIDERS, STRANGERS } from '../data/method.js';
import { asked, chains, connection, json, mergeBrief, nameLines, quickLines, repair, routeList, scoreLines, wall } from './decode.js';

export const VIEWS = ['home', 'brief', 'reasoning', 'routes', 'names', 'proof', 'room', 'clearance', 'reveal', 'check', 'method'];
/** Somebody who came through the public link: the page runs inside Claude, and Claude does not work for this person here. */
export const visitor = m => m.hosted && (m.guest || (m.ai === 'no' && m.mode === 'local'));
export const STAGE_VIEWS = ['brief', 'reasoning', 'routes', 'names', 'proof', 'room', 'clearance', 'reveal'];
const filter0 = { q: '', route: '', team: '', type: '', sort: 'best' };
export const init = { mode: 'loading', ai: 'unknown', hosted: false, guest: false, projects: {}, busy: {}, run: null, auto: null, ui: { view: 'home', pid: '', nameId: '', tab: 'pool', filter: filter0, limit: 240, at: 0, told: false, options: [], check: { name: '', answer: null }, slide: -1, volume: 120, proofId: '', editing: '', swap: '', unfold: '' } };

const PARALLEL = 2, LISTED = ['quotes', 'facts', 'products', 'words', 'competitors', 'future', 'carries', 'uses', 'admired', 'rejected', 'avoid', 'notBe', 'old'], split = v => str(v).split('\n').map(s => s.trim()).filter(Boolean);
const project = m => m.projects[m.ui.pid];
const ui = (m, x) => ({ ...m, ui: { ...m.ui, ...x } });
/** A verdict belongs to a sentence somebody said aloud. When the words of that sentence change, it waits for the ear again. */
const settle = (p, q) => (q.names === p.names && q.brief === p.brief ? q : { ...q, names: q.names.map(n => {
  const old = p.names.find(x => x.id === n.id), keys = Object.keys(n.proof.marks);
  if (!old || !keys.length) return n;
  const was = new Map(allSentences(old, p).map(s => [s.key, s.text])), now = new Map(allSentences(n, q).map(s => [s.key, s.text])), stale = keys.filter(k => was.has(k) && now.has(k) && was.get(k) !== now.get(k));
  return stale.length ? { ...n, proof: { ...n.proof, marks: Object.fromEntries(Object.entries(n.proof.marks).filter(([k]) => !stale.includes(k))) } } : n;
}) });
const edit = (m, pid, f, env) => { const p = m.projects[pid]; if (!p) return [m, []]; const q = { ...settle(p, f(p)), at: env.now }; return [{ ...m, projects: { ...m.projects, [pid]: q } }, [{ type: 'Save', project: q }]]; };
const here = (m, f, env) => edit(m, m.ui.pid, f, env);
const mapName = (p, id, f) => ({ ...p, names: p.names.map(n => (n.id === id ? f(n) : n)) });
const mapRoute = (p, id, f) => ({ ...p, routes: p.routes.map(r => (r.id === id ? f(r) : r)) });
const busy = (m, key, text) => ({ ...m, busy: { ...m.busy, [key]: text } });
const calm = (m, key) => ({ ...m, busy: Object.fromEntries(Object.entries(m.busy).filter(([k]) => k !== key)) });
const toast = (text, undo) => ({ type: 'Toast', text, undo });
const then = ([m, cmds], f) => { const [n, more] = f(m); return [n, [...cmds, ...more]]; };
const request = (key, pid, prompt, extra = {}) => ({ type: 'Ask', key, pid, prompt, tier: 'default', ...extra });

/* ---- long runs: generating and scoring work through a queue, two requests at a time ---- */
const startNext = (m) => {
  const r = m.run, p = r && m.projects[r.pid];
  if (!r || !p) return [m, []];
  const free = PARALLEL - r.active.length, picks = range(Math.max(0, free)).map(i => r.next + i).filter(i => i < r.jobs.length);
  if (!picks.length && !r.active.length && r.kind === 'door') { const q = { ...p, door: doorOrder(r.votes) }; return freeze({ ...m, run: null, projects: { ...m.projects, [p.id]: q } }, q, { now: r.at }); }
  if (!picks.length && !r.active.length && r.kind === 'fresh') { const all = r.lists.flat(); return all.length < 12 ? generate({ ...m, run: null }, p, r.lists) : [{ ...m, run: { ...r, picking: true } }, r.picking ? [] : [request('pick:go', r.pid, ask.outsider(p, mix(all, r.at)))]]; }
  if (!picks.length && !r.active.length) return [{ ...m, run: null }, [{ type: 'RunDone', kind: r.kind, got: r.got }]];
  const cmds = picks.map(i => (r.kind === 'generate'
    ? request(`generate:${i}`, r.pid, r.jobs[i].list ? ask.carry(p, r.jobs[i].list, r.jobs[i].best) : r.jobs[i].dir ? ask.secondRound(p, r.jobs[i].dir, r.jobs[i].n, p.names.map(n => n.name)) : ask.generate(p, r.jobs[i], p.names.map(n => n.name)), { stream: true, tier: 'complex' })
    : r.kind === 'fresh' ? request(`fresh:${i}`, r.pid, ask.freshAsk(p, r.jobs[i]), { tier: 'complex' })
    : r.kind === 'door' ? request(`door:${i}`, r.pid, ask.door(p, r.jobs[i], mix(r.list, r.at + i * 211)))
    : r.kind === 'cold' ? request(`cold:${i}`, r.pid, (INSIDERS.some(x => x.id === r.jobs[i]) ? ask.insider : ask.stranger)(p, r.jobs[i], mix([...p.cold.names, ...p.cold.bench], p.cold.at + i * 101)))
    : request(`score:${i}`, r.pid, ask.score(p, r.jobs[i].flatMap(id => p.names.filter(n => n.id === id))))));
  return [{ ...m, run: { ...r, next: r.next + picks.length, active: [...r.active, ...picks] } }, cmds];
};
const finishJob = (m, i, got) => startNext({ ...m, run: { ...m.run, active: m.run.active.filter(x => x !== i), done: m.run.done + 1, got: m.run.got + got } });
/** A lost batch gets a second chance at the end of the queue, when Claude is less busy. */
const again = (m, i, error) => { const r = m.run, once = !(r.again ?? []).includes(i); return then(startNext({ ...m, run: { ...r, active: r.active.filter(x => x !== i), done: r.done + (once ? 0 : 1), jobs: once ? [...r.jobs, r.jobs[i]] : r.jobs, again: once ? [...(r.again ?? []), r.jobs.length] : r.again } }), n => [n, once ? [] : [toast(error)]]); };
/** Every generated name passes the sieve: a link to real evidence, away from what every AI offers, away from the first forty. */
const addParsed = (m, pid, i, text, done, env) => {
  const p = m.projects[pid], job = m.run.jobs[i], parsed = parseNames(text, done).map(n => ({ ...n, why: sieve(n, p) }));
  const incoming = fresh(parsed.filter(n => !n.why), p.names).filter(n => !p.brief.rejected.some(r => plain(r.name) === plain(n.name)));
  const own = n => { const r = p.routes[LETTERS.indexOf(n.letter || '?')]; return r && r.state !== 'dropped' ? r.id : ''; };
  const added = incoming.map((n, k) => newName(env.ids[k] ?? `${env.now}-${i}-${k}`, n.name, { ...n, team: job.team, sent: job.dir?.where ?? '', routeId: own(n), routed: !!own(n) }, p.brief)), count = why => parsed.filter(n => n.why === why).length;
  const sifted = done ? { written: p.sieve.written + parsed.length, nolink: p.sieve.nolink + count('nolink'), generic: p.sieve.generic + count('generic'), obvious: p.sieve.obvious + count('obvious') } : p.sieve;
  if (!added.length && !done) return [m, 0];
  return [{ ...m, projects: { ...m.projects, [pid]: { ...p, sieve: sifted, names: [...p.names, ...added], at: env.now } } }, added.length];
};
/** The sheets of the team without the file join the seven search fields. What the outsider picked gets a second look. */
const generate = (m, p, lists = [], best = []) => startNext(ui({ ...m, run: { kind: 'generate', pid: p.id, jobs: [...lists.filter(list => list.length).map(list => ({ team: 'fresh', routeId: '', n: list.length, list, best: best.filter(x => list.includes(x)) })), ...ask.plan(p, m.ui.volume)], next: 0, active: [], done: 0, got: 0 } }, { tab: 'pool', filter: filter0, limit: 600 }));

/** The first team never sees the file. Without it the round runs all the same. */
const freshEyes = (m, p, env) => startNext({ ...m, run: { kind: 'fresh', pid: p.id, at: env.now, lists: [], jobs: FRESH_WAYS.map(w => w.id), next: 0, active: [], done: 0, got: 0 } });
/** Where the creative director pointed, one request for each place. */
const second = (m, p) => startNext(ui({ ...m, run: { kind: 'generate', pid: p.id, jobs: p.wall.next.map(dir => ({ team: 'second', routeId: '', n: 14, dir })), next: 0, active: [], done: 0, got: 0 } }, { tab: 'pool', filter: filter0, limit: 600 }));

/** Five strangers hear the list twice, every time in a new order. One hearing alone depends too much on the mood of the day. */
const freeze = (m, p, env) => {
  const names = forStrangers(p).map(n => n.name), bench = p.plain.filter(x => !names.some(n => plain(x).startsWith(plain(n)) || plain(n).startsWith(plain(x)))).slice(0, 3), q = { ...p, cold: { at: env.now, names, bench, votes: [], sore: [] } };
  return startNext({ ...m, projects: { ...m.projects, [p.id]: q }, run: { kind: 'cold', pid: p.id, jobs: [...STRANGERS, ...STRANGERS, ...INSIDERS].map(s => s.id), next: 0, active: [], done: 0, got: 0 } });
};

/** A long pool goes past eight readers at the door first. One screener misses the best word of a pool more often than eight readers do. */
const atTheDoor = (m, p, env) => { const xs = p.names.filter(n => n.state !== 'out' && n.flag !== 'out' && n.quick?.kind !== 'taken'); return xs.length < 24 ? freeze(m, p, env) : startNext({ ...m, run: { kind: 'door', pid: p.id, at: env.now, list: xs.map(n => n.name), votes: [], jobs: DOOR.map(s => s.id), next: 0, active: [], done: 0, got: 0 } }); };

/* ---- both rounds in one go: every step starts when the one before has answered ---- */
export const ROUNDS = [['Generate', 'First round'], ['Score', 'Screening'], ['Cold', 'Strangers hear them'], ['Director', 'The creative director'], ['Second', 'Second round'], ['Score', 'Screening'], ['Quick', 'A look on the web'], ['Cold', 'Strangers again'], ['Director', 'The cards']];
/** When strangers still prefer what everybody gets, the team goes back once more. After that a person decides. */
export const THIRD = [['Second', 'Third round'], ['Score', 'Screening'], ['Cold', 'Strangers once more'], ['Director', 'The last cards']];
export const inFront = p => { const bar = barOf(p.cold); return (p.wall?.cards ?? []).filter(c => { const x = coldFor(p.cold, c.name); return x && (!bar || x.place < bar.place); }).length; };
const advance = (m, env) => {
  const a = m.auto, p = a && m.projects[a.pid], steps = a?.steps ?? ROUNDS;
  if (!p || m.run || Object.keys(m.busy).length) return [m, []];
  /* somebody who declined the web search gets both rounds without it */
  if (steps[a.at]?.[0] === 'Quick' && !a.web) return advance({ ...m, auto: { ...a, at: a.at + 1 } }, env);
  if (a.at >= steps.length && steps === ROUNDS && p.wall?.next.length && p.cold?.votes.length && inFront(p) < 2) return advance({ ...m, auto: { ...a, steps: [...ROUNDS, ...THIRD] } }, env);
  if (a.at >= steps.length) return [{ ...m, auto: null }, [toast(p.wall?.cards.length ? `${p.wall.cards.length} cards are on the table` : 'The rounds are done')]];
  const type = steps[a.at][0], [n, cmds] = step({ ...m, auto: { ...a, at: a.at + 1 }, ui: { ...m.ui, pid: a.pid } }, { type }, env), back = { ...n, ui: { ...n.ui, pid: m.ui.pid } };
  return cmds.some(c => c.type === 'Ask') ? [back, cmds] : then([back, []], x => advance(x, env));
};

/** The answer to Connect: the name gets its own route and its evidence, a new fact goes into the brief, and the paper follows when there is none. */
const connected = (m, p, id, v, env) => {
  const n = p.names.find(x => x.id === id), old = n && ownRoute(p, n), found = n && connection(v, n, old?.id ?? env.ids[0], p.brief), said = n && (n.why || (p.decision.nameId === id ? p.decision.why : ''));
  /* a fact counts only when a person has said it */
  const c = found && { ...found, fact: said ? found.fact : '' };
  if (!c) return [m, [toast('No argument came back. Say in one sentence where the name comes from and run it again.')]];
  const built = q => {
    const brief = c.fact ? reledger(q.brief, { ...q.brief, facts: [...q.brief.facts, c.fact], edited: q.brief.edited }) : q.brief, added = c.fact ? [`N${brief.no.N.seq.at(-1)}`] : [], route = { ...c.route, refs: [...c.route.refs, ...added], on: chainPrint(q) };
    const base = old ? q.routes.map(r => (r.id === old.id ? route : r)) : [...q.routes.filter((r, i) => q.routes.length < 12 || i !== q.routes.findIndex(x => x.state === 'dropped')), route];
    return mapName({ ...q, brief, routes: base }, id, x => ({ ...x, ...c.name, refs: [...new Set([...x.refs, ...c.name.refs, ...added])], routeId: route.id, routed: true, tension: c.tension, state: x.state === 'pool' || x.state === 'out' ? 'short' : x.state }));
  };
  return then(edit(m, p.id, q => { const next = built(q); return { ...next, reason: q.reason.on ? { ...next.reason, on: evidencePrint(next) } : next.reason }; }, env), x => (n.proof.doubts.length ? [x, [toast(`${n.name} has its own argument now`)]] : writeProof(x, x.projects[p.id], x.projects[p.id].names.find(y => y.id === id))));
};
/** A better wording leaves the argument where it was, so nothing that was built on it grows old. */
const restamp = (was, q) => { const a = chainPrint(was), b = chainPrint(q), on = x => (x && x.on === a ? { ...x, on: b } : x); return a === b ? q : { ...q, routes: q.routes.map(on), names: q.names.map(n => (n.proof.on === a ? { ...n, proof: { ...n.proof, on: b } } : n)), launch: on(q.launch) }; };
/** The chain bends to the chosen name. What was said about a strength that is gone goes with it, and the paper is marked as written before. */
const bend = (q, n) => {
  const c = n.tension.chain, b = q.brief, r = q.reason, same = (x, y) => !x || plain(x) === plain(y), A = same(c.strengthA, b.strengthA), B = same(c.strengthB, b.strengthB), take = (k, stays) => c[k] || (stays ? r[k] : '');
  const brief = { ...b, ...Object.fromEntries(['strengthA', 'strengthB', 'story', 'claim'].filter(k => c[k]).map(k => [k, c[k]])) };
  const reason = { ...r, about: c.about || r.about, drive: c.drive.length ? c.drive : same(c.about, r.about) ? r.drive : [], promiseA: take('promiseA', A), riskA: take('riskA', A), promiseB: take('promiseB', B), riskB: take('riskB', B), overlap: take('overlap', A && B), client: take('client', true), refs: { about: same(c.about, r.about) ? r.refs.about : n.refs, a: A ? r.refs.a : n.refs, b: B ? r.refs.b : n.refs } };
  const next = { ...q, brief, reason };
  return mapRoute(mapName(next, n.id, x => ({ ...x, tension: null, proof: { ...x.proof, on: x.proof.doubts.length ? chainPrint(q) : '' } })), n.routeId, x => ({ ...x, on: chainPrint(next) }));
};
const writeProof = (m, p, n) => [busy(m, `proof:${n.id}`, `Writing the paper for ${n.name} and the case against it. About a minute`), [request(`proof:${n.id}`, p.id, ask.proof(p, n), { tier: 'complex' })]];

const answered = (m, msg, env) => {
  const [tag, arg = '', extra = ''] = msg.key.split(':'), p = m.projects[msg.pid], quiet = calm(m, msg.key);
  if (tag === 'judge') { const v = getOrElse(json(msg.text), null); return [v ? ui(quiet, { check: { ...m.ui.check, answer: Object.fromEntries(['origin', 'known', 'good', 'bad', 'sounds', 'languages', 'ask'].map(k => [k, str(obj(v)[k])])) } }) : quiet, v ? [] : [toast('Claude answered without usable data. Try again.')]]; }
  if (!p) return [quiet, []];
  if (tag === 'generate') {
    if (!m.run || m.run.kind !== 'generate') return [quiet, []];
    const i = Number(arg), [next, got] = addParsed(quiet, msg.pid, i, msg.text, true, env), [after, cmds] = finishJob(next, i, got);
    return [after, [{ type: 'Save', project: after.projects[msg.pid] }, ...cmds]];
  }
  if (tag === 'score') {
    if (!m.run || m.run.kind !== 'score') return [quiet, []];
    const found = new Map(scoreLines(msg.text, p).map(s => [s.id, s]));
    const q = { ...p, at: env.now, names: p.names.map(n => (found.has(n.id) ? { ...n, ...found.get(n.id), scored: true, state: found.get(n.id).flag === 'out' && n.state === 'pool' ? 'out' : n.state } : n)) };
    const [after, cmds] = finishJob({ ...quiet, projects: { ...m.projects, [p.id]: q } }, Number(arg), found.size);
    return [after, [{ type: 'Save', project: q }, ...cmds]];
  }
  if (tag === 'plain') { const list = nameLines(msg.text).slice(0, 12); return then(edit(quiet, p.id, q => ({ ...q, plain: list }), env), n => atTheDoor(n, n.projects[p.id], env)); }
  if (tag === 'door') {
    if (!m.run || m.run.kind !== 'door') return [quiet, []];
    const by = new Map(p.names.map(n => [plain(n.name), n.name])), vote = uniqBy(nameLines(msg.text).map(x => by.get(plain(x))).filter(Boolean), x => x).slice(0, 15);
    return finishJob({ ...quiet, run: { ...m.run, votes: [...m.run.votes, vote] } }, Number(arg), vote.length ? 1 : 0);
  }
  if (tag === 'cold') {
    if (!m.run || m.run.kind !== 'cold' || !p.cold) return [quiet, []];
    const who = m.run.jobs[Number(arg)], said = getOrElse(json(msg.text), {});
    if (INSIDERS.some(x => x.id === who)) { const heard = Array.isArray(said.sore), q = heard ? { ...p, at: env.now, cold: coldOf({ ...p.cold, sore: [...p.cold.sore, ...soreFrom(said, p.cold, who)] }) } : p, [after, cmds] = finishJob({ ...quiet, projects: { ...m.projects, [p.id]: q } }, Number(arg), heard ? 1 : 0); return [after, [{ type: 'Save', project: q }, ...cmds]]; }
    const v = voteFrom(said, p.cold, who), q = v.ranking.length > 2 ? { ...p, at: env.now, cold: coldOf({ ...p.cold, votes: [...p.cold.votes, v] }) } : p, [after, cmds] = finishJob({ ...quiet, projects: { ...m.projects, [p.id]: q } }, Number(arg), v.ranking.length > 2 ? 1 : 0);
    return [after, [{ type: 'Save', project: q }, ...cmds]];
  }
  if (tag === 'ready') return [m.auto ? { ...quiet, auto: { ...m.auto, web: true } } : quiet, []];
  if (tag === 'quick') { const found = new Map(quickLines(msg.text, p, env.now)); return found.size ? edit(quiet, p.id, q => ({ ...q, names: q.names.map(n => (found.has(n.id) ? { ...n, quick: found.get(n.id) } : n)) }), env) : [quiet, [toast('The search brought nothing usable. Run it again.')]]; }
  if (tag === 'obvious') { const list = nameLines(msg.text); return then(edit(quiet, p.id, q => ({ ...q, obvious: list }), env), n => (arg === 'go' && !n.run ? freshEyes(n, n.projects[p.id], env) : [n, []])); }
  if (tag === 'fresh') {
    if (m.run?.kind !== 'fresh') return [quiet, []];
    const seen = new Set(m.run.lists.flat().map(plain)), list = uniqBy(nameLines(msg.text), plain).filter(x => !seen.has(plain(x))).slice(0, 40);
    return finishJob({ ...quiet, run: { ...m.run, lists: [...m.run.lists, list] } }, Number(arg), list.length);
  }
  if (tag === 'pick') { if (m.run?.kind !== 'fresh') return [quiet, []]; const all = new Map(m.run.lists.flat().map(x => [plain(x), x])); return generate({ ...quiet, run: null }, p, m.run.lists, uniqBy(nameLines(msg.text).map(x => all.get(plain(x))).filter(Boolean), x => x).slice(0, 9)); }
  if (tag === 'claims') { const c = claimLines(msg.text, p.brief); return c.list.length ? edit(quiet, p.id, q => ({ ...q, bench: { written: q.bench.written + c.written, list: [...c.list, ...q.bench.list].slice(0, 20) } }), env) : [quiet, [toast(c.written ? `${c.written} claims came back and none survived the kill list. Run it again.` : 'No claims came back. Run it again.')]]; }
  const v = getOrElse(json(msg.text), null);
  if (v === null) return [quiet, [toast('Claude answered without usable data. Run it again.')]];
  switch (tag) {
    case 'read': return then(edit(quiet, p.id, q => ({ ...q, title: q.title === 'New name' && str(obj(v).title) ? str(obj(v).title) : q.title, brief: { ...mergeBrief(q.brief, v), signed: arg ? q.brief.signed : 0, edited: env.now }, asks: [...q.asks, ...asked(arr(obj(v).questions).slice(0, 3), q.asks, 'brief', env.ids)] }), env), n => [n, [toast(arg ? 'The empty fields are filled from the document. Check them.' : 'Brief filled from your text. Check the quotes, products and claims.')]]);
    case 'reason': { const options = chains(v, p.brief); return [ui(quiet, { options }), options.length ? [] : [toast('No chain came back that stands on your evidence. Add quotes or products and run it again.')]]; }
    case 'routes': return edit(quiet, p.id, q => ({ ...q, asks: [...q.asks, ...asked(arr(obj(v).routes).map(r => obj(r).ask), q.asks, 'routes', env.ids.slice(40))], routes: [...q.routes, ...routeList(v, env.ids, q.brief).map(r => ({ ...r, on: chainPrint(q) }))].slice(0, 12) }), env);
    case 'director': { const w = wall(v, p); if (!w.cards.length) return [quiet, [toast('No cards came back. Run it again.')]]; const on = new Set(w.cards.map(c => plain(c.name))); return edit(quiet, p.id, q => ({ ...q, wall: { ...w, at: env.now, round: (q.wall?.round ?? 0) + 1, size: ask.onTheWall(q).length }, names: q.names.map(n => (on.has(plain(n.name)) && n.state === 'pool' ? { ...n, state: 'short' } : n)) }), env); }
    case 'proof': return edit(quiet, p.id, q => mapName({ ...q, asks: [...q.asks, ...asked(obj(v).asks, q.asks, arg, env.ids)] }, arg, n => ({ ...n, card: cardOf(v), proof: { ...proofOf(v), on: chainPrint(q), marks: Object.fromEntries(Object.entries(n.proof.marks).filter(([k]) => !k.startsWith('own:'))) } })), env);
    case 'connect': return connected(quiet, p, arg, v, env);
    case 'repair': { const u = repair(v); return u ? edit(quiet, p.id, q => mapName(q, arg, n => ({ ...n, usage: u, proof: { ...n.proof, marks: Object.fromEntries(Object.entries(n.proof.marks).filter(([k]) => !k.startsWith('fix:'))) } })), env) : [quiet, [toast('Claude found no reason. Run it again.')]]; }
    case 'clear': return edit(quiet, p.id, q => mapName(q, arg, n => { const pass = { ...passOf(v), at: env.now }, sources = arr(msg.sources).map(str), passes = [...n.clearance.passes]; passes[Number(extra) - 1] = { ...pass, found: pass.found.map((f, i) => (f.url ? f : { ...f, url: /^https:\/\//.test(sources[i] ?? '') ? sources[i] : '' })) }; return { ...n, clearance: { ...n.clearance, passes: passes.filter(Boolean), verdict: n.clearance.verdict === 'green' && pass.verdict === 'red' ? '' : n.clearance.verdict } }; }), env);
    case 'chief': { const n = p.names.find(x => x.id === arg), route = ownRoute(p, n); return edit(quiet, p.id, q => ({ ...q, chief: { ...chiefOf({ ...obj(v), at: env.now, settled: q.chief?.nameId === arg ? q.chief.settled : [] }), nameId: arg, on: linesPrint(q), notes: chiefNotes(v, q, n, route) } }), env); }
    case 'case': return edit(quiet, p.id, q => ({ ...q, caseFor: caseOf(obj(v).case) }), env);
    case 'launch': return edit(quiet, p.id, q => ({ ...q, launch: { ...launchOf(v), nameId: q.decision.nameId, on: chainPrint(q) } }), env);
    default: return [quiet, []];
  }
};

/** What a yes or a no does: it becomes a numbered fact. A no is worth as much, because nobody writes the line again. */
const told = (q, text) => ({ ...q, brief: { ...reledger(q.brief, { ...q.brief, facts: [...q.brief.facts, text] }), edited: q.brief.edited } });
const noted = q => `N${q.brief.no.N.seq.at(-1)}`;
/** New evidence is no reason to doubt a chain that was built without it. */
const keepChain = (was, q) => (was.reason.on === evidencePrint(was) ? { ...q, reason: { ...q.reason, on: evidencePrint(q) } } : q);

const step = (m, msg, env) => {
  const p = project(m);
  switch (msg.type) {
    case 'Loaded': {
      /* an example saved by the first version has no reasoning and makes room for the new one */
      const raw = Object.fromEntries(Object.entries(msg.projects).filter(([, x]) => !(obj(x).example && !obj(x).reason))), stored = Object.fromEntries(Object.values(raw).filter(x => !obj(x).gone).map(projectOf).filter(x => x.id).map(x => [x.id, x]));
      const examples = Object.fromEntries((msg.examples ?? []).filter(x => !raw[x.id]).map(x => [x.id, projectOf(x)])), projects = { ...examples, ...stored }, pid = projects[msg.pid] ? msg.pid : '';
      return [ui({ ...m, mode: msg.mode, hosted: !!msg.hosted, guest: !!msg.guest, projects }, { pid, view: STAGE_VIEWS.includes(m.ui.view) && !pid ? 'home' : m.ui.view }), []];
    }
    case 'Ai': return [{ ...m, ai: msg.on ? 'yes' : 'no' }, []];
    case 'Go': { const view = STAGE_VIEWS.includes(msg.view) && !p ? 'home' : msg.view; return [ui(m, { view, nameId: '', slide: -1, told: false, options: msg.view === 'reasoning' ? m.ui.options : [], editing: '', proofId: msg.id ?? m.ui.proofId }), [{ type: 'Hash', view }]]; }
    case 'Open': return [ui(m, { pid: msg.id, view: msg.view ?? 'brief', nameId: '', tab: 'pool', filter: filter0, at: 0, told: false, options: [], slide: -1, proofId: '', editing: '' }), [{ type: 'Hash', view: msg.view ?? 'brief' }, { type: 'Remember', pid: msg.id }]];
    case 'New': { const q = newProject(env.ids[0], msg.title || 'New name', env.now); return then([{ ...m, projects: { ...m.projects, [q.id]: q } }, [{ type: 'Save', project: q }]], n => update(n, { type: 'Open', id: q.id }, env)); }
    case 'Import': { const q = { ...projectOf(msg.data), id: env.ids[0], example: false, at: env.now }; return then([{ ...m, projects: { ...m.projects, [q.id]: q } }, [{ type: 'Save', project: q }, toast('Project imported')]], n => update(n, { type: 'Open', id: q.id }, env)); }
    case 'RemoveProject': { const old = m.projects[msg.id]; return [ui({ ...m, projects: Object.fromEntries(Object.entries(m.projects).filter(([k]) => k !== msg.id)) }, { view: 'home', pid: '' }), [{ type: 'Remove', id: msg.id, example: old?.example }, { type: 'Hash', view: 'home' }, toast('Project deleted', { type: 'Restore', project: old })]]; }
    case 'Restore': return [{ ...m, projects: { ...m.projects, [msg.project.id]: msg.project } }, [{ type: 'Save', project: msg.project }]];
    case 'Title': return here(m, q => ({ ...q, title: msg.value || 'Untitled' }), env);

    /* brief */
    case 'Brief': {
      const v = LISTED.includes(msg.field) ? briefOf({ [msg.field]: msg.value })[msg.field] : msg.value;
      return here(m, q => ({ ...q, brief: { ...reledger(q.brief, { ...q.brief, [msg.field]: v }), edited: env.now } }), env);
    }
    case 'Toggle': return here(m, q => { const xs = q.brief[msg.field], next = xs.includes(msg.value) ? xs.filter(x => x !== msg.value) : [...xs, msg.value]; return { ...q, brief: { ...q.brief, [msg.field]: msg.max ? next.slice(-msg.max) : next, edited: env.now } }; }, env);
    case 'Resign': return here(m, q => ({ ...q, brief: { ...q.brief, signed: env.now } }), env);
    case 'Tidy': { const out = new Set(noise(p).map(e => e.id)), k = i => `Q${p.brief.no.Q.seq[i]}`, brief = reledger(p.brief, { ...p.brief, quotes: p.brief.quotes.filter((_, i) => !out.has(k(i))) }); return then(here(m, q => ({ ...q, brief }), env), n => [n, [toast(`${out.size} lines taken out. Every other number stays.`, { type: 'Restore', project: p })]]); }
    case 'ReadQuotes': return [busy(m, 'read:quotes', 'Reading the document'), [request('read:quotes', p.id, ask.readBrief(p.brief.quotes.map(q => [q.text, q.who].filter(Boolean).join(' | ')).join('\n')))]];
    case 'Sign': return then(here(m, q => ({ ...q, brief: { ...q.brief, signed: q.brief.signed ? 0 : env.now + 1 } }), env), n => (p.brief.signed ? [n, []] : update(n, { type: 'Go', view: 'reasoning' }, env)));
    case 'Read': return [busy(m, 'read', 'Reading your text'), [request('read', p.id, ask.readBrief(msg.text))]];

    /* what only the client knows */
    case 'Yes': { const a = p.asks.find(x => x.id === msg.id), text = str(msg.value).trim() || a.fact; if (!text) return [m, [toast('Write the answer down first.')]]; return then(here(m, q => keepChain(q, { ...told(q, text), asks: q.asks.filter(x => x.id !== a.id) }), env), n => [n, [toast(`Now it is evidence: ${noted(n.projects[p.id])}`, { type: 'Restore', project: p })]]); }
    case 'No': { const a = p.asks.find(x => x.id === msg.id); return here(m, q => keepChain(q, { ...(a.fact ? told(q, `${q.brief.lang === 'de' ? 'Stimmt hier nicht' : 'Not so here'}: ${a.fact}`) : q), asks: q.asks.filter(x => x.id !== a.id) }), env); }

    /* reasoning */
    case 'Reason': return [ui(busy(m, 'reason', 'Building three chains from your evidence. About a minute'), { options: [] }), [request('reason', p.id, ask.reason(p), { tier: 'complex' })]];
    case 'PickChain': { const { strengthA, strengthB, story, claim, stem, ...r } = msg.option; return then(here(m, q => ({ ...q, reason: { ...reasonOf(r, q.brief), on: evidencePrint(q) }, brief: { ...q.brief, strengthA, strengthB, story, claim, stem } }), env), n => [ui(n, { options: [] }), []]); }
    case 'Link': return here(m, q => ({ ...q, reason: reasonOf({ ...q.reason, [msg.field]: msg.value }, q.brief) }), env);
    case 'LinkRef': return here(m, q => { const xs = q.reason.refs[msg.field], next = xs.includes(msg.value) ? xs.filter(x => x !== msg.value) : [...xs, msg.value]; return { ...q, reason: { ...q.reason, refs: { ...q.reason.refs, [msg.field]: next } } }; }, env);

    case 'Adopt': { const n = p.names.find(x => x.id === msg.id); return then(here(m, q => bend(q, n), env), x => [x, [toast(`The reasoning now leads to ${n.name}`, { type: 'Restore', project: p })]]); }
    case 'Leave': return here(m, q => mapName(q, msg.id, n => ({ ...n, tension: null })), env);
    case 'StillFits': return here(m, q => (msg.what === 'reason' ? { ...q, reason: { ...q.reason, on: evidencePrint(q) } } : msg.what === 'routes' ? { ...q, routes: q.routes.map(r => ({ ...r, on: chainPrint(q) })) } : mapName(q, msg.id, n => ({ ...n, proof: { ...n.proof, on: chainPrint(q) } }))), env);

    case 'Claims': return [busy(m, 'claims', 'Writing twenty claims. About half a minute'), [request('claims', p.id, ask.claims(p), { tier: 'complex' })]];
    case 'PickClaim': return here(m, q => ({ ...q, brief: { ...q.brief, claim: msg.value }, bench: { ...q.bench, list: [...(q.brief.claim && !q.bench.list.some(c => c.text === q.brief.claim) ? [{ text: q.brief.claim, why: '' }] : []), ...q.bench.list.filter(c => c.text !== msg.value)] } }), env);
    case 'ClearBench': return here(m, q => ({ ...q, bench: { written: 0, list: [] } }), env);

    /* routes */
    case 'Routes': return [busy(m, 'routes', 'Working out the arguments. One to three minutes'), [request('routes', p.id, ask.routes(p), { tier: 'complex' })]];
    case 'AddRoute': return then(here(m, q => ({ ...q, routes: [...q.routes, routeOf({ id: env.ids[0], title: 'New route', at: 50 })].slice(0, 12) }), env), n => [ui(n, { editing: env.ids[0] }), []]);
    case 'EditRoute': return [ui(m, { editing: m.ui.editing === msg.id ? '' : msg.id }), []];
    case 'Route': return here(m, q => mapRoute(q, msg.id, r => routeOf({ ...r, [msg.field]: msg.value }, q.brief)), env);
    case 'RouteState': return here(m, q => mapRoute(q, msg.id, r => ({ ...r, state: r.state === msg.value ? 'open' : msg.value })), env);

    /* names */
    case 'Volume': return [ui(m, { volume: msg.value }), []];
    case 'Generate': return m.run || m.busy['obvious:go'] ? [m, []] : p.obvious.length ? (p.names.some(n => n.team === 'fresh') ? generate(m, p) : freshEyes(m, p, env)) : [busy(m, 'obvious:go', 'First the forty names everybody would offer. They go off the table'), [request('obvious:go', p.id, ask.obvious(p))]];
    case 'Score': {
      if (m.run) return [m, []];
      const names = worthScoring(p.names, p.brief, 84), more = [...shortlist(p), ...p.names.filter(n => n.team === 'second' && n.state === 'pool')].filter(n => !n.scored), all = uniqBy([...more, ...names], n => n.id);
      return all.length ? startNext({ ...m, run: { kind: 'score', pid: p.id, jobs: ask.scoreBatches(all).map(b => b.map(n => n.id)), next: 0, active: [], done: 0, got: 0 } }) : [m, [toast('Every name inside the limits has a score already.')]];
    }
    case 'Stop': { const pid = m.run?.pid; return [{ ...m, run: null, auto: null, busy: m.auto ? {} : m.busy }, [{ type: 'Cancel' }, ...(pid && m.projects[pid] ? [{ type: 'Save', project: m.projects[pid] }] : [])]]; }
    case 'Suggest': { const ids = new Set(autoShortlist(p.names, p.brief)); return ids.size ? then(here(m, q => ({ ...q, names: q.names.map(n => (ids.has(n.id) && n.state === 'pool' ? { ...n, state: 'short' } : n)) }), env), n => [ui(n, { tab: 'short', nameId: '' }), [toast(`${ids.size} names on the shortlist: the best of each route and the boldest`)]]) : [m, [toast('Score the pool first.')]]; }
    /* asks for the web search first, while somebody is still there to allow it */
    case 'Rounds': return m.auto || m.run ? [m, []] : [busy({ ...m, auto: { pid: p.id, at: 0, web: false } }, 'ready', 'Asking whether Claude may search the web'), [request('ready', p.id, 'Answer with one word: ready.', { web: true, tier: 'quick' })]];
    case 'Director': { const n = ask.onTheWall(p).length; return n < 5 ? [m, [toast('Score the pool first. The creative director reads scored names.')]] : [busy(m, 'director', `Reading ${n} names. About a minute`), [request('director', p.id, ask.director(p), { tier: 'complex' })]]; }
    case 'Cold': return m.run || m.busy['plain:go'] ? [m, []] : forStrangers(p).length < 5 ? [m, [toast('Score the pool first. Strangers hear the best eighteen.')]] : p.plain.length ? atTheDoor(m, p, env) : [busy(m, 'plain:go', 'First one plain question to Claude, without your brief. That is the bar'), [request('plain:go', p.id, ask.plainAsk(p), { tier: 'complex' })]];
    case 'Second': return m.run || !p.wall?.next.length ? [m, []] : second(m, p);
    case 'Quick': { const xs = toCheck(p); return xs.length ? [busy(m, 'quick', `Looking up ${xs.length} names`), [request('quick', p.id, ask.quick(p, xs), { web: true })]] : [m, [toast('Every name near the shortlist has been looked up.')]]; }
    case 'Tab': return [ui(m, { tab: msg.value, nameId: '', filter: filter0 }), []];
    case 'Filter': return [ui(m, { filter: { ...m.ui.filter, [msg.field]: msg.value } }), []];
    case 'More': return [ui(m, { limit: m.ui.limit + 400 }), []];
    case 'Select': return [ui(m, { nameId: m.ui.nameId === msg.id && !msg.stay ? '' : msg.id }), []];
    case 'AddNames': { const list = fresh(split(str(msg.value).replace(/[,;]/g, '\n')).map(s => ({ name: tidy(s) })).filter(n => n.name.length > 1), p.names), state = msg.state ?? 'pool'; return list.length ? then(here(m, q => ({ ...q, names: [...list.map((n, i) => newName(env.ids[i] ?? `${env.now}-${i}`, n.name, { team: 'own', type: msg.kind ?? 'real', state, refs: msg.refs, origin: msg.origin, why: list.length === 1 ? msg.why : '', routeId: msg.routeId }, q.brief)), ...q.names] }), env), n => [n, [toast(list.length === 1 ? `${list[0].name} added` : `${list.length} names added`)]]) : [m, [toast('Already in the pool.')]]; }
    case 'State': { const old = p.names.find(n => n.id === msg.id), next = old.state === msg.value && msg.value !== 'out' ? 'pool' : old.state === 'out' && msg.value === 'out' ? 'pool' : msg.value; if (next === 'final' && finalists(p).length >= 5) return [m, [toast('Five finalists at most. Take one off first.')]]; return then(here(m, q => mapName(q, msg.id, n => ({ ...n, state: next })), env), n => [n, next === 'out' ? [toast(`${old.name} is out`, { type: 'SetName', id: old.id, name: old })] : []]); }
    case 'Reject': return then(here(m, q => { const n = q.names.find(x => x.id === msg.id); return { ...mapName(q, msg.id, x => ({ ...x, state: 'out' })), brief: { ...q.brief, rejected: uniqBy([...q.brief.rejected, { name: n.name, why: msg.why }], r => plain(r.name)) } }; }, env), n => [ui(n, { nameId: '' }), [toast('Written into the brief. The direction will not come back.')]]);
    case 'SetName': return here(m, q => mapName(q, msg.id, n => nameOf({ ...n, ...msg.name }, q.brief)), env);
    case 'ScoreOne': return here(m, q => mapName(q, msg.id, n => ({ ...n, scored: true, scores: { ...n.scores, [msg.field]: n.scores[msg.field] === msg.value ? 0 : msg.value } })), env);

    /* connecting a name somebody chose */
    case 'Why': return here(m, q => ({ ...mapName(q, msg.id, n => ({ ...n, why: msg.value })), decision: q.decision.nameId === msg.id ? { ...q.decision, why: msg.value } : q.decision }), env);
    case 'Connect': { const n = p.names.find(x => x.id === msg.id), why = n.why || (p.decision.nameId === n.id ? p.decision.why : ''); return !why && !n.origin ? [m, [toast('Say in one sentence where the name comes from. Then it can be connected.')]] : [busy(m, `connect:${n.id}`, `Working back from ${n.name} to the evidence. About half a minute`), [request(`connect:${n.id}`, p.id, ask.connect(p, n, why), { tier: 'complex' })]]; }
    case 'Reroute': return here(m, q => mapName(q, msg.id, n => ({ ...n, routeId: msg.value, routed: !!msg.value })), env);
    case 'Repair': { const n = p.names.find(x => x.id === msg.id); return then(update({ ...m, ui: { ...m.ui, view: 'proof' } }, { type: 'Go', view: 'proof', id: n.id }, env), x => [busy(x, `repair:${n.id}`, 'Listening to where it breaks'), [request(`repair:${n.id}`, p.id, ask.repairName(p, n), { tier: 'complex' })]]); }

    /* proof */
    case 'ProofOf': return [ui(m, { proofId: msg.id, swap: '' }), []];
    case 'Proof': { const n = p.names.find(x => x.id === msg.id); return writeProof(m, p, n); }
    case 'Mark': return here(m, q => mapName(q, msg.id, n => { const { [msg.key]: old, ...rest } = n.proof.marks; return { ...n, proof: { ...n.proof, marks: old === msg.value ? rest : { ...rest, [msg.key]: msg.value } } }; }), env);
    case 'Doubt': return here(m, q => mapName(q, msg.id, n => ({ ...n, proof: { ...n.proof, doubts: msg.add ? [...n.proof.doubts, { says: msg.add, answer: '' }].slice(0, 5) : n.proof.doubts.map((d, i) => (i === msg.i ? { ...d, [msg.field]: msg.value } : d)) } })), env);

    /* room */
    case 'At': { const max = Math.max(0, shortlist(p).length - 1); return [ui(m, { at: Math.max(0, Math.min(max, msg.value)), told: false }), []]; }
    case 'Tell': return [ui(m, { told: !m.ui.told }), []];
    case 'Refs': return here(m, q => mapName(q, msg.id, n => nameOf({ ...n, refs: msg.value }, q.brief)), env);
    case 'Vote': return here(m, q => mapName(q, msg.id, n => ({ ...n, votes: { ...n.votes, [msg.field]: Math.max(0, n.votes[msg.field] + msg.by) } })), env);

    /* clearance */
    case 'Clear': { const n = p.names.find(x => x.id === msg.id), pass = n.clearance.passes.length >= 1 ? 2 : 1, key = `clear:${n.id}:${pass}`; return [busy(m, key, pass === 1 ? 'First search' : 'Second search'), [request(key, p.id, ask.clear(p, n, pass), { web: true })]]; }
    case 'Register': return here(m, q => mapName(q, msg.id, n => { const rs = n.clearance.registers, next = rs.includes(msg.value) ? rs.filter(r => r !== msg.value) : [...rs, msg.value]; return { ...n, clearance: { ...n.clearance, registers: next, verdict: n.clearance.verdict === 'green' && next.length < 4 ? '' : n.clearance.verdict } }; }), env);
    case 'Verdict': return here(m, q => mapName(q, msg.id, n => ({ ...n, clearance: { ...n.clearance, verdict: n.clearance.verdict === msg.value ? '' : msg.value } })), env);
    case 'ClearNote': return here(m, q => mapName(q, msg.id, n => ({ ...n, clearance: { ...n.clearance, note: msg.value } })), env);

    /* the copy chief */
    case 'Chief': { const n = chosen(p); return n ? [busy(m, `chief:${n.id}`, 'Reading every line aloud. Under a minute'), [request(`chief:${n.id}`, p.id, ask.chief(p, n, ownRoute(p, n)), { tier: 'complex' })]] : [m, []]; }
    case 'NoteText': return here(m, q => ({ ...q, chief: { ...q.chief, notes: q.chief.notes.map(x => (x.key === msg.key ? { ...x, better: msg.value } : x)) } }), env);
    case 'TakeNote': { const n = chosen(p), x = p.chief.notes.find(y => y.key === msg.key), next = restamp(p, redline(p, n, ownRoute(p, n), x.key, x.better.trim())), done = agree(next, chosen(next), ownRoute(next, chosen(next)), [msg.key]); return then(here(m, () => ({ ...done, chief: { ...done.chief, on: linesPrint(done) } }), env), y => [y, [toast('The new line is in the deck', { type: 'Restore', project: p })]]); }
    case 'LeaveNote': return here(m, q => agree(q, chosen(q), ownRoute(q, chosen(q)), [msg.key]), env);
    case 'NoteTrue': { const x = p.chief.notes.find(y => y.key === msg.key); return then(here(m, q => keepChain(q, told(agree(q, chosen(q), ownRoute(q, chosen(q)), [msg.key]), x.fact)), env), n => [n, [toast(`The line stays, and ${noted(n.projects[p.id])} carries it`, { type: 'Restore', project: p })]]); }
    case 'TakeAll': { const n = chosen(p), next = restamp(p, p.chief.notes.reduce((q, x) => redline(q, chosen(q), ownRoute(q, n), x.key, x.better.trim()), p)), done = agree(next, chosen(next), ownRoute(next, chosen(next)), p.chief.notes.map(x => x.key)); return then(here(m, () => ({ ...done, chief: { ...done.chief, on: linesPrint(done) } }), env), y => [y, [toast(`${p.chief.notes.length} lines changed`, { type: 'Restore', project: p })]]); }
    case 'Ad': return here(m, q => mapName(q, msg.id, n => ({ ...n, proof: { ...n.proof, ads: msg.add ? [...n.proof.ads, { head: msg.add, body: '' }].slice(0, 4) : msg.drop !== undefined ? n.proof.ads.filter((_, i) => i !== msg.drop) : n.proof.ads.map((a, i) => (i === msg.i ? { ...a, [msg.field]: msg.value } : a)) } })), env);
    case 'Unfold': return [ui(m, { unfold: m.ui.unfold === msg.key ? '' : msg.key }), []];
    case 'Swap': return [ui(m, { swap: m.ui.swap === msg.value ? '' : msg.value }), []];

    /* reveal */
    case 'Decide': return here(m, q => { const off = q.decision.nameId === msg.id, n = q.names.find(x => x.id === msg.id); return { ...q, names: q.names.map(x => (x.id === q.decision.nameId ? { ...x, why: x.why || q.decision.why } : x)), decision: { ...q.decision, nameId: off ? '' : msg.id, why: off ? '' : n.why } }; }, env);
    case 'Decision': return msg.field === 'why' ? update(m, { type: 'Why', id: p.decision.nameId, value: msg.value }, env) : here(m, q => ({ ...q, decision: { ...q.decision, [msg.field]: msg.value } }), env);
    case 'Deck': return here(m, q => ({ ...q, deck: msg.value }), env);
    case 'Case': return [busy(m, 'case', 'Writing the case'), [request('case', p.id, ask.boardCase(p))]];
    case 'Launch': return [busy(m, 'launch', 'Writing the launch texts. About a minute'), [request('launch', p.id, ask.launch(p, chosen(p)), { tier: 'complex' })]];
    case 'Slide': return [ui(m, { slide: msg.value }), []];

    /* name check */
    case 'Check': return [ui(m, { check: { name: tidy(msg.name), answer: null }, view: 'check' }), [{ type: 'Hash', view: 'check' }]];
    case 'Judge': return [busy(m, 'judge', 'Listening to the name'), [request('judge', '', ask.judge(m.ui.check.name, p ?? null))]];

    /* answers */
    case 'Streamed': { if (!m.run || m.run.kind !== 'generate' || m.run.pid !== msg.pid) return [m, []]; const i = Number(msg.key.split(':')[1]); if (!m.run.active.includes(i)) return [m, []]; const [next, got] = addParsed(m, msg.pid, i, msg.text, false, env); return [got ? { ...next, run: { ...next.run, got: next.run.got + got } } : m, []]; }
    case 'Answered': return answered(m, msg, env);
    case 'Failed': {
      const [tag, arg] = msg.key.split(':'), quiet = calm(m, msg.key);
      if (['generate', 'score', 'cold', 'door', 'fresh'].includes(tag) && m.run) return msg.stop ? [{ ...quiet, run: null }, [{ type: 'Cancel' }, toast(msg.error), ...(m.projects[msg.pid] ? [{ type: 'Save', project: m.projects[msg.pid] }] : [])]] : again(quiet, Number(arg), msg.error);
      if (tag === 'pick' && !msg.stop && m.run?.kind === 'fresh' && m.projects[msg.pid]) return generate({ ...quiet, run: null }, m.projects[msg.pid], m.run.lists);
      if (tag === 'pick') return [{ ...quiet, run: null }, msg.error ? [toast(msg.error)] : []];
      if (tag === 'ready') return [quiet, [toast('Both rounds run without a web search')]];
      return [quiet, msg.error ? [toast(msg.error)] : []];
    }
    case 'Focus': return then(update(m, { type: 'Go', view: msg.view }, env), n => [n, [{ type: 'Focus', field: msg.field }]]);
    case 'Say': return [m, [toast(msg.text)]];
    default: return [m, []];
  }
};

/** update(model, msg, env): one step, and when both rounds run on their own, the next one as soon as an answer is in. */
export const update = (m, msg, env) => {
  const [n, cmds] = step(m, msg, env), tag = str(msg.key).split(':')[0], lost = msg.type === 'Failed' && n.auto && msg.pid === n.auto.pid && !['ready', 'quick'].includes(tag) && (msg.stop || !['generate', 'score', 'cold', 'door', 'fresh', 'pick'].includes(tag));
  if (lost) return [{ ...n, auto: null }, cmds];
  return n.auto && (msg.type === 'Answered' || msg.type === 'Failed') ? then([n, cmds], x => advance(x, env)) : [n, cmds];
};
