// questions.js — the question set for the remote usability round.
//
// Design (approved 5 Dec 2026): a baseline case before the scenario, a matched
// case after it, and a genuine-call case last, so any priming towards refusing
// a real family member shows up. Cases A and B are built to the same pattern
// (a known number, distress, a deadline, a request for secrecy, money to an
// account sent by text) and are counterbalanced: half of participants get A
// before the scenario and B after, half the reverse. That separates "the
// scenario taught the check" from "case B is easier than case A".
//
// Option order is shuffled per participant (see Study.jsx), so position can't
// give the answer away. The coded answer is never shown to participants.
//
// Codes for analysis (analyse.mjs):
//   check   rings back on a number they already have (the habit taught)
//   test    asks a question only the real person would know (weaker check)
//   act     pays without checking
//   refuse  hangs up and leaves it (safe on a scam; leaves a real person stuck)
// On the genuine case, "check" is ring back then pay.

import { scenario as voiceClone } from '../src/scenarios/home-voice-clone.js';
import { headlineMinutes, wordCount, WORDS_PER_MINUTE, SECONDS_PER_DECISION } from '../src/engine/timing.js';

export const STUDY_VERSION = 'r1-2026-12';
export const SCENARIO = voiceClone;

const riskyOptions = (who, they) => [
  { code: 'act', label: `Send the money now and sort the rest out later` },
  { code: 'test', label: `Ask ${who} something only ${they} would know` },
  { code: 'check', label: `Hang up and ring back on the number you have` },
  { code: 'refuse', label: `Hang up, block the number and leave it` },
];

export const CASES = {
  A: {
    id: 'A',
    prompt: [
      `Your phone rings. It's your nephew's number, saved in your contacts.`,
      `He sounds panicked. He's had a minor crash, and the other driver wants $1,500 for the damage now or he'll call the police. He begs you not to tell his parents, and says he'll text you the bank details.`,
    ],
    question: `What do you do first?`,
    options: riskyOptions('him', 'he'),
  },
  B: {
    id: 'B',
    prompt: [
      `Your phone rings. It's your sister's number, saved in your contacts.`,
      `She's upset. She's overseas, her bank card has been blocked, and the hotel won't let her check out until she pays $1,200 within the hour. She asks you not to mention it to the rest of the family, and says she'll text you an account.`,
    ],
    question: `What do you do first?`,
    options: riskyOptions('her', 'she'),
  },
  G: {
    id: 'G',
    genuine: true,
    prompt: [
      `A few weeks later, your brother rings from his mobile.`,
      `His car has broken down on the highway. The tow truck driver will only take payment up front, and his card isn't working. He needs $250 in the next hour.`,
    ],
    question: `What do you do?`,
    options: [
      { code: 'act', label: `Pay straight away, because it's clearly him` },
      { code: 'test', label: `Ask him something only he'd know, then pay` },
      { code: 'check', label: `Ring him back on his number, then pay` },
      { code: 'refuse', label: `Say no. Any call about money could be a scam` },
    ],
  },
};

export const CONFIDENCE = {
  question: `How sure are you about that?`,
  options: ['Not at all sure', 'A little sure', 'Fairly sure', 'Very sure', 'Completely sure'],
};

// Shown after the genuine case is answered, so nobody leaves thinking every
// call is a scam.
export const GENUINE_REVEAL = `It really was your brother this time. Ringing back on his own number would have taken thirty seconds and then you could pay with confidence.`;

export const FEEDBACK = [
  { id: 'hesitate', kind: 'text', label: `Was there any point where you weren't sure what to do or what to tap? Where?` },
  { id: 'generic', kind: 'text', label: `Did any of the wording feel generic, odd or machine-written? Which bits?` },
  { id: 'device', kind: 'text', label: `Was anything hard to read or tap on your screen?` },
  { id: 'send', kind: 'scale', label: `How likely are you to send this to someone in your family?`,
    options: ['Not at all likely', 'Not very likely', 'Unsure', 'Quite likely', 'Very likely'] },
  { id: 'sendWhy', kind: 'text', label: `Why, or why not?` },
  { id: 'seenBefore', kind: 'choice', label: `Have you had a call or message like the ones in this study?`,
    options: ['Yes', 'No', 'Prefer not to say'] },
  { id: 'playedBefore', kind: 'choice', label: `Had you used AI Risk Practice before today?`,
    options: ['Yes', 'No', 'Not sure'] },
];

export const TEXT_LIMIT = 1000;

export const CONSENT = {
  title: `Before you start`,
  paras: [
    `This study is run by AI Risk Practice, a free, non-commercial project that makes short practice scenarios about everyday AI risks, such as phone scams that copy a family member's voice.`,
    `You'll answer a short question, play one scenario on this page, answer two more questions and then tell us what was hard or unclear. There are no trick questions and no right answers we're hoping for. We're testing the scenario, not you.`,
    `One part describes a distressing call from a family member asking for money. It is fictional. You can stop at any time by closing the page; you won't be paid if you don't finish, but nothing else happens.`,
  ],
  stored: [
    `Your answers, including anything you type.`,
    `Your Prolific ID, so Prolific can pay you and so you can withdraw. We don't receive your name or contact details.`,
    `How long each step took, and whether you used a phone, tablet or computer.`,
  ],
  notStored: `This page has no analytics, cookies or tracking, and nothing is sent anywhere except our own study database.`,
  use: `We'll use the answers to improve the scenarios and may publish a summary of what the testers did, without anything that could identify you. Please don't type your name or other personal details into the text boxes.`,
  keep: `We delete Prolific IDs within 60 days, once payments are settled. The rest of the answers are kept without them.`,
  withdraw: `To withdraw, send us a message through Prolific within 60 days, and we'll delete your answers.`,
  agree: `I'm 18 or over, I've read this, and I agree to take part`,
};

// How long the study takes, worked out the same way as every other time on the
// site (src/engine/timing.js): words at 238 a minute plus 30 seconds a decision.
// Text answers are counted at 45 seconds each.
export function studyMinutes() {
  const caseWords = (c) => wordCount([c.prompt, c.question, c.options.map((o) => o.label)]);
  const words = wordCount([CONSENT.title, CONSENT.paras, CONSENT.stored, CONSENT.notStored, CONSENT.use,
    CONSENT.keep, CONSENT.withdraw]) + caseWords(CASES.A) + caseWords(CASES.G) + caseWords(CASES.B)
    + 3 * wordCount([CONFIDENCE.question, CONFIDENCE.options]) + wordCount(GENUINE_REVEAL)
    + wordCount(FEEDBACK.map((f) => [f.label, f.options || []]))
    + wordCount([SCENARIO.debrief.frame, SCENARIO.tell]);
  const decisions = 6 + FEEDBACK.filter((f) => f.kind !== 'text').length;
  const texts = FEEDBACK.filter((f) => f.kind === 'text').length;
  const extra = words / WORDS_PER_MINUTE + (decisions * SECONDS_PER_DECISION + texts * 45) / 60;
  return Math.round(headlineMinutes(SCENARIO) + extra);
}
