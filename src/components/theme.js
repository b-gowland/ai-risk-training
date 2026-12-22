// Light colours for everyone unless they choose dark in the footer (22 Dec 2026).
// Following the device sent people with a dark phone or computer to a black
// home page. Kept in this browser only, like the text size (see the Privacy page).
export const KEY = 'airp-colours';

export function stored() {
  try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
}

export function apply(theme) {
  if (theme === 'dark') document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
}

// Called before the first paint, so chosen colours don't flash.
export const applyStoredTheme = () => apply(stored());
