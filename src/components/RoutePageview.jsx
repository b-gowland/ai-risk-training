// Sends Plausible a pageview each time the app shows a different route,
// including the first. Plausible's own counting can't see the router's
// moves (public/plausible-init.js explains why), so this does it.
//
// The last address sent is kept outside the component: the shell can mount
// twice on the first load, and each mount would otherwise count the same
// page again (seen in the browser check, 6 Dec 2026).

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageview } from '../utils/analytics.js';

let lastSent = null;

export default function RoutePageview() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname === lastSent) return;
    lastSent = pathname;
    trackPageview();
  }, [pathname]);
  return null;
}
