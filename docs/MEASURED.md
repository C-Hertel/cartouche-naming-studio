# What has been measured

A naming tool can say anything about itself. This page says what was tested, how, and where the tool lost.

## The question

Does this process find better names than a person who simply asks an AI, and how close does it come to somebody who asks well and picks well?

## The test

- **Six briefs nobody had tuned for.** Each one was written before the version that ran it was finished. All clients are invented: paperwork software for small trucking firms, village inns that open twice a week, a lid for fermenting jars, an app for swapping shifts, playground inspections, a device that measures rooms. Three are English, three German.
- **Three sets of three names for each brief.**
  - *The tool:* the first three cards, straight out of both rounds, nobody helped.
  - *The usual way:* "Suggest your ten best names", the first three.
  - *The strong way:* forty names from one good prompt, then a second request picks the best three as the head of an agency would. Few people do that. It is the hard opponent.
- **Blind.** Five judges from the client's world, such as an owner, the person at the phone, an investor, somebody who would wear the name on a jacket, and a rival. They see all names mixed, in a new order every time, and nobody tells them who made what. First without a word of explanation, twice each. Then once with a sentence for every name.
- **A board** of five who have read the whole file: the founder, sales, a customer, the lawyer, somebody who votes no by habit. They compare the tool and the strong way, twice each.

After the test, one of the three sample chains that go to Claude with every request was replaced by an invented one. The runs were not repeated for that.

Every judge is Claude in a role. That makes the test repeatable and cheap, and it makes it **a hint, no proof**. A judge from the same model may like what the model likes.

## Results

Mean place of the three names, lower is better. "Embarrassing" is the share of verdicts, names only, in which a judge would be embarrassed by the name. Each cell reads **the tool** / the usual way / the strong way. There were seven to nine names on the table.

**First pair, before the team without the file existed**

| Brief | The tool's first three | Names only | With a sentence | Embarrassing |
|---|---|---|---|---|
| Paperwork for small trucking firms | Dockbill, Signed & Billed, Fullset | **4.6** / 7.3 / 3.0 | **4.3** / 6.5 / 4.2 | 10% / 70% / 10% |
| Village inns, open twice a week (German) | Einkehr, Stammplatz, Wanderwirt | **5.2** / 7.7 / 2.1 | **4.3** / 7.4 / 3.3 | 13% / 60% / 0% |

**Second pair, before the insiders and the three writers**

| Brief | The tool's first three | Names only | With a sentence | Embarrassing |
|---|---|---|---|---|
| A lid for fermenting jars | Breather, Telltale, Burper | **4.1** / 5.9 / 3.2 | **4.1** / 6.3 / 3.1 | 23% / 47% / 13% |
| An app for swapping shifts (German) | Einspringer, Handschlag, Stationsbrett | **5.3** / 4.3 / 4.7 | **5.2** / 3.7 / 5.7 | 40% / 20% / 43% |

**Third pair, the version you have here**

| Brief | The tool's first three | Names only | With a sentence | Embarrassing |
|---|---|---|---|---|
| Playground inspections | Rec Check, Playwarden, Gatemark | **2.8** / 5.3 / 4.8 | **2.7** / 4.3 / 5.4 | 7% / 43% / 27% |
| A device that measures rooms (German) | Raumlot, Istmaß, Zweiter Mann | **2.5** / 4.3 / 4.9 | **2.5** / 5.1 / 4.6 | 7% / 23% / 37% |

The version you have here went over the first four briefs again, against the same opponents. These briefs had taught it something by then, so read this table with more doubt.

**The first four, repeated**

| Brief | The tool's first three | Names only | With a sentence | Embarrassing |
|---|---|---|---|---|
| Paperwork for small trucking firms | Gladhand, Signed & Sent, Dock Snap | **4.7** / 7.1 / 3.2 | **4.8** / 7.3 / 2.9 | 13% / 63% / 10% |
| Village inns, open twice a week (German) | Stammplatz, Laternenwirt, Abendwirt | **5.1** / 7.7 / 2.2 | **4.7** / 7.1 / 3.1 | 0% / 70% / 0% |
| A lid for fermenting jars | Telltale, Nightjar, Doorman | **3.9** / 7.3 / 3.2 | **4.5** / 6.5 / 3.2 | 0% / 80% / 20% |
| An app for swapping shifts (German) | Schichtbrücke, Schichtklar, Gebongt | **2.9** / 4.8 / 4.0 | **3.2** / 4.6 / 3.3 | 20% / 27% / 25% |

**The board, ten verdicts for each brief**

| Brief | First place for the tool | First place for the strong way | Mean place |
|---|---|---|---|
| A lid for fermenting jars | 2 | 8 | 3.3 / 3.7 |
| An app for swapping shifts (German) | 1 | 9 | 3.8 / 2.8 |
| Playground inspections | 9 | 1 | 2.8 / 4.2 |
| A device that measures rooms (German) | 9 | 1 | 2.9 / 4.1 |

## What that means

**Against the usual way it is clear.** The version you have here was ahead in all six briefs. In the round with names only, judges said "embarrassing" 14 times out of 180 about the tool's names and 84 times out of 170 about the usual ones.

**Against somebody who asks well and picks well it is three to three.** The tool was ahead with the playgrounds, the measuring device and the shift app, and behind with the trucks, the inns and, by a little, the lid. Both briefs that no version had seen before are among the three wins. Two briefs are a good sign and no law.

**Where it lost, the winning word was usually missing.** "Paidload" for the trucks and "Aufgsperrt" for the inns came from somebody else's single sheet of forty and never appeared in ours. "Ticktop" for the lid did appear, and no reader kept it. Naming keeps a share of luck. More volume raises the odds, and "Add names" puts any word from a colleague, a client or another tool into the same hearing.

**The names are half of it.** The strong way ends with three words. It has no evidence, no limits, no look at who already uses them, no answer to the person who says no, and no deck. That is a list of what is missing, and nobody has measured what it is worth.

## What the test changed

Every round of testing found something the tool could not do, and most of the steps it has today come from there.

| What went wrong | What the tool does since |
|---|---|
| The best word was in the pool, and the screener had passed over it | Eight readers go over the whole pool before the strangers hear anything |
| The creative director explained away names strangers loved | Readers and strangers decide the first card. He needs one of four reasons to pass over a name, and you can overrule him |
| "Four Degrees" for cold rooms in a country that reads Fahrenheit | An objection that is true for most customers kills the card |
| German names were cut to ten letters, and the good compounds were gone | Room for fourteen letters, and a page about how German builds names |
| A shift app got the word nurses use for the dreaded call on a day off | Two people who do the job look for words that hurt there |
| One sheet of names from fresh eyes was a matter of luck | Three writers with three ways of looking, and an outsider who marks the best |

## What nobody has measured

- Whether real customers agree. Ask five of them. The method is in the [user guide](USER-GUIDE.md): names first, story later.
- Whether a name makes money. That takes a market and years.
- Whether a name can be registered. The tool prepares the search, trademark counsel decides.
- Anything like "a hundred times better". There is no unit for it.

## Do it yourself

Take three names from the tool, three from a colleague and three from any chat window. Mix them. Read them to five people who have never heard of the project, and ask which one they would call first. If ours does not hold up, do not use it.
