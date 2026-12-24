# Install

Cartouche is a Claude artifact: a page that runs inside Claude and uses your Claude account for the work and the storage. There is nothing to host.

## What you need

- A Claude account. Saving projects and long runs need a paid plan.
- Something to read: meeting notes, a price list, a website text, interviews. The more people speak in it, the better the names.

## Option 1: make your own copy

1. Open [Cartouche](https://claude.ai/artifact/JMJo5ezpaZwdGck4zZxzMS).
2. Sign in to Claude.
3. Choose "Make your own" (or "Duplicate" in the artifact's menu).
4. Open your copy and start a brief.

Your copy is private. It comes with three examples, which you can delete.

In the Claude desktop app, "Install as app" gives your copy its own icon and window.

If asking Claude, saving or exporting does not work in your copy, use option 2. Claude's artifact features are in beta and may differ by plan.

## Option 2: publish from this repository

Use this when you want your own version, or when option 1 is not available to you.

1. Open a chat in Claude with this repository attached.
2. Ask: *"Publish `index.html`, `src`, `styles` and `fonts` of this repository as an artifact, and declare the capabilities in `capabilities.json`."*
3. Open the artifact Claude creates.

The repository is the finished page. `capabilities.json` lists what it may use:

| Capability | Used for |
|---|---|
| `sample` with web search | Asking Claude to read, write names, judge and search |
| `db` | Storing your projects in your account |
| `user` | Keeping them in a space only you can read |
| `downloads` | Exports: deck, dossier, names, project file |
| `desktop` | "Install as app" |

## Option 3: for a team

On a Claude Team or Enterprise plan, one person installs Cartouche and shares the artifact inside the organization.

- Each person has a private space. Nobody sees the projects of a colleague, the owner of the artifact included.
- To work on one project together, export the project file and import it on the other side.
- Usage counts toward each person's own plan limits.

## The skill

`skill/brand-naming/` is a complete Claude skill for the same work in a conversation. Zip the folder and add it to your skills in Claude, or copy it into `.claude/skills/` of a project for Claude Code. Fill in `references/config.md` once for each client and keep that copy out of shared repositories.

The skill writes the same project file the app reads. Check one with:

```
python3 skill/brand-naming/scripts/validate.py project.json --stage names
```

## What a run costs

Everything runs on your own Claude plan and counts toward its limits. "Run both rounds" is the largest step: up to about ninety requests in about ten minutes, twenty of them to the strongest model available to you. When you reach your limit in the middle, the names that arrived stay. Each step also runs alone.

## From source

```
npm start              # http://localhost:8080
npm test               # unit tests on the core, Node 20 or newer
```

There is no build step and nothing to install. Outside Claude the app works in copy and paste mode: it gives you each prompt and takes the answer back. Projects stay in the browser.

Browser tests use Python and Playwright:

```
pip install playwright && playwright install chromium
npm run test:browser
```

## Make it yours

| File | Holds |
|---|---|
| `src/data/example-play.js` | The first example. Replace it with a case of yours, once the client agrees |
| `src/data/method.js` | Criteria, search fields, ways of a route, sounds, questions, registers |
| `src/data/generic.js` | Words, endings and openings that come out of every generator |
| `src/data/traps.js` | Words with a bad meaning, by language, and famous names |
| `styles/system.css` | Colors, type, spacing |
| `styles/fonts.css` | The typeface |

## After installing

1. Open the playground example and read it from Reasoning to Reveal. It takes five minutes and shows what a good brief makes possible.
2. Start a brief and paste everything you have.
3. Answer the questions the tool collects before you run the names. The [user guide](USER-GUIDE.md) takes it from there.
