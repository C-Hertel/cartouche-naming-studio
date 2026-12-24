/** What can be known about a name from its letters alone: length, syllables, sound, traps, look-alikes. */
import { clamp, sum, uniqBy } from './fp.js';
import { FAMOUS, TRAPS } from '../data/traps.js';
import { genericWhy } from '../data/generic.js';

export const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/[^a-z0-9]/g, '');
export const tidy = s => s.replace(/^[\s\-*•\d.)"'“„]+|[\s"'”“.,;:]+$/g, '').replace(/\s+/g, ' ').trim();

/** An estimate. Adjacent vowels count once, except i before a, o or u (podium). A silent final e is dropped (Cartouche). */
export const syllables = name => sum(name.split(/[\s\-]+/).filter(Boolean).map(w => {
  const s = plain(w).replace(/([aeiou])y([aeiou])/g, '$1-$2');
  if (!s) return 0;
  const groups = s.replace(/i([aou])/g, 'i-$1').match(/[aeiouy]+/g) ?? [];
  const silent = groups.length > 1 && /[^aeiouy\-]e$/.test(s) && !/[^aeiouy]le$/.test(s) ? 1 : 0;
  return Math.max(1, groups.length - silent);
}));

const CLASS = { hard: 'ktpcqx', voiced: 'bdg', airy: 'fvszh', smooth: 'mnlrwjy' };
const count = (s, set) => [...s].filter(c => set.includes(c)).length;
/** Two axes. hard: share of plosives in the consonants. large: back vowels against front vowels, with a in the middle. */
export const sound = name => {
  const s = plain(name), cons = Object.fromEntries(Object.entries(CLASS).map(([k, set]) => [k, count(s, set)]));
  const all = sum(Object.values(cons)), front = count(s, 'ie'), back = count(s, 'ou'), mid = count(s, 'a'), vowels = front + back + mid;
  return { ...cons, hard: all ? Math.round((100 * (cons.hard + 0.7 * cons.voiced)) / all) : 50, large: vowels ? Math.round((100 * (back + 0.5 * mid)) / vowels) : 50 };
};
export const soundWord = p => `${p.hard >= 60 ? 'hard' : p.hard <= 30 ? 'soft' : 'balanced'}, ${p.large >= 60 ? 'large' : p.large <= 35 ? 'small and precise' : 'open'}`;

/** A rough phonetic key, so Kord and Chord or Lift and Lyft land close together. */
export const phonetic = name => plain(name).replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/ch|sh/g, 'x').replace(/c(?=[eiy])/g, 's').replace(/[cq]/g, 'k').replace(/th/g, 't').replace(/y/g, 'i').replace(/z/g, 's').replace(/w/g, 'v').replace(/(.)\1+/g, '$1').replace(/e$/, '');
export const distance = (a, b) => {
  const row = [...a].reduce((prev, ca, i) => [...b].reduce((cur, cb, j) => [...cur, Math.min(prev[j + 1] + 1, cur[j] + 1, prev[j] + (ca === cb ? 0 : 1))], [i + 1]), Array.from({ length: b.length + 1 }, (_, j) => j));
  return row[b.length];
};
export const similarity = (a, b) => { const x = phonetic(a), y = phonetic(b), n = Math.max(x.length, y.length); return n ? 1 - distance(x, y) / n : 0; };
export const lookAlikes = (name, others, bar = 0.75) => others.map(o => ({ name: o, score: similarity(name, o) })).filter(x => x.name && x.score >= bar).sort((a, b) => b.score - a.score);

/** Meanings to avoid. Short fragments count only as whole words, longer ones anywhere in the name. */
export const traps = (name, langs) => {
  const s = plain(name), words = name.split(/[\s\-]+/).map(plain);
  return TRAPS.filter(t => (!langs.length || langs.includes(t.lang)) && (t.whole ? words.includes(t.word) || s === t.word : s.includes(t.word)));
};
const longestCluster = s => Math.max(0, ...(plain(s).match(/[^aeiouy0-9]+/g) ?? []).map(x => x.length));

/** The full reading. level: ok, risk (look again) or out (breaks a limit of the brief). */
export const inspect = (name, brief) => {
  /* two or three words are read one by one, so the limit counts for the longest word and a phrase gets some room on top */
  const words = name.trim().split(/[\s-]+/).filter(Boolean), longest = Math.max(0, ...words.map(w => plain(w).length)), room = words.length > 1 ? 6 : 0;
  const s = plain(name), syl = syllables(name), cluster = longestCluster(name), langs = brief.markets;
  const hits = traps(name, langs), rejected = lookAlikes(name, brief.rejected.map(r => r.name), 0.8), rivals = lookAlikes(name, brief.competitors.map(c => c.name), 0.72), famous = lookAlikes(name, FAMOUS, 0.86);
  const banned = brief.avoid.filter(w => plain(w).length > 2 && s.includes(plain(w)));
  const notes = [
    ...(brief.maxLetters && (longest > brief.maxLetters || s.length > brief.maxLetters + room) ? [{ level: 'out', text: `${s.length} letters, the brief allows ${brief.maxLetters}` }] : []),
    ...(brief.maxSyllables && syl > brief.maxSyllables + (room ? 1 : 0) ? [{ level: syl > brief.maxSyllables + (room ? 2 : 1) ? 'out' : 'risk', text: `About ${syl} syllables, the brief allows ${brief.maxSyllables}` }] : []),
    ...rejected.slice(0, 1).map(r => ({ level: 'out', text: `Too close to ${r.name}, which was rejected` })),
    ...banned.map(w => ({ level: 'out', text: `Holds "${w}", which the brief excludes` })),
    ...rivals.slice(0, 1).map(r => ({ level: 'risk', text: `Sounds like ${r.name}, a competitor` })),
    ...famous.slice(0, 1).map(r => ({ level: 'risk', text: `Sounds like ${r.name}, a famous mark` })),
    ...hits.map(t => ({ level: 'risk', text: `${t.langName}: "${t.word}" means ${t.means}` })),
    ...(genericWhy(s) ? [{ level: 'risk', text: genericWhy(s) }] : []),
    ...(cluster >= 4 ? [{ level: 'risk', text: 'Four or more consonants in a row' }] : []),
  ];
  return { letters: s.length, syllables: syl, sound: sound(name), notes, level: notes.some(n => n.level === 'out') ? 'out' : notes.length ? 'risk' : 'ok' };
};
/** How close a name sounds to the tone the brief asks for, 0 to 1. */
export const toneFit = (name, tone) => { const p = sound(name); return clamp(0, 1, 1 - (Math.abs(p.hard - tone.hard) + Math.abs(p.large - tone.large)) / 160); };

/** A team that shouts its names gives them an advantage on paper. On the wall they all speak at the same volume. */
const calm = x => (x === x.toUpperCase() && plain(x).length > 3 ? x.split(' ').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ') : x);
const TYPE = /^(real|compound|pair|two words|coined|clipped|respelled|empty)/i;
/** One generated line: Name | type | evidence | link | what people already know | route letter. Lines still being written, headings and chatter fall out. */
export const parseLine = line => {
  const [n = '', t = '', refs = '', link = '', anchor = '', letter = ''] = line.split('|').map(x => x.trim());
  const name = calm(tidy(n)), kind = t.match(TYPE)?.[1].toLowerCase();
  return line.includes('|') && name.length > 1 && name.length < 32 && name.split(' ').length < 4 && kind ? [{ name, type: kind === 'two words' ? 'pair' : kind, refs, origin: link.slice(0, 140), anchor: anchor.replace(/^-+$/, '').slice(0, 120), letter: /^[A-L]$/i.test(letter) ? letter.toUpperCase() : '' }] : [];
};
export const parseNames = (text, done) => { const lines = text.split('\n'); return uniqBy((done ? lines : lines.slice(0, -1)).flatMap(parseLine), x => plain(x.name)); };
export const fresh = (incoming, existing) => { const have = new Set(existing.map(x => plain(x.name))); return uniqBy(incoming, x => plain(x.name)).filter(x => !have.has(plain(x.name))); };
