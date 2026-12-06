// analyse.mjs — a fixed, deterministic summary of the study's responses.
//
// Input: the JSON that `wrangler d1 execute` prints, saved to a file outside
// this repo (raw answers are never committed):
//   npx wrangler d1 execute airp-study --remote --json \
//     --command "SELECT study_id, version, payload FROM responses" > responses.json
//   node study/analyse.mjs responses.json [--study STUDY_ID]
//
// What it reports, and nothing else (decided before any data, Dec 2026):
// 1. Case 1 (before) vs case 2 (after): share choosing "check", with 95%
//    Wilson intervals, and the paired change (exact McNemar test).
// 2. The same split by case order (A first vs B first), to see whether one
//    case is simply easier.
// 3. The genuine call: share who check then pay, pay at once, test, refuse.
// 4. Mean confidence per case, devices, and the free-text answers for reading.
// With about 30 people this shows large effects or clear failure only.

import { readFileSync } from 'node:fs';

const [file, ...rest] = process.argv.slice(2);
if (!file) { console.error('usage: node study/analyse.mjs responses.json [--study ID]'); process.exit(1); }
const only = rest[0] === '--study' ? rest[1] : null;

const raw = JSON.parse(readFileSync(file, 'utf8'));
const rows = (Array.isArray(raw) ? raw.flatMap((r) => r.results || [r]) : raw.results || [])
  .filter((r) => !only || r.study_id === only)
  .map((r) => JSON.parse(r.payload))
  .filter((r) => r.pre && r.post && r.genuine);

const n = rows.length;
const pct = (k, m) => (m ? `${((100 * k) / m).toFixed(0)}%` : '–');
function wilson(k, m) {
  if (!m) return '–';
  const z = 1.96, p = k / m, d = 1 + z * z / m;
  const c = (p + z * z / (2 * m)) / d, h = (z * Math.sqrt(p * (1 - p) / m + z * z / (4 * m * m))) / d;
  return `${(100 * (c - h)).toFixed(0)}–${(100 * (c + h)).toFixed(0)}%`;
}
const choose = (a, b) => { let r = 1; for (let i = 1; i <= b; i++) r = (r * (a - b + i)) / i; return r; };
function mcnemar(b, c) {
  const m = b + c; if (!m) return 1;
  let p = 0; for (let i = 0; i <= Math.min(b, c); i++) p += choose(m, i);
  return Math.min(1, (2 * p) / 2 ** m);
}

const line = (label, k, m) => console.log(`  ${label.padEnd(34)} ${String(k).padStart(3)} / ${m}  ${pct(k, m).padStart(4)}  (95% CI ${wilson(k, m)})`);
const is = (r, step, code) => r[step].choice === code;

console.log(`Responses: ${n}${only ? ` (study ${only})` : ''}`);
console.log('\n1. Chose "hang up and ring back" (check)');
line('Before the scenario', rows.filter((r) => is(r, 'pre', 'check')).length, n);
line('After the scenario', rows.filter((r) => is(r, 'post', 'check')).length, n);
const gained = rows.filter((r) => !is(r, 'pre', 'check') && is(r, 'post', 'check')).length;
const lost = rows.filter((r) => is(r, 'pre', 'check') && !is(r, 'post', 'check')).length;
console.log(`  Changed to check: ${gained}; changed away: ${lost}; exact McNemar p = ${mcnemar(gained, lost).toFixed(3)}`);

console.log('\n2. By case order');
for (const order of ['AB', 'BA']) {
  const g = rows.filter((r) => r.order === order);
  line(`${order[0]} first, before`, g.filter((r) => is(r, 'pre', 'check')).length, g.length);
  line(`${order[1]} second, after`, g.filter((r) => is(r, 'post', 'check')).length, g.length);
}
for (const step of ['pre', 'post']) {
  console.log(`  All answers, ${step === 'pre' ? 'before' : 'after'}: ` + ['check', 'test', 'act', 'refuse']
    .map((c) => `${c} ${rows.filter((r) => is(r, step, c)).length}`).join(', '));
}

console.log('\n3. The genuine call (it really was the brother)');
for (const [code, label] of [['check', 'Rang back, then paid'], ['test', 'Asked a question, then paid'],
  ['act', 'Paid at once'], ['refuse', 'Refused']]) line(label, rows.filter((r) => is(r, 'genuine', code)).length, n);

console.log('\n4. Other');
const mean = (xs) => (xs.length ? (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2) : '–');
console.log(`  Mean confidence (1–5): before ${mean(rows.map((r) => r.pre.confidence))}, after ${mean(rows.map((r) => r.post.confidence))}, genuine ${mean(rows.map((r) => r.genuine.confidence))}`);
console.log(`  Would send to family (1–5): mean ${mean(rows.map((r) => Number(r.feedback?.send)).filter(Boolean))}`);
const count = (f) => Object.entries(rows.reduce((m, r) => ({ ...m, [f(r)]: (m[f(r)] || 0) + 1 }), {})).map(([k, v]) => `${k} ${v}`).join(', ');
console.log(`  Devices: ${count((r) => r.device)}`);
console.log(`  Scenario endings: ${count((r) => r.scenario?.outcome)}`);
console.log(`  Had a call like this: ${count((r) => r.feedback?.seenBefore)}; used the site before: ${count((r) => r.feedback?.playedBefore)}`);
const mins = rows.map((r) => Object.values(r.seconds || {}).reduce((a, b) => a + b, 0) / 60).sort((a, b) => a - b);
console.log(`  Median minutes taken: ${mins.length ? mins[Math.floor(mins.length / 2)].toFixed(1) : '–'}`);

console.log('\n5. Free text, for reading');
for (const id of ['hesitate', 'generic', 'device', 'sendWhy']) {
  console.log(`\n  [${id}]`);
  for (const r of rows) if (r.feedback?.[id]) console.log(`  - ${r.feedback[id].replace(/\s+/g, ' ')}`);
}
