#!/usr/bin/env node
// render-share-cards.mjs: write public/og/<id>.jpg, one link-preview card per
// scenario (1200×630), in the brand fonts and colours.
//
// A card shows the story's drawing, title and hook, and how long it takes: the
// same words as the page it links to. Run it after changing a title, a hook, a
// drawing or the look, and commit what it writes:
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
import { sceneSvg } from '../src/scenes/scenes.js';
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
const FIELD = { home: '#f58a70', work: '#ffcf52' };
// The round's card has no story drawing, so it shows the first message.
const bubble = `<div class="msg"><b>${esc(ROUNDS.a.cases[0].from)}</b>${ROUNDS.a.cases[0].lines.map((l) => `<span>${esc(l)}</span>`).join('')}</div>`;

const html = (s) => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="fonts/fonts.css">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:${FIELD[s.door] ?? '#ff9ec4'};font-family:'Atkinson Hyperlegible Next',sans-serif;color:#2b0a3d;display:flex;flex-direction:column;padding:36px 56px}
.bar{display:flex;align-items:center;gap:16px;font:800 34px Gabarito,sans-serif}
.sheet{flex:1;min-height:0;display:grid;grid-template-columns:1fr 440px;gap:48px;align-items:center}
h1{font:900 68px/1 Gabarito,sans-serif;letter-spacing:-.025em;margin-bottom:22px;text-wrap:balance}
p{font-size:31px;line-height:1.32}
.scene{display:block;width:440px;height:auto;border-radius:32px}
.msg{background:#fff;border:12px solid #2b0a3d;border-radius:44px;padding:22px;display:grid;gap:9px;font-size:24px;line-height:1.3}
.msg span{background:#f1ecf5;border-radius:6px 20px 20px 20px;padding:9px 14px}
.foot{display:flex;justify-content:space-between;font-size:27px;font-weight:700}
</style></head><body>
<div class="bar"><svg width="44" height="44" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#2b0a3d"/><path fill="#fff" d="M10 6h12a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-5l-6 5v-5h-1a5 5 0 0 1-5-5v-7a5 5 0 0 1 5-5z"/><path fill="none" stroke="#2b0a3d" stroke-width="2.4" stroke-linecap="round" d="M13.2 12.2a2.9 2.9 0 1 1 4.1 2.6c-.9.4-1.3.9-1.3 1.7"/><circle cx="16" cy="19.6" r="1.5" fill="#2b0a3d"/></svg>AI Risk Practice</div>
<div class="sheet"><div><h1>${esc(s.title)}</h1><p>${esc(s.hook || s.shelfLine)}</p></div>${s.door ? sceneSvg(s.id, 'class="scene"') : bubble}</div>
<div class="foot"><span>Free practice, ${esc(s.time ?? minutesWords(s))}</span><span>app.airiskpractice.org</span></div>
</body></html>`;

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
// The quick round's card, used by /round/a/ and /round/b/.
const roundCard = {
  id: 'round', title: ROUND_TITLE, time: roundMinutesWords(ROUNDS.a),
  hook: 'Five messages and AI answers. Some are traps and some are fine.',
};
for (const s of [roundCard, ...scenarios]) {
  const file = join(DIST, `share-card-${s.id}.html`);
  writeFileSync(file, html(s));
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  const ok = await page.evaluate(() => document.fonts.check("900 68px Gabarito") && document.fonts.check("30px 'Atkinson Hyperlegible Next'"));
  if (!ok) { console.error(`${s.id}: brand fonts did not load; not writing a fallback-font card.`); process.exit(1); }
  const fits = await page.evaluate(() => document.querySelector('.sheet').scrollHeight <= document.querySelector('.sheet').clientHeight + 1);
  if (!fits) { console.error(`${s.id}: title and hook overflow the card. Shorten them or adjust the layout.`); process.exit(1); }
  const png = await page.screenshot();
  await sharp(png).jpeg({ quality: 85, mozjpeg: true }).toFile(join(OUT, `${s.id}.jpg`));
  rmSync(file);
  console.log(`wrote public/og/${s.id}.jpg`);
}
await browser.close();
