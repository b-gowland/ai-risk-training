// A client-side route change does not trigger the browser's normal document
// navigation, so keyboard and screen-reader focus otherwise stays on the link
// that was activated. Scenario routes manage their finer-grained phase focus
// in ScenarioPlayer; every other route starts at its main content.
// The first page load is left alone so the skip link stays the first Tab stop.

import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

export default function RouteFocus() {
  const { pathname, state } = useLocation();
  const how = useNavigationType();
  const lastPath = useRef(pathname);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    // A followed link opens at the top. Going back keeps the reader's place.
    if (how !== 'POP' && !state?.to) document.documentElement.scrollTop = 0;
    if (pathname.startsWith('/scenario/')) return;
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [pathname, state, how]);

  return null;
}
