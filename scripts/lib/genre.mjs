// genre.mjs — genre rules and set-level sameness checks for the writing
// standard (docs/WRITING-STANDARD.md). No dependencies.
//
// Each check returns warnings, never failures: a human writer breaks any of
// these sometimes, and the standard says when that's fine. The rules and their
// evidence grades are in the standard; keep the two in step.
//
// Genres: title, hook, ending, button, prose, outreach, post.

import { AI_PATTERNS, sentences } from './readability.mjs';

const words = (s) => s.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w));
const lastSentence = (t) => sentences(t).at(-1) || t;

// ── Patterns shared by every genre ───────────────────────────────────────

// Promotional and "AI vocabulary" beyond readability.mjs's stock list,
// merged from the Narrated Self's qa.py and the 5 Dec benchmark notes.
export const PROMO = /\b(?:unlock(?:s|ing)?|elevat(?:e|es|ing)|dive in(?:to)?|empower(?:s|ing)?|supercharg\w*|game-?changer|harness(?:ing)? the power|embark|realm|ever-evolving|in today['’]?s (?:world|fast)|vibrant|showcas\w*|foster\w*|plays? a (?:vital|key|crucial) role)\b/gi;
export const COPULA_AVOIDANCE = /\b(?:serves|stands|acts|functions) as\b/gi;
export const ING_TAIL = /,\s+(?:highlighting|underscoring|showcasing|reflecting|emphasi[sz]ing|ensuring|demonstrating|illustrating)\b/gi;
// Names LLM fiction reaches for far more than people do (arXiv 2611.01284;
// Narrated Self R1). A warning only: a real person may be called Elena.
export const DEFAULT_NAMES = /\b(?:Elena|Elara|Mara|Elias|Javier|Kai|Aria|Lena|Marcus|Priya|Sarah Chen|Dr\.? Chen|Maya)\b/g;

export function universal(text) {
  const out = [];
  for (const [name, re] of AI_PATTERNS) {
    for (const m of text.match(re) || []) out.push({ rule: name, text: m.trim() });
  }
  for (const [rule, re] of [['promotional word', PROMO], ['copula avoidance', COPULA_AVOIDANCE],
    ['-ing commentary tail', ING_TAIL], ['default fiction name', DEFAULT_NAMES]]) {
    for (const m of text.match(re) || []) out.push({ rule, text: m.trim() });
  }
  return out;
}

// ── Titles and headings ──────────────────────────────────────────────────

export const TITLE_FORMULAS = [
  ['"The X That Wasn\'t" twist', /^The \w+ (?:That|Who|Which) (?:Wasn't|Isn't|Didn't|Never|Wasn’t|Isn’t)\b/i],
  ['"The Hidden Cost of" formula', /^The (?:Hidden|Real|True|Silent|Invisible|Secret) (?:Cost|Price|Truth|Danger|Risk)s?\b/i],
  ['"Navigating / Unlocking / Beyond" opener', /^(?:Navigating|Unlocking|Mastering|Demystifying|Beyond|Embracing)\b/i],
  ['"The [adjective] [noun]" label', /^The (?:\w+(?:al|ed|ing|ous|ive|ful|ent|ant|ic|less)) \w+$/i],
  ['slogan or command', /^(?:Trust|Never|Always|Don't|Stop|Think|Beware)\b/i],
  ['"X and Y" adjective pair', /^\w+ and \w+$/i],
  ['vague question', /^(?:Who|What|Is|Are|Can|Should)\b[^?]*\b(?:this|that|it)\?$/i],
  ['label with no situation', /^The \w+$/i],
];

const TITLE_SMALL = new Set(['a', 'an', 'the', 'and', 'or', 'but', 'of', 'in', 'on', 'at', 'to', 'for', 'by', 'with', 'as', 'is']);

export function titleCase(t) {
  // More than one capitalised word after the first that isn't a small word,
  // an acronym or a likely proper noun (AI, Mum).
  const ws = words(t).slice(1).filter((w) => !TITLE_SMALL.has(w.toLowerCase()));
  const caps = ws.filter((w) => /^[A-Z][a-z]/.test(w) && !['AI', 'Mum', 'Dad'].includes(w.replace(/\W/g, '')));
  // Proper nouns ("Article 4 of the EU AI Act") are fine in sentence case,
  // so it takes most of the words being capitalised.
  return ws.length >= 2 && caps.length >= 2 && caps.length / ws.length >= 0.6;
}

export function checkTitle(t) {
  const out = [];
  for (const [rule, re] of TITLE_FORMULAS) if (re.test(t.trim())) out.push({ rule, text: t });
  const n = words(t).length;
  if (n < 3 || n > 8) out.push({ rule: `length ${n} words (aim for 3–8)`, text: t });
  if (t.length > 65) out.push({ rule: 'over 65 characters', text: t });
  if (titleCase(t)) out.push({ rule: 'title case (headings use sentence case)', text: t });
  return out;
}

// A title's shape, for set-level sameness: how it starts and how it's built.
export function titleShape(t) {
  const formula = TITLE_FORMULAS.find(([, re]) => re.test(t.trim()));
  if (formula) return formula[0];
  if (t.trim().endsWith('?')) return 'question';
  return `starts "${words(t)[0]}"`;
}

// ── Hooks (shelf lines, teasers) ─────────────────────────────────────────

export function hookShape(t) {
  const ss = sentences(t);
  if (ss.length >= 2 && words(ss.at(-1)).length <= 6 && words(ss[0]).length > words(ss.at(-1)).length) {
    return ss.at(-1).endsWith('?') ? 'setup + short question' : 'setup + short closing beat';
  }
  return ss.length === 1 ? 'one sentence' : `${ss.length} sentences`;
}

export function checkHook(t) {
  const out = [];
  const n = words(t).length;
  if (n < 10 || n > 25) out.push({ rule: `length ${n} words (aim for 10–25)`, text: t });
  const shape = hookShape(t);
  if (shape.startsWith('setup + short')) out.push({ rule: `two-beat hook (${shape})`, text: t });
  if (/^(?:In today['’]?s|In a world|Imagine)\b/i.test(t)) out.push({ rule: 'throat-clearing opener', text: t });
  return out;
}

// ── Endings and takeaways ────────────────────────────────────────────────

// Verbs a reader can act on. An ending should contain one as an instruction:
// at the start of a sentence or clause, or after "when/if …,".
const ACTION = '(?:hang up|call|ring|check|ask|look|say|send|report|open|save|tell|agree|stop|wait|pause|read|find out|note|raise|use|put|keep|go|scan|search|compare|confirm|write|request|run)';
const ACTION_AT_START = new RegExp(`(?:^|[.!?:;]\\s+|,\\s+(?:then\\s+)?|\\bthen\\s+)${ACTION}\\b`, 'i');

export function isMaxim(t) {
  const ss = sentences(t);
  for (let i = 1; i < ss.length; i++) {
    const a = words(ss[i - 1]), b = words(ss[i]);
    // Two short sentences in a row, the second answering the first:
    // "Review shows it works. Only a scan shows what it is."
    if (a.length <= 8 && b.length <= 10) {
      const shared = a.filter((w) => w.length > 3 && b.map((x) => x.toLowerCase()).includes(w.toLowerCase()));
      if (shared.length || /^Only\b/.test(ss[i])) return true;
    }
  }
  // "A real X is one you've Y yourself." / "X is the only Y" definitions.
  return /\bA real \w+ is (?:one|the one)\b|\bis the only\b/i.test(t);
}

export function checkEnding(t) {
  const out = [];
  if (isMaxim(t)) out.push({ rule: 'balanced or quotable maxim', text: t });
  if (!ACTION_AT_START.test(t)) out.push({ rule: 'no action a reader can take', text: t });
  if (/\b(?:stay vigilant|be careful|be smart|stay safe|think twice)\b/i.test(t)) {
    out.push({ rule: 'vague virtue slogan', text: t });
  }
  return out;
}

// ── Buttons and calls to action ──────────────────────────────────────────

export const GENERIC_BUTTONS = /^(?:ok|okay|submit|click here|here|learn more|read more|more|go|go on|continue|next|start)$/i;
const VERBS = /^(?:email|remind|help|answer|open|read|go|take|look|start|try|play|print|share|send|save|see|download|check|ask|show|hide|choose|pick|finish|agree|copy|keep|back|return|skip|replay|begin|get|find|add|tell|call|ring|view|close|explore)\b/i;

export function checkButton(t) {
  const out = [];
  const n = words(t).length;
  if (GENERIC_BUTTONS.test(t.trim())) out.push({ rule: 'generic label (say what happens next)', text: t });
  else if (!VERBS.test(t.trim()) && !/^next \w+/i.test(t.trim())) out.push({ rule: 'doesn\'t start with a verb', text: t });
  if (n > 5) out.push({ rule: `${n} words (aim for 2–5)`, text: t });
  return out;
}

// ── Outreach emails ──────────────────────────────────────────────────────

export function checkOutreach(body, { subject = '' } = {}) {
  const out = [];
  const n = words(body).length;
  if (n > 180) out.push({ rule: `${n} words (short copy 50–90, long copy up to 180)`, text: body.slice(0, 80) });
  else if (n > 90) out.push({ rule: `${n} words: long copy; a first contact should be 50–90`, text: body.slice(0, 80) });
  if (/^\s*[-*]\s+\*\*[^*]+\*\*/m.test(body)) out.push({ rule: 'bold-label bullets', text: body.match(/^\s*[-*]\s+\*\*[^*]+\*\*.*/m)[0].trim() });
  for (const re of [/\b(?:thrilled|excited|delighted) to\b/i, /\bI hope this (?:email|message) finds you\b/i, /\bTo whom it may concern\b/i,
    /\b(?:quick|30-minute|15-minute) (?:call|chat)\b/i]) {
    const m = body.match(re);
    if (m) out.push({ rule: 'pitch-voice phrase', text: m[0] });
  }
  for (const [what, re] of [['the cost (free)', /\bfree\b/i], ['the time it takes', /\bminutes?\b|\bhours?\b/i],
    ['permission to adapt or print', /\b(?:adapt|print|copy|translate|share)\b/i]]) {
    if (!re.test(body)) out.push({ rule: `doesn't state ${what}`, text: body.slice(0, 60) });
  }
  if (subject && subject.length > 70) out.push({ rule: 'subject over 70 characters', text: subject });
  return out;
}

// ── Social posts ─────────────────────────────────────────────────────────

export function checkPost(body) {
  const out = [];
  const paras = body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const oneLiners = paras.filter((p) => sentences(p).length <= 1).length;
  if (paras.length >= 4 && oneLiners / paras.length > 0.6) out.push({ rule: 'mostly one-sentence paragraphs (LinkedIn shape)', text: paras[0] });
  for (const re of [/^(?:Here['’]s (?:what|how|why)|The result\?|The kicker\?|Let that sink in|Hot take|Unpopular opinion)/im,
    /\b(?:I['’]m|I am) (?:humbled|thrilled|excited)\b/i]) {
    const m = body.match(re);
    if (m) out.push({ rule: 'post formula', text: m[0] });
  }
  if ((body.match(/#\w+/g) || []).length > 3) out.push({ rule: 'more than three hashtags', text: '' });
  if (/^\s*(?:[✅\u{1F449}\u{1F4A1}\u{1F680}✨\u{1F525}]|\p{Extended_Pictographic})/mu.test(body)) {
    out.push({ rule: 'emoji bullets', text: '' });
  }
  return out;
}

// ── Set-level sameness ───────────────────────────────────────────────────

/**
 * Compare siblings (all titles, all hooks, all endings). Returns a warning when
 * one shape or one opening covers more than `limit` of the set.
 */
export function sameness(items, shapeOf, { limit = 0.4, min = 4, label = 'items', flag = () => true } = {}) {
  if (items.length < min) return [];
  const out = [];
  const tally = (f) => {
    const m = new Map();
    for (const t of items) { const k = f(t); m.set(k, [...(m.get(k) || []), t]); }
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length);
  };
  const [shape, same] = tally(shapeOf)[0];
  if (flag(shape) && same.length / items.length > limit && same.length >= 3) {
    out.push({ rule: `${same.length} of ${items.length} ${label} share one shape: ${shape}`, text: same.join(' | ') });
  }
  const [opener, sameStart] = tally((t) => words(t).slice(0, 2).join(' ').toLowerCase())[0];
  if (sameStart.length / items.length > limit && sameStart.length >= 3) {
    out.push({ rule: `${sameStart.length} of ${items.length} ${label} open with "${opener}"`, text: sameStart.join(' | ') });
  }
  return out;
}

/** Shape of an ending, for set-level checks. */
export const endingShape = (t) => (isMaxim(t) ? 'maxim' : ACTION_AT_START.test(t) ? 'instruction' : 'statement');

/** Formula titles across a set: warns when formulas are the norm. */
export function formulaShare(titles) {
  const hits = titles.filter((t) => TITLE_FORMULAS.some(([, re]) => re.test(t.trim())));
  return hits.length / Math.max(1, titles.length) > 0.33
    ? [{ rule: `${hits.length} of ${titles.length} titles use a headline formula`, text: hits.join(' | ') }]
    : [];
}

export { lastSentence };
