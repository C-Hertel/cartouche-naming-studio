# Architecture

Plain JavaScript modules without a build step. A functional core and an imperative shell, in the sense of "Functional Programming in Scala": the program is a pure description, effects happen at the edge.

```
index.html     the page
src/
  core/        pure. No DOM, no network, no clock, no random. Runs in Node
    fp.js        Result, immutable helpers, total decoders for untrusted input
    project.js   the project as a value: brief, reasoning, routes, names, wall, decision
    evidence.js  numbers, kinds of lines, shared words, the sieve
    ledger.js    a line of evidence keeps its number for life
    names.js     letters, syllables, sound, traps, names that look alike
    craft.js     claims, limits, tells of machine writing, the lines the copy chief reads
    cold.js      strangers, readers at the door, people on the job
    proof.js     sentences by kind of client, verdicts, when a name counts as proven
    health.js    what no longer fits after a change, with the step that mends it
    reveal.js    project -> slides, dossier, table of names
    prompts.js   prompt builders (project -> string)
    decode.js    an answer from Claude -> values of the domain
    update.js    update(model, message, env) -> [model, commands]
  data/        the method, the word lists, the language of the deck, three examples
  shell/
    host.js      storage, Claude, files, clipboard. The only code that performs effects
  ui/          functions from the model to DOM nodes. Handlers only dispatch messages
  main.js      the runtime: one mutable cell, the dispatch loop, the commands
styles/        system.css holds the design tokens
test/          unit tests for the core, browser/ holds the browser suites
skill/         the Claude skill, on its own
```

## The rules the code keeps

1. **State is immutable.** `update` returns a new model and never changes the one it was given. The tests run it on deeply frozen input.
2. **One way to change state.** A message says what happened. `update` is the only function that turns a model and a message into the next model.
3. **Effects are values.** `update` returns commands: save this, ask Claude that, show a line of text. It does not run them. `main.js` runs them and feeds the results back in as messages.
4. **Impure inputs are passed in.** Time and fresh ids arrive in `env`, so `update` gives the same answer for the same input.
5. **Failure is data.** Host calls return a Result. Everything from outside goes through total decoders that never throw: a stored project, an imported file, an answer from Claude. Unknown names, bad numbers and missing fields fall out.
6. **Text stays text.** The interface builds nodes, and strings go in as text nodes. Nothing a model or a website returns can become markup.
7. **Claude proposes, code checks.** A prompt asks for a number of evidence. The code looks it up and drops what does not exist. A prompt asks for a decision, and the code only accepts names that are on the wall.

## Data flow

```
click -> message -> update(model, message, env) -> [model', commands]
                               draw(model')          run(command) -> host -> message
```

"Run both rounds" is a list of nine steps in the model. The next step starts when the answers of the last one are in. A lost batch does not end the run, a usage limit does, and names that arrived stay. When fewer than two cards stand in front of the best plain name, four more steps follow, once.

## Asking Claude

- Names arrive as lines of text while Claude writes, everything else as JSON.
- A round sends two requests at a time.
- When Claude is busy, a request waits 15, 30, 45 and 60 seconds and tries again by itself. An answer that takes longer than seven minutes counts as lost, is asked for once more and then reported.

## Storage

One document per project and one per 150 names, in `data/users/<id>/`. This path is private to each person. Only changed parts are written, about a second after the last edit.

Somebody who opens a public page may read and not write. The shell asks for the right to write once. Without it, the project stays in the browser and the page explains how to get a copy.

## Commands

```
npm start               # serve the folder on port 8080
npm test                # unit tests of the pure core
npm run test:browser    # Playwright: every screen in four settings, visitors, one whole project, both rounds
```

## Porting to standalone

Only `src/shell/host.js` knows about Claude. Replace its functions with calls to your own server (a database, the Claude API with your key on the server), keep their signatures, and the rest runs unchanged. Then add sign in and billing.
