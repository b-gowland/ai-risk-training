// Checks for the study page: it must never load analytics, the matched cases
// must stay matched, and the best option must not give itself away.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CASES, FEEDBACK, studyMinutes } from './questions.js';
import { assignOrder, shuffled } from './order.js';
import { onRequestPost } from './functions/api/response.js';

// Vitest runs from the repo root.
const here = (f) => resolve('study', f);

describe('study page privacy', () => {
  it('loads no analytics and no third-party script', () => {
    const html = readFileSync(here('index.html'), 'utf8');
    expect(html).not.toMatch(/<script[^>]*plausible/i);
    expect(html).not.toMatch(/plausible-init/);
    expect(html).toMatch(/noindex/);
    for (const src of html.matchAll(/src="([^"]+)"/g)) expect(src[1]).not.toMatch(/^https?:/);
  });
  it('allows connections only to its own host', () => {
    const headers = readFileSync(here('_headers'), 'utf8');
    expect(headers).toMatch(/connect-src 'self';/);
    expect(headers).toMatch(/script-src 'self';/);
    expect(headers).not.toMatch(/plausible/i);
  });
  it('imports nothing from the app that sends events', () => {
    for (const f of ['Study.jsx', 'StudyScenario.jsx', 'main.jsx']) {
      const src = readFileSync(here(`${f}`), 'utf8');
      const imports = src.split('\n').filter((l) => l.startsWith('import')).join('\n');
      expect(imports, f).not.toMatch(/analytics|scorm|ScenarioPlayer/);
    }
  });
});

describe('cases', () => {
  it('A and B offer the same four codes', () => {
    const codes = (c) => c.options.map((o) => o.code).sort().join();
    expect(codes(CASES.A)).toBe(codes(CASES.B));
    expect(codes(CASES.G)).toBe(codes(CASES.A));
  });
  it('A and B are close in length, so neither is the easy read', () => {
    const words = (c) => c.prompt.join(' ').split(/\s+/).length;
    expect(Math.abs(words(CASES.A) - words(CASES.B))).toBeLessThanOrEqual(8);
  });
  it('the check is never the strictly longest option', () => {
    for (const c of Object.values(CASES)) {
      const len = (code) => c.options.find((o) => o.code === code).label.length;
      const others = c.options.filter((o) => o.code !== 'check').map((o) => o.label.length);
      expect(len('check'), c.id).toBeLessThanOrEqual(Math.max(...others));
    }
  });
  it('shuffles options per person and puts the check in every position', () => {
    const at = new Set();
    for (let i = 0; i < 200; i++) at.add(shuffled(CASES.A.options, `p${i}A`).findIndex((o) => o.code === 'check'));
    expect([...at].sort()).toEqual([0, 1, 2, 3]);
  });
  it('counterbalances the order of A and B', () => {
    const firsts = Array.from({ length: 400 }, (_, i) => assignOrder(`pid${i}`)[0]);
    const a = firsts.filter((x) => x === 'A').length;
    expect(a).toBeGreaterThan(150);
    expect(a).toBeLessThan(250);
  });
  it('has a computed time, never a typed one', () => {
    expect(studyMinutes()).toBeGreaterThan(5);
    const src = readFileSync(here('Study.jsx'), 'utf8');
    expect(src).not.toMatch(/\b\d+\s*minutes\b/);
    expect(FEEDBACK.length).toBeGreaterThan(0);
  });
});

describe('response function', () => {
  const env = (rows) => ({
    COMPLETION_CODE: 'TESTCODE',
    DB: { prepare: (sql) => ({ bind: (...args) => ({ run: async () => rows.push({ sql, args }) }) }) },
  });
  const post = (body) => new Request('https://study.example/api/response', { method: 'POST', body: JSON.stringify(body) });

  it('stores ids apart from answers and returns the completion link', async () => {
    const rows = [];
    const res = await onRequestPost({ request: post({ version: 'v', consent: true, pid: 'P1', studyId: 'S', sessionId: 'X', pre: { choice: 'check' } }), env: env(rows) });
    expect(res.status).toBe(200);
    expect((await res.json()).completionUrl).toBe('https://app.prolific.com/submissions/complete?cc=TESTCODE');
    const [, pid, , , , payload] = rows[0].args;
    expect(pid).toBe('P1');
    expect(payload).not.toMatch(/P1/);
  });
  it('refuses a response without consent', async () => {
    const res = await onRequestPost({ request: post({ version: 'v', pid: 'P1' }), env: env([]) });
    expect(res.status).toBe(400);
  });
});
