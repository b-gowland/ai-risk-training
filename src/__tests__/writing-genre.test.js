// The genre and set-level checks behind docs/WRITING-STANDARD.md. Each rule
// is tested on one text it should catch and one it should leave alone.
import { describe, it, expect } from 'vitest';
import {
  checkTitle, checkHook, checkEnding, checkButton, checkOutreach, checkPost,
  sameness, hookShape, isMaxim, universal,
} from '../../scripts/lib/genre.mjs';

const rules = (list) => list.map((f) => f.rule).join(' | ');

describe('titles', () => {
  it('catches headline formulas and title case', () => {
    expect(rules(checkTitle(`The Answer That Wasn't`))).toMatch(/twist/);
    expect(rules(checkTitle('The Accidental Disclosure'))).toMatch(/adjective/);
    expect(rules(checkTitle('Who Owns This?'))).toMatch(/vague question/);
    expect(rules(checkTitle('The Hidden Cost of Free AI'))).toMatch(/Hidden Cost/);
  });
  it('leaves a plain, specific title alone', () => {
    expect(checkTitle('Mum calls asking for money')).toEqual([]);
    expect(checkTitle('Asking AI if you’re covered overseas')).toEqual([]);
  });
});

describe('hooks', () => {
  it('finds the two-beat shape', () => {
    expect(hookShape('An AI says your car insurance covers you overseas. You’re about to book on that.')).toMatch(/setup \+ short/);
    expect(hookShape('Your mum calls in tears, needs money in twenty minutes, and says not to tell your dad.')).toBe('one sentence');
  });
  it('flags throat-clearing and length', () => {
    expect(rules(checkHook('In today’s fast-moving world, AI is everywhere and scams are too, more than ever before.'))).toMatch(/throat/);
    expect(rules(checkHook('A short hook.'))).toMatch(/length/);
  });
});

describe('endings', () => {
  it('catches balanced maxims and missing actions', () => {
    expect(isMaxim('Review shows it works. Only a scan shows what it is.')).toBe(true);
    expect(isMaxim('A real source is one you’ve opened yourself.')).toBe(true);
    expect(rules(checkEnding('AI bias is invisible one decision at a time.'))).toMatch(/no action/);
    expect(rules(checkEnding('Stay vigilant online.'))).toMatch(/slogan/);
  });
  it('accepts a trigger-plus-action rule', () => {
    expect(checkEnding('If someone you love rings needing money urgently, hang up and call them back on a number you already have.')).toEqual([]);
  });
});

describe('buttons', () => {
  it('wants a verb and an object', () => {
    expect(rules(checkButton('Go on'))).toMatch(/generic/);
    expect(rules(checkButton('Submit'))).toMatch(/generic/);
    expect(checkButton('Print the cards')).toEqual([]);
    expect(rules(checkButton('Where to go next'))).toMatch(/verb/);
  });
});

describe('outreach and posts', () => {
  it('flags long emails, pitch voice and missing basics', () => {
    const long = Array(200).fill('word').join(' ');
    expect(rules(checkOutreach(long))).toMatch(/200 words/);
    expect(rules(checkOutreach('We are thrilled to share our resource with you.'))).toMatch(/pitch-voice/);
    expect(rules(checkOutreach('Hello. Here is a thing.'))).toMatch(/free/);
    expect(rules(checkOutreach('- **Mum calls.** It teaches one check.'))).toMatch(/bold-label/);
  });
  it('flags the LinkedIn shape', () => {
    const post = 'I learned something.\n\nIt changed me.\n\nHere’s what happened.\n\nThe result? Growth.\n\n#ai #scams #safety #learning';
    const r = rules(checkPost(post));
    expect(r).toMatch(/one-sentence/);
    expect(r).toMatch(/hashtags/);
  });
});

describe('set-level sameness', () => {
  it('warns when most siblings share a shape', () => {
    const shelf = ['One setup line here for you. Now decide.', 'Another setup line for the reader. You checked.',
      'A third setup with detail in it. You know why.', 'A plain single sentence with no second beat at all.'];
    expect(rules(sameness(shelf, hookShape, { label: 'shelf lines', flag: (s) => s.startsWith('setup') }))).toMatch(/3 of 4/);
  });
  it('stays quiet when siblings vary', () => {
    expect(sameness(['Mum calls asking for money', 'A rental car excess in New Zealand', 'Rejected before anyone read it',
      'Ten shortlists, one profile'], () => Math.random().toString(), { label: 'titles' })).toEqual([]);
  });
});

describe('universal patterns', () => {
  it('catches promotional words and default fiction names', () => {
    const r = rules(universal('Unlock your potential with Elena, who serves as a guide.'));
    expect(r).toMatch(/promotional/);
    expect(r).toMatch(/default fiction name/);
    expect(r).toMatch(/copula/);
  });
});
