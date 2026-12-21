// Static pages — build-output test.
//
// scripts/build-static-pages.mjs is a third renderer of the scenario
// registry, same risk class as the app and the discussion cards: valid
// data, wrong fields, a blank or spoiling page, every other gate green.
// This test runs `vite build` for real and inspects dist/, because the
// script's output is what a non-JS crawler actually sees — nothing about
// it is exercised by the component tests in this suite.
//
// DECIDED 20 Sep (Ben): static scenario pages show the tell only. The
// negative assertions here (no consequence/reaction/debrief/recall text)
// are the enforcement of that decision, not a style preference — loosen
// them only if that decision changes.

import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it, expect, beforeAll } from 'vitest';
import sharp from 'sharp';
import { scenarios } from '../scenarios/index.js';
import { isoDuration, minutesWords } from '../engine/timing.js';
import { ROUNDS, RULE } from '../round/cases.js';

const DIST = join(process.cwd(), 'dist');
const read = (p) => readFileSync(join(DIST, p), 'utf8');

// Body content is written through the same HTML-entity escaping the app
// itself relies on (a literal " in source becomes &quot; in markup), so a
// raw-string match against unescaped scenario text is the wrong tool — it's
// what caused a false failure on home-algorithm-said-no's cold open, which
// contains a literal quote. Parse to text, the way a reader (or a search
// snippet) actually sees it, for every check that touches authored prose.
const textOf = (html) => {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent.replace(/\s+/g, ' ').trim();
};
const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

beforeAll(() => {
  rmSync(DIST, { recursive: true, force: true });
  // The real build, not a mock — this is the point of the test.
  execSync('npm run build', { stdio: 'pipe' });
}, 60_000);

describe('static pages (dist/, post-build)', () => {
  it('writes an index page for every scenario plus the /scenarios/ and /cards/ hubs', () => {
    expect(existsSync(join(DIST, 'scenarios', 'index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'cards', 'index.html'))).toBe(true);
    for (const s of scenarios) {
      expect(existsSync(join(DIST, 'scenarios', s.id, 'index.html')), s.id).toBe(true);
    }
  });

  it.each(scenarios.map((s) => [s.id, s]))('%s: page carries its title, cold open and tell', (_id, s) => {
    const html = read(`scenarios/${s.id}/index.html`);
    const text = textOf(html);
    expect(text).toContain(norm(s.title));
    expect(text).toContain(norm(s.coldOpen[0]));
    expect(text).toContain(norm(s.tell));
    expect(html).toContain(`/#/scenario/${s.id}`); // a real href, not prose — raw match is correct here
  });

  it.each(scenarios.map((s) => [s.id, s]))('%s: page never shows a consequence, reaction, debrief frame or recall note', (_id, s) => {
    const text = textOf(read(`scenarios/${s.id}/index.html`));
    const start = s.nodes[s.entry || 'start'];
    for (const choice of start.decision.choices) {
      expect(text, 'leaked a consequence').not.toContain(norm(choice.consequence));
    }
    for (const outcome of Object.values(s.outcomes)) {
      expect(text, 'leaked an outcome reaction').not.toContain(norm(outcome.reaction));
    }
    expect(text, 'leaked the debrief frame').not.toContain(norm(s.debrief.frame[0]));
    for (const opt of s.recall.options) {
      expect(text, 'leaked a recall note').not.toContain(norm(opt.note));
    }
  });

  it('scenarios index lists every scenario with working relative links', () => {
    const html = read('scenarios/index.html');
    const text = textOf(html);
    for (const s of scenarios) {
      expect(html).toContain(`/scenarios/${s.id}/`);
      expect(text).toContain(norm(s.shelfLine));
    }
  });

  it('sitemap.xml lists the root, both hubs, both rounds and every scenario page — nothing else', () => {
    const xml = read('sitemap.xml');
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toContain('https://app.airiskpractice.org/');
    expect(locs).toContain('https://app.airiskpractice.org/scenarios/');
    expect(locs).toContain('https://app.airiskpractice.org/cards/');
    for (const s of scenarios) {
      expect(locs).toContain(`https://app.airiskpractice.org/scenarios/${s.id}/`);
    }
    for (const id of Object.keys(ROUNDS)) expect(locs).toContain(`https://app.airiskpractice.org/round/${id}/`);
    expect(locs.length).toBe(3 + Object.keys(ROUNDS).length + scenarios.length);
    expect(xml).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  });

  it.each(Object.values(ROUNDS).map((r) => [r.id, r]))('/round/%s/: shows the first case, never an answer or the rule', (_id, r) => {
    const html = read(`round/${r.id}/index.html`);
    const text = textOf(html);
    expect(text).toContain(norm(r.cases[0].question));
    expect(html).toContain(`href="/#/round/${r.id}"`);
    expect(existsSync(join(DIST, 'og', 'round.jpg'))).toBe(true);
    for (const c of r.cases) for (const k of ['go', 'check']) expect(text).not.toContain(norm(c[k].reaction));
    expect(text).not.toContain(RULE);
  });

  // DECIDED 5 Oct: the play button comes straight after the cold open and
  // above the tell, so the answer never precedes the question for a human.
  it.each(scenarios.map((s) => [s.id, s]))('%s: play button sits above the tell and uses the scenario\'s own start line', (_id, s) => {
    const html = read(`scenarios/${s.id}/index.html`);
    const play = html.indexOf(`href="/#/scenario/${s.id}"`);
    const tell = html.indexOf('class="tell"');
    expect(play).toBeGreaterThan(-1);
    expect(play).toBeLessThan(tell);
    const after = html.slice(play, play + 200);
    expect(textOf(after.split('</a>')[0] + '</a>')).toContain(norm(s.begin));
  });

  it.each(scenarios.map((s) => [s.id, s]))('%s: title is the scenario title and fits a search result; share image is its own 1200x630 JPG', async (_id, s) => {
    const html = read(`scenarios/${s.id}/index.html`);
    const title = norm(new DOMParser().parseFromString(html, 'text/html').title);
    expect(title).toBe(norm(`${s.title} — AI Risk Practice`));
    expect(title.length).toBeLessThanOrEqual(65);
    expect(html).toContain(`content="https://app.airiskpractice.org/og/${s.id}.jpg"`);
    const meta = await sharp(join(DIST, 'og', `${s.id}.jpg`)).metadata();
    expect([meta.width, meta.height, meta.format]).toEqual([1200, 630, 'jpeg']);
  });

  it('hub rows go straight to play and keep a crawlable link to each static page', () => {
    const html = read('scenarios/index.html');
    for (const s of scenarios) {
      // Built through a helper: route-audit rightly flags literal
      // server-absolute hrefs in app source, and these are static-page paths.
      const link = (cls, url) => `class="${cls}" href="${url}"`;
      expect(html).toContain(link('play', `/#/scenario/${s.id}`));
      expect(html).toContain(link('about', `/scenarios/${s.id}/`));
    }
  });

  it('llms.txt lists every scenario with its static URL', () => {
    const txt = read('llms.txt');
    for (const s of scenarios) expect(txt).toContain(`https://app.airiskpractice.org/scenarios/${s.id}/`);
  });

  it('the SPA entry point has real content in #root, not an empty div', () => {
    const html = read('index.html');
    expect(html).not.toContain('<div id="root"></div>');
    expect(html).toContain('id="root"');
    const text = textOf(html);
    for (const s of scenarios) expect(text).toContain(norm(s.shelfLine));
  });

  it('the #root fallback keeps its <style> inside #root, so React removes it on mount', () => {
    const html = read('index.html');
    const rootStart = html.indexOf('<div id="root">');
    const styleAt = html.indexOf('<style>', rootStart);
    const bodyEnd = html.indexOf('</body>');
    expect(styleAt).toBeGreaterThan(rootStart);
    // The fallback's closing </div> comes after its <style>, not before it.
    const afterStyle = html.slice(html.indexOf('</style>', styleAt), bodyEnd);
    expect(afterStyle.trimStart().startsWith('</style></div>')).toBe(true);
  });

  it('index.html enables Plausible hash-based routing', () => {
    expect(read('index.html')).toMatch(/<script src="\/plausible-init\.js" data-hash-routing><\/script>/);
    expect(read('plausible-init.js')).toContain('hashBasedRouting: true');
  });

  it('every static page loads the same Plausible script as the SPA, without hash routing', () => {
    const src = read('index.html').match(/https:\/\/plausible\.io\/js\/[\w-]+\.js/)[0];
    const pages = ['scenarios/index.html', 'cards/index.html', ...scenarios.map((s) => `scenarios/${s.id}/index.html`)];
    for (const p of pages) {
      const html = read(p);
      expect(html, p).toContain(`src="${src}"`);
      expect(html, p).toContain('<script src="/plausible-init.js"></script>');
      expect(html, p).not.toContain('data-hash-routing');
    }
  });

  // Content Security Policy (scripts/lib/csp.mjs). A meta policy, because
  // GitHub Pages cannot set headers. It only protects if no page needs an
  // inline script, so that is checked too: JSON-LD is data and allowed.
  const allPages = () => ['index.html', 'scenarios/index.html', 'cards/index.html',
    ...scenarios.map((s) => `scenarios/${s.id}/index.html`)];
  it('every page carries the CSP, and scripts may only come from this site and Plausible', () => {
    for (const p of allPages()) {
      const html = read(p);
      const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
      expect(csp, p).toBeTruthy();
      const scriptSrc = csp.split(';').map((d) => d.trim()).find((d) => d.startsWith('script-src'));
      expect(scriptSrc, p).toBe("script-src 'self' https://plausible.io");
      expect(csp, p).toContain("object-src 'none'");
      expect(csp, p).toContain("connect-src 'self' https://plausible.io");
      // The policy must come before anything it governs.
      expect(html.indexOf('Content-Security-Policy'), p).toBeLessThan(html.search(/<script\b/i));
    }
  });

  it('no page has an inline script for the CSP to block', () => {
    for (const p of allPages()) {
      // Case-insensitive: <SCRIPT> runs just the same.
      const tags = read(p).match(/<script\b[^>]*>/gi) || [];
      const inline = tags.filter((t) => !/\ssrc=/i.test(t) && !/type=["']?application\/ld\+json/i.test(t));
      expect(inline, p).toEqual([]);
    }
  });

  it('share previews declare image size and alt text', () => {
    for (const p of allPages()) {
      const html = read(p);
      expect(html, p).toContain('<meta property="og:image:width" content="1200" />');
      expect(html, p).toContain('<meta property="og:image:height" content="630" />');
      expect(html, p).toMatch(/<meta property="og:image:alt" content="[^"]{10,}" \/>/);
    }
  });

  it('each scenario page asks its question, answers it with the tell, and says the same in FAQPage data', () => {
    for (const s of scenarios) {
      const html = read(`scenarios/${s.id}/index.html`);
      const shown = new DOMParser().parseFromString(html, 'text/html');
      expect(norm(shown.querySelector('h2.q')?.textContent), s.id).toBe(norm(s.question));
      expect(norm(shown.querySelector('h2.q + p.tell')?.textContent), s.id).toBe(norm(s.tell));
      const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
      const faq = graph.find((n) => n['@type'] === 'FAQPage');
      expect(faq.mainEntity[0].name).toBe(s.question);
      expect(faq.mainEntity[0].acceptedAnswer.text).toBe(s.tell);
    }
    const llms = read('llms.txt');
    for (const s of scenarios) expect(llms).toContain(`- ${s.question} ${s.tell}`);
  });

  it('scenario pages look like the app: same web fonts, and no decorative picture', () => {
    // They fell back to system fonts, so a shared link looked like a different
    // site from the app (18 Oct). The starter watercolours came out in the
    // design sprint (6 Dec): pictures in the app are the scenario's own objects.
    const link = /<link href="\/fonts\/fonts\.css" rel="stylesheet">/;
    expect(read('index.html')).toMatch(link);
    for (const s of scenarios) {
      const html = read(`scenarios/${s.id}/index.html`);
      expect(html, s.id).toMatch(link);
      expect(html, s.id).not.toContain('/scenes/');
    }
  });

  it('serves its own fonts, and no page asks Google for them', () => {
    // Google Fonts sent each visitor's IP address to Google (audit, 26 Nov).
    const css = read('fonts/fonts.css');
    for (const f of ['Schibsted Grotesk', 'Atkinson Hyperlegible Next', 'IBM Plex Mono']) {
      expect(css).toContain(`font-family: '${f}'`);
    }
    for (const [, file] of css.matchAll(/url\(([^)]+)\)/g)) {
      expect(file).not.toMatch(/^(https?:)?\/\//);
      expect(existsSync(join(DIST, 'fonts', file)), file).toBe(true);
    }
    const pages = ['index.html', ...scenarios.map((s) => `scenarios/${s.id}/index.html`)];
    for (const p of pages) {
      expect(read(p), p).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
    }
  });

  it('serves the IndexNow key file, containing its own key', () => {
    const files = readdirSync(DIST).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
    expect(files).toHaveLength(1);
    expect(read(files[0]).trim()).toBe(files[0].replace('.txt', ''));
  });

  it('each scenario page states a time and a LearningResource built from the content', () => {
    for (const s of scenarios) {
      const html = read(`scenarios/${s.id}/index.html`);
      const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
      const ld = graph.find((n) => n['@type'] === 'LearningResource');
      expect(ld, s.id).toBeTruthy();
      expect(ld.name).toBe(s.title);
      expect(ld.timeRequired).toBe(isoDuration(s));
      expect(ld.isAccessibleForFree).toBe(true);
      expect(textOf(html)).toContain(minutesWords(s).replace(/^a/, 'A'));
    }
  });

  it('index.html and every scenario page declare a canonical URL', () => {
    expect(read('index.html')).toContain('rel="canonical" href="https://app.airiskpractice.org/"');
    for (const s of scenarios) {
      expect(read(`scenarios/${s.id}/index.html`)).toContain(
        `rel="canonical" href="https://app.airiskpractice.org/scenarios/${s.id}/"`
      );
    }
  });

  it('carries no personal name anywhere in the built output', () => {
    for (const s of scenarios) {
      expect(textOf(read(`scenarios/${s.id}/index.html`))).not.toMatch(/Gowland/);
    }
    expect(textOf(read('index.html'))).not.toMatch(/Gowland/);
    expect(textOf(read('cards/index.html'))).not.toMatch(/Gowland/);
  });
});
