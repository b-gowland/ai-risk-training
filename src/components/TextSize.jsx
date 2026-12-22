// Text size: three steps, remembered on this device only (localStorage; never
// sent anywhere, as the Privacy page says). Older-adult services offer one
// (Be Connected, Take Five), and browser zoom is not something every player
// knows about.

import { useEffect, useState } from 'react';
import { KEY, stored } from './textSize.js';

const SIZES = [
  { id: 'standard', label: 'Standard' },
  { id: 'large', label: 'Large' },
  { id: 'larger', label: 'Larger' },
];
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
      <span aria-hidden="true" className="textSizeLong">Text size</span>
      <span aria-hidden="true" className="textSizeShort">Aa</span>
    </button>
  );
}
