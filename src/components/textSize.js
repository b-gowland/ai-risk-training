// The text size chosen in the header, kept in this browser only (see TextSize.jsx).
export const KEY = 'airp-text-size';

export function stored() {
  try { return localStorage.getItem(KEY) || 'standard'; } catch { return 'standard'; }
}

// Called before the first paint, so a chosen size doesn't jump.
export function applyStoredTextSize() {
  const size = stored();
  if (size !== 'standard') document.documentElement.dataset.size = size;
}
