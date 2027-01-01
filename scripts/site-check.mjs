// site-check.mjs: everything outside the stories, checked in a real browser.
// route-walk.mjs plays the stories; this covers the rest:
//   pages    every page at seven set-ups (small phone, phone asking for dark mode,
//            learning-platform frame, laptop, phone at the largest text, and two
//            phones inside another app's browser) plus
//            320 px wide, the width a page must reflow to at 400% zoom
//   first    on the home page, both answers are on the first screen
//   rounds   both sets of five, played by keyboard, always acting, always
//            checking and in between, with every screen checked
//   ways     every way on works: the story list, the menu, going back, the end of a
//            round, the reminder, retired and mistyped addresses
//   links    every link inside the site leads somewhere
//   shared   what a shared link shows: title, picture, size, alt text, tab icon
//   print    the discussion cards print as whole A4 sheets
//   quiet    no request leaves the site except the listed analytics, and the
//            home page stays under its weight budget
//
//   npm run build && npx vite preview   (then, in another shell)
//   npm run site-check -- [base-url] [screenshot-dir]
//
// Needs Playwright and axe-core, as route-walk.mjs does.
import fs from 'node:fs';
import { scenarios } from '../src/scenarios/index.js';
import { ROUNDS, tally } from '../src/round/cases.js';
import { auditPage, loadChromium, muteAnalytics, pool } from './lib/page-audit.mjs';

const BASE = process.argv[2] || 'http://localhost:4173/';
const OUT = process.argv[3] || '';
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const LARGEST = () => localStorage.setItem('airp-text-size', 'larger');
const SETUPS = [
  { k: 'phone-small', w: 360, h: 740 },
  { k: 'phone-dark-device', w: 390, h: 844, dark: true },
  { k: 'platform-frame', w: 960, h: 600 },
  { k: 'laptop', w: 1366, h: 700 },
  { k: 'phone-largest-text', w: 390, h: 844, largest: true },
  { k: 'reflow-320', w: 320, h: 640 },
  // A link opened inside another app loses part of the screen to that app's bars.
  { k: 'in-app-android', w: 360, h: 640 },
  { k: 'in-app-iphone', w: 375, h: 620 },
];
const PAGES = {
  home: '#/', 'round-b': '#/round/b', about: '#/about', privacy: '#/privacy', cards: '#/cards',
  retired: '#/scenario/c4-deepfakes', mistyped: '#/scenario/nothing-here',
  'static-round': 'round/a/', 'static-list': 'scenarios/', 'static-story': `scenarios/${scenarios[0].id}/`,
  'static-cards': 'cards/', 'not-found': '404.html',
};

const problems = [];
let screens = 0;
const bad = (tag, x) => problems.push(`${tag}: ${x}`);
const b = await loadChromium();

async function open(v, opts = {}) {
  const ctx = await b.newContext({
    viewport: { width: v.w, height: v.h }, colorScheme: v.dark ? 'dark' : 'light', reducedMotion: 'reduce', bypassCSP: true, acceptDownloads: true, ...opts,
  });
  await muteAnalytics(ctx);
  if (v.largest) await ctx.addInitScript(LARGEST);
  const pg = await ctx.newPage();
  pg.errs = [];
  pg.on('pageerror', (e) => pg.errs.push(e.message));
  pg.on('console', (m) => { if (m.type() === 'error') pg.errs.push(m.text()); });
  return { ctx, pg };
}
async function look(pg, tag) {
  screens++;
  await pg.waitForTimeout(100);
  if (OUT) await pg.screenshot({ path: `${OUT}/${tag.replace(/\W+/g, '-')}.png`, fullPage: true });
  for (const x of await auditPage(pg)) bad(tag, x);
}
const done = async (ctx, pg, tag) => { for (const e of pg.errs) bad(tag, `error: ${e.slice(0, 160)}`); await ctx.close(); };
const guard = async (tag, fn) => { try { await fn(); } catch (e) { bad(tag, `stuck: ${e.message.split('\n')[0].slice(0, 180)}`); } };

const jobs = [];

// pages and first
for (const v of SETUPS) for (const [name, url] of Object.entries(PAGES)) {
  jobs.push(() => guard(`${name} ${v.k}`, async () => {
    const tag = `${name} ${v.k}`;
    const { ctx, pg } = await open(v);
    await pg.goto(BASE + url, { waitUntil: 'networkidle' });
    if (name === 'home' && !v.largest && v.w > 320) {
      const low = await pg.evaluate(() => Math.max(...[...document.querySelectorAll('[data-testid="round"] button')].map((e) => e.getBoundingClientRect().bottom)) - innerHeight);
      if (low > 0) bad(tag, `an answer ends ${Math.round(low)} px below the first screen`);
    }
    await look(pg, tag);
    await done(ctx, pg, tag);
  }));
}

// rounds
const WAYS = { act: () => 'go', check: () => 'check', best: (c) => c.needs };
let n = 0;
for (const r of Object.values(ROUNDS)) for (const [way, choose] of Object.entries(WAYS)) {
  for (const v of [SETUPS[n++ % 5], SETUPS[n % 5]]) jobs.push(() => guard(`round-${r.id}-${way} ${v.k}`, async () => {
    const tag = `round-${r.id}-${way} ${v.k}`;
    const { ctx, pg } = await open(v);
    await pg.goto(`${BASE}#/round/${r.id}`, { waitUntil: 'networkidle' });
    const press = async (name) => {
      await pg.getByRole('button', { name, exact: true }).focus();
      await pg.keyboard.press('Enter');
      await pg.waitForTimeout(80);
      if (await pg.evaluate(() => document.activeElement === document.body)) bad(tag, `focus lost after "${name}"`);
    };
    for (const [i, c] of r.cases.entries()) {
      await look(pg, `${tag} q${i + 1}`);
      const pick = choose(c);
      await press(c[pick].label);
      await pg.getByText(c[pick].reaction).waitFor({ timeout: 5000 });
      await look(pg, `${tag} q${i + 1} answered`);
      if (!v.largest) {
        const next = await pg.getByRole('button', { name: /^See (the next one|how you went)$/ }).boundingBox();
        if (next.y + next.height > v.h) bad(`${tag} q${i + 1}`, `"See the next one" ends ${Math.round(next.y + next.height - v.h)} px below the screen`);
        const keep = await pg.locator('[data-tone] [class*="_keep_"]').boundingBox();
        if (keep.y + keep.height > next.y + 1) bad(`${tag} q${i + 1}`, `the line to keep is ${Math.round(keep.y + keep.height - next.y)} px behind the button`);
      }
      await press(i < r.cases.length - 1 ? 'See the next one' : 'See how you went');
    }
    const t = tally(r, r.cases.map(choose));
    await pg.getByRole('heading', { name: `You read ${t.checked.n + t.went.n} of 5 right` }).waitFor({ timeout: 5000 });
    await look(pg, `${tag} end`);
    if (!(await pg.getByRole('link', { name: /^Now try a story/ }).isVisible())) bad(tag, 'no story to go to at the end');
    const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 4000 }).catch(() => null), press('Add a reminder for two weeks')]);
    if (!dl) bad(tag, 'the reminder gave no file');
    await press('See all the stories');
    if ((await pg.evaluate(() => document.activeElement.id)) !== 'stories-title') bad(tag, '"See all the stories" did not reach the story list');
    await done(ctx, pg, tag);
  }));
}

// ways
for (const v of [SETUPS[0], SETUPS[3]]) jobs.push(() => guard(`ways ${v.k}`, async () => {
  const tag = `ways ${v.k}`;
  const { ctx, pg } = await open(v);
  await pg.goto(`${BASE}#/`, { waitUntil: 'networkidle' });
  await pg.keyboard.press('Tab');
  if (!/skip/i.test(await pg.evaluate(() => document.activeElement.textContent))) bad(tag, 'the first Tab stop is not the skip link');
  for (const sc of scenarios) {
    await pg.locator('#stories').getByRole('link', { name: new RegExp(sc.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).click();
    await pg.getByRole('heading', { level: 1, name: sc.title }).waitFor({ timeout: 5000 });
    if ((await pg.evaluate(() => scrollY)) > 5) bad(tag, `${sc.id} opened part-way down`);
    await pg.goBack();
    await pg.locator('#stories').waitFor();
  }
  await pg.locator('header').getByRole('link', { name: 'About' }).click();
  await pg.getByRole('heading', { level: 1 }).waitFor();
  await pg.locator('header').getByRole('link', { name: 'Stories', exact: true }).click();
  await pg.waitForTimeout(300);
  if ((await pg.evaluate(() => document.activeElement.id)) !== 'stories-title') bad(tag, '"Stories" in the menu did not reach the story list');
  await pg.getByRole('link', { name: 'Play five more' }).click();
  await pg.getByText(ROUNDS.b.cases[0].question).waitFor({ timeout: 5000 });
  if ((await pg.evaluate(() => scrollY)) > 5) bad(tag, 'the other five opened part-way down');
  await done(ctx, pg, tag);
}));

// links, shared, print, quiet
const laptop = SETUPS[3];
jobs.push(() => guard('links', async () => {
  const { ctx, pg } = await open(laptop);
  const seen = new Set();
  for (const url of [...Object.values(PAGES), ...scenarios.map((s) => `scenarios/${s.id}/`)]) {
    await pg.goto(BASE + url, { waitUntil: 'networkidle' });
    for (const h of await pg.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.href))) seen.add(h);
  }
  const app = new RegExp(`^#/(|about|privacy|cards|round/[ab]|scenario/(${scenarios.map((s) => s.id).join('|')}))$`);
  for (const h of seen) {
    const u = new URL(h);
    if (u.origin !== new URL(BASE).origin) continue;
    if (u.hash.startsWith('#/')) { if (!app.test(u.hash.split('?')[0])) bad('links', `no such page: ${u.hash}`); continue; }
    const res = await ctx.request.get(h);
    const isHome = /<div id="root">/.test(await res.text()) && u.pathname !== '/';
    if (!res.ok() || isHome) bad('links', `${u.pathname} is not a page`);
  }
  await done(ctx, pg, 'links');
}));
jobs.push(() => guard('shared', async () => {
  const { ctx, pg } = await open(laptop);
  for (const url of ['', 'round/a/', 'round/b/', 'cards/', 'scenarios/', ...scenarios.map((s) => `scenarios/${s.id}/`)]) {
    await pg.goto(BASE + url, { waitUntil: 'domcontentloaded' });
    const m = await pg.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[property^="og:"], meta[name="description"]')].map((x) => [x.getAttribute('property') || 'description', x.content])));
    const tag = `shared /${url}`;
    for (const k of ['og:title', 'og:description', 'og:image', 'og:image:alt', 'description']) if (!m[k]) bad(tag, `no ${k}`);
    const res = m['og:image'] && await ctx.request.get(BASE + new URL(m['og:image']).pathname.slice(1));
    if (!res?.ok()) { bad(tag, 'the picture does not load'); continue; }
    const size = await pg.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); return `${i.naturalWidth}x${i.naturalHeight}`; }, `data:image/png;base64,${(await res.body()).toString('base64')}`);
    if (size !== '1200x630') bad(tag, `the picture is ${size}`);
  }
  const icon = await ctx.request.get(`${BASE}favicon.svg`);
  if (!/M10 6h12/.test(await icon.text())) bad('shared', 'the tab icon is not the site mark');
  await ctx.close();
}));
jobs.push(() => guard('print', async () => {
  const { ctx, pg } = await open(laptop);
  await pg.goto(`${BASE}#/cards`, { waitUntil: 'networkidle' });
  const pages = ((await pg.pdf({ preferCSSPageSize: true, printBackground: true })).toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
  // Two sheets of four cards and the facilitator sheet.
  if (pages !== 3) bad('print', `one story prints ${pages} pages, expected 3`);
  // Every card of every story, on screen and laid out for paper.
  for (const sc of scenarios) {
    await pg.goto(`${BASE}#/cards?s=${sc.id}`, { waitUntil: 'networkidle' });
    await pg.waitForTimeout(300);
    for (const media of ['screen', 'print']) {
      await pg.emulateMedia({ media });
      // Cards refit when a typeface arrives or the width changes, so give them
      // two seconds to settle before calling it a fault.
      let over = ['?'];
      for (let i = 0; over.length && i < 10; i++) {
        over = await pg.evaluate(() => [...document.querySelectorAll('[class*="_body_"]')].filter((x) => x.scrollHeight > x.clientHeight + 1).map((x) => `${x.scrollHeight} in ${x.clientHeight} at ${x.closest('[style*="--fit"]')?.style.getPropertyValue('--fit')}`));
        if (over.length) await pg.waitForTimeout(200);
      }
      if (over.length) bad('print', `${sc.id}: ${over.length} cards hold more words than fit (${media}: ${over.join(', ')})`);
    }
    await pg.emulateMedia({ media: 'screen' });
  }
  await done(ctx, pg, 'print');
}));
jobs.push(() => guard('quiet', async () => {
  const { ctx, pg } = await open(SETUPS[0]);
  let bytes = 0; const out = new Set(); const sizes = [];
  pg.on('request', (r) => { const u = new URL(r.url()); if (u.protocol.startsWith('http') && u.origin !== new URL(BASE).origin && !/plausible\.io|cloudflareinsights\.com/.test(u.host)) out.add(u.host); });
  pg.on('requestfinished', (r) => sizes.push(r.sizes().then((x) => { bytes += x.responseBodySize; }).catch(() => {})));
  await pg.goto(`${BASE}#/`, { waitUntil: 'networkidle' });
  await Promise.all(sizes);
  if (bytes > 600_000) bad('quiet', `the home page loads ${Math.round(bytes / 1000)} kB (budget 600)`);
  console.log(`home page weight: ${Math.round(bytes / 1000)} kB`);
  for (const u of Object.values(PAGES)) await pg.goto(BASE + u, { waitUntil: 'networkidle' });
  for (const h of out) bad('quiet', `a page contacts ${h}`);
  await done(ctx, pg, 'quiet');
}));

await pool(jobs, Number(process.env.AT_ONCE) || 6, (job) => job());
await b.close();
problems.sort().forEach((x) => console.log(x));
console.log(`Screens ${screens}, problems ${problems.length}`);
process.exitCode = problems.length ? 1 : 0;
