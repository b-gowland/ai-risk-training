// writing-audit.mjs — checks live text against docs/WRITING-STANDARD.md:
// genre rules (titles, hooks, endings, buttons, outreach, posts) and
// set-level sameness across siblings. Warnings only: it reports, a person
// decides. Exit code is always 0 unless the script itself breaks.
//
//   npm run writing                          this repo's scenarios and interface
//   npm run writing -- --json                the same, as JSON
//   npm run writing -- --file x.md --genre outreach|post|prose
//   npm run writing -- --file x.html --genre html   (headings, buttons, text)
//
// Outreach and post files: separate messages with a line of "---", or give
// one message per file. A "Subject:" line is read as the subject.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { scenarios } from '../src/scenarios/index.js';
import {
  universal, checkTitle, checkHook, checkEnding, checkButton, checkOutreach, checkPost,
  sameness, titleShape, hookShape, endingShape, formulaShare, lastSentence,
} from './lib/genre.mjs';

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : null; };
const asJson = args.includes('--json');

const findings = []; // { where, genre, rule, text }
const add = (where, genre, list) => list.forEach((f) => findings.push({ where, genre, ...f }));

// ── Extract text from JSX or HTML ─────────────────────────────────────────

// &amp; is decoded last, so "&amp;rsquo;" stays as written rather than being
// decoded twice (CodeQL, 6 Dec 2026).
const clean = (s) => s.replace(/^[^<]*?\}\s*>\s*/, '').replace(/&rsquo;|&#8217;/g, '’').replace(/&lsquo;/g, '‘')
  .replace(/&nbsp;|&#160;/g, ' ').replace(/&(?!amp;)[a-z]+;/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// Scripts, styles and comments carry no wording to check. Matched in any case
// and removed until nothing changes, so a nested or split tag can't survive
// one pass (CodeQL, 6 Dec 2026). This only reads our own files for the
// wording audit; nothing here is shown to visitors.
const NOT_WORDING = /<script\b[\s\S]*?<\/script\b[^>]*>|<style\b[\s\S]*?<\/style\b[^>]*>|\{\/\*[\s\S]*?\*\/\}|<!--[\s\S]*?-->/gi;
function withoutNonWording(src) {
  let out = src;
  for (let prev = null; prev !== out;) { prev = out; out = out.replace(NOT_WORDING, ''); }
  return out;
}

export function extractMarkup(src) {
  const body = withoutNonWording(src);
  const pick = (re, i = 1) => [...body.matchAll(re)].map((m) => clean(m[i].replace(/<[^>]+>/g, ' '))).filter((t) => /[a-z]/i.test(t));
  return {
    headings: pick(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/g).filter((h) => !/[{}]/.test(h)),
    buttons: pick(/<(button|Link|a)\b[^>]*class(?:Name)?=["{][^"}]*(?:btn|button|primary|secondary|ghost|cta)[^"}]*["}][^>]*>([^<{]+?)<\/\1>/g, 2)
      .concat(pick(/<button\b[^>]*>\s*([^<{]+?)\s*<\/button>/g)),
    text: pick(/>([^<>{}]*[a-z][^<>{}]*)</gi).filter((t) => t.split(' ').length >= 4),
  };
}

// Page and section headings are labels, so only the strong formulas apply.
const uiHeadingRule = (f) => /twist|Hidden Cost|Navigating|title case|over 65/.test(f.rule);

// ── This repo: scenarios and interface ───────────────────────────────────

function auditRepo() {
  const titles = [], hooks = [], shelf = [], tells = [], judgements = [], headings = [];
  for (const s of scenarios) {
    titles.push(s.title); shelf.push(s.shelfLine); hooks.push(s.hook); tells.push(s.tell);
    add(`${s.id} title`, 'title', checkTitle(s.title));
    add(`${s.id} shelfLine`, 'hook', checkHook(s.shelfLine));
    add(`${s.id} hook`, 'hook', checkHook(s.hook));
    add(`${s.id} tell`, 'ending', checkEnding(s.tell));
    add(`${s.id} begin`, 'button', checkButton(s.begin || 'Start'));
    for (const [id, o] of Object.entries(s.outcomes)) {
      headings.push(o.heading);
      const last = lastSentence(o.judgement);
      judgements.push(last);
      add(`${s.id} ${id} judgement`, 'ending', checkEnding(last).filter((f) => f.rule !== 'no action a reader can take'));
    }
    for (const a of s.act || []) add(`${s.id} act ${a.id}`, 'universal', universal(a.label));
  }
  add('set: titles', 'title', [...formulaShare(titles), ...sameness(titles, titleShape, { label: 'titles' })]);
  const twoBeat = (shape) => shape.startsWith('setup + short');
  add('set: shelf lines', 'hook', sameness(shelf, hookShape, { label: 'shelf lines', flag: twoBeat }));
  add('set: hooks', 'hook', sameness(hooks, hookShape, { label: 'hooks', flag: twoBeat }));
  // An instruction is the shape we want; only other shapes are flagged.
  add('set: tells', 'ending', sameness(tells, endingShape, { label: 'tells', flag: (x) => x !== 'instruction' }));
  add('set: closing lines', 'ending', sameness(judgements, endingShape, { label: 'closing lines', flag: (x) => x === 'maxim' }));
  add('set: outcome headings', 'title', sameness(headings, (h) => (/\. /.test(h) ? 'two short sentences' : h.includes(',') ? 'clause, clause' : 'one phrase'),
    { label: 'outcome headings', limit: 0.5 }));

  // Interface text: every .jsx outside the scenarios.
  const walk = (dir) => readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? (f === '__tests__' ? [] : walk(p)) : p.endsWith('.jsx') ? [p] : [];
  });
  // One destination, one name (design-skills trial, 6 Dec 2026): the same link
  // shouldn't be called "All situations" here and "See all situations" there.
  const names = new Map();
  for (const file of walk('src')) {
    const src = withoutNonWording(readFileSync(file, 'utf8'));
    for (const m of src.matchAll(/<(?:Link|a)\b[^>]*?\b(?:to|href)=["']([^"'{}]+)["'][^>]*>([^<{}]+)</g)) {
      const label = m[2].replace(/\s+/g, ' ').replace(/^[←→]\s*|\s*[←→]$/g, '').trim();
      if (!label) continue;
      if (!names.has(m[1])) names.set(m[1], new Map());
      names.get(m[1]).set(label.toLowerCase(), `${label} (${file})`);
    }
  }
  for (const [to, labels] of names) {
    if (labels.size > 1) add(`links to ${to}`, 'button', [{ rule: 'one destination, several names', text: [...labels.values()].join(' · ') }]);
  }
  // Sentence case in the source, capitals on screen: text-transform hides it
  // from every other check. Artefacts copy real apps' own styling, so they may.
  const css = (dir) => readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? css(p) : p.endsWith('.css') ? [p] : [];
  });
  for (const file of css('src')) {
    if (file.includes('/Artefact/')) continue;
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/([^{}]+)\{[^}]*text-transform:\s*uppercase/g)) {
      add(file, 'button', [{ rule: 'shown in capitals by CSS (write it in sentence case on screen too)', text: m[1].trim() }]);
    }
  }

  for (const file of walk('src')) {
    const m = extractMarkup(readFileSync(file, 'utf8'));
    for (const h of m.headings) add(`${file} heading`, 'title', checkTitle(h).filter(uiHeadingRule));
    for (const b of m.buttons) add(`${file} button`, 'button', checkButton(b.replace(/^[←→]\s*|\s*[←→]$/g, '')));
    for (const t of m.text) add(file, 'universal', universal(t));
  }
}

// ── A file of another genre ───────────────────────────────────────────────

function auditFile(file, genre) {
  const raw = readFileSync(file, 'utf8');
  if (genre === 'html') {
    const m = extractMarkup(raw);
    for (const h of m.headings) add(`${file} heading`, 'title', checkTitle(h).filter(uiHeadingRule));
    add(`${file} headings`, 'title', sameness(m.headings, titleShape, { label: 'headings' }));
    for (const b of m.buttons) add(`${file} button`, 'button', checkButton(b));
    for (const t of m.text) add(file, 'universal', universal(t));
    return;
  }
  // Messages: blocks quoted with "> " (each its own message, with the
  // nearest "Subject:" line above it), else parts split by "---".
  const messages = [];
  let subject = '', block = null;
  for (const line of raw.split('\n')) {
    const sub = line.match(/^\**Subject:?\**:?\s*(.+)$/i);
    if (sub) subject = sub[1].replace(/\*/g, '').trim();
    if (line.startsWith('>')) {
      if (!block) { block = { subject, lines: [] }; messages.push(block); }
      block.lines.push(line.replace(/^>\s?/, ''));
    } else block = null;
  }
  const parts = messages.length
    ? messages.map((m) => ({ subject: m.subject, body: m.lines.join('\n') }))
    : raw.split(/^---\s*$/m).map((p) => p.trim()).filter(Boolean).map((body) => ({ subject: '', body }));
  parts.forEach(({ subject, body }, i) => {
    const where = parts.length > 1 ? `${file} #${i + 1}` : file;
    if (genre === 'outreach') add(where, 'outreach', checkOutreach(body, { subject }));
    if (genre === 'post') add(where, 'post', checkPost(body));
    add(where, 'universal', universal(body));
  });
}

const file = flag('--file');
if (file) auditFile(file, flag('--genre') || 'prose');
else auditRepo();

if (asJson) {
  console.log(JSON.stringify(findings, null, 2));
} else {
  const by = Map.groupBy ? Map.groupBy(findings, (f) => f.genre) : new Map();
  console.log(`writing-audit: ${findings.length} warning(s)${file ? ` in ${file}` : ''}`);
  for (const [genre, list] of by) {
    console.log(`\n── ${genre} (${list.length})`);
    for (const f of list) console.log(`  ${f.where}: ${f.rule}${f.text ? `\n      “${f.text.slice(0, 160)}”` : ''}`);
  }
}
