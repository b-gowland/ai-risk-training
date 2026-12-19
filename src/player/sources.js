// One source cited for two claims is one link with both quotes, so links
// never share a name and list keys stay unique (persona play-through, Dec 2026).
export function groupSources(sources) {
  const byUrl = new Map();
  for (const src of sources) {
    const seen = byUrl.get(src.url);
    if (seen) seen.quotes.push(src.quote);
    else byUrl.set(src.url, { ...src, quotes: [src.quote] });
  }
  return [...byUrl.values()];
}
