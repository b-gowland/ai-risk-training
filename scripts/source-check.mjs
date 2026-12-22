// Opens every source the app cites and checks that the quoted words are on
// the page. Run by hand before a release and whenever a source changes:
//   node scripts/source-check.mjs
// It needs the internet, so it isn't in CI. Some government sites refuse
// automated visits: those are listed to open in a browser.
import { scenarios } from '../src/scenarios/index.js';
import { ROUNDS } from '../src/round/cases.js';

const plain = (s) => s
  .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/\(opens in new tab\)/gi, ' ')
  .replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&(rsquo|lsquo|apos);/g, "'").replace(/&(quot|ldquo|rdquo);/g, '"')
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\\%/g, '%')
  .replace(/\s+/g, '').toLowerCase();

const cited = [
  ...scenarios.flatMap((s) => (s.sources || []).map((x) => ({ at: s.id, url: x.url, quote: x.quote }))),
  ...Object.values(ROUNDS).flatMap((r) => r.sources.map((x) => ({ at: `round ${r.id}`, url: x.url }))),
];
const none = scenarios.filter((s) => !s.sources?.length).map((s) => s.id);

const pages = new Map();
await Promise.all([...new Set(cited.map((c) => c.url))].map(async (url) => {
  try {
    const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140' }, signal: AbortSignal.timeout(25000) });
    pages.set(url, { status: res.status, text: res.ok ? plain(await res.text()) : '' });
  } catch (e) { pages.set(url, { status: e.name, text: '' }); }
}));

let missing = 0;
for (const c of cited) {
  const p = pages.get(c.url);
  // Refused, or a stand-in page shown to robots.
  if (p.text.length < 1500) { console.log(`OPEN BY HAND  ${c.at}: ${p.status} ${c.url}`); continue; }
  const ok = !c.quote || p.text.includes(plain(c.quote));
  if (!ok) { missing += 1; console.log(`NOT FOUND     ${c.at}: "${c.quote}"\n              ${c.url}`); }
}
if (none.length) console.log(`NO SOURCE     ${none.join(', ')}`);
console.log(`${cited.length} citations, ${pages.size} pages, ${missing} quotes not found, ${none.length} stories without a source`);
process.exit(missing || none.length ? 1 : 0);
