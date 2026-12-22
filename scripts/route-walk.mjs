// route-walk.mjs: play every choice of every story in a real browser and check
// every screen on the way. It plans routes that together take each choice at
// every decision at least once (about 70 routes), then plays each one by
// keyboard in a rotating set-up: a small phone, a learning platform's frame, a
// phone whose device asks for dark mode, a laptop, and a phone at the largest
// text size. On every screen it runs the shared checks (lib/page-audit.mjs), and
// checks that focus is kept, that the decision buttons are in view at 960x600,
// that nothing errors, and that the ending is the one the route leads to.
// It also varies the warning-sign ticks, the takeaway answers and the reminder.
// site-check.mjs does the same for every other page.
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
import { auditPage, loadChromium, muteAnalytics, pool } from './lib/page-audit.mjs';

const BASE = process.argv[2] || 'http://localhost:4173/';
const ONLY = process.argv[3] || '';
const OUT = process.argv[4] || '';
const VPS = [['360x740', 360, 740, 'light'], ['960x600', 960, 600, 'light'], ['390x844', 390, 844, 'dark'], ['1280x720', 1280, 720, 'light'], ['360x740', 360, 740, 'largest']];
const AT_ONCE = Number(process.env.AT_ONCE) || 8; // most of each step is waiting, so eight fit on four cores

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

const b = await loadChromium();
{
  const report = { routes: 0, screens: 0, problems: [] };
  const firstOf = new Set();
  await pool(PLANS, AT_ONCE, async (plan, ri) => {
    if (ONLY && plan.scenario !== ONLY) return;
    const [k, w, h, scheme] = VPS[ri % VPS.length];
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme === 'dark' ? 'dark' : 'light', reducedMotion: 'reduce', bypassCSP: true, acceptDownloads: true });
    const pg = await ctx.newPage();
    const errs = []; pg.on('pageerror', (x) => errs.push(x.message)); pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await muteAnalytics(ctx);
    if (scheme === 'largest') await pg.addInitScript(() => localStorage.setItem('airp-text-size', 'larger'));
    const r = { page: [], focusLost: [], lms: [], wrong: [] };
    const tag = `${plan.scenario} r${ri} ${k} ${scheme}`;
    const shoot = OUT && !firstOf.has(plan.scenario + k + scheme) && (firstOf.add(plan.scenario + k + scheme), true);
    const audit = async (n, question = false) => {
      await pg.waitForTimeout(120);
      if (shoot) await pg.screenshot({ path: `${OUT}/${plan.scenario}-r${ri}-${k}-${scheme}-${n}.png`, fullPage: k !== '960x600' });
      for (const x of await auditPage(pg)) r.page.push(`${tag} ${n}: ${x}`);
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
  });
  await b.close();
  report.problems.forEach((x) => console.log(x));
  console.log(`Routes ${report.routes}, screens ${report.screens}, problems ${report.problems.length}`);
  if (OUT) fs.writeFileSync(`${OUT}/report.json`, JSON.stringify(report, null, 1));
  // Playing nothing is a failure, not a pass (a mistyped scenario id does this).
  process.exitCode = report.problems.length || !report.routes ? 1 : 0;
}
