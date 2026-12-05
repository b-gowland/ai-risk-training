// Public-repo guard (added 6 Dec 2026). This repo is public: planning, strategy, status,
// outreach, budgets and anything naming a person belong in the owner's private working repo.
// Fails CI if planning-type files or planning markers appear in tracked markdown.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const files = execSync('git ls-files', { encoding: 'utf8' }).split('\n').filter(Boolean)
  .filter((f) => !f.includes('node_modules/'));

const FILE_NAMES = /(^|\/)(STRATEGY|PLAN|STATUS|ROUTINES|PRODUCT_REVIEW|OPERATING_MODEL|HANDOVER[^/]*|OUTREACH[^/]*|BUDGET[^/]*)\.md$/i;
const MARKERS = [
  [/\bGate [12]\b/, 'a planning gate'],
  [/\b(ad|ads|marketing|advertising) (budget|spend)\b/i, 'an ad budget'],
  [/\boutreach (plan|list|targets?|drafts?)\b/i, 'outreach planning'],
  [/\bfollow up with [A-Z][a-z]+ [A-Z][a-z]+/, 'a named person to follow up'],
];

const problems = [];
for (const f of files) {
  if (FILE_NAMES.test(f)) problems.push(`${f}: planning-type file name`);
  if (!f.endsWith('.md')) continue;
  const text = readFileSync(f, 'utf8');
  for (const [re, what] of MARKERS) {
    const m = text.match(re);
    if (m) problems.push(`${f}: ${what} ("${m[0]}")`);
  }
}
if (problems.length) {
  console.error('Planning or personal material in a public repo. Move it to the private working repo:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log(`public-guard: ${files.length} tracked files checked, nothing to move.`);
