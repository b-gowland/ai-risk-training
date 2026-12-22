// App: the shell. A bar in the page's own colour, the page, the footer.
// During a story the footer shrinks to one line.

import { Outlet, Link, useLocation } from 'react-router-dom';
import RouteFocus from './components/RouteFocus.jsx';
import RoutePageview from './components/RoutePageview.jsx';
import TextSize from './components/TextSize.jsx';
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

// A message with a question in it.
function Mark() {
  return (
    <svg className={s.mark} width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#2b0a3d" />
      <path fill="#ffd84a" d="M10 6h12a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-5l-6 5v-5h-1a5 5 0 0 1-5-5v-7a5 5 0 0 1 5-5z" />
      <path fill="none" stroke="#2b0a3d" strokeWidth="2.4" strokeLinecap="round" d="M13.2 12.2a2.9 2.9 0 1 1 4.1 2.6c-.9.4-1.3.9-1.3 1.7" />
      <circle cx="16" cy="19.6" r="1.5" fill="#2b0a3d" />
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
            <Link className={s.navLink} to="/" state={{ to: 'stories' }}>{playing ? 'All stories' : 'Stories'}</Link>
            {!playing && <Link className={`${s.navLink} ${s.wideOnly}`} to="/cards">Printable cards</Link>}
            {!playing && <Link className={s.navLink} to="/about">About</Link>}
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
              Free practice for AI scams and AI mistakes. You decide, then see what happens.
              Based on real incidents and known risks.
            </p>
            <nav className={s.footNav} aria-label="More">
              <Link to="/cards">Printable cards</Link>
              <Link to="/privacy">What we don&rsquo;t collect</Link>
              <a href="https://github.com/b-gowland/ai-risk-training" target="_blank" rel="noreferrer">Source code</a>
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">Free to reuse (CC BY 4.0)</a>
              <span>Not legal or security advice.</span>
            </nav>
          </div>
        </footer>
      )}
    </div>
  );
}
