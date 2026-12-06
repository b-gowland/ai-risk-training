// order.js — option shuffling and case counterbalancing for the study.

// Shuffle with a seed, so a reload shows the same order to the same person.
export function shuffled(list, seed) {
  const out = [...list];
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Counterbalance the two matched cases: half see A before the scenario and B
// after, half the reverse. Even hash → A first.
export function assignOrder(seed) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 2 === 0 ? ['A', 'B'] : ['B', 'A'];
}
