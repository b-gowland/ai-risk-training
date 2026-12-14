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
  [/(A\$|AU\$|US\$|£)\s?\d[\d,]*(\s?(k|K|per|\/))?.{0,40}\b(budget|spend|seed|round|cost)/i, 'a budget figure'],
  [/\b[\w.+-]+@(gmail|outlook|hotmail|yahoo|icloud|proton(mail)?)\.(com|me)\b/i, 'a personal email address'],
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
// Commit metadata is public too (added 14 Dec 2026): 116 commits had shown
// the owner's personal email as author, which the file checks above never
// see. CI passes the range it is checking in GUARD_RANGE; only GitHub
// noreply addresses may author or commit new work.
const range = process.env.GUARD_RANGE;
if (range && !/^0+\.\./.test(range)) {
  const ALLOWED = /(@users\.noreply\.github\.com|^noreply@anthropic\.com|^noreply@github\.com)$/i;
  // After a force-push the old start commit no longer exists. Then check
  // only the commits that are not already on main.
  const [from, to] = range.split('..');
  let spec = range;
  try {
    execSync(`git cat-file -e ${from}^{commit}`, { stdio: 'ignore' });
  } catch {
    spec = `${to} --not origin/main`;
    console.log(`public-guard: ${from} is gone (force-push), checking ${to} against origin/main instead.`);
  }
  const log = execSync(`git log --format=%h%x09%ae%x09%ce ${spec}`, { encoding: 'utf8' });
  for (const line of log.split('\n').filter(Boolean)) {
    const [h, ae, ce] = line.split('\t');
    if (!ALLOWED.test(ae) || !ALLOWED.test(ce)) {
      problems.push(`commit ${h}: author or committer email is not a GitHub noreply address (turn on "Keep my email addresses private" in GitHub, then set git config user.email to your noreply address)`);
    }
  }
}

if (problems.length) {
  console.error('Planning or personal material in a public repo. Move it to the private working repo:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log(`public-guard: ${files.length} tracked files checked, nothing to move.`);
