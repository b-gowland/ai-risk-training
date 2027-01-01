#!/usr/bin/env node
// render-og.mjs — regenerate public/og.png, the homepage's share image.
//
// It is a screenshot of the real homepage from the real build, at the
// 1200×630 size link previews use, in the site's own fonts and colours. Run
// it after a change to the homepage or the featured pair, so a LinkedIn or
// Slack preview shows what the site actually says. The image used to be a
// one-off capture that nobody could reproduce.
//
//   npm run build && npm run og
//
// Needs Playwright with Chromium (not a project dependency: install it
// with `npx playwright install chromium`, or point PLAYWRIGHT_MODULE at an
// existing install, and PW_CHROMIUM at a browser). Behind a proxy, set HTTPS_PROXY; if the proxy
// re-signs TLS, also set OG_IGNORE_TLS=1. The script refuses to write the
// image if the web fonts did not load, rather than saving a fallback-font
// screenshot over the real one.

import { preview } from 'vite';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = process.cwd();
const OUT = join(ROOT, 'public', 'og.png');
const WIDTH = 1200, HEIGHT = 630;
// Captured a little larger than the picture, so the headline, the whole message
// and both answers fit.
const SCALE = 1.14;

if (!existsSync(join(ROOT, 'dist', 'index.html'))) {
  console.error('No dist/. Run `npm run build` first.');
  process.exit(1);
}

const mod = process.env.PLAYWRIGHT_MODULE;
const pw = await import(mod ? pathToFileURL(mod).href : 'playwright');
const chromium = pw.chromium ?? pw.default.chromium;

const server = await preview({ preview: { port: 4179, strictPort: true }, logLevel: 'error' });
const url = server.resolvedUrls.local[0];
// Behind a proxy, send only https (the fonts) through it: the preview server
// is plain http on loopback, which Playwright's own proxy option would route
// through the proxy too.
const browser = await chromium.launch({
  ...(process.env.PW_CHROMIUM && { executablePath: process.env.PW_CHROMIUM }),
  ...(process.env.HTTPS_PROXY && { args: [`--proxy-server=https=${new URL(process.env.HTTPS_PROXY).host}`] }),
});
try {
  const page = await browser.newPage({
    viewport: { width: Math.round(WIDTH * SCALE), height: Math.round(HEIGHT * SCALE) },
    deviceScaleFactor: 1,
    ignoreHTTPSErrors: process.env.OG_IGNORE_TLS === '1',
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900); // the messages finish arriving
  // A font that was never declared also "checks" true, so look for faces
  // that actually loaded, and for the homepage itself.
  const loaded = await page.evaluate(() => [...document.fonts]
    .filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, '')));
  const missing = ['Gabarito', 'Atkinson Hyperlegible Next'].filter((f) => !loaded.includes(f));
  const isHome = await page.locator('a[href="#/scenario/home-voice-clone"], a[href*="/scenario/"]').count();
  if (!isHome) {
    console.error(`${url} did not serve the homepage. Not overwriting ${OUT}.`);
    process.exitCode = 1;
  } else if (missing.length) {
    console.error(`Web fonts did not load (${missing.join(', ')}). Not overwriting ${OUT}.`);
    process.exitCode = 1;
  } else {
    const png = await page.screenshot();
    await sharp(png).resize(WIDTH, HEIGHT).png({ compressionLevel: 9 }).toFile(OUT);
    console.log(`Wrote ${OUT} (${WIDTH}×${HEIGHT}) from ${url}`);
  }
} finally {
  await browser.close();
  await new Promise((r) => server.httpServer.close(r));
}
