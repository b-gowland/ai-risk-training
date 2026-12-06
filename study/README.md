# User study: remote usability round

A separate page for paid remote testers recruited through Prolific. It's
usability and first-signal testing, not a research study, and results are
reported only as "what N paid testers did".

It is **not part of the public site.** It's a separate Cloudflare Pages
project, linked only from Prolific, marked `noindex`, and it loads no analytics
or third-party script. The public app gains no tracking from it.

## What a participant does

1. **Consent** (`CONSENT` in `questions.js`): who runs it, what's stored, how
   long it's kept, how to withdraw.
2. **Question 1, before the scenario:** one of two matched cases (A or B).
3. **The scenario** *Mum calls asking for money* (formerly *Is That Really Mum?*), played in the real player (engine,
   setup, decisions and debrief from `src/`), without the Close screen.
4. **What it teaches:** the scenario's debrief frame and its tell.
5. **Question 2, after:** the other matched case.
6. **Question 3, last:** a genuine call from a family member. After answering,
   the participant is told it was genuine.
7. **Feedback:** where they hesitated, any wording that felt generic or
   machine-written, anything hard to read or tap, whether they'd send it to
   family, and whether they've had such a call or used the site before.
8. **Submit:** one POST to `/api/response`, then back to Prolific.

## Method

- **Matched cases.** A (nephew, minor crash, $1,500) and B (sister overseas,
  hotel, $1,200) share every warning sign: a saved number, distress, a deadline,
  a request for secrecy, and money to an account sent by text. A test keeps
  their length within eight words of each other.
- **Counterbalanced.** Half of participants see A before the scenario and B
  after, half the reverse (`assignOrder` in `order.js`), so a difference
  between before and after isn't just one case being easier.
- **Genuine call last,** so that any priming towards refusing everyone shows.
- **Four answers, shuffled per person:** pay now (`act`), ask a question only
  the real person would know (`test`), hang up and ring back on the saved
  number (`check`), or hang up and leave it (`refuse`). The check is never the
  longest option, and a test checks that it lands in every position.
- **Confidence** (1–5) after each case.
- **Fixed analysis:** `analyse.mjs` reports the before/after share choosing
  the check (95% Wilson intervals, exact McNemar test on the paired change),
  the same by case order, the spread of answers on the genuine call, mean
  confidence, devices, and the free text. With about 30 people this shows
  only large effects or clear failure.
- **Time** is computed by `studyMinutes()` from the same reading-speed rule as
  every other time on the site (`src/engine/timing.js`), plus 45 seconds per
  text box. Set Prolific's estimate from the soft launch's median, not from
  this.

## Data

| Stored | Where | Kept |
|---|---|---|
| Prolific participant, study and session IDs | Their own columns in D1 | Deleted within 60 days, once payments are settled |
| Answers, timings, device class (phone, tablet or computer) | `payload` (JSON) in D1 | Kept without the IDs |

No name, email, IP address, user agent, cookies or analytics. Raw exports are
never committed to this repo.

Delete the IDs:

```bash
npx wrangler d1 execute airp-study --remote --command "UPDATE responses SET prolific_pid = NULL, study_id = NULL, session_id = NULL"
```

Withdraw one participant:

```bash
npx wrangler d1 execute airp-study --remote --command "DELETE FROM responses WHERE prolific_pid = 'THEIR_ID'"
```

## Build, preview and deploy

```bash
npm run build:study
```

```bash
npx vite preview --config vite.study.config.js
```

Open `/?preview=1` (or any address without `PROLIFIC_PID`): nothing is sent,
and the last screen shows what would have been saved.

First deploy (once):

```bash
npx wrangler d1 create airp-study
```

Paste the printed `database_id` into `study/wrangler.toml`, then:

```bash
npx wrangler d1 execute airp-study --remote --file=study/schema.sql
```

```bash
cd study && npx wrangler pages project create airp-study --production-branch=main
```

```bash
cd study && npx wrangler pages secret put COMPLETION_CODE --project-name=airp-study
```

Each deploy:

```bash
npm run build:study && cd study && npx wrangler pages deploy --project-name=airp-study --branch=main
```

Export for analysis (to a folder outside the repo):

```bash
npx wrangler d1 execute airp-study --remote --json --command "SELECT study_id, version, payload FROM responses" > ../responses.json
```

```bash
node study/analyse.mjs ../responses.json --study PROLIFIC_STUDY_ID
```

## Checks

`study/study.test.js` (run by `npm test`) checks that the page loads no
analytics or outside script, that the response function keeps the IDs out of
the answers and refuses a response without consent, that the matched cases
stay matched, and that option order is shuffled and counterbalanced. CI also
runs `npm run build:study`.
