---
name: brand-naming
description: "Run a professional naming engagement for a company, product, product family, feature or rename: numbered evidence, a chain of reasoning, argued routes, names tied to the evidence, proof in real sentences with the case against each name, a measured room, two-pass clearance, reveal and launch texts. Produces a validated project file and dossier that open in the Cartouche tool. Use whenever someone wants to name or rename anything in any industry: 'find a name', 'we need a new name', 'rename', 'naming ideas', 'brand name', 'product name', 'what should we call this', 'the current name does not work', 'make the case for a new name', or when name suggestions keep getting rejected or sound like AI. Also use to evaluate or stress-test an existing candidate. Never answer such a request with an ad hoc list. Not for taglines without a name, logo design or trademark registration, which belongs to counsel."
---

# Brand naming

Ten years of naming organizations and products, written down as steps. The reasoning comes first: what people said, what the products are, what rivals claim, and one chain from there to the word. The names come after it.

Twelve principles hold in every run:
1. **Evidence has numbers.** Quotes Q, facts N, products P, rivals and their claims C, the customer K1 and their pressure K2, future lines F. Every strength, route and name carries the numbers it stands on. No number, no place. A line keeps its number for life, and numbers stand in `refs`, never inside a sentence.
2. **Reasoning before names.** Asked for "just a few names", run the fast brief in one message first.
3. **Clear beats clever.** The strongest name is often a word the customers already say. Take the products apart before inventing anything.
4. **Literal or fiction.** A literal name says what is there. Fiction borrows a picture everybody already has, and the picture supports the argument.
5. **The obvious goes off the table first.** Write down the forty names everybody would offer, then never use them.
6. **Every name faces its enemy.** The strongest objection gets written down and answered before the meeting.
7. **A split room is energy.** A comfortable room is a warning.
8. **The registers come before the reveal**, the domain comes after the name.
9. **Every rejection becomes a rule** in the brief and never comes back.
10. **A decision moves everything behind it.** When a person picks a name, the argument, the proof and the deck follow that name. A deck that argues for four others is a broken deck.
11. **A promise stays inside the evidence.** The line that says what the client does not guarantee outranks every line that sounds good.
12. **What nobody told you is a question.** You know a lot about other people's shops. A scene that stands in no evidence goes to the client as a yes or no question and never into a text as if you had been there.

The skill is neutral on industry, firm and language. Everything specific to a client lives in `references/config.md` and the run folder. `references/worked-case.md` shows one complete chain on an invented client.

## Dials (1-10)
Set from the request. When it is silent, infer and print the values.
- VOLUME: 1 = 120 raw names. 10 = 1,500, many passes per search field and language. Default: 4 (about 480).
- BOLDNESS: 1 = names a careful board accepts at once. 10 = names that divide every room. Default: 6. At any value the shortlist holds at least one bold name.
- FICTION: 1 = literal routes only. 10 = fiction leads. Default: 4. At any value both kinds are on the table unless the client excludes one.
- DEPTH: 1 = fast track for a feature, one round. 10 = company rename with three rounds and launch texts. Default: 6.

## 0. Config check
Read `references/config.md`. Ask once for what the run needs and is missing (markets, reviewer, trademark classes), write the answer into the file, continue. Assume nothing from earlier work.

## 1. Read the brief
Print two to four lines: what is being named, for whom, run type, dial values and why. Run types:
- **Full**: company, merger, flagship product. All steps.
- **Fast**: feature or sub-brand. Steps 3.1 to 3.5 in one turn, the second round with one place only.
- **Evaluate**: the user brings candidates. Brief, reasoning, score, proof and clearance on their names, plus one pass of the odd pair as a benchmark.
- **Rescue**: earlier attempts failed. Start with three to five admired names and the exact reason for each, then list every rejected name with its reason. Look at the brief before looking at names.

## 2. Audit what exists
Before building, show a short table: source, found, reuse / stale / missing. Look for `runs/<slug>/project.json`, a messaging or positioning document, interview notes, earlier name lists, the price list and product catalogue with its codes, the rivals' claims. Existing names from the client enter the pool and are measured the same way as every other name.

## 3. Build
Copy `assets/project-skeleton.json` to `runs/<slug>/project.json` and fill it as you go. The file is the memory of the engagement.

### 3.1 Brief: collect the evidence
Read `references/reasoning.md`, part 1. Collect seven kinds of material: sentences people really said, facts only insiders know, products or services with the short names customers order by, the words the client uses about itself, rivals with their claims word for word, the customer and what puts them under pressure, the lines and markets that may come. Write down the countries as well as the languages (`where`): units, seasons, sports and sayings change at the border, and a name that borrows from them has to be right where it is heard. Add limits, admired and rejected names with reasons, what the client never wants to be seen as. Settle what people get (a company, a device, software, a service, a method, something used up) and collect sentences customers will really say, with `___` for the name. A pasted document is no list of quotes: its sentences become facts, its headings, dates and codes stay out. Number everything. Ask for missing pieces, never fill them in. Open questions collect in `asks`: a yes becomes a numbered fact, a no becomes a limit ("Not so here: ..."), because a line that is known to be false must never come back.
Gate: the user confirms the brief. One page, then wait.

### 3.2 Reasoning: build the chain
Read `references/reasoning.md`, parts 2 to 9, and `references/worked-case.md`. Nine links, in this order: what people say, the words everybody uses, what it is all about, two strengths that cure each other's weakness, where they overlap, what the customer feels, the limits of what may be promised, the story and the claim, the basic unit, what the name must be ready for. Offer three complete chains that differ in the two strengths. The user takes one. Then put twenty claims on the bench (`references/craft.md`, part 4) and let the user pick.
Gate: the user confirms the chain. A name chosen on a weak chain gets lost in the first board meeting.

### 3.3 Routes
Read `references/routes-and-case.md`. Six routes. Every route finishes the same sentence and has: a way of working (literal or fiction), an argument that leads from the evidence to the name, a lead name with alternates, a claim, an anchor (what everybody already knows about the word), the structure down to a single product, and the sentence somebody will say to kill it. At least three literal, at least two fiction. One makes a careful board uncomfortable. For a rename, prepare the board case now.
Gate: the user keeps or drops routes.

### 3.4 Names: the obvious first, then seven fields
Read `references/generation-techniques.md`. Write the forty names everybody would offer and store them in `obvious`. Then search seven fields in separate passes: plain words said outright, your catalogue, the activity, the role, known things, old roots, the odd pair. One more team never sees the file (fresh eyes), and the evidence has to carry its names afterwards. Each name is one line: name, type, evidence numbers, link, what people already know about it. Drop every name without a true number, every name on the obvious list and every word on the generic list, and count what you dropped. Creation and judgment never happen in the same pass.

### 3.5 The wall and the second round
Read `references/evaluation-and-clearance.md`, parts 1 to 3, and `references/the-wall.md`. Score the survivors on nine criteria, ten for a rename. The scores sort, they never decide: a sum rewards names nobody objects to. Next, let eight readers go over the whole wall, then let strangers hear the best eighteen names cold, mixed with the three strongest names one plain question gives, and ask two people who do the job for sore words (`references/the-wall.md`, part 2). Then one person reads the whole wall and turns over up to five cards, each with the sentence he says and the sentence that will be said against it. After the cards come two or three places where a better name could still be. Write a small second round there, twelve to fourteen names each. Give the best fourteen names of both rounds a quick look on the web, let strangers hear the new list, then read the wall once more. A card stays only when nothing new beats it. Fewer than five good cards means fewer cards.
Gate: the user sees the cards, the names that were taken, and the places nobody has searched yet.

### 3.6 Proof
Read `references/proof.md`. Take every card out of the list: dictionary meanings, the name on every product, the sentences from the brief spoken aloud and marked as holding or breaking, three to four objections in the voice of somebody who wants to stop it, each with an answer from the evidence or the honest admission that it is true, and three lines only this name can carry (`references/craft.md`, part 5). Say the sentences in every language the customers speak.

A name that breaks more often than it holds gets a diagnosis before anything else: the sentences are wrong for this kind of word, the name needs a rule (a second word, an article, a place where it never stands alone), or it has to go. Write the rule into `usage`.

### 3.7 Room
Read `references/presentation-and-launch.md`. Present route, then name, then nothing. Count three reactions: sat up, feels safe, clear no. Keep at most five finalists, write every no into the brief as a rule. After a fully rejected round, generate nothing: find the link of the chain that was wrong, change it, read the change back, then select again.

### 3.8 Clearance
Read `references/evaluation-and-clearance.md`, part 4. Two web searches per finalist. The first looks for the exact name, the second for what a first search misses. Then four registers in the client's classes, checked by a person. A name is clear only after two searches, four registers and a person's word. Until then it is open, and the output says so. Searches reveal the name to outside services: ask first when the project is confidential.
Gate: a person confirms the register results. The skill never does this alone.

### 3.9 Connect the decision
People often pick a name that no route argued for. That is allowed, and it is work. Read `references/reasoning.md`, "When a person picks the name":
1. Ask for one sentence: where does the name come from?
2. Find the evidence. When the person knows something the brief does not hold, add it as a fact and give it a number.
3. Write the name its own route, with an ending, an argument, an anchor and the sentence against it.
4. Test the chain. Do the two strengths, the story and the claim still lead to this name? When they pull elsewhere, say so in one sentence and offer the chain that would lead here. The person chooses.
5. After a changed chain, write the paper again and say the claim aloud again.
Gate: `validate.py --stage reveal` passes. It fails when the deck would argue for another name.

### 3.10 The red pen
Read `references/craft.md`, part 6. Hand every line the room will read, the evidence and its limits to a separate reviewer. He reads once and says everything: up to sixteen notes, each with a better line. When a line goes beyond the evidence and may still be true, the note carries a yes or no question for the client. The user takes or leaves each note, or answers the question, and the line is settled. A second reading leaves settled lines alone unless something in them is wrong. The result goes into `chief`.

### 3.11 Reveal and launch
The deck follows the chain: what people said, the words everybody uses, what it is all about, two strengths, the story, the claim, why a new name (renames only), what else was looked at on one slide, the argument for the chosen name, the line it comes from, a pause, one name, its meanings, where it already sits in the products, how it sounds in use, the lines it lets the client write, the case against it with answers, the name on every line, where the checks stand, and one last question: what does this name mean for you? Then the launch texts.

## 4. Craft and banned patterns
Apply `references/craft.md` and `references/banned-patterns.md` to every text a client will read. Rewrite any match.

## 5. Gate 1: validate
Run `python3 scripts/validate.py runs/<slug>/project.json --stage <brief|reasoning|routes|names|proof|clearance|reveal>`. Fix every failure before the next step.

## 6. Gate 2: rate
Give `dossier.md` and `rubric.md` to a separate reviewer, without your reasoning. Bar: 80 of 100. Below the bar: revise, at most twice, then ask the user. A hard fail goes to the user at once. Write one row to `runs/ledger.jsonl`: date, slug, score, decision, rubric version.

## 7. Preflight checklist
- [ ] Dials printed and respected
- [ ] Brief confirmed, chain confirmed, routes confirmed, in this order
- [ ] Every strength, route and shortlisted name points at real evidence
- [ ] Obvious names written down and absent from the pool
- [ ] Every fiction name has an anchor everybody knows
- [ ] Every finalist has sentences that break or hold, a rule where it breaks, and answered objections
- [ ] The chosen name has its own route, the chain leads to it, and one claim stands in the whole deck
- [ ] No name close to a rejected one
- [ ] Clearance status shown as it is, open checks named, no availability claimed from memory
- [ ] Every promise checked against the lines that limit it
- [ ] Every finalist has three lines that fall apart when another name stands in them
- [ ] The wall was read as a whole, a second round was written, and the cards were looked up
- [ ] Open questions to the client are answered or listed in the handoff
- [ ] The red pen has been through the deck, and its notes are taken or left
- [ ] Paper and deck in the language of the room
- [ ] No banned pattern
- [ ] Gate 1 passed, Gate 2 at or above the bar, person confirmed the registers
- [ ] Preliminary check stated, trademark counsel recommended

## 8. Handoff contract
Write `runs/<slug>/project.json` (schema: `assets/project-skeleton.json`) and `runs/<slug>/dossier.md` (skeleton: `assets/dossier.md`). The project file imports into the Cartouche tool (Projects, Import), where proof, room, clearance and presentation run on screen. A project exported from the tool can be handed back to this skill: read it, continue at the first open step. Next in line: messaging, website copy, brand identity. They read these two files only.
