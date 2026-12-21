// route-walk.mjs: play every choice of every scenario in a real browser and
// check every screen on the way. It plans routes that together take each
// choice at every decision at least once (about 70 routes), then plays each one
// at a rotating size and colour scheme (360 light, 960x600, 360 dark, 1280x720),
// so each scenario is seen at all four. On every screen it runs axe (WCAG 2.2
// AA and best practice), and checks focus after each key press, 44 px targets,
// focus-ring and button-edge contrast, sideways scroll, decision buttons in view
// at 960x600, page errors, and that the ending shown is the one the route leads to.
// It also varies the warning-sign ticks, the takeaway answers and the reminder.
//
// Added 7 Dec 2026 after a one-route walk missed a dark-mode contrast fault
// that only showed with every warning sign ticked.
//
//   npm run build && npx vite preview   (then, in another shell)
//   PLAYWRIGHT_MODULE=... AXE_PATH=.../axe.min.js npm run route-walk -- [base-url] [scenario-id] [screenshot-dir]
//
// Playwright and axe-core aren't dependencies of this repo: point
// PLAYWRIGHT_MODULE at a Playwright install's index.js and AXE_PATH at
// axe-core's axe.min.js (PW_CHROMIUM optionally names a Chromium binary).
// The base URL defaults to http://localhost:4173/; the live site works too.
import fs from 'node:fs';
import { scenarios } from '../src/scenarios/index.js';

const pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const chromium = pw.chromium ?? pw.default.chromium;
const AXE = fs.readFileSync(process.env.AXE_PATH || 'node_modules/axe-core/axe.min.js', 'utf8');
const BASE = process.argv[2] || 'http://localhost:4173/';
const ONLY = process.argv[3] || '';
const OUT = process.argv[4] || '';
const VPS = [['360x740', 360, 740, 'light'], ['960x600', 960, 600, 'light'], ['360x740', 360, 740, 'dark'], ['1280x720', 1280, 720, 'light']];

const plans = [];
for (const sc of scenarios) {
  const covered = new Set();
  const edges = (id) => { const n = sc.nodes[id]; if (!n) return []; if (n.decision) return n.decision.choices.map((c) => ({ key: id + '.' + c.id, label: c.label, to: n.branches[c.id], id: c.id })); return n.next ? [{ key: id + '.next', to: n.next, next: true }] : []; };
  const all = new Set(); const walkAll = (id) => { for (const e of edges(id)) { if (!all.has(e.key)) { all.add(e.key); walkAll(e.to); } } }; walkAll(sc.entry || 'start');
  const pending = (id, memo = {}) => { if (id in memo) return memo[id]; const es = edges(id); return memo[id] = es.some((e) => !covered.has(e.key) || pending(e.to, memo)); };
  let guard = 0;
  while ([...all].some((k) => !covered.has(k)) && guard++ < 200) {
    const route = []; let id = sc.entry || 'start';
    while (sc.nodes[id]) {
      const es = edges(id); const memo = {};
      const pick = es.find((e) => !covered.has(e.key)) || es.find((e) => pending(e.to, memo)) || es[0];
      covered.add(pick.key); route.push({ node: id, choice: pick.id ?? null, label: pick.label ?? null, next: !!pick.next, flags: !!sc.nodes[id].flags });
      id = pick.to;
    }
    plans.push({ scenario: sc.id, title: sc.title, outcome: id, heading: sc.outcomes[id]?.heading, steps: route, recall: !!sc.recall });
  }
}
const PLANS = plans;

const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
{
  const report = { routes: 0, screens: 0, problems: [] };
  const firstOf = new Set();
  for (const [ri, plan] of PLANS.entries()) {
    if (ONLY && plan.scenario !== ONLY) continue;
    const [k, w, h, scheme] = VPS[ri % VPS.length];
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, reducedMotion: 'reduce', bypassCSP: true, acceptDownloads: true });
    const pg = await ctx.newPage();
    const errs = []; pg.on('pageerror', (x) => errs.push(x.message)); pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.route('**/plausible.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
    await pg.route('**/static.cloudflareinsights.com/**', (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
    const r = { axe: [], focusLost: [], small: [], hscroll: [], ring: [], edge: [], lms: [], wrong: [] };
    const tag = `${plan.scenario} r${ri} ${k} ${scheme}`;
    const shoot = OUT && !firstOf.has(plan.scenario + k + scheme) && (firstOf.add(plan.scenario + k + scheme), true);
    const audit = async (n, question = false) => {
      await pg.waitForTimeout(120);
      if (shoot) await pg.screenshot({ path: `${OUT}/${plan.scenario}-r${ri}-${k}-${scheme}-${n}.png`, fullPage: k !== '960x600' });
      await pg.addScriptTag({ content: AXE });
      const v = await pg.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] } })).violations.filter((x) => ['serious', 'critical', 'moderate'].includes(x.impact)).map((x) => `${x.id} ${x.nodes[0].target.join(' ')}`));
      v.forEach((x) => r.axe.push(`${tag} ${n}: ${x}`));
      const nt = await pg.evaluate(() => {
        const rgb = (c) => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : null; };
        const lum = ([R, G, B]) => [R, G, B].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
        const bgOf = (el) => { for (let p = el; p; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c && (c.length < 4 || c[3] > 0.5)) return c.slice(0, 3); } return [255, 255, 255]; };
        const out = { ring: [], edge: [], small: [] };
        for (const el of document.querySelectorAll('main button, main a, header a, header button, footer a')) {
          if (!el.offsetParent) continue;
          const cs = getComputedStyle(el); const behind = bgOf(el.parentElement);
          // the focus ring colour as the page sets it (outline when focused)
          const fv = getComputedStyle(el).getPropertyValue('--focus').trim(); const probe = document.createElement('i'); probe.style.color = fv; el.parentElement.appendChild(probe); const oc = rgb(getComputedStyle(probe).color); probe.remove();
          if (oc && ratio(oc.slice(0, 3), behind) < 3) out.ring.push(`${ratio(oc.slice(0, 3), behind).toFixed(2)} ${el.innerText.trim().slice(0, 25)}`);
          const fill = rgb(cs.backgroundColor); const filled = fill && (fill.length < 4 || fill[3] > 0.5) && ratio(fill.slice(0, 3), behind) >= 3;
          const boxed = ['Top', 'Right', 'Bottom', 'Left'].every((d) => parseFloat(cs['border' + d + 'Width']) > 0);
          if (!filled && boxed) { const bc = rgb(cs.borderTopColor); if (bc && ratio(bc.slice(0, 3), behind) < 3) out.edge.push(`${ratio(bc.slice(0, 3), behind).toFixed(2)} ${el.innerText.trim().slice(0, 25)}`); }
          const q = el.getBoundingClientRect();
          const inline = cs.display === 'inline' && el.closest('p, li') && !el.closest('nav');
          if (!inline && (q.height < 44 || q.width < 44)) out.small.push(`${el.innerText.trim().slice(0, 25)} ${Math.round(q.width)}x${Math.round(q.height)}`);
        }
        return out;
      });
      nt.ring.forEach((x) => r.ring.push(`${tag} ${n}: ${x}`)); nt.edge.forEach((x) => r.edge.push(`${tag} ${n}: ${x}`)); nt.small.forEach((x) => r.small.push(`${tag} ${n}: ${x}`));
      if (await pg.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) r.hscroll.push(tag + ' ' + n);
      if (question && k === '960x600') {
        await pg.evaluate(() => window.scrollTo(0, 0));
        const hid = await pg.evaluate(() => [...document.querySelectorAll('main section[aria-label="Your decision"] button')].filter((e) => e.offsetParent && e.getBoundingClientRect().bottom > innerHeight).map((e) => e.innerText.trim().slice(0, 25)));
        hid.forEach((x) => r.lms.push(`${tag} ${n}: below 600: ${x}`));
      }
    };
    const press = async (loc, n) => { await loc.first().focus(); await pg.keyboard.press('Enter'); await pg.waitForTimeout(150);
      if (await pg.evaluate(() => document.activeElement === document.body)) r.focusLost.push(`${tag} ${n}`); };
    const btn = (name) => pg.getByRole('button', { name, exact: true });
    try {
      await pg.goto(BASE + '#/scenario/' + plan.scenario, { waitUntil: 'networkidle' }); report.screens++; await audit('setup');
      await press(pg.locator('main button').first(), 'begin');
      for (const [si, st] of plan.steps.entries()) {
        const n = `d${si + 1}`;
        // The incoming-call card (Stage 1, 14 Dec) comes before a ringing call is read.
        const ring = btn('Read the call');
        if (await ring.isVisible().catch(() => false)) { report.screens++; await audit(n + '-call-card', true); await press(ring, n + '-read-call'); }
        if (st.flags) {
          await btn('Skip this').waitFor({ timeout: 8000 }); report.screens++; await audit(n + '-flags', true);
          const v = ri % 3;
          if (v === 0) await press(btn('Skip this'), n + '-skip');
          else {
            const items = await pg.locator('main ul button[aria-pressed]').all();
            for (const it of (v === 1 ? items : items.slice(0, 2))) await press(it, n + '-tick');
            report.screens++; await audit(n + '-ticked', true);
            await press(btn('See the choices'), n + '-see');
          }
        }
        if (st.next) { await btn('Keep going').waitFor({ timeout: 8000 }); report.screens++; await audit(n + '-read', true); await press(btn('Keep going'), n + '-keep'); continue; }
        const choice = btn(st.label);
        await choice.waitFor({ timeout: 8000 }); report.screens++; await audit(n + '-choices', true);
        await press(choice, n + '-choose');
        await pg.getByText('You chose').first().waitFor({ timeout: 8000 }); report.screens++; await audit(n + '-consequence');
        if (await btn('Keep going').count()) await press(btn('Keep going'), n + '-keep');
      }
      const h1 = (await pg.locator('h1').first().innerText()).trim();
      if (h1 !== plan.heading) r.wrong.push(`${tag} debrief shows "${h1}", expected "${plan.heading}" (${plan.outcome})`);
      report.screens++; await audit('debrief');
      await press(btn('See the takeaway'), 'takeaway'); report.screens++; await audit('close');
      // The takeaway: answer the recall question (or skip it), then any follow-up, then pick an action.
      for (const q of [0, 1]) {
        const opts = pg.locator('main section button[class*="option"]');
        const cnt = await opts.count(); if (!cnt) break;
        if (ri % 4 === 3) { const sk = pg.locator('main section button[class*="skip"]'); if (await sk.count()) { await press(sk, 'recall-skip'); continue; } }
        await press(opts.nth(ri % cnt), 'recall' + q); report.screens++; await audit('close-recall' + q);
      }
      const acts = pg.locator('main button[aria-pressed]');
      if (await acts.count()) { await press(acts.nth(ri % (await acts.count())), 'act'); report.screens++; await audit('close-act'); }
      if (ri % 5 === 0) { const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 5000 }).catch(() => null), btn('Add a calendar reminder for two weeks').click()]); if (!dl) r.wrong.push(`${tag} reminder gave no download`); }
    } catch (e) { r.wrong.push(`${tag} stuck: ${e.message.split('\n')[0].slice(0, 160)}`); if (OUT) await pg.screenshot({ path: `${OUT}/STUCK-${plan.scenario}-r${ri}.png`, fullPage: true }).catch(() => {}); }
    for (const e of errs) r.wrong.push(`${tag} error: ${e.slice(0, 160)}`);
    for (const [kind, list] of Object.entries(r)) for (const x of list) report.problems.push(`[${kind}] ${x}`);
    report.routes++;
    process.stdout.write(`${ri + 1}/${PLANS.length} ${tag} -> ${Object.values(r).flat().length} problems\n`);
    await ctx.close();
  }
  await b.close();
  report.problems.forEach((x) => console.log(x));
  console.log(`Routes ${report.routes}, screens ${report.screens}, problems ${report.problems.length}`);
  if (OUT) fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
  process.exitCode = report.problems.length ? 1 : 0;
}
