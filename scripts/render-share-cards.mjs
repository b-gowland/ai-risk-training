#!/usr/bin/env node
// render-share-cards.mjs: write public/og/<id>.jpg, one link-preview card per
// scenario (1200×630), in the brand fonts and colours.
//
// A card shows the door, the scenario's title and hook, and how long it
// takes: the same words as the page it links to. It replaced crops of the
// starter watercolours (design sprint, 6 Dec 2026). Run it after changing a
// title, hook or the brand look, and commit what it writes:
//
//   npm run build && npm run share-cards && npm run build
//
// Needs Playwright with Chromium (not a project dependency; see render-og.mjs
// for PLAYWRIGHT_MODULE). The fonts come from dist/fonts, so build first.

import { mkdirSync, existsSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { scenarios } from '../src/scenarios/index.js';
import { minutesWords } from '../src/engine/timing.js';
import { ROUNDS, TITLE as ROUND_TITLE, roundMinutesWords } from '../src/round/cases.js';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const OUT = join(ROOT, 'public', 'og');
if (!existsSync(join(DIST, 'fonts', 'fonts.css'))) {
  console.error('No dist/fonts. Run `npm run build` first.');
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });

const mod = process.env.PLAYWRIGHT_MODULE;
const pw = await import(mod ? pathToFileURL(mod).href : 'playwright');
const chromium = pw.chromium ?? pw.default.chromium;

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ICON = {
  home: '<svg viewBox="0 0 64 64" width="64" height="64"><rect x="20" y="8" width="24" height="48" rx="4" fill="none" stroke="#14161a" stroke-width="2.5"/><path d="M28 49h8" stroke="#14161a" stroke-width="2.5" stroke-linecap="round"/><circle cx="32" cy="24" r="5" fill="none" stroke="#14161a" stroke-width="2.5"/><path d="M10 22c-3 6-3 14 0 20M15 26c-1.5 3.5-1.5 8.5 0 12M54 22c3 6 3 14 0 20M49 26c1.5 3.5 1.5 8.5 0 12" fill="none" stroke="#14161a" stroke-width="2.5" stroke-linecap="round"/></svg>',
  work: '<svg viewBox="0 0 64 64" width="64" height="64"><path d="M16 6h24l10 10v42H16z" fill="none" stroke="#14161a" stroke-width="2.5" stroke-linejoin="round"/><path d="M40 6v10h10" fill="none" stroke="#14161a" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 26h22M22 33h22M22 40h14" stroke="#14161a" stroke-width="2.5"/><path d="M22 47h18" stroke="#ffe14d" stroke-width="5"/></svg>',
};

const html = (s) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="fonts/fonts.css">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#f5f5f3;font-family:'Atkinson Hyperlegible Next',sans-serif;color:#14161a;display:flex;flex-direction:column}
.bar{height:88px;background:#14161a;color:#fff;border-bottom:6px solid #ffe14d;display:flex;align-items:center;padding:0 56px;gap:16px;font:700 34px 'Schibsted Grotesk',sans-serif}
.sheet{flex:1;margin:36px 56px 44px;background:#fff;border:2px solid #dddfe2;border-top:8px solid #14161a;border-radius:4px;padding:36px 44px;display:flex;flex-direction:column}
.door{display:flex;align-items:center;gap:14px;font-weight:700;font-size:28px;color:#3c4048;margin-bottom:14px}
h1{font:700 60px/1.08 'Schibsted Grotesk',sans-serif;letter-spacing:-.01em;margin-bottom:18px}
p{font-size:30px;line-height:1.35;color:#3c4048;max-width:1000px}
.foot{margin-top:auto;display:flex;justify-content:space-between;font-size:24px;color:#5d626b;font-weight:600}
</style></head><body>
<div class="bar"><svg width="34" height="34" viewBox="0 0 22 22"><rect x="2" y="2" width="18" height="18" rx="2" fill="none" stroke="#fff" stroke-width="2"/><path d="M6 8h10M6 12h10" stroke="#fff" stroke-width="2"/><path d="M6 16h6" stroke="#ffe14d" stroke-width="2.5"/></svg>AI Risk Practice</div>
<div class="sheet">
<div class="door">${s.door ? `${ICON[s.door]}${s.door === 'home' ? 'At home' : 'At work'}` : 'Five quick ones'}</div>
<h1>${esc(s.title)}</h1>
<p>${esc(s.hook || s.shelfLine)}</p>
<div class="foot"><span>Free practice, ${esc(s.time ?? minutesWords(s))}</span><span>app.airiskpractice.org</span></div>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
// The quick round's card, used by /round/a/ and /round/b/.
const roundCard = {
  id: 'round', title: ROUND_TITLE, time: roundMinutesWords(ROUNDS.a),
  hook: 'A message from your son, a text from your bank, a tidied-up email. Some are fine to act on and some need a check.',
};
for (const s of [roundCard, ...scenarios]) {
  const file = join(DIST, `share-card-${s.id}.html`);
  writeFileSync(file, html(s));
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  const ok = await page.evaluate(() => document.fonts.check("700 60px 'Schibsted Grotesk'") && document.fonts.check("30px 'Atkinson Hyperlegible Next'"));
  if (!ok) { console.error(`${s.id}: brand fonts did not load; not writing a fallback-font card.`); process.exit(1); }
  const fits = await page.evaluate(() => document.querySelector('.sheet').scrollHeight <= document.querySelector('.sheet').clientHeight + 1);
  if (!fits) { console.error(`${s.id}: title and hook overflow the card. Shorten them or adjust the layout.`); process.exit(1); }
  const png = await page.screenshot();
  await sharp(png).jpeg({ quality: 85, mozjpeg: true }).toFile(join(OUT, `${s.id}.jpg`));
  rmSync(file);
  console.log(`wrote public/og/${s.id}.jpg`);
}
await browser.close();
