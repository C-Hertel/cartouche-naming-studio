# How it works

## The method and the file that holds it

| Step | Mechanics | File |
|---|---|---|
| Evidence | Quotes, facts, products, rivals, the customer and future lines get numbers: Q1, N1, P1, C1, K1, F1. A reference to a number that does not exist is dropped | `core/evidence.js` |
| Numbers for life | A line keeps its number when others are edited, moved or taken out. A new line gets the next free one | `core/ledger.js` |
| Documents | More than twenty pasted lines count as a document. Full sentences become facts, headings, dates and codes carry nothing | `core/evidence.js` |
| Brief | Fields with a list of gaps. Claude fills only empty ones | `core/project.js`, `core/decode.js` |
| Reasoning | Words shared with rivals and word parts shared by products are found in the browser. Claude offers three chains. A chain whose strengths point at no evidence is not shown | `core/evidence.js`, `core/decode.js` |
| Limits | Sentences in which the evidence refuses something are collected: what the client does not guarantee, what somebody else decides, the step that takes the time. They go into every prompt and onto the reasoning screen | `core/craft.js` |
| Claims | Twenty at a time. The code throws out what is long, chopped, hyped, already said by a rival or refused by a limit | `core/craft.js` |
| Routes | A way of working (five literal, five fiction), an anchor, an objection, a position between two strengths from 0 to 100 | `data/method.js`, `core/project.js` |
| The obvious | One request collects the names everybody would offer. They are stored and banned | `core/prompts.js`, `core/update.js` |
| Volume | The wanted number is split over seven search fields into batches of about 30. Each batch gets its own field, route and construction type. Two batches run at a time | `core/prompts.js`, `core/update.js` |
| Fresh eyes | Three requests without the file write forty names each from two sentences: one with no direction, one with everyday words in pairs, one with words that already exist. A fourth plays the head of another agency and picks nine from all of them. Then each sheet is held against the evidence. A name that is carried gets its number, a picked name gets a second look, the rest falls out | `core/prompts.js`, `core/update.js` |
| The sieve | A name is dropped without a true evidence number, when it is close to an obvious one, or when it stands on the generic list. The count is shown | `core/evidence.js`, `data/generic.js` |
| Screening | Letters, syllables, sound, traps by market, look-alikes, closeness to rejected names. Runs in the browser | `core/names.js` |
| Scoring | Up to 84 names per round, spread over search fields, types and routes, 26 per request | `core/project.js` |
| At the door | Eight requests, five strangers and three heads of other agencies, go over every name that is still in, each in a new order, and keep fifteen. The twelve names on most lists join the best of the screener in the cold room | `core/cold.js`, `core/update.js` |
| On the job | Two more requests play people who do the job the name is made for. They get what the brief says they dread and what people said, and look for one thing only: a word that already has a bad life there. When both name the same one and both say it is the very thing they dread, code keeps it off the cards and out of the lead, whatever the strangers and the creative director think of it | `core/cold.js`, `core/decode.js` |
| Strangers | One plain request without any method collects ten names. The three strongest are the bar. Ten requests, two for each stranger, get the best names of the wall and the bar in a new order every time, without brief, origin or marks. The browser adds up the places. A name that most strangers call a mere word of the trade cannot be the bar. The proof screen says when a name stands behind the bar, and when nobody has heard it yet | `core/cold.js`, `core/health.js` |
| The wall | One request reads the 72 best names, the bold ones and the whole second round, and returns up to five cards with a sentence for and a sentence against. Cards for names nobody wrote are dropped. A card whose objection makes most customers expect the wrong thing is taken off the table and listed with the reason | `core/prompts.js`, `core/decode.js` |
| Second round | Two or three places, fourteen names each. Every name keeps the place it was sent to, so the next reading shows answers under their question | `core/update.js` |
| Quick look | One web search over fourteen names: taken, near or open. A taken name stops the reveal until somebody has checked it properly | `core/prompts.js`, `core/health.js` |
| Both rounds in one go | A list of nine steps. The next one starts when an answer is in. A lost batch does not end the run, a declined web search only skips the look. With fewer than two cards in front of the bar, four more steps follow, once | `core/update.js` |
| Questions for the client | Reader, routes, paper and copy chief hand over what they cannot prove. A yes becomes a fact with a number, a no becomes a limit | `core/decode.js`, `core/update.js` |
| Proof | The client's own sentences win. Without them, the sentences follow from what people get: a company, a device, software, a service, a method, something used up. Proven means five sentences judged, at least as many hold as break, and every objection answered | `core/proof.js`, `data/method.js` |
| Verdicts | A verdict belongs to the words that were said. When a sentence changes, its verdict falls away | `core/update.js` |
| Lines | Three headlines per finalist. The swap puts another name into them, so everybody sees whether they needed this one | `core/craft.js` |
| The copy chief | Every line the room will read has a key. Claude gets all of them with the evidence and the limits, returns at most sixteen notes, and each accepted note lands exactly where the old line stood. A line that was taken or left counts as settled and only comes back when it goes beyond the evidence. Notes for unknown lines, unchanged lines and lines with a new tell are dropped | `core/craft.js`, `core/prompts.js` |
| Two languages | The room speaks English or German. Deck texts and test sentences exist in both, written side by side. Names get tested in the language of every market on file | `data/speech.js`, `data/method.js` |
| Room | Three counters and four readings | `core/project.js` |
| Clearance | Clear needs two searches, four registers and a person | `core/project.js` |
| Connections | One function looks at the whole project and lists where a change has not arrived yet, each with the step that mends it. The check runs over a stored print of the reasoning and the evidence | `core/health.js` |
| Decision | A chosen name gets its own route, its evidence and a test of the two strengths against it. When they pull elsewhere, the reasoning can be bent to the name in one step, with undo | `core/update.js`, `core/prompts.js` |
| Reveal | A function from project to slides. After a decision it argues for the chosen name only, and the other routes share one slide. The same slides feed the thumbnails, the presentation and the exported file | `core/reveal.js`, `ui/deck.js` |

## Score

Nine criteria from 1 to 5, a tenth for renames. Criteria marked in the brief count double, up to three. Without a choice these are the match with the products and familiarity. The total runs from 0 (all ones) to 100 (all fives).

## Sound

Consonants place a name between soft and hard, vowels between small and large. The brief asks for a point in that square, and the tool shows how far a name is from it. Sound symbolism describes a tendency in how people hear words. Use it to compare candidates.

Syllables are counted by rule and can be off by one, so the interface says "about". The list of traps covers common cases in ten languages. A native speaker checks the finalists.

## The rest

How the code is built, how it talks to Claude and where it stores things: [Architecture](ARCHITECTURE.md).
