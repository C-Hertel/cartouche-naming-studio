/** The cold room. Strangers hear the names without a word of explanation, mixed with the best of what every AI offers. Whoever made the names has forgotten how they sound to somebody who knows nothing. */
import { arr, num, obj, range, sortBy, str, uniqBy } from './fp.js';
import { plain } from './names.js';
import { prose } from './evidence.js';

/** The same mix for the same seed, so a run can be repeated. */
export const mix = (xs, seed) => { let s = Math.abs(Math.floor(seed)) % 2147483647 || 7; const next = () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; return range(xs.length).reduceRight((a, i) => { const j = Math.floor(next() * (i + 1)), b = [...a]; [b[i], b[j]] = [b[j], b[i]]; return b; }, [...xs]); };
const voteOf = x => { const v = obj(x); return { who: str(v.who), ranking: arr(v.ranking).map(str).filter(Boolean), shame: arr(v.shame).map(str).filter(Boolean), trade: arr(v.trade).map(str).filter(Boolean), hears: arr(v.hears).map(h => ({ name: str(obj(h).name), as: str(obj(h).as) })).filter(h => h.name && h.as), best: prose(str(v.best)), worst: prose(str(v.worst)) }; };
const soreOf = x => { const s = obj(x); return { who: str(s.who), name: str(s.name), why: prose(str(s.why)), dread: s.dread === true || /^(yes|ja|true)/i.test(str(s.dread)) }; };
export const coldOf = x => { const c = obj(x); return x && arr(c.names).length ? { at: num(c.at), names: arr(c.names).map(str), bench: arr(c.bench).map(str), votes: arr(c.votes).map(voteOf).filter(v => v.ranking.length), sore: arr(c.sore).map(soreOf).filter(s => s.name && s.who) } : null; };
/** What somebody who does the job cannot hear without a groan. Two groans over the very thing they dread take a name off the table. Anything less is a remark. */
export const soreFrom = (v, cold, who) => { const by = new Map([...cold.names, ...cold.bench].map(n => [plain(n), n])); return uniqBy(arr(obj(v).sore).map(s => soreOf({ ...obj(s), who, name: by.get(plain(str(obj(s).name))) })).filter(s => s.name && s.why), s => s.name); };
/** One stranger's answer. Names nobody asked about fall out, names he forgot share the last place. */
export const voteFrom = (v, cold, who) => {
  const by = new Map([...cold.names, ...cold.bench].map(n => [plain(n), n])), known = xs => uniqBy(arr(xs).map(n => by.get(plain(str(n)))).filter(Boolean), n => n), x = voteOf({ ...obj(v), who });
  return { ...x, ranking: known(x.ranking), shame: known(x.shame), trade: known(x.trade), hears: x.hears.map(h => ({ ...h, name: by.get(plain(h.name)) })).filter(h => h.name) };
};
/** The order the strangers put the names in, with what they heard. */
export const coldRank = cold => {
  if (!cold?.votes.length) return [];
  const all = [...cold.names, ...cold.bench], n = all.length, place = (v, x) => { const i = v.ranking.indexOf(x); return i < 0 ? n : i + 1; };
  return sortBy(all.map(name => ({ name, bench: cold.bench.includes(name) && !cold.names.includes(name), mean: cold.votes.reduce((s, v) => s + place(v, name), 0) / cold.votes.length, first: cold.votes.filter(v => v.ranking[0] === name).length, shame: cold.votes.filter(v => v.shame.includes(name)).length, trade: cold.votes.filter(v => v.trade.includes(name)).length * 2 > cold.votes.length, sore: cold.sore.filter(s => s.name === name && s.dread).length > 1, pain: cold.sore.filter(s => s.name === name).map(s => s.why), hears: cold.votes.flatMap(v => v.hears.filter(h => h.name === name).map(h => h.as)), said: cold.votes.flatMap(v => [...(v.ranking[0] === name ? [v.best] : []), ...(v.ranking.at(-1) === name ? [v.worst] : [])]).filter(Boolean) })), x => x.mean, x => x.shame).map((x, i) => ({ ...x, place: i + 1, of: n }));
};
export const coldFor = (cold, name) => coldRank(cold).find(x => plain(x.name) === plain(name)) ?? null;
/** A word of the trade belongs to all rivals, and a sore word hurts the people who have to say it. Neither can stand in front. */
const able = x => !x.trade && !x.sore;
/** The best name every AI offers and somebody could own. A word that only says the trade wins every first hearing and belongs to all rivals, so it cannot be the bar. */
export const barOf = cold => coldRank(cold).find(x => x.bench && able(x)) ?? null;
/** How many of our own names stand in front of the bar. */
export const ahead = cold => { const bar = barOf(cold); return coldRank(cold).filter(x => !x.bench && able(x) && (!bar || x.place < bar.place)).length; };
/** One plain question to an AI brings this name as well. It may still be the best one, but nobody should learn that from a rival. */
export const everybodyGets = (p, name) => (p.plain ?? []).some(x => plain(x) === plain(name));
/** Every reader hands in his list, the strongest name first. A name on many lists beats a name at the top of one. */
export const doorOrder = (votes, most = 24) => { const all = [...new Set(votes.flat())], points = x => votes.reduce((s, v) => { const i = v.indexOf(x); return s + (i < 0 ? 0 : 20 - i); }, 0); return sortBy(all, x => -points(x)).slice(0, most); };
/** Both hearings in one order: how many readers kept the name out of the whole pool, and where the strangers put it. One of the two alone is moody. */
export const hearing = p => { const at = x => { const i = (p.door ?? []).findIndex(y => plain(y) === plain(x)); return i < 0 ? 24 : i; }; return sortBy(coldRank(p.cold).filter(x => !x.bench), x => x.place + at(x.name)); };
/** The name in front after both hearings, as long as it may stand there. */
export const lead = p => hearing(p).find(able)?.name ?? '';
