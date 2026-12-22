// App: the shell. A plain service bar, the outlet, a quiet footer.
// The bar is the "civic workbook" from the 6 Dec 2026 design sprint
// (prototype D): the name on the left, the few things you can do on the
// right, and nothing that competes with the page. During play the footer
// shrinks to one line.

import { Outlet, Link, useLocation } from 'react-router-dom';
import RouteFocus from './components/RouteFocus.jsx';
import RoutePageview from './components/RoutePageview.jsx';
import TextSize from './components/TextSize.jsx';
import Theme from './components/Theme.jsx';
import s from './Shell.module.css';

// HashRouter owns the URL fragment, so the browser's default jump to
// #main-content would be read as a route and land on NotFound. Move focus
// by hand instead and leave the URL alone.
function skipToMain(e) {
  const main = document.getElementById('main-content');
  if (!main) return;
  e.preventDefault();
  main.focus();
  main.scrollIntoView();
}

function Mark() {
  return (
    <svg className={s.mark} width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M6 8h10M6 12h10" stroke="currentColor" strokeWidth="2" />
      <path d="M6 16h6" stroke="var(--marker)" strokeWidth="3" />
    </svg>
  );
}

export default function App() {
  const playing = useLocation().pathname.startsWith('/scenario/');

  return (
    <div className={s.shell}>
      <a className={s.skipLink} href="#main-content" onClick={skipToMain}>Skip to main content</a>
      <RouteFocus />
      <RoutePageview />

      <header className={s.head}>
        <div className={s.headInner}>
          <Link className={s.brand} to="/"><Mark />AI Risk Practice</Link>
          <nav className={s.headNav} aria-label="Site">
            {playing
              ? <Link className={s.barBtn} to="/">All situations</Link>
              : <>
                  <Link className={s.navLink} to="/cards">Printable cards</Link>
                  <Link className={s.navLink} to="/about">About</Link>
                </>}
            <TextSize className={s.sizeBtn} />
          </nav>
        </div>
      </header>

      <Outlet />

      {playing ? (
        <footer className={s.footSlim}>
          <span>Free, no sign-up, nothing scored.</span>
          <span>Not legal or security advice.</span>
        </footer>
      ) : (
        <footer className={s.foot}>
          <div className={s.footInner}>
            <p className={s.footLine}>
              Short situations where AI could go wrong. You decide, then see what follows.
              Based on real incidents and known risks.
            </p>
            <nav className={s.footNav} aria-label="More">
              <Link to="/privacy">What we don&rsquo;t collect</Link>
              <a href="https://github.com/b-gowland/ai-risk-training" target="_blank" rel="noreferrer">Source code</a>
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">Free to reuse (CC BY 4.0)</a>
              <Theme className={s.themeBtn} />
              <span>Not legal or security advice.</span>
            </nav>
          </div>
        </footer>
      )}
    </div>
  );
}
