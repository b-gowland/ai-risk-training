#!/usr/bin/env node
// route-transcripts.mjs: write out every route through a scenario as the
// player reads it, so endings and later screens can be checked against the
// WHOLE path, not just the step before (added 19 Dec 2026, after a persona
// play-through found endings that contradicted earlier choices).
//
// branch-joins.mjs shows how each screen is reached and the choices common to
// every route into an ending. It can't show what a route has already said:
// who rang whom, what day it was, what has already been revealed, what the
// player already did. Those only show when a route is read end to end.
//
// For each scenario this writes route-transcripts/<id>.md with, per ending,
// each distinct version of the ending text, followed by one full transcript
// per distinct path that reaches it (paths that differ only in steps the
// ending text ignores are still listed, as one line each).
//
//   npm run transcripts               all scenarios
//   npm run transcripts -- d3-ip      one scenario
//
// Reading guide: for every ending version, read its first transcript in full,
// then scan the other path lines. Anything the ending (or a later screen) says
// happened must be true on every path listed under it.

import { mkdirSync, writeFileSync } from 'node:fs';
import { scenarios } from '../src/scenarios/index.js';
import { resolveParas } from '../src/engine/narrativeEngine.js';

const only = process.argv[2];
const outDir = 'route-transcripts';
mkdirSync(outDir, { recursive: true });

for (const s of scenarios) {
  if (only && s.id !== only) continue;
  const routes = [];
  const walk = (id, trail) => {
    if (id.startsWith('outcome_')) { routes.push({ steps: trail, outcome: id }); return; }
    const n = s.nodes[id];
    for (const c of n.decision.choices) walk(n.branches?.[c.id] || n.next, [...trail, { nodeId: id, choiceId: c.id }]);
  };
  walk(s.entry || 'start', []);

  const transcript = (r) => {
    const lines = [];
    r.steps.forEach((st, i) => {
      const n = s.nodes[st.nodeId];
      const before = r.steps.slice(0, i);
      lines.push(`**${st.nodeId}**: ${resolveParas(n.prose, before).join(' ')}`);
      const c = n.decision.choices.find((x) => x.id === st.choiceId);
      lines.push(`> ${n.decision.prompt} → *${c.label}* (${c.quality}). ${c.consequence}`);
    });
    return lines.join('\n');
  };
  const endingText = (r) => {
    const o = s.outcomes[r.outcome];
    return [`### ${o.heading} (${o.tone}, ${o.score})`, o.reaction || '', ...resolveParas(o.description, r.steps), `Judgement: ${o.judgement}`]
      .filter(Boolean).join('\n\n');
  };
  const short = (r) => r.steps.map((st) => {
    const c = s.nodes[st.nodeId].decision.choices.find((x) => x.id === st.choiceId);
    return `${st.nodeId}.${st.choiceId} "${c.label.slice(0, 50)}"`;
  }).join(' → ');

  const out = [`# ${s.id}: ${s.title}`, '', `${routes.length} routes.`, ''];
  for (const oid of Object.keys(s.outcomes)) {
    const rs = routes.filter((r) => r.outcome === oid);
    out.push(`## ${oid} (${rs.length} routes)`, '');
    const versions = new Map();
    for (const r of rs) {
      const t = endingText(r);
      if (!versions.has(t)) versions.set(t, []);
      versions.get(t).push(r);
    }
    let v = 0;
    for (const [t, vrs] of versions) {
      v += 1;
      out.push(`### Version ${v} (${vrs.length} routes)`, '', t, '', '**First route in full:**', '', transcript(vrs[0]), '', '**Every route to this version:**', '');
      for (const r of vrs) out.push(`- ${short(r)}`);
      out.push('');
    }
  }
  writeFileSync(`${outDir}/${s.id}.md`, out.join('\n'));
  console.log(`${s.id}: ${routes.length} routes → ${outDir}/${s.id}.md`);
}
