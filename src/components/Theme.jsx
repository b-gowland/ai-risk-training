// Dark colours: off until chosen, remembered on this device only (theme.js).
import { useState } from 'react';
import { KEY, apply, stored } from './theme.js';

export default function Theme({ className }) {
  const [theme, setTheme] = useState(stored);
  const other = theme === 'dark' ? 'light' : 'dark';
  const change = () => {
    apply(other);
    setTheme(other);
    try { localStorage.setItem(KEY, other); } catch { /* private mode: the choice lasts this visit */ }
  };
  return <button type="button" className={className} onClick={change}>Use {other} colours</button>;
}
