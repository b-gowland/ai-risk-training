# Architecture

How the app is put together, and the checks that keep it honest. The scenario
file format has its own reference: [`src/scenarios/README.md`](src/scenarios/README.md).

Code comments cite `FREE_PRODUCT §n`, `CONTENT_STYLE_GUIDE` and
`CONTENT_QA_CHECKLIST`. Those are the project's design documents and are kept
outside this repository.

## Routes

`src/main.jsx` mounts a `HashRouter`, so every app URL carries a `#`
(`/#/scenario/f2-shadow-ai`). It dates from GitHub Pages, which can't rewrite
paths; the static pages and existing links depend on it, so it stays.

| Route | Renders |
|---|---|
| `/` | `Homepage` — five quick questions on the phone (`src/round/`), then every story in two lists, at home and at work |
| `/round/:set` | `RoundPage` — the same home page with set `a` or `b` on the phone, for shared links and the reminder. Cases and rules for writing them: `src/round/cases.js`. Answers are never stored or sent; two anonymous events count rounds started and finished |
| `/scenario/:id` | `ScenarioPlayer` |
| `/cards` | `Cards` — printable discussion cards |
| `/about`, `/privacy` | Static pages |
| `/everyday`, `/everyday/:id` | Redirect to `/` (retired surface) |
| `*` | `NotFound` |

`App.jsx` is the shell around every route: header, footer, skip link and
`RouteFocus`. Each route renders a `<main id="main-content" tabIndex={-1}>`,
which is where the skip link and route changes put keyboard focus.

Because the router owns the URL fragment, an in-page `#anchor` link is read as
a route. Don't add one. Move focus or scroll by hand, as the skip link does.

## The player

`src/engine/narrativeEngine.js` is a pure reducer with no React in it. A
scenario moves through four phases:

```
SETUP → DECISION → DEBRIEF → CLOSE
```

- **Setup** — cold open, who you are, what you can and can't do.
- **Decision** — one node at a time. Committing a choice reveals its
  consequence in place; there is no back button and no separate feedback
  screen. `ADVANCE` moves to the next node or to an outcome.
- **Debrief** — the outcome reached, then the scenario-level frame.
- **Close** — the tell and its share buttons first, then why it was easy to
  get wrong, a recall question, "one thing you could do this week", and links
  on to other scenarios.

`score` routes outcomes and is never shown.

`src/player/ScenarioPlayer.jsx` holds all the hooks and renders one of
`Setup`, `Decision`, `Debrief` or `Close`. The exported component is a thin
wrapper keyed on the scenario id, so moving to another scenario remounts the
player and resets its state (see the comment at the top of the file for the
bug this fixed).

Ids that are not live are handled before the player starts:

- `REPLACED` in `src/scenarios/index.js` redirects the three old
  `everyday-*` ids to their `home-*` successors.
- `RETIRED` lists the other pre-rebuild ids, which get a soft landing (the
  reference library they used to point to was retired on 28 Nov 2026), and the
  player shows a short "retired" page linking to what can be played now.

`src/player/depth.js` derives the decision-count band shown on Setup from the
tree, so it can't drift from what was written.

`src/components/Artefact/` renders the six artefact types (message thread,
email, assistant output, document, system output, transcript). The set is
closed; an unknown type throws in development.

## Scenarios

`src/scenarios/index.js` is the registry, and the files it imports are
the only scenarios in the repo. The pre-rebuild scenarios were deleted in
October 2026; they are in git history before that if ever needed.

## Analytics

`src/utils/analytics.js` sends anonymous custom events through the Plausible
script in `index.html`. No free text and nothing that identifies a person. The
list on the privacy page (`src/pages/Privacy.jsx`) must match the events in
that file; add to both together.

SCORM builds set `VITE_LMS_BUILD=1`, which turns every call into a no-op.

## The study page

`study/` is a separate page for paid remote testers (Prolific). It reuses the
engine and the Setup, Decision and Debrief screens, but has its own entry
(`vite.study.config.js` → `dist-study/`), its own Cloudflare Pages project
(`airp-study`, deployed by hand), a Pages Function that saves responses to D1,
and no analytics. The public app's build doesn't include it. See
[`study/README.md`](study/README.md).

## Build and deploy

`npm run build` runs `vite build`, then `scripts/build-static-pages.mjs`. That
script writes plain HTML pages for crawlers (`/scenarios/`, one page per
scenario, `/cards/`) and `sitemap.xml`, all generated from the registry.

`.github/workflows/deploy.yml` runs on every push and pull request: lint,
tests, route audit, scenario audit, SCORM check, build. Pushes to `main`
deploy to Cloudflare Pages (project `ai-risk-app`), which serves
<https://app.airiskpractice.org/>. The deploy job needs
`CLOUDFLARE_API_TOKEN` (a token with only Account · Cloudflare Pages · Edit)
and `CLOUDFLARE_ACCOUNT_ID`, stored as secrets of the `production`
environment, which only the `main` branch may use; without them it warns and
deploys nothing. Only the publish step sees the token (not `npm ci` or the
build), and Wrangler is pinned to an exact version. By hand, from any machine:
`npm run build && npx wrangler pages deploy dist --project-name=ai-risk-app --branch=main`.

`public/_headers` sets response headers (security headers, and `noindex` on
the `*.pages.dev` copies). `public/404.html` makes unknown paths return a real
404.

The sites moved from GitHub Pages to Cloudflare Pages on 17 November 2026,
when a GitHub account suspension took every Pages site offline for three
weeks. Hosting on Cloudflare means a GitHub outage stops deploys, not the
site.

## Checks

| Command | What it guards |
|---|---|
| `npm test` | Engine, screens, navigation and focus, artefacts, cards, analytics, static pages (CSP, share tags, structured data), content quality (answer position and length, times, invented names), privacy claims, screen-reader text |
| `npm run audit` | Every registered scenario: graph integrity, depth band, choice counts, unverdicted consequences, artefact types, scene keys, wrap-up length caps measured on the longest route, route conditions (`when`/`unless`) that can actually occur, a primary source for any dated claim in the debrief; warns on machine-writing patterns, jargon, sentences over 25 words and reading grade |
| `npm run readability` | Per-scenario reading grade, sentence length, pattern and jargon table (`-- --json` for before/after diffs). Rules live in `scripts/lib/readability.mjs` |
| `npm run joins` | Prints every screen with every way into it, and every ending with the choices made on every route into it. Read it after any change to branches or endings |
| `npm run route-audit` | Cross-surface integrity: registry vs. routes vs. links vs. files |
| `npm run lint` | ESLint |
| `npm run test:scorm` | SCORM adapter call sequence against a mock LMS |

All of these run in CI, and so do `route-walk` and `site-check` below, which need Playwright and axe-core (see the script headers). The deploy waits for all of them. `og`, `share-cards` and `review-pack` are run by hand:

| Command | What it does |
|---|---|
| `npm run og` | Regenerates `public/og.png`, the homepage share image, as a screenshot of the built homepage (needs Playwright; see the script header) |
| `npm run route-walk` | Plays every choice of every story in a browser (about 90 routes) by keyboard, on a small phone, a phone asking for dark mode, a phone at the largest text size, a learning platform's frame and a laptop, and checks every screen |
| `npm run site-check` | Checks everything outside the stories: every page at six set-ups, both sets of five questions, every way between pages, links, share previews, printing, outside requests and page weight |
| `npm run review-pack` | Builds `review-pack/` for an outside reviewer: text, joins, reports, and with `-- --shots` screenshots. Send it with [`docs/REVIEW_PROMPT.md`](docs/REVIEW_PROMPT.md) |

## Route-aware text

A screen or ending reached from several choices must read correctly from
each. A paragraph in a node's `prose` or an outcome's `description` can be a
plain string or `{ when: 'node.choice' | [...], text }` /
`{ unless: …, text }`, resolved against the choices taken
(`resolveParas` in `src/engine/narrativeEngine.js`). Headings, reactions and
judgements are plain strings, so they must hold on every route.

## Times

Every time shown to players comes from `src/engine/timing.js`: words on
each route at 238 a minute (Brysbaert 2019) plus 30 seconds a decision, with
the median route as the headline. Nothing types a time in by hand; a test
checks.

## Search and AI answers

- Each scenario has a `question`: what someone would type, answered by its
  `tell`. The static page shows both (`h2.q`, `p.tell`), and the same pair is
  emitted as FAQPage structured data and listed in `llms.txt`.
- After each deploy to `main`, the `indexnow` job (`scripts/indexnow.mjs`)
  announces every sitemap URL to IndexNow (Bing, and through it ChatGPT
  search and Copilot). The key is `public/<key>.txt`; it is public by
  design. Google reads `sitemap.xml` via Search Console instead.

## Content Security Policy

`scripts/lib/csp.mjs` holds the policy. It ships as a `<meta>` tag (from the
GitHub Pages days, which couldn't set response headers), added by the Vite build and by
`build-static-pages.mjs`. Scripts and connections are limited to this site
and Plausible; no page has an inline script (Plausible's queue stub is
`public/plausible-init.js`). A meta policy cannot set `frame-ancestors`; that
would go in `public/_headers` now, and is left off so the scenarios can be
embedded by others.

## The look

The whole look is in `src/tokens.css`: colours, type, corners, motion. Three
other files repeat a few of its values because they can't import it: the static
pages (`scripts/build-static-pages.mjs`), the share cards
(`scripts/render-share-cards.mjs`) and `public/404.html`. Change them together.

- One light look for everyone. It doesn't follow the device into dark mode.
- The home page is a phone with a message on it. `useField` sets the colour the
  page sits on, and the header takes the same colour.
- `src/round/Message.jsx` draws each question as what it is: a voice message, a
  call, a text, an email, an AI chat or AI notes.
- Hovering never fills an answer, because a resting pointer would make it look
  already picked.
- Motion happens when something arrives or is answered, and stops when the
  device asks for less motion.

## Drawings

`src/scenes/scenes.js` holds one small SVG drawing per story. The same drawing
is in the home page list, on the start screen, in "Try another", on the static
page and in the share picture. Never beside a decision or an outcome, where it
could hint at the answer. People have no faces, and the About page says the
drawings were made with AI. After changing one, or the look, run `npm run og`
and `npm run share-cards`.

## SCORM

`npm run build:scorm -- <scenario-id> "Title"` packages one scenario for an
LMS. See [`tools/scorm/README.md`](tools/scorm/README.md).
