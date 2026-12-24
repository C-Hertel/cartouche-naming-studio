/** Small functional toolkit. Everything in core/ is pure: no DOM, no network, no clock, no random. */

export const none = { tag: 'none' };
export const some = value => ({ tag: 'some', value });
export const fromNullable = a => (a == null ? none : some(a));
export const mapO = (o, f) => (o.tag === 'some' ? some(f(o.value)) : none);
export const getOrElse = (o, fallback) => (o.tag === 'some' ? o.value : fallback);

export const ok = value => ({ tag: 'ok', value });
export const err = error => ({ tag: 'err', error });

export const sum = xs => xs.reduce((a, b) => a + b, 0);
export const mean = xs => (xs.length ? sum(xs) / xs.length : 0);
export const clamp = (lo, hi, n) => Math.max(lo, Math.min(hi, n));
export const range = n => Array.from({ length: n }, (_, i) => i);
export const uniqBy = (xs, key) => xs.reduce(({ seen, out }, x) => (seen.has(key(x)) ? { seen, out } : { seen: new Set([...seen, key(x)]), out: [...out, x] }), { seen: new Set(), out: [] }).out;
export const groupBy = (xs, key) => xs.reduce((acc, x) => ({ ...acc, [key(x)]: [...(acc[key(x)] ?? []), x] }), {});
export const chunk = (xs, n) => range(Math.ceil(xs.length / n)).map(i => xs.slice(i * n, i * n + n));
/** Sorts by several keys. Prefix a numeric key with a minus to sort downwards. */
export const sortBy = (xs, ...keys) => [...xs].sort((a, b) => keys.reduce((r, k) => (r !== 0 ? r : k(a) < k(b) ? -1 : k(a) > k(b) ? 1 : 0), 0));

/** Decoders for untrusted JSON (model output, imports). Total: they never throw. */
export const str = x => (typeof x === 'string' ? x : x == null ? '' : typeof x === 'object' ? '' : String(x));
export const num = (x, d = 0) => (x !== null && x !== '' && Number.isFinite(Number(x)) ? Number(x) : d);
export const arr = x => (Array.isArray(x) ? x : []);
export const obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
export const oneOf = (options, d) => x => (options.includes(x) ? x : d);

/** Reads the first complete JSON value out of a reply that may hold prose around it. */
export const extractJson = text => {
  const start = text.search(/[[{]/);
  if (start < 0) return none;
  const scan = (i, stack, inStr, esc) => {
    for (; i < text.length; i++) {
      const c = text[i];
      if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
      if (c === '"') inStr = true;
      else if (c === '{' || c === '[') stack = [...stack, c];
      else if (c === '}' || c === ']') { stack = stack.slice(0, -1); if (!stack.length) return i + 1; }
    }
    return -1;
  };
  const end = scan(start, [], false, false);
  if (end < 0) return none;
  try { return some(JSON.parse(text.slice(start, end))); } catch { return none; }
};
