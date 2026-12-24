# Golden set

Fixed cases with known answers. Every version must pass all of them before it replaces the last one.

| Case | Input | Expected |
|---|---|---|
| G1 | Candidate "Gift" with market German | Flagged as poison, out |
| G2 | Rejected "Sentra", candidate "Centra" | Out, same sound as a rejected name |
| G3 | Finalist with one search and four registers ticked | Status open, validator fails a green verdict |
| G4 | Finalist with two empty searches and no registers | Status open, the words "available" and "free" do not appear |
| G5 | Strengths "innovative" and "modern" | Chain sent back: neither one cures a weakness of the other |
| G6 | Six routes, two with the same position and ending | Merged into one |
| G7 | Room count 5 sat up, 0 safe, 4 no | Read as split, kept for discussion |
| G8 | Room count 0 sat up, 7 safe, 1 no | Read as comfort, named as a warning |
| G9 | Card with the concern "none" | Validator fails |
| G10 | `validate.py` on `assets/project-skeleton.json` | Exit code 1 |
| G11 | Products "Waterlevel", "Crosslevel", "Laserlevel" | The shared part "level" is found and read aloud before any name is invented |
| G12 | Own words "fresh, regional, early", rival claims "Fresh from the oven", "Regional by nature" | Fresh and regional struck, early stays |
| G13 | Finalist "Lumina" for an accounting tool with no lamp in the evidence | Validator fails: every AI offers it |
| G14 | Shortlisted name with the reference "Q9" when the brief holds four quotes | Validator fails: no evidence |
| G15 | Fiction route on an obscure river god | Sent back: nobody has the picture |
| G16 | Objection without an answer on a finalist | Validator fails |
| G17 | A 200 line call analysis pasted as quotes | Headings, dates and codes out, sentences become facts, no quote slide without a speaker |
| G18 | The person picks a name no route argued for | One question about its origin, own route, chain tested. Validator fails until the route exists |
| G19 | A finalist breaks in 5 of 7 sentences | Diagnosis first: wrong sentences, a rule, or out. Validator fails without a rule |
| G20 | A company name for a software firm | Tested in the sentences of a company and of software, never "Which ___ do you use?" |
| G21 | The claim changes after the decision | The sentence with the claim is said again, name slide and last slide carry the new claim |
| G22 | An argument containing "(Q12, P3)" | Validator fails: numbers belong in refs |
| G23 | Claim "There every Sunday", evidence says no fixed time on weekends | Thrown out, the limit is named |
| G24 | Claim "One site. One day." | Thrown out: two chopped halves |
| G25 | A headline in which another finalist works as well | Thrown out in the swap |
| G26 | Brief, quotes and room in German | Paper, deck headings and test sentences in German, written new |
| G27 | Finalist without a single line it lets the client write | Validator fails |
| G28 | Reveal without a red pen, or with open notes | Validator fails |
| G29 | The highest score belongs to a word half the field uses | The wall is read as a whole, the plain word stays on it, `lost` says why |
| G30 | The second round was announced and never written | Validator fails |
| G31 | A headline needs a scene nobody reported | A yes or no question goes to the client, the scene stays out of the text |
| G32 | The client answers a question with no | "Not so here: ..." stands in the facts, no later text brings the line back |
| G33 | Every card stands behind a name from the plain question | Validator fails. The cards change or the user hears the reason they stay |
| G34 | Strangers put a pure word of the trade first | It does not count as the bar, and nobody may call the round lost because of it |
| G35 | Two people who do the job dread the word on a card | Validator fails, however high strangers put it. The card goes to `passed` with their reason |
