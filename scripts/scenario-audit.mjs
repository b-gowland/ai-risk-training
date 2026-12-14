#!/usr/bin/env node
/**
 * scenario-audit.mjs — validation for the four-beat scenario schema.
 *
 * Replaced qa-audit.js, which validated the retired persona-era schema.
 *
 * What this checks that a build cannot: that every branch lands somewhere,
 * that every outcome is reachable, that the close is authored, that no
 * artefact is outside the closed vocabulary, and that the scene named at
 * Setup is actually a file on disk.
 *
 * Usage:  node scripts/scenario-audit.mjs [scenario-id]     (default: all registered)
 * Exit:   0 clean, 1 on any P1.
 */

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { analyse, GRADE_TARGET, LONG_SENTENCE } from './lib/readability.mjs';
import { resolveParas } from '../src/engine/narrativeEngine.js';

const ROOT = process.cwd();
const only = process.argv[2] || null;

let p1 = 0, warned = 0;
const FAIL = '\u2716', WARN = '\u26a0', PASS = '\u2713';
const fail = (id, m) => { console.log(`  ${FAIL} [${id}] ${m}`); p1++; };
const warn = (id, m) => { console.log(`  ${WARN} [${id}] ${m}`); warned++; };
const pass = (m) => console.log(`  ${PASS} ${m}`);

// Wrap-up length caps (words). frame and judgement fail; the rest warn.
const LIMITS = {
  frame: 80, judgement: 45, reaction: 25, description: 45,
  recallNote: 30, tell: 30, emDashes: 6,
};

// Phrasings that read as machine-written, jargon and reading grade live in
// lib/readability.mjs, shared with `npm run readability`.

const ARTEFACT_TYPES = new Set([
  'message_thread', 'email', 'assistant_output', 'document', 'system_output', 'transcript',
]);

// The fields each renderer in src/components/Artefact/Artefact.jsx actually
// reads. A valid `type` with the wrong field names renders an EMPTY frame and
// every other gate stays green — that is exactly how three scenarios shipped
// with a blank artefact on the opening decision screen. §5.3: the artefact
// carries everything the decision turns on, so an artefact that renders
// nothing is a P1, not a cosmetic issue.
const ARTEFACT_FIELDS = {
  message_thread:   ['contact', 'messages'],
  email:            ['subject', 'fromName', 'fromAddress', 'to', 'body'],
  assistant_output: ['response'],
  document:         ['filename', 'lines'],
  system_output:    ['system', 'headline'],
  transcript:       ['source', 'lines'],
};

// Fields no renderer reads. Present in a scenario file, they are authored
// content the player never sees.
const ARTEFACT_KNOWN = {
  message_thread:   ['type', 'caption', 'contact', 'contactNote', 'messages', 'mark'],
  email:            ['type', 'caption', 'subject', 'fromName', 'fromAddress', 'to', 'date', 'body', 'signature', 'attachment'],
  assistant_output: ['type', 'caption', 'tool', 'prompt', 'response', 'citations'],
  document:         ['type', 'caption', 'filename', 'meta', 'lines'],
  system_output:    ['type', 'caption', 'system', 'status', 'headline', 'fields', 'rationale', 'trail'],
  transcript:       ['type', 'caption', 'source', 'duration', 'lines', 'note', 'ring'], // ring: the call card, Stage 1 (14 Dec 2026)
};
const QUALITIES = new Set(['good', 'partial', 'poor']);
const TONES = new Set(['good', 'warn', 'bad']);
const DOORS = new Set(['home', 'work']);

const REQUIRED = [
  'id', 'door', 'title', 'shelfLine', 'coldOpen', 'authority',
  'ending', 'determinacy', 'nodes', 'outcomes', 'debrief', 'recall', 'act',
  'tell', 'controls_summary', 'question',
];

// Load the registered scenarios WITHOUT importing index.js. index.js uses
// import.meta.glob, which is a Vite transform and does not resolve under
// plain Node — importing it here would couple this audit to the bundler.
const registrySrc = readFileSync(join(ROOT, 'src/scenarios/index.js'), 'utf8');
const registryIds = [...registrySrc.matchAll(/from\s+'\.\/([a-z0-9-]+)\.js'/g)].map((m) => m[1]);
const FEATURED = [...(registrySrc.match(/FEATURED_PAIR = \[([\s\S]*?)\]/)?.[1] || '')
  .matchAll(/[`'"]([a-z0-9-]+)[`'"]/g)].map((m) => m[1]);

const scenarios = [];
for (const fileId of registryIds) {
  const mod = await import(pathToFileURL(join(ROOT, 'src/scenarios', `${fileId}.js`)).href);
  scenarios.push(mod.scenario);
}

const targets = only ? scenarios.filter((s) => s.id === only) : scenarios;

if (!targets.length) {
  console.log(`No registered scenario matching "${only}". Registered: ${scenarios.map((s) => s.id).join(', ')}`);
  process.exit(1);
}

const sceneFiles = new Set(
  existsSync(join(ROOT, 'public/scenes'))
    ? readdirSync(join(ROOT, 'public/scenes')).map((f) => f.replace(/\.webp$/, ''))
    : []
);

for (const sc of targets) {
  console.log(`\n\u2550\u2550 ${sc.id} \u2550\u2550`);

  /* ── Required fields ─────────────────────────────────────────── */
  for (const f of REQUIRED) {
    if (sc[f] === undefined || sc[f] === null) fail('fields', `missing required field: ${f}`);
  }
  // The search question on the static page and in FAQPage data: one short
  // question, in the words someone would type, that the tell answers.
  if (sc.question) {
    if (!/\?$/.test(sc.question)) fail('fields', `question must end with a question mark`);
    if (sc.question.split(/\s+/).length > 16) warn('fields', `question is over 16 words; keep it to what someone would type`);
  }
  if (sc.door && !DOORS.has(sc.door)) fail('fields', `door must be 'home' or 'work', got '${sc.door}'`);
  // §4.2 — At Work we invent the standing so it must be stated. At Home the
  // player brings their own and stating it reads as coursework.
  if (sc.door === 'work' && !sc.standing) fail('fields', `At Work scenarios must state a standing`);
  if (sc.door === 'home' && sc.standing) warn('fields', `At Home standing is stated; §4.2 says the player brings their own`);
  if (sc.determinacy && !['clean', 'open'].includes(sc.determinacy)) {
    fail('fields', `determinacy must be 'clean' or 'open', got '${sc.determinacy}'`);
  }
  if (Array.isArray(sc.coldOpen) && (sc.coldOpen.length < 3 || sc.coldOpen.length > 4)) {
    warn('setup', `coldOpen is ${sc.coldOpen.length} lines; §3 says three or four`);
  }

  /* ── Scene assets actually exist ─────────────────────────────── */
  // The doorway image is the panel, so a missing one is a broken homepage,
  // not a degraded Setup screen.
  if (FEATURED.includes(sc.id)) {
    if (!sc.doorScene) fail('door', `featured on the doorway but has no doorScene`);
    else if (!sceneFiles.has(sc.doorScene)) fail('door', `doorScene '${sc.doorScene}' has no public/scenes/${sc.doorScene}.webp`);
    if (!sc.hook) fail('door', `featured on the doorway but has no hook`);
    else if (sc.hook.length > 105) warn('door', `hook is ${sc.hook.length} chars — long for display size`);
  }
  if (sc.scene && !sceneFiles.has(sc.scene)) {
    fail('scene', `scene '${sc.scene}' has no public/scenes/${sc.scene}.webp`);
  } else if (!sc.scene) {
    warn('scene', `no scene at Setup — orientation and tone are carried by text alone`);
  }

  /* ── Graph integrity ─────────────────────────────────────────── */
  const nodes = sc.nodes || {};
  const outcomes = sc.outcomes || {};
  const entry = sc.entry || 'start';
  if (!nodes[entry]) fail('graph', `entry node '${entry}' does not exist`);

  const reachedNodes = new Set();
  const reachedOutcomes = new Set();
  const walk = (id, trail) => {
    if (!id) return;
    if (id.startsWith('outcome_')) {
      if (!outcomes[id]) fail('graph', `branch targets '${id}' but no such outcome`);
      else reachedOutcomes.add(id);
      return;
    }
    if (trail.has(id)) { fail('graph', `cycle through '${id}'`); return; }
    const n = nodes[id];
    if (!n) { fail('graph', `branch targets node '${id}' which does not exist`); return; }
    reachedNodes.add(id);

    if (!Array.isArray(n.prose) || !n.prose.length) fail('node', `${id}: prose must be a non-empty array`);

    if (n.artefact) {
      const a = n.artefact;
      if (!ARTEFACT_TYPES.has(a.type)) {
        fail('artefact', `${id}: type '${a.type}' is outside the closed vocabulary (§5.2)`);
      } else {
        for (const f of ARTEFACT_FIELDS[a.type]) {
          if (a[f] === undefined || a[f] === null
              || (Array.isArray(a[f]) && !a[f].length)) {
            fail('artefact', `${id}: ${a.type} is missing '${f}' — the renderer reads it, so the artefact renders empty (§5.3)`);
          }
        }
        for (const k of Object.keys(a)) {
          if (!ARTEFACT_KNOWN[a.type].includes(k)) {
            fail('artefact', `${id}: ${a.type} has field '${k}', which no renderer reads — the player never sees it`);
          }
        }
      }
    }

    if (n.decision) {
      const ch = n.decision.choices || [];
      if (!n.decision.prompt) fail('node', `${id}: decision has no prompt`);
      if (ch.length < 2 || ch.length > 4) fail('node', `${id}: ${ch.length} choices; must be 2-4`);
      const ids = new Set();
      for (const c of ch) {
        if (ids.has(c.id)) fail('node', `${id}: duplicate choice id '${c.id}'`);
        ids.add(c.id);
        if (!QUALITIES.has(c.quality)) fail('node', `${id}/${c.id}: quality '${c.quality}' invalid`);
        if (!c.consequence) fail('node', `${id}/${c.id}: no consequence`);
        // §4.4 — the consequence is narrated, never graded.
        if (/^(good call|nice work|correct|well done|right call|wrong|incorrect|that was)/i.test(c.consequence.trim())) {
          fail('voice', `${id}/${c.id}: consequence opens with a verdict. §4.4 forbids evaluative chrome.`);
        }
        if (!n.branches || !n.branches[c.id]) fail('graph', `${id}: choice '${c.id}' has no branch`);
      }
      for (const key of Object.keys(n.branches || {})) {
        if (!ids.has(key)) fail('graph', `${id}: branch key '${key}' is not a choice id`);
      }
    } else if (!n.next) {
      fail('graph', `${id}: no decision and no 'next' — dead end`);
    }

    const targetsOut = n.branches ? Object.values(n.branches) : [n.next];
    for (const t of targetsOut) walk(t, new Set([...trail, id]));
  };
  walk(entry, new Set());

  for (const id of Object.keys(nodes)) {
    if (!reachedNodes.has(id)) fail('graph', `node '${id}' is unreachable from ${entry}`);
  }
  for (const id of Object.keys(outcomes)) {
    if (!reachedOutcomes.has(id)) fail('graph', `outcome '${id}' is unreachable`);
  }

  /* ── Route-aware text ────────────────────────────────────────────
     A node or ending reached from several routes can only state what
     every one of those routes did, unless the line is conditioned on the
     choice with { when } / { unless } (narrativeEngine.resolveParas).
     Checked here: every condition names a real choice that can actually
     precede the place it is used, and every route still renders text. */
  const routes = {}; // target -> array of Sets of 'node.choice' taken before it
  const collect = (id, taken, seen) => {
    if (!id || seen.has(id)) return;
    (routes[id] ??= []).push(taken);
    if (id.startsWith('outcome_')) return;
    const n = nodes[id];
    if (!n?.decision) return;
    for (const c of n.decision.choices || []) {
      const t = n.branches?.[c.id] || n.next;
      collect(t, new Set([...taken, `${id}.${c.id}`]), new Set([...seen, id]));
    }
  };
  collect(entry, new Set(), new Set());
  const condKeys = (item) => [item.when, item.unless].flat().filter(Boolean);
  const checkParas = (where, target, items) => {
    const reachable = new Set((routes[target] || []).flatMap((r) => [...r]));
    for (const item of items || []) {
      if (typeof item === 'string') continue;
      if (typeof item?.text !== 'string' || !item.text) fail('route', `${where}: conditional paragraph has no text`);
      if (!item.when && !item.unless) fail('route', `${where}: object paragraph needs 'when' or 'unless'`);
      for (const k of condKeys(item)) {
        const [nid, cid] = String(k).split('.');
        if (!nodes[nid]?.decision?.choices?.some((c) => c.id === cid)) {
          fail('route', `${where}: condition '${k}' is not a choice`);
        } else if (!reachable.has(k)) {
          fail('route', `${where}: condition '${k}' can never be taken before this point`);
        }
      }
    }
    for (const r of routes[target] || []) {
      const shown = resolveParas(items, [...r].map((k) => { const [nodeId, choiceId] = k.split('.'); return { nodeId, choiceId }; }));
      if (!shown.length) { fail('route', `${where}: renders no text on route ${[...r].join(' > ') || '(start)'}`); break; }
    }
  };
  for (const [id, n] of Object.entries(nodes)) checkParas(`${id}.prose`, id, n.prose);
  for (const [id, o] of Object.entries(outcomes)) checkParas(`${id}.description`, id, o.description);

  /* ── Sources ─────────────────────────────────────────────────────
     A dated claim in the debrief ("From 10 December 2026, …") is the
     kind of sentence people repeat and AI assistants quote. It carries
     its primary source: who said it, where, when, and their exact words. */
  const DATED = /\b\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4}\b/;
  const debriefText = [...(sc.debrief?.frame || []), sc.debrief?.keyLine].filter(Boolean).join(' ');
  if (DATED.test(debriefText) && !(sc.sources || []).length) {
    fail('source', `debrief states a dated fact ("${debriefText.match(DATED)[0]}") with no sources entry`);
  }
  for (const [i, src] of (sc.sources || []).entries()) {
    for (const f of ['quote', 'who', 'title', 'date', 'url']) {
      if (!src[f]) fail('source', `sources[${i}] is missing '${f}'`);
    }
    if (src.url && !/^https:\/\//.test(src.url)) fail('source', `sources[${i}].url is not https`);
  }

  /* ── Outcomes ────────────────────────────────────────────────── */
  const tones = new Set();
  for (const [id, o] of Object.entries(outcomes)) {
    for (const f of ['heading', 'tone', 'score', 'reaction', 'description', 'judgement']) {
      if (o[f] === undefined) fail('outcome', `${id}: missing ${f}`);
    }
    if (!TONES.has(o.tone)) fail('outcome', `${id}: tone '${o.tone}' invalid`);
    tones.add(o.tone);
    if (!Array.isArray(o.description)) fail('outcome', `${id}: description must be an array`);
    if (o.reaction && o.reaction.length < 40) warn('outcome', `${id}: reaction is very short`);
  }
  // §4.9 — modelled expert reasoning becomes affordable at four outcomes.
  if (Object.keys(outcomes).length < 4) {
    warn('outcome', `${Object.keys(outcomes).length} outcomes; §4.9 assumes four`);
  }
  for (const t of ['good', 'warn', 'bad']) {
    if (!tones.has(t)) warn('outcome', `no '${t}' outcome reachable`);
  }

  /* ── Depth ───────────────────────────────────────────────────────
     §4.1 states a band for the PLAYED experience — At Home four to
     five decisions, At Work six to eight. So the band applies to every
     path a player can take, not to the longest one in the tree.

     Measuring the longest path only is how a scenario ships where the
     good endings are the shortest: play well, get two decisions and
     out. That inverts the reward, gives the careful player the least
     practice, and is invisible to a longest-path check. */
  /* Each path records its decision count and the outcome it ends on. The floor
     exists to stop GOOD play being shorter than bad play — rewarding the
     careful player with less practice. So the exemption is by outcome quality,
     not tone alone: a path ending on a decisive low-scoring choice (a bad exit,
     or a warn-scoring disengagement like "not my place") may fall below the
     floor, because forcing it through the full arc would be padding a story the
     player chose to end. The floor still binds every path ending on a good- or
     great-scoring outcome, which are the ones a careful player walks and where
     the practice has to live. A decisive exit may be short but not instant. */
  const EXIT_MAX_SCORE = 35;
  const paths = [];
  const depth = (id, d, trail) => {
    if (!id || trail.has(id)) { paths.push({ d, score: null }); return; }
    if (id.startsWith('outcome_')) { paths.push({ d, score: outcomes[id]?.score ?? null }); return; }
    const n = nodes[id];
    if (!n) return;
    const nd = n.decision ? d + 1 : d;
    const outs = n.branches ? Object.values(n.branches) : [n.next];
    if (!outs.length) { paths.push({ d: nd, score: null }); return; }
    for (const t of outs) depth(t, nd, new Set([...trail, id]));
  };
  depth(entry, 0, new Set());

  const lengths = paths.map((p) => p.d);
  const [lo, hi] = sc.door === 'home' ? [4, 5] : [6, 8];
  const min = Math.min(...lengths), max = Math.max(...lengths);

  // Floor binds high-scoring endings; decisive low-scoring exits may be short.
  const isExit = (p) => p.score !== null && p.score <= EXIT_MAX_SCORE;
  const shortBound = paths.filter((p) => p.d < lo && !isExit(p));
  const shortExit = paths.filter((p) => p.d < lo && isExit(p));
  const trivialExit = shortExit.filter((p) => p.d < 2);
  const long = lengths.filter((l) => l > hi).length;

  if (shortBound.length) {
    const m = Math.min(...shortBound.map((p) => p.d));
    fail('depth', `${shortBound.length} path(s) to a good outcome under ${lo} decisions (shortest ${m}). §4.1 band is ${lo}-${hi} for every path that does not end on a decisive low-scoring exit.`);
  }
  if (trivialExit.length) {
    fail('depth', `${trivialExit.length} exit path(s) end in under 2 decisions — a decisive exit may be short but not instant.`);
  }
  if (long) {
    warn('depth', `${long} of ${lengths.length} paths exceed ${hi} decisions (longest ${max})`);
  }
  if (shortExit.length && !trivialExit.length) {
    pass(`depth: ${shortExit.length} decisive low-scoring exit(s) at depth ${Math.min(...shortExit.map((p) => p.d))}, allowed; every other path ${lo}-${hi}`);
  }
  if (!shortBound.length && !long && !shortExit.length) pass(`depth: every path ${min}-${max} decisions, inside the ${lo}-${hi} band`);

  // A good ending that is reachable faster than a bad one rewards the
  // careful player with less practice.
  const endDepth = {};
  const tag = (id, d, trail) => {
    if (!id) return;
    if (id.startsWith('outcome_')) { endDepth[id] = Math.min(endDepth[id] ?? 99, d); return; }
    if (trail.has(id)) return;
    const n = nodes[id]; if (!n) return;
    const nd = n.decision ? d + 1 : d;
    for (const t of (n.branches ? Object.values(n.branches) : [n.next])) tag(t, nd, new Set([...trail, id]));
  };
  tag(entry, 0, new Set());
  const goodMin = Math.min(...Object.entries(endDepth).filter(([id]) => outcomes[id]?.tone === 'good').map(([, d]) => d), 99);
  const badMax = Math.max(...Object.entries(endDepth).filter(([id]) => outcomes[id]?.tone === 'bad').map(([, d]) => d), 0);
  if (goodMin < 99 && badMax > 0 && goodMin < badMax - 1) {
    warn('depth', `good outcomes reachable in ${goodMin} decisions but bad ones take up to ${badMax} — playing well ends the scenario early`);
  }

  /* ── Flags: what makes you pause (optional, per node) ───────── */
  for (const [id, n] of Object.entries(sc.nodes)) {
    if (!n.flags) continue;
    const f = n.flags;
    if (!n.decision) fail('flags', `${id}: flags need a decision to come before`);
    if (!f.prompt || !f.signsHead || !f.neutralHead) fail('flags', `${id}: needs prompt, signsHead and neutralHead`);
    const items = f.items || [];
    if (items.length < 4 || items.length > 7) fail('flags', `${id}: ${items.length} items; use 4 to 7`);
    if (!items.some((x) => x.matters) || !items.some((x) => !x.matters))
      fail('flags', `${id}: needs both warning signs and details that settle nothing`);
    for (const x of items) if (!x.id || !x.label || typeof x.matters !== 'boolean') fail('flags', `${id}: each item needs id, label and matters`);
    // Same feedback before the reveal (design sprint, 6 Dec 2026): ticking a sign
    // highlights where it is in the call. If one item points at the call, every
    // item must, or ticking each box would show which ones are the real signs.
    const pointed = items.filter((x) => Array.isArray(x.at) && x.at.length);
    if (pointed.length && pointed.length !== items.length)
      fail('flags', `${id}: ${pointed.length} of ${items.length} items point at the call ('at'); all or none`);
    const lines = n.artefact?.lines?.length ?? 0;
    for (const x of pointed) for (const a of x.at)
      if (!(a === 'source' || a === 'note' || (Number.isInteger(a) && a >= 0 && a < lines)))
        fail('flags', `${id}: item '${x.id}' points at '${a}', which isn't a line, 'source' or 'note'`);
  }

  /* ── The close ───────────────────────────────────────────────── */
  if (sc.recall) {
    if (!sc.recall.prompt) fail('recall', `no prompt`);
    const opts = sc.recall.options || [];
    if (opts.length < 2) fail('recall', `needs at least 2 options`);
    for (const o of opts) {
      if (!QUALITIES.has(o.quality)) fail('recall', `${o.id}: quality '${o.quality}' invalid`);
      if (!o.note) fail('recall', `${o.id}: no note`);
    }
    if (!opts.some((o) => o.quality === 'good')) fail('recall', `no 'good' option`);
  }
  // Optional benign twin: the same surface as the recall item, but the
  // request is genuine. It is what lets the aggregate events tell judgement
  // from blanket caution (strategy triage, 27 Nov 2026).
  if (sc.recallTwin) {
    if (!sc.recall) fail('recallTwin', `needs a recall item to follow`);
    if (!sc.recallTwin.id) fail('recallTwin', `no id`);
    if (!sc.recallTwin.prompt) fail('recallTwin', `no prompt`);
    const opts = sc.recallTwin.options || [];
    if (opts.length < 2) fail('recallTwin', `needs at least 2 options`);
    for (const o of opts) {
      if (!QUALITIES.has(o.quality)) fail('recallTwin', `${o.id}: quality '${o.quality}' invalid`);
      if (!o.note) fail('recallTwin', `${o.id}: no note`);
    }
    if (!opts.some((o) => o.quality === 'good')) fail('recallTwin', `no 'good' option`);
  }
  if (Array.isArray(sc.act)) {
    if (sc.act.length < 2 || sc.act.length > 4) fail('act', `${sc.act.length} options; §4.7 says two to four`);
    if (sc.act.some((a) => a.id === 'none')) fail('act', `'none' is appended by the player, not authored`);
  }
  if (sc.tell) {
    // §4.8 — a tell states a behaviour, never a guarantee.
    if (/\b(safe|protected|secure|never happen|guarantee|immune|can't be)\b/i.test(sc.tell)) {
      fail('tell', `implies protection. A tell states a behaviour, never a guarantee (§4.8).`);
    }
    if (sc.tell.length > 200) warn('tell', `${sc.tell.length} chars — long for something someone repeats`);
  }
  if (Array.isArray(sc.controls_summary) && sc.controls_summary.length < 2) {
    fail('controls', `minimum 2 controls`);
  }

  /* ── Readability ─────────────────────────────────────────────────
     The wrap-up is where readers drop off, so its length is capped:
     these fail. Writing tics that read as machine-made are warnings —
     each one is cheap to fix and they add up. */
  const words = (t) => (t || '').split(/\s+/).filter(Boolean).length;
  const frameWords = words((sc.debrief?.frame || []).join(' '));
  if (frameWords > LIMITS.frame) fail('length', `debrief frame is ${frameWords} words; cap ${LIMITS.frame}`);
  for (const [id, o] of Object.entries(outcomes)) {
    if (words(o.judgement) > LIMITS.judgement) {
      fail('length', `${id}: judgement is ${words(o.judgement)} words; cap ${LIMITS.judgement}`);
    }
    if (words(o.reaction) > LIMITS.reaction) warn('length', `${id}: reaction is ${words(o.reaction)} words; aim for ${LIMITS.reaction}`);
    // Longest description any route actually renders.
    const d = Math.max(0, ...(routes[id] || [new Set()]).map((r) => words(resolveParas(o.description,
      [...r].map((k) => { const [nodeId, choiceId] = k.split('.'); return { nodeId, choiceId }; })).join(' '))));
    if (d > LIMITS.description) warn('length', `${id}: description is ${d} words; aim for ${LIMITS.description}`);
  }
  for (const o of [...(sc.recall?.options || []), ...(sc.recallTwin?.options || [])]) {
    if (words(o.note) > LIMITS.recallNote) warn('length', `recall ${o.id}: note is ${words(o.note)} words; aim for ${LIMITS.recallNote}`);
  }
  if (words(sc.tell) > LIMITS.tell) warn('length', `tell is ${words(sc.tell)} words; aim for ${LIMITS.tell}`);

  // Artefacts are in-world documents (an email subject, the fictional AI's
  // output) and are meant to sound like their source, so only the
  // narrator's text is checked. See lib/readability.mjs.
  const r = analyse(sc);
  // Spaced dashes only: an unspaced one is interrupted dialogue ("My whole— everything").
  if (r.dashes > LIMITS.emDashes) warn('style', `${r.dashes} em dashes; aim for ${LIMITS.emDashes} or fewer — use a full stop or comma`);
  for (const p of r.patterns) {
    warn('style', `${p.name}: ${p.examples.map((h) => `"${h}"`).join(', ')}${p.count > 3 ? ` (+${p.count - 3})` : ''}`);
  }
  if (r.staccato) warn('style', `${r.staccato} run(s) of one- or two-word sentences; join them up`);
  for (const l of r.longList) warn('plain', `sentence over ${LONG_SENTENCE} words: "${l.slice(0, 80)}…"`);
  if (r.jargon.length) warn('plain', `jargon an average reader would stop on: ${r.jargon.join(', ')} (explain it with "called X" or replace it)`);
  if (r.grade > GRADE_TARGET[sc.door]) warn('plain', `reading grade ${r.grade}; target ${GRADE_TARGET[sc.door]} or lower for ${sc.door}`);

  /* ── String literal rule (CONTENT_STYLE_GUIDE) ───────────────── */
  const srcPath = join(ROOT, 'src/scenarios', `${sc.id}.js`);
  if (existsSync(srcPath)) {
    const raw = readFileSync(srcPath, 'utf8');
    const singleQuoted = raw.match(/:\s*'[^']*'/g) || [];
    if (singleQuoted.length) {
      warn('style', `${singleQuoted.length} single-quoted string value(s); the style guide requires backticks`);
    }
  }
}

console.log(`\n${p1 === 0 ? 'PASS' : 'FAIL'} — ${p1} P1, ${warned} warning(s)\n`);
process.exit(p1 === 0 ? 0 : 1);
