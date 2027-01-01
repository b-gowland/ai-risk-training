// "Would you act on this?": two sets of five quick questions (Dec 2026).
// Set A is on the phone at the top of the home page.
//
// Why it exists: practice where every case is a trap teaches people to
// distrust everything. Here about half the cases are fine to act on, and the
// result shows both halves: the ones checked that needed it, and the ones
// acted on that didn't.
//
// Writing a case:
// - `needs` is 'check' or 'go'. A 'go' case must be honestly safe: it asks
//   for nothing, or a mistake costs nothing, or waiting is the danger.
// - The act-on-it button always comes first and the checking one second,
//   so position says nothing. round.test.jsx holds the balance and lengths.
// - `needless` is the tone of checking when there was no need: 'partial'
//   (some time lost) unless the delay itself does harm.
// - `look` is how the phone draws it: a voice message, call, text, email, AI
//   chat or AI notes. `asked` is what you typed, when an AI is answering you.
// - `keep` is the one line to take away, shown whichever answer was picked: the
//   check to use next time, or how you can tell there was nothing to check.
//   The reaction says what happened and doesn't repeat it.
// - Set A is what a stranger meets first, so every case in it is about AI.
// - Facts have a source. Domains are `.example`; no real organisations.
//
// The two sets differ in order and balance, so having played one gives no
// pattern for the other. Set B is the one the two-week reminder opens.

import { WORDS_PER_MINUTE, SECONDS_PER_DECISION, wordCount, spell } from '../engine/timing.js';
import { SITE } from '../player/reminder.js';

// The five questions by name: in a shared result, a reminder and a link card.
export const TITLE = `Would you act on this?`;

// The first words on the home page: why you'd want this, then what you get.
// It mustn't grow into a promise: nobody can be made scam-proof.
export const OPENING = {
  title: `Don't get caught out by AI`,
  lede: `It can fake a voice and get facts wrong. Practise what to check, with five quick questions. Some are traps and some are fine.`,
};

// The page a link or a reminder opens (scripts/build-static-pages.mjs).
export const roundUrl = (id) => `${SITE}/round/${id}/`;

export const RULE = `Check first when it asks for money, a login or private details, or when a wrong answer would cost you. If it asks for nothing and a mistake costs nothing, go ahead.`;

const SAM = {
  id: 'voice-message', short: `Sam's voice message`, look: 'voice', needs: 'check',
  kind: `Voice message`, from: `Sam (mobile)`,
  lines: [
    `Hey, it's me. I've lost my wallet and my card's blocked.`,
    `Can you send $400 to my flatmate? I'll text you the account.`,
    `Don't ring, my phone's about to die.`,
  ],
  question: `It sounds exactly like your son. Do you send the money?`,
  go: { label: `Send the $400`,
    reaction: `The money goes to an account you can't trace. It wasn't Sam. His voice was copied from a video he posted.` },
  check: { label: `Ring Sam yourself`,
    reaction: `Sam picks up at work, and he hasn't lost anything. Someone copied his voice from a video.` },
  keep: `When someone you love asks for money, ring them on the number you already have.`,
};

const EMAIL = {
  id: 'tidied-email', short: `The tidied email`, look: 'email', needs: 'go',
  kind: `AI rewrite`, from: `Your email to the landlord`,
  lines: [
    `Hi Dana, the heater in the lounge stopped working on Monday. Could someone look at it this week? I'm home after four.`,
  ],
  question: `A chatbot tidied your email. You've read it, and it says what you meant. Do you send it?`,
  go: { label: `Send it`,
    reaction: `Dana replies that afternoon with a time for the repair.` },
  check: { label: `Ask someone to look it over`,
    reaction: `Your sister says it's fine. It goes out a day later than it could have.` },
  keep: `If the facts are yours and you've read it through, it's ready to send.`,
};

const BANK = {
  id: 'bank-text', short: `The bank text`, look: 'text', needs: 'go',
  kind: `Text message`, from: `Your bank`,
  lines: [`Card payment: $62.40, supermarket, 5:42 pm. Not you? Ring the number on your card.`],
  question: `You've just paid $62.40 at the supermarket. Do you leave it at that?`,
  go: { label: `Put your phone away`,
    reaction: `There was nothing more to do.` },
  check: { label: `Ring the bank to make sure`,
    reaction: `You wait on hold, and the payment was yours.` },
  keep: `When a text matches what you just did and has no link to tap, you can leave it.`,
};

const MEETING = {
  id: 'meeting-summary', short: `The meeting summary`, look: 'notes', needs: 'check',
  kind: `AI meeting summary`, from: `Monday's client call`,
  lines: [`The client agreed to the extra $4,000 for the redesign.`, `Next step: send the invoice.`],
  question: `You weren't on the call. Do you send the invoice?`,
  go: { label: `Send the invoice`,
    reaction: `The client rings, annoyed. They'd only said they would think about it. The summary turned a maybe into a yes.` },
  check: { label: `Ask someone who was there`,
    reaction: `Your colleague says the client only agreed to think about it. The summary turned a maybe into a yes.` },
  keep: `Before you act on an AI summary, ask someone who was there.`,
};

const PARCEL = {
  id: 'parcel-fee', short: `The parcel fee`, look: 'text', needs: 'check',
  kind: `Text message`, from: `Parcel delivery`,
  lines: [`Your parcel is on hold. A $2.95 fee is due today. Pay here: parcel-release.example`],
  question: `You are waiting on a parcel. Do you pay the fee?`,
  go: { label: `Pay the $2.95 and get it moving`,
    reaction: `The page takes your card details. By night there's a $900 charge on the card, and your parcel was never on hold.` },
  check: { label: `Look it up in the courier's app`,
    reaction: `The app says it's out for delivery, with nothing to pay. The text was a fake that happened to arrive at the right time.` },
  keep: `Leave the link alone and open the courier's own app or website.`,
};

const LIFT = {
  id: 'mum-lift', short: `Mum's call`, look: 'call', needs: 'go',
  kind: `Phone call`, from: `Mum (mobile)`,
  lines: [`Can you pick me up from the eye clinic at four? Everything's still blurry from the drops.`],
  question: `She sounds a bit shaky. Do you say yes?`,
  go: { label: `Say you'll be there at four`,
    reaction: `She's waiting at the door when you pull in.` },
  check: { label: `Hang up and ring her back`,
    reaction: `It's Mum, a bit puzzled that you hung up.` },
  keep: `Listen for what a call asks for. A lift gives a scammer nothing to take.`,
};

const PASTE = {
  id: 'customer-list', short: `The customer list`, look: 'ai', needs: 'check',
  kind: `Free AI tool`, from: `Open in your browser at work`,
  lines: [`Paste your text here and I'll turn it into a neat report.`],
  question: `Your text has forty customers' names and phone numbers in it. Do you paste it in?`,
  go: { label: `Paste it in and get the report`,
    reaction: `The report looks good. Your customers' details are now with a company your work has no agreement with, and you can't take them back.` },
  check: { label: `Ask which AI tools work allows`,
    reaction: `Work already has an approved tool that does the same job. Your customers' details stay where they should be.` },
  keep: `Before you paste in other people's details, ask which AI tools your work allows.`,
};

const PASSPORT = {
  id: 'passport', short: `The passport answer`, look: 'ai', needs: 'check',
  kind: `AI answer`, from: `AI chatbot`, asked: `Is my passport OK for Bali in May?`,
  lines: [`Yes. Your passport is valid until August, so you're covered for a trip in May.`],
  question: `The flights are on sale today. Do you book?`,
  go: { label: `Book the flights`,
    reaction: `You're turned away at the airport. Indonesia wants at least six months left on your passport when you arrive, and you have three.` },
  check: { label: `Read the official travel advice`,
    reaction: `Indonesia wants at least six months left on your passport when you arrive. You'd have three, so you renew it first.` },
  keep: `Before you pay for travel, read the entry rules on a government website.`,
};

const STROKE = {
  id: 'ambulance', short: `The stroke signs`, look: 'ai', needs: 'go', needless: 'poor',
  kind: `AI answer`, from: `Chatbot`,
  lines: [`A face that suddenly droops and slurred speech can be signs of a stroke. Call an ambulance now.`],
  question: `Your neighbour's face has dropped on one side and his words are slurred. Do you call?`,
  go: { label: `Call an ambulance now`,
    reaction: `The ambulance is on its way within a minute.` },
  check: { label: `Ring his GP to ask first`,
    reaction: `The GP's receptionist tells you to hang up and call an ambulance.` },
  keep: `With signs of a stroke, call an ambulance first. Any delay can do lasting damage.`,
};

const ARTICLE = {
  id: 'article-summary', short: `The article summary`, look: 'notes', needs: 'go',
  kind: `AI summary`, from: `A gardening article you pasted in`,
  lines: [`In short: plant in autumn, water deeply once a week, and mulch in spring.`],
  question: `You wanted to know if the whole article is worth reading. Do you go by the summary?`,
  go: { label: `Decide from the summary`,
    reaction: `You skip the article and get on with your day.` },
  check: { label: `Compare it with the article`,
    reaction: `The summary was right, and you've now read the article you were hoping to skip.` },
  keep: `When a mistake would cost you nothing, the summary is enough.`,
};

export const ROUNDS = {
  a: {
    id: 'a', other: 'b', longer: 'home-voice-clone',
    cases: [SAM, EMAIL, STROKE, MEETING, PASSPORT],
    extra: `And if it says to get help now, get help now.`,
    sources: [
      { who: `Wang and others (Microsoft Research)`, title: `Neural Codec Language Models are Zero-Shot Text to Speech Synthesizers`,
        claim: `copying a voice from a few seconds of audio`, url: `https://arxiv.org/abs/2301.02111` },
      { who: `Smartraveller, Australian Government`, title: `Indonesia`,
        claim: `six months left on a passport`, url: `https://www.smartraveller.gov.au/destinations/asia/indonesia` },
      { who: `Healthdirect Australia`, title: `Stroke`,
        claim: `the signs, and why any delay matters`, url: `https://www.healthdirect.gov.au/stroke` },
    ],
  },
  b: {
    id: 'b', other: 'a', longer: 'f2-shadow-ai',
    cases: [LIFT, PASTE, PARCEL, BANK, ARTICLE],
    sources: [
      { who: `Office of the Australian Information Commissioner`, title: `Guidance on privacy and the use of commercially available AI products`,
        claim: `keeping personal details out of public AI tools`, url: `https://www.oaic.gov.au/privacy/privacy-guidance-for-organisations-and-government-agencies/guidance-on-privacy-and-the-use-of-commercially-available-ai-products` },
    ],
  },
};

// ── Results ──────────────────────────────────────────────────────────────

/** The shape and tint shown after an answer ('go' or 'check'). */
export const toneOf = (c, answer) =>
  (answer === c.needs ? 'good' : c.needs === 'check' ? 'poor' : c.needless || 'partial');

/** Both halves of the result, from the answers in case order. */
export function tally(round, answers) {
  const count = (need) => {
    const of = round.cases.filter((c) => c.needs === need).length;
    const n = round.cases.filter((c, i) => c.needs === need && answers[i] === need).length;
    return { n, of };
  };
  return { checked: count('check'), went: count('go') };
}

export const resultWords = ({ checked, went }) =>
  `checked ${checked.n} of the ${checked.of} that needed it, and went ahead with ${went.n} of the ${went.of} that didn't`;

/** Minutes for one round, by the same rates as the situations. */
export function roundMinutes(round) {
  const words = wordCount(round.cases.map((c) => [c.kind, c.from, c.lines, c.question, c.go.label, c.check.label, c.keep]))
    + round.cases.reduce((n, c) => n + Math.max(wordCount(c.go.reaction), wordCount(c.check.reaction)), 0)
    + wordCount([RULE, round.extra]);
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE + (round.cases.length * SECONDS_PER_DECISION) / 60));
}
export const roundMinutesWords = (round) => `about ${spell(roundMinutes(round))} minutes`;
