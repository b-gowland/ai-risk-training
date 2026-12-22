# AI Risk Practice — notes for Claude

Free, open-source practice scenarios on AI risk (app.airiskpractice.org).
React 19 + Vite, HashRouter, deployed to Cloudflare Pages on push to `main`
(GitHub Actions runs `wrangler pages deploy`; see ARCHITECTURE.md).
The reference library (`b-gowland/ai-risk-kb`) and the Governance Baseline
(`b-gowland/ai-risk-baseline`) were retired on 28 Nov 2026; their pages redirect.

Start with [`ARCHITECTURE.md`](ARCHITECTURE.md) for how it works and
[`CONTRIBUTING.md`](CONTRIBUTING.md) for the rules. **This repo is public:**
planning, strategy, status, outreach, budgets and anything naming a person
live in the owner's private working repo, never here (decided 28 Nov and
6 Dec 2026; `scripts/public-guard.mjs` checks it in CI).

## Before you push

Run what CI runs: `npm run lint`, `npm test`, `npm run route-audit`,
`npm run audit`, `npm run test:scorm`, `npm run build`. After any change to
scenario branches or endings, also read `npm run joins`. After any change to
how a page looks or behaves, run `npm run site-check` and `npm run route-walk`
and look at the screens yourself, on a phone size first.

## Rules that are easy to break

- **Scenario text:** plain language for an average adult reader, in Australian
  English. Avoid machine-writing patterns: "isn't X. It's Y" contrasts,
  aphorism closers, filler intensifiers, signposting. `npm run readability`
  and the audit flag them.
- **Writing standard:** all text follows [`docs/WRITING-STANDARD.md`](docs/WRITING-STANDARD.md)
  (titles, hooks, endings, buttons, emails, posts, set-level sameness).
  `npm run writing` warns; read it after any wording change.
- **Endings and joins:** a screen or ending reached from several choices may
  only claim what every one of those routes did. Use `{ when }` / `{ unless }`
  paragraphs (`resolveParas`), never text written for one route.
- **The look:** one light look, set in `src/tokens.css`, phone first. See "The
  look" and "Drawings" in `ARCHITECTURE.md`. Older descriptions of the look, in
  git history or anywhere else, don't apply.
- **Option order and length:** the best option must not be findable by its
  position or by being the longest. Tests enforce both.
- **Times:** never type a time into a page. They come from
  `src/engine/timing.js`.
- **Invented names:** they must not belong to real organisations, and domains
  must be `.example`. Dated legal claims need a `sources` entry.
- **Static pages:** `/scenarios/<id>/` show the tell only, never consequences
  or debrief (decided 20 Sep). They are what link previews and search see.
- **Privacy:** the site runs Plausible (anonymous events, listed on the Privacy
  page). Add no new tracking or data collection, and keep the Privacy page
  matching `src/utils/analytics.js` (a test checks this).
- **Hosting:** don't change hosting, DNS or Cloudflare settings. List the change
  for the owner to make. The sites are on Cloudflare Pages; `public/_headers`
  and `public/404.html` are part of that and must stay in the build.
- **Commit metadata and history are public too.** Commit only as a GitHub
  noreply address (check `git config user.email` before the first commit);
  the guard fails a PR whose commits use any other email. Removing a file
  does not remove it from history or from pull request pages: if private
  material ever lands here, stop and tell the owner, because only a history
  rewrite plus a GitHub Support request takes it out (14 Dec 2026).
- **Keep work in a repo, but the right one.** Cloud containers can be rebuilt
  and lose anything not pushed (this happened in November 2026). Push code and
  public docs here. Plans, reviews and status go to the owner's private working
  repo, not to `docs/` and not to scratch files.
