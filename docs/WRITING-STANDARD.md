# Writing standard (v2)

The one writing standard for everything AI Risk Practice publishes: the scenarios and interface in this repo, The Narrated Self's site and reports, the commercial module and site, and every email or post sent on the project's behalf. It replaces three copies that had drifted apart. The other repos point here and keep only what is specific to them, such as The Narrated Self's rule against implying a model feels anything.

Version 2.0, 6 Dec 2026. Next research re-check: **6 Mar 2027** (§9).

**The aim:** text that reads as written by a person who knows the subject, for the person reading it. That means plain, specific and useful. It must not carry the habits that now mark text as machine-written, because readers trust text less when they think a machine wrote it, and because those habits make it vague.

**How to use it:**
- `npm run writing` checks this repo's live text.
- `npm run writing -- --file <path> --genre outreach|post|prose|html` checks anything else.
- Both only warn: a person decides. A rule can be broken when the text is better for it; say why in the review.

## 1. Evidence grades

| Grade | Meaning |
|---|---|
| [S] | Strong: peer-reviewed, or a large corpus study |
| [M] | Moderate: a well-documented field guide, a major style guide, or a large publication's analysis |
| [W] | Weak: a single review, a vendor study or a blog |
| [J] | Our judgement, backed by adjacent evidence. Said so plainly |

Where a rule is [J], it's there because it makes the text more useful to our readers, not because research shows readers spot it.

## 2. Rules for all text

1. **Say the specific thing.** Use names, amounts, times and channels from the situation, not abstractions ("$800 to an account she'll text you", not "a financial request").
2. **One plain word per idea, used every time.** Don't rotate synonyms ("the chatbot … the assistant … the tool"). Use *is* and *are*, not "serves as" or "stands as". [M: Wikipedia, *Signs of AI writing*, "Lexical diversity/elegant variation"]
3. **No stock "AI vocabulary" or promotional words:** delve, crucial, pivotal, landscape, tapestry, testament, seamless, robust, underscore, unlock, elevate, dive in, empower, harness, foster, showcase. [S: Kobak et al., *Science Advances* 2025; Juzek & Ward 2025] [M: Wikipedia, *Signs of AI writing*, "High density of 'AI vocabulary' words"]
4. **No negative parallelism** ("it isn't X, it's Y", "not just X but Y"), unless the contrast is the lesson. At most once per scenario. [M: Wikipedia, "Negative parallelisms"]
5. **Lists only when the items are real.** Three items because there are three, not for rhythm. [M: Wikipedia, "Rule of three"]
6. **No commentary tails** (", highlighting the need for…") and no inflated significance ("a pivotal moment"). [S: Reinhart et al., *PNAS* 2025, on participle clauses] [M: Wikipedia, "Undue emphasis on significance, legacy, and broader trends"]
7. **No signposting or throat-clearing** ("here's the thing", "it's worth noting", "in today's world"). Start on the point.
8. **Vary sentence length.** Mix short and long. Use full stops more than dashes. Fragments only in dialogue, artefacts and options.
9. **Names in fiction:** avoid the names language models reach for (Elena, Mara, Elias, Javier, Kai, Aria, Marcus, Priya, "Dr Chen"). Use names that fit the setting, and vary them across a set. [M: character-name concentration in LLM fiction, arXiv 2611.01284] [S, for our own data: one model used "Mara" 37 times in 36 Narrated Self outputs]
10. **Australian English,** and plain language for an average adult reader: grade 7 at home, grade 9 at work (`npm run readability`).
11. **No fear, no blame.** Never "scam-proof". Some calls really are from Mum.

## 3. Genres

Each genre has what good does (from benchmarks, verified at the source where quoted), what to avoid, and what the script checks.

### 3.1 Titles and headings

**Good titles:**
- Say what happens or what the page is for, in the reader's words.
- Front-load the words people search for.
- Make sense on their own.
- Are 3–8 words, in sentence case.

**Verified benchmarks:**
- GOV.UK, *Write clear titles*: "Your title should be 65 characters or less (including spaces)." Your title should make sense "by itself – for example 'Regulations' does not say much, but 'Regulations for environmental waste' does". "Find out what the public calls your content by looking at common search terms." [M: GOV.UK content guidance, fetched 6 Dec 2026]
- Citizens Advice headings name the reader's situation: "Check if something might be a scam", "If you get a suspicious phone call", "Contact the person or organisation to check their details". [M: citizensadvice.org.uk, fetched 6 Dec 2026]

**Avoid:**
- **Headline formulas:** "The X That Wasn't", "The Hidden Cost of…", "Navigating…", "Beyond…". [J, backed by clickbait research: curiosity gaps replace specifics (arXiv 2509.10937)]
- **"The [adjective] [noun]" labels** ("The Accidental Disclosure"), slogans or commands ("Trust the Machine"), adjective pairs ("Confident and Wrong"), and vague questions ("Who Owns This?"). [J]
- **The test:** if a title could sit over five different scenarios unchanged, it's not a title yet.
- **Title Case:** GOV.UK writes its own headings, and its button text, in sentence case. The Australian Government Style Manual is said to do the same; that's unverified, because it couldn't be fetched on 6 Dec.

**Set level:** no more than a third of a set may use a formula, and no shape or opening may cover more than 40% of a set.

**Checked:** formulas, length, 65 characters, title case, set shape and opening.

### 3.2 Hooks (shelf lines and teasers)

**Good hooks:**
- One sentence of 10–25 words that drops the reader into the moment.
- At least one concrete detail.
- No withheld point. [J, from the benchmark patterns]

**Example from our own set** (it passes): "Your mum calls in tears, needs money in twenty minutes, and says not to tell your dad."

**Avoid:**
- **The two-beat hook:** a setup, then a short closing beat or question ("…You're about to book on that." "…Do you say something?"). One reads well; a set of them reads as a formula. [J: it predates AI, but models reproduce it heavily; set-level homogeneity is [M]: arXiv 2501.19361]
- **Throat-clearing openers** ("In today's world", "Imagine…").

**Set level:** no more than 40% of hooks in a set may share the two-beat shape.

**Checked:** length, two-beat shape, openers, set shape.

### 3.3 Scenario prose

The scenario rules in `CLAUDE.md` and `src/scenarios/README.md` still apply:
- route-aware text;
- options that give nothing away;
- times from `timing.js`.

On top of those:
- **Consequences show what happened.** The debrief explains why. Don't end a consequence on a lesson.
- **Dialogue and artefacts are judged on realism.** Lower case, typos and fragments are right in a text message or a log line.
- **Quotations of law are never reworded.**
- **Name the question.** A heading or question has to say what is being checked, on its own. A player couldn't tell what "What settles it?" and "What settles nothing either way" were settling, or why (23 Dec 2026). Write "How do you make sure it's him?" and "These don't prove it's Mum". A test stops "settles it" coming back.

### 3.4 Endings and takeaways (tells, cards, the last line people remember)

**Good endings:**
- An action the reader can take next time: "when X, do Y".
- Name the channel or person to use (the number you already have, the bank's fraud line).
- No blame. [J, from the benchmark patterns, consistent with the vision's "teach the check that works when you can't tell"]

**Example from our own set** (it passes): "If someone you love rings needing money urgently, hang up and call them back on a number you already have. It costs thirty seconds if you're wrong."

**Avoid:**
- **Balanced, quotable maxims:** "Review shows it works. Only a scan shows what it is." "A real source is one you've opened yourself." They're memorable, but don't say what to do on Tuesday morning. [J; related: Wikipedia, "Outline-like conclusions about challenges and future prospects"]
- **Virtue slogans:** "stay vigilant", "be careful", "think twice".

**Set level:** no more than 40% of tells may be something other than an instruction, and maxims are flagged wherever they recur.

**Checked:** maxims, missing action, slogans, set shape.

### 3.5 Buttons and interface text

**Good buttons:**
- A verb plus what happens next.
- 2–5 words, in sentence case.
- One primary button per screen.

**Verified benchmark:** GOV.UK Design System, *Button*: "Write button text in sentence case, describing the action it performs." Its examples: "Start now", "Sign in", "Save and continue", "Save and come back later", "Add another", "Confirm and send". It also notes: "You may need to include more or different words to better describe the action." [M: design-system.service.gov.uk, fetched 6 Dec 2026]

**Avoid:**
- Generic labels: "OK", "Submit", "Click here", "Learn more", "Go on".
- Labels that don't say what happens.

**Checked:** generic labels, starts with a verb, word count.

### 3.6 Buyer pages

`design/06` rule 9 of the commercial module stands:
- what it is, who it's for and the next step, in the first 80 words or so;
- paragraphs of 45 words or fewer;
- every claim must survive a sceptical buyer. No "best-in-class", and no "anonymous" for a pseudonymous ID.

### 3.7 Emails to organisations

**Good emails:**
- A plain subject that states the offer.
- Who it's for, what it costs (free), the format, and how long it takes.
- Permission to print, adapt or translate.
- One link or one question.
- 50–90 words for a first contact; up to 180 at most. [J, from the benchmark patterns; no public sample of real first-contact emails was found]

**Avoid:**
- Pitch voice: "thrilled to", "I hope this finds you well", "quick call".
- Bold-label bullet lists.
- A meeting request before they've seen the resource.

**Checked:** length, bold-label bullets, pitch phrases, whether cost, time and permission are stated, and a subject of 70 characters or fewer.

### 3.8 Social posts

**Good posts:**
- One checked fact, a real question, and a link.
- Ordinary paragraphs.

**Avoid the LinkedIn shape** that readers now read as machine-made:
- a hook line;
- one-sentence paragraphs;
- "Here's what happened", "The result?";
- emoji bullets;
- a wall of hashtags.

[M for the direction: Bloomberg, Jan 2026, on readers treating these as tells] [W for the share: detector studies put AI-written long posts at 40–81%]

**Checked:** paragraph shape, post formulas, more than three hashtags, emoji bullets.

## 4. Set-level checks

One line can be fine while the set is a formula. The scan compares siblings, using the thresholds in §3:
- titles;
- shelf lines;
- hooks;
- tells;
- outcome headings;
- the last lines of outcomes.

It reports:
- when one shape or one two-word opening covers more of the set than the threshold;
- when formulas are the norm (over a third of a set).

This is the main thing the 15 Oct framework couldn't see. [M: "We're Different, We're the Same" (arXiv 2501.19361): outputs that look individually varied are collectively the same]

## 5. Pattern library

| Pattern | Grade | Checked by |
|---|---|---|
| Stock AI vocabulary | [S] | `readability.mjs`, `genre.mjs` (promotional words), Narrated Self `qa.py` |
| Participle and nominal style, "-ing" tails | [S] | `genre.mjs` |
| Negative parallelism, contrast framing | [M] | `readability.mjs`, `qa.py` |
| Rule of three | [M] | Cold read (not automated: too many false hits) |
| Copula avoidance ("serves as") | [M] | `genre.mjs`, `qa.py` |
| Signposting, aphorism openers | [M] | `readability.mjs` |
| Em-dash density | [M] | `readability.mjs` (count), `qa.py` |
| Default fiction names | [M] | `genre.mjs` |
| Headline-formula titles | [J] | `genre.mjs` |
| Two-beat hooks | [J], set level [M] | `genre.mjs` |
| Balanced maxims as endings | [J] | `genre.mjs` |
| Buttons without a verb | [M] | `genre.mjs` |
| LinkedIn post shape | [M] / [W] | `genre.mjs` |
| Set-level sameness | [M] | `genre.mjs` |

## 6. Readers

Scripts find candidates; people decide.

1. **Scan:** `npm run writing`, `npm run readability`, `npm run audit`.
2. **Triage:** each warning is rewritten, or kept with a reason.
3. **Cold read:** by someone who didn't write it, and by a different model family from the one that drafted it. A model shares its own habits and misses them.
4. **Real readers:** every paid or remote testing round asks: "Did any of the wording feel generic, odd or machine-written? Which bits?" The study page (`study/`) asks exactly this.

## 7. Every outward text

Emails, posts and listings drafted for the project go through §3.7 or §3.8 and a cold read before anyone sends them. That includes drafts written by Claude.

## 8. In the other repos

- **The Narrated Self:** `scripts/qa.py` and its `qa` skill keep its own rules (rule 9 wording, Australian spelling, secrets), and follow this standard for everything else.
- **The commercial module:** its content QA script and `content-qa` skill follow this standard. Its genre rules for dialogue, artefacts and law are §3.3 here.

## 9. Keeping it current

**Re-read the sources every quarter,** because the habits move with each model generation:
- the Wikipedia guide;
- any new corpus studies;
- new examples from the benchmark sources.

Record the date here, and add or retire patterns with their grade.

| Date | What changed |
|---|---|
| 15 Oct 2026 | v1 (commercial module only) |
| 6 Dec 2026 | v2: one standard for all repos; genre sections; set-level checks; GOV.UK title (65 characters) and button guidance verified at source |

**Benchmark sources not yet verified** (they blocked automated fetching on 6 Dec 2026, so nothing from them is quoted here):
- Scamwatch;
- Moneysmart;
- eSafety;
- the Australian Government Style Manual.

Check them by hand at the next re-read.

## Sources

- Kobak et al., "Delving into LLM-assisted writing in biomedical publications through excess vocabulary", *Science Advances*, 2025 [S]
- Reinhart et al., "Do LLMs write like humans? Variation in grammatical and rhetorical styles", *PNAS*, 2025 [S]
- Wikipedia, *Signs of AI writing* (section headings checked 6 Dec 2026): https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing [M]
- Character-name concentration in LLM fiction: https://arxiv.org/pdf/2611.01284 [M]
- We're Different, We're the Same: Creative Homogeneity Across LLMs: https://arxiv.org/pdf/2501.19361 [M]
- Clickbait detection and tactic attribution: https://arxiv.org/pdf/2509.10937 [M]
- GOV.UK, Write clear titles: https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/clear-titles/ [M]
- GOV.UK Design System, Button: https://design-system.service.gov.uk/components/button/ [M]
- Citizens Advice, Check if something might be a scam: https://www.citizensadvice.org.uk/consumer/scams/check-if-something-might-be-a-scam/ [M]
- Bloomberg, "On LinkedIn, Everyone's an AI Detective Now", Jan 2026 [M]
