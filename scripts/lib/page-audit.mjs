// page-audit.mjs: the checks every screen gets, shared by route-walk.mjs (the
// stories) and site-check.mjs (every other page). Returns a list of problems.
//   axe        WCAG 2.2 AA and best practice, moderate and above
//   ring/edge  the focus ring and button edges, 3:1 against what is behind them
//   small      anything you tap, under 44 px (links inside a sentence excepted)
//   cut        words wider or taller than the control or heading that holds them
//   sideways   the page scrolls sideways
//   dark       the page is not the one light look, whatever the device asks for
import fs from 'node:fs';

const AXE = fs.readFileSync(process.env.AXE_PATH || 'node_modules/axe-core/axe.min.js', 'utf8');

export async function loadChromium() {
  const pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const chromium = pw.chromium ?? pw.default.chromium;
  return chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
}

// Nothing the checks do reaches the real analytics.
export async function muteAnalytics(ctx) {
  for (const u of ['**/plausible.io/**', '**/static.cloudflareinsights.com/**']) {
    await ctx.route(u, (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  }
}

/** Run `fn` over `items`, `n` at a time. */
export async function pool(items, n, fn) {
  const queue = [...items.entries()];
  await Promise.all(Array.from({ length: n }, async () => { while (queue.length) { const [i, x] = queue.shift(); await fn(x, i); } }));
}

export async function auditPage(pg) {
  if (!(await pg.evaluate(() => !!window.axe))) await pg.addScriptTag({ content: AXE });
  const axe = await pg.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] } })).violations.filter((x) => ['serious', 'critical', 'moderate'].includes(x.impact)).map((x) => `${x.id} ${x.nodes[0].target.join(' ')}`));
  const own = await pg.evaluate(() => {
    const rgb = (c) => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : null; };
    const lum = ([R, G, B]) => [R, G, B].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const bgOf = (el) => { for (let p = el; p; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c && (c.length < 4 || c[3] > 0.5)) return c.slice(0, 3); } return [255, 255, 255]; };
    const out = { ring: [], edge: [], small: [], cut: [], sideways: [], dark: [] };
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
    for (const el of document.querySelectorAll('h1, h2, h3, main button, main a')) {
      if (!el.offsetParent || el.closest('.srOnly') || getComputedStyle(el).display === 'inline') continue;
      if (el.scrollWidth > el.clientWidth + 2) out.cut.push(`${el.innerText.trim().slice(0, 30)} ${el.scrollWidth}>${el.clientWidth}`);
    }
    const de = document.documentElement;
    if (de.scrollWidth > de.clientWidth) out.sideways.push(`${de.scrollWidth}>${de.clientWidth}`);
    const L = lum(bgOf(document.querySelector('main') || document.body));
    if (L < 0.35) out.dark.push(`page background luminance ${L.toFixed(2)}`);
    return out;
  });
  return Object.entries({ axe, ...own }).flatMap(([kind, list]) => list.map((x) => `[${kind}] ${x}`));
}
