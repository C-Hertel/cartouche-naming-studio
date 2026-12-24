#!/usr/bin/env python3
"""Gate 1. Checks a naming project file for everything code can check. Exit 0 passes, exit 1 lists every failure.

    python3 validate.py project.json --stage brief|reasoning|routes|names|proof|clearance|reveal [--volume 60]
"""
import argparse, json, re, sys, unicodedata
from difflib import SequenceMatcher
from functools import reduce

STAGES = ["brief", "reasoning", "routes", "names", "proof", "clearance", "reveal"]
CRITERIA = ["match", "fit", "familiar", "memory", "distinct", "say", "scale", "mark", "look"]
LITERAL, FICTION = {"unit", "activity", "quality", "moment", "people"}, {"place", "object", "nature", "tale", "founder"}
FIELDS = {"catalogue", "activity", "role", "known", "roots", "odd"}
REGISTERS = {"tmview", "dpma", "uspto", "wipo"}
KINDS = {"company", "merger", "product", "family", "feature"}
FORMS = {"company", "device", "software", "service", "method", "material"}
LISTS = (("Q", "quotes"), ("N", "facts"), ("P", "products"), ("C", "competitors"), ("F", "future"))
REF_IN_TEXT = re.compile(r"[(\[]\s*[QNPCKF]\d+(?:\s*(?:,|;|/|&|and|und)\s*[QNPCKF]\d+)*\s*[)\]]")
DATE_OR_CODE = re.compile(r"^[A-Za-zÄÖÜäöü]+ \d{1,2},? \d{4}$|^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}$|^(https?:|www\.|/)|^[A-Z]{1,3}-\d+\b")
REQUIRED = {"subject": "what is being named", "audience": "who has to remember it", "pressure": "what puts the customer under pressure"}
CHAIN = {"strengthA": "strength one", "strengthB": "strength two", "story": "the story in one sentence", "claim": "the claim", "stem": "the sentence every route finishes"}
BANNED = [
    (r"\u2014", "em dash"),
    (r"\bnot (just|only|merely)\b.{0,60}\bbut\b", '"not only X but Y"'),
    (r",\s+not\s+(a|an|the|just|only)?\s*\w+[.!]", '"X, not Y"'),
    (r"\b(evokes?|conveys?|exudes?|resonates?|timeless)\b", "a reason that fits any name"),
    (r"\b(revolutionary|seamless(ly)?|cutting[- ]edge|game[- ]chang\w+|unleash\w*|elevate\w*|empower\w*|next[- ]generation|world[- ]class|synerg\w+|holistic|best[- ]in[- ]class)\b", "hype word"),
]
CHOPPED = re.compile(r"^[^.!?]{2,22}\.\s+[^.!?]{2,22}\.?$")
BANNED_DE = [
    (r"\bnicht (nur|bloß|lediglich)\b|\bnicht [^.!?]{2,60},? sondern\b", 'das Muster "X, nicht Y"'),
    (r"\b(verkörpert|symbolisiert|vermittelt|unterstreicht|spiegelt|suggeriert|steht für)\b", "a word that explains the effect"),
    (r"\b(innovativ\w*|ganzheitlich\w*|maßgeschneidert\w*|zukunfts(sicher|weisend)\w*|wegweisend\w*|nahtlos\w*|einzigartig\w*|Mehrwert\w*|Synergie\w*)\b", "hype word"),
]
GENERIC = set((
    "nexus nova lumina luma lumen lumos aether ether vertex zenith pinnacle apex summit synergy catalyst elevate ascend aura verity veritas solace nimbus "
    "echo pulse beacon horizon atlas orbit orion helix prism quantum quanta spark ignite momentum velocity fusion infinity eclipse phoenix titan genesis "
    "origin origins odyssey voyager pathfinder compass keystone cornerstone bedrock foundry forge arc arcadia element elemental essence evolve evolution "
    "thrive flourish bloom sprout haven harbor oasis sanctuary serenity zen halo radiance radiant lucent lucid clarity clear insight insights vision "
    "visionary bright brilliance spectra spectrum cascade ripple wave tide current flux flow stream vortex matrix vector tensor axiom paradigm vantage "
    "vanguard frontier trailblazer pioneer summitry stratos stellar astra cosmos galaxy nebula solaris luna terra gaia equinox cadence tempo rhythm harmony "
    "resonance symphony chorus tapestry mosaic canvas quill anchor bridge gateway portal hub nest hive loop sync link pivot shift leap boost surge core "
    "optima optimus maxima ultima prima alpha omega sigma delta aurora everest olympus athena apollo hermes mercury nexa nexo aeris aero vela "
).split())
GENERIC_END = re.compile(r"(ify|ly|io|ai|hub|verse|sync|flow|lytics|ora|iva|ivo|zen|nova|sphere|labs)$")
GENERIC_START = re.compile(r"^(nex|nova|syn|omni|zen|quant|veri|opti|inno|smart|cyber|neo|hyper|meta|intelli|lumi|luma|evo|aether|infin|elev|ultra)..")
SAME = [("ph", "f"), ("ck", "k"), ("c", "k"), ("q", "k"), ("x", "ks"), ("z", "s"), ("y", "i"), ("v", "f"), ("ie", "i"), ("ee", "i"), ("oo", "u"), ("th", "t")]

plain = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", str(s).lower().replace("ß", "ss")))
soft_c = lambda s: re.sub(r"c(?=[eiy])", "s", s)
sound = lambda s: re.sub(r"(.)\1+", r"\1", reduce(lambda a, p: a.replace(*p), SAME, soft_c(plain(s))))
near = lambda a, b: sound(a) == sound(b) or SequenceMatcher(None, sound(a), sound(b)).ratio() >= 0.88
text = lambda x: str(x or "").strip()


def evidence(b):
    """The numbers a brief hands out: Q quotes, N facts, P products, C rivals, F future lines, K1 the customer, K2 the pressure.
    The tool stores the numbers in brief.no, because a line keeps its number when another one is taken out."""
    def ids(k, key):
        size, seq = len([x for x in b.get(key) or [] if x]), ((b.get("no") or {}).get(k) or {}).get("seq") or []
        return seq if len(seq) == size and len(set(seq)) == size else range(1, size + 1)
    return {f"{k}{i}" for k, key in LISTS for i in ids(k, key)} | {k for k, key in (("K1", "audience"), ("K2", "pressure")) if text(b.get(key))}


def is_label(name):
    """A short name a customer would order by. A description is no product."""
    return 0 < len(text(name)) <= 24 and len(text(name).split()) < 4


def sentence_of(q):
    return text(q.get("text") if isinstance(q, dict) else q)


def linked(refs, have):
    return [r for r in (refs or []) if r in have]


def generic(name):
    w = plain(name)
    return w in GENERIC or (len(w) >= 5 and bool(GENERIC_END.search(w))) or bool(GENERIC_START.match(w))


def texts(value, path=""):
    """Every string in a value with its path."""
    if isinstance(value, dict):
        return [t for k, v in value.items() for t in texts(v, f"{path}.{k}" if path else k)]
    if isinstance(value, list):
        return [t for i, v in enumerate(value) for t in texts(v, f"{path}[{i}]")]
    return [(path, value)] if isinstance(value, str) else []


def check_brief(p):
    b = p.get("brief") or {}
    count = lambda key: len([x for x in b.get(key) or [] if x])
    return (
        [f"brief: {label} is missing" for key, label in REQUIRED.items() if not text(b.get(key))]
        + ([] if b.get("kind") in KINDS else ["brief: kind must be one of " + ", ".join(sorted(KINDS))])
        + ([] if b.get("markets") else ["brief: no market chosen, so no language can be checked"])
        + (["brief: two sentences people said or two facts at least"] if count("quotes") + count("facts") < 2 else [])
        + ([] if any(is_label(x.get("name")) for x in b.get("products") or [] if isinstance(x, dict)) else ["brief: no product or service with the short name a customer would order"])
        + ([] if set(b.get("forms") or []) & FORMS or b.get("uses") or b.get("kind") in ("company", "merger") else ["brief: nothing says what people get, so no sentence can be tested. Fill forms or uses"])
        + [f"brief: the test sentence \"{t[:50]}\" has no place for the name (___)" for t in map(text, b.get("uses") or []) if "__" not in t]
        + [f"brief: \"{t[:50]}\" is a date or a code. Take it out of the quotes" for t in map(sentence_of, b.get("quotes") or []) if DATE_OR_CODE.search(t)][:5]
        + (["brief: two rivals at least, with their claims"] if len([c for c in b.get("competitors") or [] if isinstance(c, dict) and text(c.get("why"))]) < 2 else [])
        + (["brief: the words the client uses about itself are missing"] if count("words") < 3 else [])
        + (["brief: nothing says what the name must be ready for"] if not count("future") else [])
        + (["brief: a merger needs the old names"] if b.get("kind") == "merger" and not b.get("old") else [])
        + [f"brief: rejected name {r.get('name')} has no reason" for r in b.get("rejected") or [] if text(r.get("name")) and not text(r.get("why"))]
    )


def check_reasoning(p):
    b, r = p.get("brief") or {}, p.get("reason") or {}
    have, refs = evidence(b), r.get("refs") or {}
    a, z = plain(b.get("strengthA")), plain(b.get("strengthB"))
    return (
        [f"reasoning: {label} is missing" for key, label in CHAIN.items() if not text(b.get(key))]
        + [f"reasoning: {label} is missing" for key, label in (("about", "what it is all about"), ("promiseA", "the promise of strength one"), ("riskA", "the weakness of strength one"), ("promiseB", "the promise of strength two"), ("riskB", "the weakness of strength two"), ("overlap", "why the two belong together"), ("client", "what the customer feels")) if not text(r.get(key))]
        + (["reasoning: the two strengths are the same"] if a and a == z else [])
        + [f"reasoning: strength {n} points at no quote, fact or product" for n, k in (("one", "a"), ("two", "b")) if not linked(refs.get(k), {x for x in have if x[0] in "QNPK"})]
        + ([] if r.get("units") else ["reasoning: no basic unit was looked for"])
    )


def check_routes(p):
    routes, have = p.get("routes") or [], evidence(p.get("brief") or {})
    key = lambda r: plain(r.get("ending"))
    twins = [r.get("title") for i, r in enumerate(routes) if key(r) and key(r) in [key(x) for x in routes[:i]]]
    spots, ways = [r.get("at", 50) for r in routes], [r.get("way") for r in routes]
    need = {"title": "title", "ending": "ending", "argument": "argument", "anchor": "familiar picture", "against": "sentence against it", "lead": "lead name"}
    return (
        (["routes: at least four routes are needed"] if len(routes) < 4 else [])
        + [f"routes: {r.get('title') or r.get('id')} has no {label}" for r in routes for f, label in need.items() if not text(r.get(f))]
        + [f"routes: {r.get('title') or r.get('id')} points at no evidence" for r in routes if not linked(r.get("refs"), have)]
        + ([] if set(ways) & LITERAL and set(ways) & FICTION else ["routes: literal and fiction both have to be on the table"])
        + [f"routes: {t} finishes the sentence like another route" for t in twins]
        + (["routes: all routes sit in the same place between the two strengths"] if len(routes) >= 3 and max(spots) - min(spots) < 30 else [])
    )


def check_names(p, volume):
    names, b = p.get("names") or [], p.get("brief") or {}
    have, short = evidence(b), [n for n in names if n.get("state") in ("short", "final")]
    rename = b.get("kind") == "merger" or bool(b.get("old"))
    needed = CRITERIA + (["bridge"] if rename else [])
    seen = [plain(n.get("name")) for n in names]
    twice = sorted({n for n in seen if seen.count(n) > 1})
    fields, obvious = {n.get("team") for n in names}, p.get("obvious") or []
    rejected = [r.get("name") for r in b.get("rejected") or [] if text(r.get("name"))]
    ours = " ".join(plain(x.get("name")) for x in b.get("products") or [] if isinstance(x, dict))
    return (
        ([f"names: {len(names)} in the file, the run asked for {volume}"] if len(names) < volume else [])
        + (["names: the obvious names were not written down first (20 at least)"] if len(obvious) < 20 else [])
        + ([f"names: repeated: {', '.join(twice)}"] if twice else [])
        + ([f"names: fewer than four of the six search fields were used"] if len(fields & FIELDS) < 4 else [])
        + (["names: fewer than three construction types in the pool"] if len({n.get("type") for n in names}) < 3 else [])
        + (["names: the shortlist is empty"] if not short else [])
        + [f"names: {n['name']} points at no evidence" for n in short if not linked(n.get("refs"), have)]
        + [f"names: {n['name']} does not say how it comes out of the evidence" for n in short if not text(n.get("origin"))]
        + [f"names: {n['name']} stands on the list of the obvious" for n in short if any(near(n["name"], o) for o in obvious)]
        + [f"names: every AI offers {n['name']}, and the evidence does not contain it" for n in short if n.get("state") == "final" and generic(n["name"]) and plain(n["name"]) not in ours]
        + [f"names: {n['name']} is shortlisted without complete scores" for n in short if not all(1 <= (n.get("scores") or {}).get(c, 0) <= 5 for c in needed)]
        + (["names: no bold name on the shortlist"] if short and not any(n.get("flag") == "bold" for n in short) else [])
        + [f"names: {n['name']} is close to {r}, which was rejected" for n in short for r in rejected if near(n["name"], r)]
    )


def check_proof(p):
    finals = [n for n in p.get("names") or [] if n.get("state") == "final"]
    def one(n):
        x, who = n.get("proof") or {}, n.get("name")
        doubts, judged = x.get("doubts") or [], [v for v in (x.get("marks") or {}).values() if v in ("holds", "breaks")]
        return (
            ([] if x.get("meanings") else [f"proof: {who} has no dictionary card"])
            + ([] if text(x.get("already")) else [f"proof: nothing connects {who} with what the client already does"])
            + ([f"proof: {len(judged)} sentences judged for {who}, five are needed"] if len(judged) < 5 else [])
            + ([f"proof: {who} breaks in {judged.count('breaks')} of {len(judged)} sentences and has no rule for its use"] if len(judged) >= 4 and judged.count("breaks") > judged.count("holds") and not text((n.get("usage") or {}).get("rule")) else [])
            + ([f"proof: the advice was to drop {who}"] if (n.get("usage") or {}).get("verdict") == "drop" else [])
            + ([f"proof: nobody has written a line with {who}"] if not [a for a in x.get("ads") or [] if text(a.get("head") if isinstance(a, dict) else a)] else [])
            + ([f"proof: nobody has argued against {who}"] if not doubts else [])
            + [f"proof: the objection \"{text(d.get('says'))[:50]}\" against {who} has no answer" for d in doubts if not text(d.get("answer"))]
            + [f"proof: nobody knows anything about {who} yet. Write the anchor" for _ in [0] if not text(n.get("anchor"))]
        )
    # a finalist that clearance has already ruled out needs no full proof
    return [x for n in finals if (n.get("clearance") or {}).get("verdict") != "red" for x in one(n)]


def check_clearance(p):
    finals = [n for n in p.get("names") or [] if n.get("state") == "final"]
    def one(n):
        c, card, who = n.get("clearance") or {}, n.get("card") or {}, n.get("name")
        passes, regs = c.get("passes") or [], set(c.get("registers") or [])
        concern = text(card.get("concern"))
        return (
            [f"card: {who} has no {f}" for f in ("why", "sound", "apart", "grow", "concern", "split") if not text(card.get(f))]
            + ([f"card: the concern about {who} says nothing"] if concern and (len(concern) < 15 or re.match(r"(none|no concern|nothing)\b", concern, re.I)) else [])
            + ([f"clearance: {who} needs two searches, {len(passes)} done"] if len(passes) < 2 else [])
            + ([f"clearance: {who} is marked clear without two searches and four registers"] if c.get("verdict") == "green" and (len(passes) < 2 or not REGISTERS <= regs) else [])
            + [f"clearance: {who}, finding {f.get('name')} has no https link" for x in passes for f in x.get("found") or [] if not text(f.get("url")).startswith("https://")]
        )
    return (["clearance: no finalist"] if not finals else []) + (["clearance: more than five finalists"] if len(finals) > 5 else []) + [x for n in finals for x in one(n)]


def sore(cold):
    """Words that at least two people who do the job dread."""
    said = {(plain(s.get("name")), text(s.get("who"))) for s in cold.get("sore") or [] if text(s.get("name")) and re.match(r"yes|ja|true", str(s.get("dread") or ""), re.I)}
    return {n for n, _ in said if sum(m == n for m, _ in said) > 1}


def standing(cold):
    """The order strangers put the names in, and the best plain name somebody could own."""
    votes = [v for v in cold.get("votes") or [] if v.get("ranking")]
    names = [text(x) for x in (cold.get("names") or []) + (cold.get("bench") or []) if text(x)]
    if not votes or not names:
        return [], None
    place = lambda v, x: next((i + 1 for i, y in enumerate(v["ranking"]) if plain(y) == plain(x)), len(names))
    trade = lambda x: 2 * sum(plain(x) in [plain(y) for y in v.get("trade") or []] for v in votes) > len(votes)
    order = sorted(dict.fromkeys(names), key=lambda x: sum(place(v, x) for v in votes))
    hurt, bench = sore(cold), {plain(x) for x in cold.get("bench") or []} - {plain(x) for x in cold.get("names") or []}
    return order, next((x for x in order if plain(x) in bench and not trade(x) and plain(x) not in hurt), None)


def check_cold(p, cards):
    order, bar = standing(p.get("cold") or {})
    if not order:
        return ["strangers: nobody has heard the names without the story"]
    keys, ours = [plain(x) for x in order], [c["name"] for c in cards]
    return [f"strangers: nobody has heard {c}" for c in ours if plain(c) not in keys] + [f"strangers: people who do the job dread the word {c}" for c in ours if plain(c) in sore(p["cold"])] + (
        [f"strangers: every card stands behind {bar}, which comes out of one plain question"]
        if bar and ours and all(plain(c) in keys and keys.index(plain(c)) > keys.index(plain(bar)) for c in ours)
        else []
    )


def check_wall(p):
    w, by = p.get("wall") or {}, {plain(n.get("name")): n for n in p.get("names") or []}
    cards = [c for c in w.get("cards") or [] if text(c.get("name"))]
    if not cards:
        return ["wall: nobody has read the wall as a whole. Scores alone picked the shortlist"]
    return (
        (["wall: more than five cards"] if len(cards) > 5 else [])
        + [f"wall: {c['name']} is on a card and nobody wrote it" for c in cards if plain(c["name"]) not in by]
        + [f"wall: the card for {c['name']} has nothing against it" for c in cards if not text(c.get("kill"))]
        + ([] if w.get("round", 0) >= 2 or not w.get("next") else ["wall: the second round is missing. The places for it are written down"])
        + [f"wall: {c['name']} is taken: {text(by[plain(c['name'])]['quick'].get('who'))}" for c in cards if (by.get(plain(c["name"]), {}).get("quick") or {}).get("kind") == "taken"]
        + check_cold(p, cards)
    )


def check_reveal(p):
    d = p.get("decision") or {}
    win = next((n for n in p.get("names") or [] if n.get("id") == d.get("nameId")), None)
    if not win:
        return ["reveal: no decision recorded"]
    who, route = win.get("name"), next((r for r in p.get("routes") or [] if r.get("id") == win.get("routeId")), None)
    carries = bool(route) and plain(who) in [plain(x) for x in [route.get("lead"), *(route.get("alternates") or [])]]
    return (
        ([] if carries else [f"reveal: {who} was chosen and has no route of its own, so the deck would argue for another name. Write its route"])
        + ([f"reveal: the route of {who} is dropped"] if carries and route.get("state") == "dropped" else [])
        + ([f"reveal: the reasoning pulls away from {who}: {text(win['tension'].get('why'))[:90]}"] if win.get("tension") else [])
        + ([f"reveal: {who} is no finalist, so nobody proved it"] if win.get("state") != "final" else [])
        + (["reveal: the launch texts belong to another name"] if (p.get("launch") or {}).get("nameId") not in (None, "", win.get("id")) else [])
        + (["reveal: nobody has read the deck with a red pen"] if (p.get("chief") or {}).get("nameId") != win.get("id") else [f"reveal: {len(p['chief']['notes'])} notes from the red pen are open"] if p["chief"].get("notes") else [])
        + (["language: the claim is two chopped halves"] if CHOPPED.search(text((p.get("brief") or {}).get("claim"))) else [])
        + ([f"reveal: {len(p['asks'])} questions to the client are open"] if [a for a in p.get("asks") or [] if text(a.get("q"))] else [])
        + check_decided(d, win)
    )


def check_decided(d, win):
    return (
        ([] if text(d.get("why")) else ["reveal: the decision has no reason"])
        + ([] if text(d.get("by")) else ["reveal: nobody is named who decided"])
        + (["reveal: the chosen name has a conflict"] if (win.get("clearance") or {}).get("verdict") == "red" else [])
    )


def check_language(p):
    """Quotes, objections and findings belong to other people, so their wording stays."""
    own = {
        "brief": {k: v for k, v in (p.get("brief") or {}).items() if k in ("story", "claim", "say", "stem")},
        "routes": [{k: v for k, v in r.items() if k != "against"} for r in p.get("routes") or []], "caseFor": p.get("caseFor") or [], "launch": p.get("launch") or {}, "decision": p.get("decision") or {},
        "reason": {k: v for k, v in (p.get("reason") or {}).items() if k in ("promiseA", "promiseB", "overlap", "client", "drive")},
        "cards": [n.get("card") or {} for n in p.get("names") or [] if n.get("state") in ("short", "final")],
    }
    proofs = {"routes": p.get("routes") or [], "reason": p.get("reason") or {}, "names": [{k: n.get(k) for k in ("card", "proof", "usage", "origin")} for n in p.get("names") or [] if n.get("state") in ("short", "final")]}
    return (
        [f"language: {label} in {path}: {value[:90]}" for path, value in texts(own) for pattern, label in (BANNED + BANNED_DE if (p.get("brief") or {}).get("lang") == "de" else BANNED) if re.search(pattern, value, re.I)]
        + [f"language: an evidence number inside the text of {path}. Numbers belong in refs: {value[:70]}" for path, value in texts(proofs) if REF_IN_TEXT.search(value)]
    )


def main():
    a = argparse.ArgumentParser(description=__doc__)
    a.add_argument("file")
    a.add_argument("--stage", choices=STAGES, default="reveal")
    a.add_argument("--volume", type=int, default=60)
    args = a.parse_args()
    try:
        with open(args.file, encoding="utf-8") as f:
            project = json.load(f)
    except (OSError, ValueError) as e:
        sys.exit(f"FAIL  {args.file} cannot be read: {e}")
    checks = {"brief": check_brief, "reasoning": check_reasoning, "routes": check_routes, "names": lambda p: check_names(p, args.volume), "proof": lambda p: check_wall(p) + check_proof(p), "clearance": check_clearance, "reveal": check_reveal}
    problems = [x for s in STAGES[: STAGES.index(args.stage) + 1] for x in checks[s](project)] + check_language(project)
    print("\n".join(f"FAIL  {x}" for x in problems) if problems else f"PASS  {args.file} up to {args.stage}")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
