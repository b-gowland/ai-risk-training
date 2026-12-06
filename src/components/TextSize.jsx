// Text size: three steps, remembered on this device only (localStorage; never
// sent anywhere, as the Privacy page says). Older-adult services offer one
// (Be Connected, Take Five), and browser zoom is not something every player
// knows about (design sprint experience review, 6 Dec 2026, M4).

import { useEffect, useState } from 'react';

const SIZES = [
  { id: 'standard', label: 'Standard' },
  { id: 'large', label: 'Large' },
  { id: 'larger', label: 'Larger' },
];
const KEY = 'airp-text-size';

function stored() {
  try { return localStorage.getItem(KEY) || 'standard'; } catch { return 'standard'; }
}

export function applyStoredTextSize() {
  const size = stored();
  if (size !== 'standard') document.documentElement.dataset.size = size;
}

export default function TextSize({ className }) {
  const [size, setSize] = useState(stored);

  useEffect(() => {
    const root = document.documentElement;
    if (size === 'standard') delete root.dataset.size;
    else root.dataset.size = size;
    try { localStorage.setItem(KEY, size); } catch { /* private mode: the choice lasts this visit */ }
  }, [size]);

  const i = SIZES.findIndex((x) => x.id === size);
  const next = SIZES[(i + 1) % SIZES.length];

  return (
    <button
      type="button"
      className={className}
      onClick={() => setSize(next.id)}
      aria-label={`Text size: ${SIZES[i].label}. Change to ${next.label}`}
    >
      <span aria-hidden="true">Text size: {SIZES[i].label}</span>
    </button>
  );
}
