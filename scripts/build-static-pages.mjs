#!/usr/bin/env node
/**
 * build-static-pages.mjs — SEO/AIO item 10.
 *
 * The app is a client-rendered HashRouter SPA: a crawler that doesn't run
 * JavaScript sees an empty <div id="root">. Rather than migrate the router
 * (rejected 20 Sep — it breaks 32 KB deep links, cached share URLs, and the
 * retired-route redirects), this script writes plain, real-path HTML pages
 * into dist/ after `vite build`, generated from the live scenario registry
 * so they cannot drift from the app:
 *
 *   dist/scenarios/index.html        — both doors, all eleven, with links
 *   dist/scenarios/<id>/index.html   — one per scenario (× 9)
 *   dist/cards/index.html            — what the discussion cards are
 *   dist/sitemap.xml                 — replaces vite-plugin-sitemap's
 *                                       one-URL sitemap
 *
 * It also fills the empty #root in dist/index.html with the same eleven links,
 * so the SPA's actual entry point isn't blank either. createRoot() replaces
 * this markup on mount; it is a crawler fallback, not a hydration target.
 *
 * DECIDED 20 Sep (Ben): static scenario pages show the tell only. They never
 * show consequences, the debrief frame, or recall notes — those are the
 * app's own content and stay behind play. cards.test.jsx-style assertions
 * for this live in src/__tests__/static-pages.test.js and check the built
 * output directly, since this script runs after the app's own test suite.
 */

import { createServer } from 'vite';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { CSP_META } from './lib/csp.mjs';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const SITE = 'https://app.airiskpractice.org';

if (!existsSync(DIST)) {
  console.error('dist/ not found — run `vite build` before this script.');
  process.exit(1);
}

// Static pages are real landing pages (shared links point at /scenarios/ and
// /cards/), so they need the same analytics as the SPA. Read the Plausible
// script URL from the built index.html rather than hard-coding the site ID
// twice. Real paths here, so a plain init() with no hash routing.
const PLAUSIBLE_SRC = (readFileSync(join(DIST, 'index.html'), 'utf8')
  .match(/https:\/\/plausible\.io\/js\/[\w-]+\.js/) || [])[0];
if (!PLAUSIBLE_SRC) {
  console.error('dist/index.html: no Plausible script URL found. Static pages would ship untracked. Aborting.');
  process.exit(1);
}
const PLAUSIBLE = `<script async src="${PLAUSIBLE_SRC}"></script>
<script src="/plausible-init.js"></script>`;

// Load the live registry through Vite so `import.meta.glob` in
// scenarios/index.js resolves as it does in the real app. A plain `node
// --import` of that file throws — this is not optional plumbing.
const server = await createServer({
  configFile: false,
  root: ROOT,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});
const { scenarios } = await server.ssrLoadModule('/src/scenarios/index.js');
// Times come from the content (src/engine/timing.js), never typed in.
const { minutesWords, minutesShort, isoDuration, spell } = await server.ssrLoadModule('/src/engine/timing.js');
const { sceneSvg } = await server.ssrLoadModule('/src/scenes/scenes.js');
const { ROUNDS, TITLE: ROUND_TITLE, RULE: ROUND_RULE, roundMinutes, roundMinutesWords } = await server.ssrLoadModule('/src/round/cases.js');
await server.close();

const DOOR = { home: 'At home', work: 'At work' };
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ── Shared chrome ────────────────────────────────────────────────────
// Minimal and inline. Values follow src/tokens.css; they are written out here
// so these pages carry no build-hash CSS dependency that an unrelated asset
// rename could break.
const STYLE = `
:root{--ink:#2b0a3d;--ink-2:#4d3560;--muted:#5f4a70;--rule:#e5dbec;--sky:#bfe6f8;--focus:#1236a8;
--display:Gabarito,'Trebuchet MS',Arial,sans-serif;
--body:'Atkinson Hyperlegible Next',-apple-system,'Segoe UI',Roboto,sans-serif}
*{box-sizing:border-box}
body{margin:0;background:#fff linear-gradient(var(--sky),#fff 24rem) no-repeat;color:var(--ink);font-family:var(--body);
font-size:1.0625rem;line-height:1.55;-webkit-font-smoothing:antialiased}
a{color:var(--ink);text-underline-offset:3px}
:focus-visible{outline:3px solid var(--focus);outline-offset:3px}
header.bar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0 1rem;
max-width:72rem;margin:0 auto;padding:.5rem 1.5rem;min-height:60px}
header.bar a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:48px;text-decoration:none;
font-family:var(--display);font-weight:800;font-size:1.1875rem}
header.bar nav{display:flex;align-items:center;gap:1.25rem}
header.bar nav a{font-family:var(--body);font-weight:600;font-size:1rem}
main{max-width:46rem;margin:0 auto;padding:1.5rem 1.5rem 2rem}
main.wide{max-width:72rem}
h1{font-family:var(--display);font-weight:900;font-size:clamp(2.25rem,6vw,3.5rem);line-height:1.02;
letter-spacing:-.025em;margin:0 0 1rem;text-wrap:balance}
h2{font-family:var(--display);font-weight:800;font-size:1.625rem;line-height:1.15;margin:2.25rem 0 .75rem}
p{line-height:1.6;margin:0 0 1rem;max-width:40rem}
.scene{display:block;width:min(22rem,100%);height:auto;border-radius:18px;margin:0 0 1.5rem}
.field{border-radius:26px;padding:1.5rem 1.5rem .5rem;margin:0 0 1.5rem}
.field.home{background:#f58a70}.field.work{background:#ffcf52}
.tell{font-family:var(--display);font-size:1.375rem;line-height:1.35;font-weight:700;
padding:1.25rem 1.5rem;background:#ffd84a;border-radius:20px;margin:1rem 0 1.5rem}
h2.q{font-size:1.375rem;margin:2rem 0 .5rem}
.meta{font-weight:700;margin:0 0 .25rem}
.actions{display:flex;flex-wrap:wrap;gap:.75rem;margin:1.5rem 0}
.btn{display:inline-flex;align-items:center;min-height:52px;font-family:var(--display);font-weight:700;font-size:1.125rem;
padding:.5rem 1.5rem;text-decoration:none;border:2px solid var(--ink);border-radius:18px;color:var(--ink);background:#fff}
.btn.primary{background:var(--ink);color:#fff}
.rows{list-style:none;margin:0;padding:0}
.rows li{border-bottom:1px solid var(--rule);padding:.6rem 0}
.rows a.play{display:flex;justify-content:space-between;align-items:baseline;gap:1rem;min-height:44px;
padding-top:.3rem;text-decoration:none;font-weight:700}
.rows a.play:hover span:first-child{text-decoration:underline}
.rows .go{flex-shrink:0;font-weight:600;color:var(--ink-2);white-space:nowrap}
.rows a.about{display:inline-flex;align-items:center;min-height:44px;color:var(--ink-2)}
p.door{font-weight:700;margin:0 0 .5rem}
.coldOpen p{font-size:1.25rem;line-height:1.5;margin:0 0 .75rem}
footer{background:var(--ink);color:#fff;margin-top:3rem;padding:1.75rem 1.5rem 2.5rem;--focus:#ffd84a}
footer p{max-width:69rem;margin:0 auto}
footer a{color:#fff;display:inline-flex;align-items:center;min-height:44px}
`.trim();

// Structured data is generated from the scenario registry. If a field it
// relies on comes back empty, the page would ship a LearningResource with
// no name or time, which search engines ignore or misreport: fail instead.
const REQUIRED_LD = {
  LearningResource: ['name', 'description', 'url', 'timeRequired', 'inLanguage', 'isAccessibleForFree', 'license'],
  ItemList: ['itemListElement'],
  CreativeWork: ['name', 'description', 'license'],
  WebSite: ['name', 'url'],
  Organization: ['name', 'url'],
  FAQPage: ['mainEntity'],
};
function checkLd(where, ld) {
  for (const node of ld['@graph'] || [ld]) {
    for (const f of REQUIRED_LD[node['@type']] || []) {
      const v = node[f];
      if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) {
        console.error(`${where}: ${node['@type']} has no '${f}'. Aborting rather than shipping incomplete structured data.`);
        process.exit(1);
      }
    }
    if (node['@type'] === 'FAQPage' && !node.mainEntity.every((q) => q.name?.endsWith('?') && q.acceptedAnswer?.text)) {
      console.error(`${where}: FAQPage question without a question mark or an answer. Aborting.`);
      process.exit(1);
    }
    if (node['@type'] === 'LearningResource' && !/^PT\d+M$/.test(node.timeRequired)) {
      console.error(`${where}: timeRequired '${node.timeRequired}' is not an ISO 8601 duration. Aborting.`);
      process.exit(1);
    }
  }
  return JSON.stringify(ld);
}

// The same web fonts as the app (index.html). Without them the static pages
// fell back to system fonts and looked like a different site (18 Oct). They
// are served from this site (public/fonts), not Google Fonts (26 Nov).
const FONTS = `<link href="/fonts/fonts.css" rel="stylesheet">`;

const OG_ALT = 'AI Risk Practice: Would you act on this? A voice message on a phone, from someone who sounds like your son, asks for $400.';
const HEAD = ({ title, description, canonical, jsonLd, image = `${SITE}/og.png`, imageAlt = OG_ALT }) => `<meta charset="UTF-8" />
${CSP_META}
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="canonical" href="${canonical}" />
<meta property="og:type" content="website" />
<meta property="og:url" content="${canonical}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:image" content="${image}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${esc(imageAlt)}" />
<meta property="og:site_name" content="AI Risk Practice" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(description)}" />
<meta name="twitter:image" content="${image}" />
<meta name="twitter:image:alt" content="${esc(imageAlt)}" />
<script type="application/ld+json">${checkLd(canonical, jsonLd)}</script>
${PLAUSIBLE}
${FONTS}
<style>${STYLE}</style>`;

const CHROME_HEAD = `<header class="bar"><a href="/">AI Risk Practice</a><nav aria-label="Site"><a href="/cards/">Printable cards</a><a href="/#/about">About</a></nav></header>`;
const CHROME_FOOT = `<footer><p>
AI Risk Practice. Not legal or security advice.
<a href="https://github.com/b-gowland/ai-risk-training">Source code</a></p></footer>`;

const page = ({ head, body }) => `<!doctype html>
<html lang="en">
<head>
${head}
</head>
<body>
${CHROME_HEAD}
${body}
${CHROME_FOOT}
</body>
</html>
`;

// ── /scenarios/ ──────────────────────────────────────────────────────

function scenarioRows(door) {
  return scenarios
    .filter((s) => s.door === door)
    .map(
      // Rows go straight to play: the hub was a two-hop path to the first
      // decision (5 Oct). The quiet "about" link keeps the static page one
      // tap away and crawlable from here.
      (s) => `<li><a class="play" href="/#/scenario/${s.id}"><span>${esc(s.shelfLine)}</span>
<span class="go">${minutesShort(s)}</span></a>
<a class="about" href="/scenarios/${s.id}/">About this one</a></li>`
    )
    .join('\n');
}

const scenariosIndexHtml = page({
  head: HEAD({
    title: `All ${spell(scenarios.length)} stories — AI Risk Practice`,
    description:
      `${cap(spell(scenarios.length))} short stories about AI going wrong, at home and at work. You make the choices. Free, no login, nothing to install.`,
    canonical: `${SITE}/scenarios/`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: scenarios.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE}/scenarios/${s.id}/`,
        name: s.title,
      })),
    },
  }),
  body: `<main class="wide">
<h1>All ${spell(scenarios.length)} stories</h1>
<p>Short stories about AI going wrong, at home and at work. You decide
with incomplete information, then see what follows. Nothing is scored. Pick whichever one
sounds most like your week.</p>
<h2>At home</h2>
<ul class="rows">${scenarioRows('home')}</ul>
<h2>At work</h2>
<ul class="rows">${scenarioRows('work')}</ul>
<div class="actions"><a class="btn" href="/cards/">Discussion cards for a group</a></div>
</main>`,
});

mkdirSync(join(DIST, 'scenarios'), { recursive: true });
writeFileSync(join(DIST, 'scenarios', 'index.html'), scenariosIndexHtml);

// ── Per-scenario share images ────────────────────────────────────────
// Link previews on Reddit, LinkedIn, Slack and email are mostly the image.
// Each scenario has its own 1200×630 JPG (WebP previews are unreliable on
// LinkedIn): a card with the door, the title and the hook, in the brand
// type, rendered by `npm run share-cards` into public/og/ and committed, as
// og.png is. A missing card fails the build rather than shipping a broken
// preview.

for (const s of scenarios) {
  if (!existsSync(join(DIST, 'og', `${s.id}.jpg`))) {
    console.error(`${s.id}: public/og/${s.id}.jpg is missing. Run \`npm run build && npm run share-cards\`, then build again. Aborting rather than shipping a broken share preview.`);
    process.exit(1);
  }
}

// ── /scenarios/<id>/ ─────────────────────────────────────────────────
// Tell only (Ben, 20 Sep) — never consequences, debrief frame, or recall.

for (const s of scenarios) {
  const canWhat = `<p><span class="meta">What you can do</span><br>${esc(s.authority)}</p>`;
  const standing = s.standing ? `<p><span class="meta">You are</span><br>${esc(s.standing)}</p>` : '';

  const body = `<main>
<div class="field ${s.door}"><p class="door">${DOOR[s.door]}</p>
<h1>${esc(s.title)}</h1>
${sceneSvg(s.id, 'class="scene" width="240" height="180"')}</div>
<div class="coldOpen">${s.coldOpen.map((t) => `<p>${esc(t)}</p>`).join('\n')}</div>
<div class="actions">
<a class="btn primary" href="/#/scenario/${s.id}">${esc(s.begin || 'Start')}</a>
</div>
<p class="meta">${cap(minutesWords(s))}, no login, nothing scored</p>
${standing}
${canWhat}
<h2 class="q">${esc(s.question)}</h2>
<p class="tell">${esc(s.tell)}</p>
<div class="actions">
<a class="btn" href="/cards/?s=${s.id}">Print discussion cards</a>
<a class="btn" href="/#/about">Where to go next</a>
</div>
</main>`;

  const html = page({
    head: HEAD({
      // The scenario's title, which is situation phrasing (what a worried
      // person types), never a risk name, so the Setup rule still holds. The
      // hook goes in the description: in the title it ran to 164 characters,
      // and search results cut titles at about 60 (Gemini review, 7 Dec 2026).
      title: `${s.title} — AI Risk Practice`,
      description: `${s.shelfLine} A free practice scenario, ${minutesWords(s)}, no login.`,
      canonical: `${SITE}/scenarios/${s.id}/`,
      image: `${SITE}/og/${s.id}.jpg`,
      imageAlt: `A card from AI Risk Practice reading "${s.title}" and "${(s.hook || s.shelfLine).replace(/\.$/, '')}"`,
      jsonLd: { '@context': 'https://schema.org', '@graph': [{
        '@type': 'LearningResource',
        name: s.title,
        description: s.shelfLine,
        url: `${SITE}/scenarios/${s.id}/`,
        isAccessibleForFree: true,
        inLanguage: 'en',
        learningResourceType: 'Interactive scenario',
        educationalLevel: 'Beginner',
        timeRequired: isoDuration(s),
        license: 'https://creativecommons.org/licenses/by/4.0/',
        publisher: { '@type': 'Organization', name: 'AI Risk Practice', url: SITE },
      }, {
        // The same question and answer the page shows (h2.q and p.tell), so
        // the data and the visible text cannot drift apart.
        '@type': 'FAQPage',
        mainEntity: [{
          '@type': 'Question',
          name: s.question,
          acceptedAnswer: { '@type': 'Answer', text: s.tell },
        }],
      }] },
    }),
    body,
  });

  const dir = join(DIST, 'scenarios', s.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
}

// ── /round/a/ and /round/b/ ──────────────────────────────────────────
// The page a challenge link or a reminder opens, with its own preview. It
// shows the first case and its two choices, never what follows either.

if (!existsSync(join(DIST, 'og', 'round.jpg'))) {
  console.error('public/og/round.jpg is missing. Run `npm run build && npm run share-cards`, then build again.');
  process.exit(1);
}
for (const r of Object.values(ROUNDS)) {
  const c = r.cases[0];
  const description = `Five quick messages and AI answers, some of them fine. Free, ${roundMinutesWords(r)}, no login.`;
  const dir = join(DIST, 'round', r.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page({
    head: HEAD({
      title: `${ROUND_TITLE} Five quick AI and scam calls${r.id === 'b' ? ', set two' : ''} — AI Risk Practice`,
      description,
      canonical: `${SITE}/round/${r.id}/`,
      image: `${SITE}/og/round.jpg`,
      imageAlt: `A card from AI Risk Practice reading "${ROUND_TITLE}"`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: ROUND_TITLE,
        description,
        url: `${SITE}/round/${r.id}/`,
        isAccessibleForFree: true,
        inLanguage: 'en',
        learningResourceType: 'Quiz',
        educationalLevel: 'Beginner',
        timeRequired: `PT${roundMinutes(r)}M`,
        license: 'https://creativecommons.org/licenses/by/4.0/',
        publisher: { '@type': 'Organization', name: 'AI Risk Practice', url: SITE },
      },
    }),
    body: `<main>
<h1>${ROUND_TITLE}</h1>
<p>Five quick messages and AI answers. Some are fine to act on and some need a check first. Can you tell which?</p>
<h2>The first one</h2>
<p class="meta">${esc(c.kind)}, ${esc(c.from)}</p>
<div class="coldOpen">${c.lines.map((l) => `<p>${esc(l)}</p>`).join('\n')}</div>
<p>${esc(c.question)}</p>
<div class="actions"><a class="btn primary" href="/#/round/${r.id}">Play the five</a></div>
<p class="meta">${cap(roundMinutesWords(r))}, no login</p>
<div class="actions"><a class="btn" href="/scenarios/">See all the stories</a></div>
</main>`,
  }));
}

// ── /cards/ ──────────────────────────────────────────────────────────

const cardsHtml = page({
  head: HEAD({
    title: 'Discussion cards — AI Risk Practice',
    description:
      'Every story also comes as eight printable cards for a table of three to six people, at work, in a class, or at a community session.',
    canonical: `${SITE}/cards/`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: 'AI Risk Practice discussion cards',
      description: 'Printable discussion cards for facilitated group sessions.',
      isAccessibleForFree: true,
      license: 'https://creativecommons.org/licenses/by/4.0/',
      publisher: { '@type': 'Organization', name: 'AI Risk Practice', url: SITE },
    },
  }),
  body: `<main>
<h1>Discussion cards</h1>
<p>Every story also comes as eight printable cards, for a table of three to six people
at work, in a class or at a community session. The group reads the situation, looks at the
evidence, and everyone makes the call privately before anyone argues. Then the face-down
cards come over.</p>
<h2>Running a table</h2>
<p>About twenty-five minutes per scenario. The facilitator does not need to know the
answer. The cards carry the reasoning. Deal the deck in order; cards 4, 5 and 7 stay face
down until the group has answered the card before them. Everyone chooses privately on
card 3 before anyone discusses it.</p>
<p>Print single-sided on A4, at actual size, and cut along the dashed lines. Two sheets per
scenario, plus one facilitator sheet at the end of every print job.</p>
<div class="actions"><a class="btn primary" href="/#/cards">Open the printable cards</a></div>
</main>`,
});

mkdirSync(join(DIST, 'cards'), { recursive: true });
writeFileSync(join(DIST, 'cards', 'index.html'), cardsHtml);

// ── sitemap.xml — replaces vite-plugin-sitemap's single-URL output ────
// lastmod is the deploying commit's date: honest for a site where every page
// is generated from the same registry in the same build.

let LASTMOD;
try {
  LASTMOD = execSync('git log -1 --format=%cs', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
} catch { /* no git (e.g. a tarball build) */ }
if (!/^\d{4}-\d{2}-\d{2}$/.test(LASTMOD || '')) LASTMOD = new Date().toISOString().slice(0, 10);

const urls = [
  '/',
  ...Object.keys(ROUNDS).map((id) => `/round/${id}/`),
  '/scenarios/',
  ...scenarios.map((s) => `/scenarios/${s.id}/`),
  '/cards/',
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${LASTMOD}</lastmod></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(DIST, 'sitemap.xml'), sitemap);

// ── llms.txt — a plain map for AI tools. Cheap bet, weak evidence (5 Oct) ──

const llms = `# AI Risk Practice

> Free, open-source practice scenarios about AI going wrong, at home and at work. You decide with incomplete information, then see what follows and how someone experienced would read it. No login, nothing scored. Code Apache 2.0, content CC BY 4.0.

## Five quick ones

${Object.values(ROUNDS).map((r) => `- [${ROUND_TITLE} Set ${r.id === 'a' ? 'one' : 'two'}](${SITE}/round/${r.id}/): five messages and AI answers; decide which are fine and which need a check first (${roundMinutesWords(r)})`).join('\n')}

The rule it teaches: ${ROUND_RULE}

## Scenarios

${scenarios.map((s) => `- [${s.title}](${SITE}/scenarios/${s.id}/): ${s.shelfLine} (${DOOR[s.door].toLowerCase()}, ${minutesWords(s)})`).join('\n')}

## Questions these answer

${scenarios.map((s) => `- ${s.question} ${s.tell} ([${s.title}](${SITE}/scenarios/${s.id}/))`).join('\n')}

## Also

- [All scenarios](${SITE}/scenarios/): the full list
- [Discussion cards](${SITE}/cards/): printable cards for a group of three to six
- [About](${SITE}/#/about): what this is for, and where to go to learn more
- [Source](https://github.com/b-gowland/ai-risk-training)
`;
writeFileSync(join(DIST, 'llms.txt'), llms);

// ── Fill the empty #root fallback in dist/index.html ───────────────────
// createRoot() replaces this on mount; it exists only for a crawler or a
// browser with JS disabled. The <style> must stay INSIDE #root so it is
// removed on mount too: its bare h1/h2/p/main rules otherwise leak into the
// live app (they uppercased every app heading until Oct 2026). Same links as the React homepage — not a
// different, second copy of the product's content.

const indexPath = join(DIST, 'index.html');
let indexHtml = readFileSync(indexPath, 'utf8');

if (!indexHtml.includes('<div id="root"></div>')) {
  console.error('dist/index.html: expected an empty <div id="root"></div> — found something else. Aborting the #root fallback to avoid clobbering unknown content.');
  process.exit(1);
}

const fallback = `<div id="root"><main class="wide">
<h1>${ROUND_TITLE}</h1>
<p>Free practice for AI scams and AI mistakes. Five messages and AI answers, ${roundMinutesWords(ROUNDS.a)}. Some are traps and some are fine.</p>
<div class="actions"><a class="btn primary" href="/#/round/a">Play the five</a></div>
<p>Then pick a story. You make the choices, and they change how it ends. Free, no login, nothing to
install.</p>
<h2>At home</h2>
<ul class="rows">${scenarioRows('home')}</ul>
<h2>At work</h2>
<ul class="rows">${scenarioRows('work')}</ul>
<div class="actions"><a class="btn" href="/cards/">Discussion cards for a group</a></div>
</main><style>${STYLE}</style></div>`;

indexHtml = indexHtml.replace('<div id="root"></div>', fallback);

// Plausible counts the app's hash routes (#/scenario/…) as pages only if
// told to. That used to be patched into an inline snippet here; the
// snippet now lives in public/plausible-init.js (inline scripts are not
// allowed by the CSP) and the app's tag opts in with data-hash-routing.
if (!/plausible-init\.js"[^>]*data-hash-routing/.test(indexHtml)) {
  console.error('dist/index.html: plausible-init.js tag without data-hash-routing. App pageviews would collapse to "/". Aborting.');
  process.exit(1);
}

if (!indexHtml.includes('rel="canonical"')) {
  indexHtml = indexHtml.replace(
    '<meta property="og:type"',
    `<link rel="canonical" href="${SITE}/" />\n    <meta property="og:type"`
  );
}
if (!indexHtml.includes('application/ld+json')) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'AI Risk Practice',
        url: `${SITE}/`,
        publisher: { '@id': `${SITE}/#org` },
      },
      {
        '@type': 'Organization',
        '@id': `${SITE}/#org`,
        name: 'AI Risk Practice',
        url: 'https://airiskpractice.org',
        logo: `${SITE}/og.png`,
      },
    ],
  };
  indexHtml = indexHtml.replace(
    '</head>',
    `    <script type="application/ld+json">${checkLd('index.html', jsonLd)}</script>\n  </head>`
  );
}

writeFileSync(indexPath, indexHtml);

console.log(`Static pages written: /round/ (×${Object.keys(ROUNDS).length}), /scenarios/ (×${scenarios.length + 1}), /cards/, og/ (×${scenarios.length}), sitemap.xml (${urls.length} URLs), llms.txt, #root fallback filled.`);
