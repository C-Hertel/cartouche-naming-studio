<p align="center">
  <a href="https://claude.ai/artifact/JMJo5ezpaZwdGck4zZxzMS">
    <img src="docs/img/hero.png" alt="Cartouche. Ten years of naming organizations and products, in one tool. It follows the order I work in. What people say comes first, then the reasoning, then the names. Finalists go through two searches and four trademark registers." width="100%">
  </a>
</p>

<p align="center">
  <a href="https://claude.ai/artifact/JMJo5ezpaZwdGck4zZxzMS"><b>Open Cartouche</b></a>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <a href="docs/USER-GUIDE.md">User guide</a>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <a href="docs/INSTALL.md">Install</a>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <a href="docs/HOW-IT-WORKS.md">How it works</a>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <a href="docs/MEASURED.md">What we measured</a>
</p>

<br>

I have been naming organizations and products for ten years. The steps of that work are in this tool. It starts with the sentences customers and colleagues say about the thing that needs a name, and gives every sentence a number. The reasoning is built from those numbers. The names come after that, and a name that points at no number is thrown out by the code.

Cartouche runs inside Claude as an app. Your projects stay in your own Claude account, the work runs on your own plan, and there is no server to operate.

<br>

## Every name shows where it comes from

<p align="center"><img src="docs/img/anatomy.png" alt="A card in Cartouche: the name Rec Check, the sentence for it, the sentence against it, the line of evidence it stands on, and its place among strangers." width="100%"></p>

- **A name needs a number.** Quotes, facts, products and rivals get numbers in the brief. A name that points at none of them never reaches the wall. The code checks it, and the screen says how many fell out.
- **Every card argues both ways.** One sentence for the name, and the one somebody will say against it.
- **You can overrule all of it.** Pick a name nobody argued for, and the tool works backwards. It finds the evidence, writes the argument, tests the story against it and lists what no longer fits.

<br>

## What stops a name

<p align="center"><img src="docs/img/stops.png" alt="Five names struck out, each with the reason: everybody gets it, it only names the trade, strangers hear something else, it hurts on the job, no evidence." width="100%"></p>

A run writes around two hundred names and puts up to five on the table. The forty names a plain question brings are banned before the first one is written. Five strangers hear the best ones without a word of explanation. Two people who do the job listen for a word that already hurts there.

The strangers are Claude in a role. They are a hint, and they do not replace five real customers.

<br>

## From a brief to the reveal

<p align="center"><img src="docs/img/flow.png" alt="Eight steps: brief, reasoning, routes, names, proof, room, clearance, reveal." width="100%"></p>

<br>

## What you get

### The reasoning

<p align="center"><img src="docs/img/reasoning.png" alt="The reasoning screen: what people say, each sentence marked with the strength it speaks for." width="100%"></p>

What people say, the words your rivals use as well, what it is all about, two strengths that need each other, and one story in which both happen. A list of what your own evidence forbids you to promise sits next to it.

<br>

### What strangers hear

<p align="center"><img src="docs/img/strangers.png" alt="What strangers heard: names in the order they put them, each with the first things they thought of. A name everybody gets is marked." width="100%"></p>

Whoever made a name knows its story and can no longer hear it. So the best names go to five strangers, with three names from a plain question mixed in. When one of those still stands in front, the tool says so and the team goes back once more.

<br>

### The case against it

<p align="center"><img src="docs/img/against.png" alt="Four objections against the name Rec Check, each with an answer next to it." width="100%"></p>

Write down what your strongest opponent will say, and answer it before the meeting. Some answers admit the point. A weak trademark stays weak, and the room should hear it from you.

<br>

### The deck

<p align="center"><img src="docs/img/deck.png" alt="Nine of the 31 slides: a quote, the words everybody uses, what it is about, the story, other routes, a count down, the name, a line it lets you write, the objections." width="100%"></p>

One thought on a slide, from what people said to one word. Then its meanings, the sentences that hold and the case against it. The deck always argues for the name you chose. Present it full screen or export it as one HTML file. It speaks English or German.

<br>

### And the rest

| | |
|---|---|
| **Routes** | Six arguments with a name in each. Literal ones say what is there. Fiction borrows a picture that is already in every head |
| **Real sentences** | The name in the words your customers will say, for a company, a device, software, a service or a method. You mark which ones hold |
| **What it lets you write** | Three headlines for the name. Put a rival's name into them. If they still work, they said nothing about yours |
| **Room** | One name at a time, large. Count who sat up, who felt safe and who said no. The tool tells you when the room is split |
| **Clearance** | Two web searches, four trademark registers and your word. A name is never clear before all three |
| **Questions for the client** | What nobody has told the tool becomes a yes or no question. Yes makes it a fact with a number, no makes it a line nobody writes again |
| **The copy chief** | Every line the room will read, checked for promises too large, lines any rival could sign and sentences nobody would say |
| **Check any name** | Letters, sound, traps in ten languages and famous names nearby, without a call to Claude |
| **The skill** | The same steps as a [Claude skill](skill/brand-naming/SKILL.md) for a conversation. Skill and app share one project file |

<sub>Screens show two playground inspectors with a van, an invented client, in a real run with Claude. Nobody has polished the names.</sub>

<br>

## What it does not do

- It does not register anything and gives no legal advice. Trademark counsel searches again before you file.
- It does not call a name available. It shows what was checked and what is still open.
- It does not replace real people in a real room. Claude plays the strangers.
- It does not design the logo.
- It does not decide for you. The score orders the pool, the choice is yours.

<br>

## Get started

**Use it.** Open the public page, sign in to Claude and choose "Make your own". The copy is private to you and runs on your Claude plan. Without signing in you can click through three examples.

<p>
  <a href="https://claude.ai/artifact/JMJo5ezpaZwdGck4zZxzMS"><b>Open Cartouche</b></a>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <a href="docs/INSTALL.md">All ways to install</a>
</p>

**Build on it.** Plain JavaScript modules, no build step, no dependencies.

```
npm start        # http://localhost:8080
npm test         # unit tests, Node 20 or newer
```

<br>

## Documentation

| | |
|---|---|
| [User guide](docs/USER-GUIDE.md) | From a pasted text to the reveal, step by step |
| [Install](docs/INSTALL.md) | Into your Claude account, for a team, the skill, or from source |
| [What we measured](docs/MEASURED.md) | Blind tests against a plain question and against a professional pick, with the ones it lost |
| [How it works](docs/HOW-IT-WORKS.md) | The mechanics behind each step and the file that holds them |
| [Architecture](docs/ARCHITECTURE.md) | Functional core, effects at the edge, storage |
| [Data protection](docs/DATA-PROTECTION.md) | Where a secret name goes, what a web search sends, what remains your duty |

## Your data

- Projects are stored in your own Claude account. The author of Cartouche cannot see them.
- Your brief and your names are sent to Claude under your own Claude plan and its terms.
- A web search sends names to a search provider. Claude asks before the first one. Say no when a name has to stay secret.
- Without Claude, projects stay in your browser. Export the project file to keep a copy.

Read [docs/DATA-PROTECTION.md](docs/DATA-PROTECTION.md) before you bring in quotes with the names of real people.

## Status

Working product, early. The core is covered by 105 unit tests and a set of headless browser suites. In blind tests its names were ahead of what a plain question to an AI brings in six of six briefs. Against a strong prompt with a professional pick it was three won and three lost. The judges were Claude in a role, so [take it as a hint](docs/MEASURED.md). Names and searches depend on the model. Read them before you rely on them.

Cartouche is a working title. Other software uses the word, and the search for a better one is the second example in the app.

## License

[MIT](LICENSE). Set in Inter under the [SIL Open Font License](fonts/OFL.txt), icons from Material Symbols under Apache 2.0. Built by [Christian Hertel](https://www.linkedin.com/in/christian-hertel/).
