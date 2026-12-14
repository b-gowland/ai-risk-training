// Path length, derived from the tree at render time so it can never drift
// from what was authored (§4.2: "derived from the tree, never authored").
// Branching means there is no single length — the honest number is a band.
export function depthBand(scenario, from) {
  const lengths = [];
  const walk = (id, d, trail) => {
    if (!id || id.startsWith('outcome_') || trail.has(id)) { lengths.push(d); return; }
    const node = scenario.nodes[id];
    if (!node) { lengths.push(d); return; }
    const nd = node.decision ? d + 1 : d;
    const outs = node.branches ? Object.values(node.branches) : [node.next];
    if (!outs.length) { lengths.push(nd); return; }
    for (const t of outs) walk(t, nd, new Set([...trail, id]));
  };
  walk(from || scenario.entry || 'start', 0, new Set());
  return { min: Math.min(...lengths), max: Math.max(...lengths) };
}

// The rail's label: "Decision 2 of 4" when every route from here is the
// same length, "Decision 2 of up to 6" when the remaining routes differ.
export function stepLabel(index, rest) {
  const total = index - 1 + rest.max;
  return rest.min === rest.max ? `Decision ${index} of ${total}` : `Decision ${index} of up to ${total}`;
}

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const spell = (n) => WORDS[n] ?? String(n);
