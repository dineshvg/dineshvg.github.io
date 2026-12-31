# My 2026, in commits

An archive of my side projects in 2026: seven projects, 329 commits and fifteen moments worth remembering.
Built for the [DEV New Year Challenge](https://dev.to/challenges/new-year-2026-12-30).

The page is live at [dineshvg.github.io/2026](https://dineshvg.github.io/2026/). You can play through the year, filter the timeline by project, and ask questions that Gemini answered from the timeline.

## How it works

| Part | What it does |
|---|---|
| `scripts/collect.mjs` | Counts commits per day in local clones. Writes dates and counts only, never messages, authors or paths |
| `../public/2026/data/stops.json` | The moments, written by hand. They are public, including the ones about private projects |
| `scripts/enrich.mjs` | Uses Gemini at build time to link related moments and answer the questions in `questions.json` |
| `scripts/check.mjs` | Fails if a moment has no matching commit, or if `commits.json` holds anything besides dates and positive counts |
| `../public/2026/` | The page. Plain HTML, CSS and JavaScript, with no build step, tracking or external requests |

## Run it

Run everything from this folder.

```bash
npm run serve          # http://localhost:8026
npm test && npm run check
```

## Add the Gemini answers

The page works without them and hides the section. To create them, use a key from [Google AI Studio](https://aistudio.google.com/apikey):

```bash
npm ci
GEMINI_API_KEY=... npm run enrich
```

Or add `GEMINI_API_KEY` as a repository secret and start the "Update 2026 archive answers" workflow by hand.
It pushes the answers to the branch `archive-2026-answers`. Open a pull request from it, read the answers and merge.
The texts sent to Gemini are the moments that are already on the page.
The key is only used while building and never reaches the page.

## Make your own

1. Copy `repos.example.json` to `repos.local.json` and point it at your local clones.
2. Run `npm run collect`.
3. Replace the projects and moments in `../public/2026/data/stops.json`. Add a `--<project id>` colour in `../public/2026/style.css`.

The code in this folder and in `public/2026` is under the MIT licence. The font in `../public/2026/fonts` is under the SIL Open Font License.
