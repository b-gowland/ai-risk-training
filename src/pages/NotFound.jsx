// NotFound.jsx — catch-all for any unmatched hash route.
//
// Before this existed, a mistyped or stale hash (#/everydy, #/scenarios/a1,
// anything from an old link) matched no route and React Router rendered
// nothing at all — a blank white page with no way out. Silent, and
// indistinguishable from the app being broken.
//
// Two exits, because the two doors are the two things a lost visitor could
// have been looking for.

import { Link } from 'react-router-dom';

const s = {
  page: {
    maxWidth: 560,
    margin: '0 auto',
    padding: '96px 24px 64px',
    fontFamily: 'var(--body)',
    lineHeight: 1.7,
    color: 'var(--ink)',
    textAlign: 'center',
  },
  mark: { fontSize: 40, marginBottom: 20, color: 'var(--ink)' },
  h1: { fontSize: 24, fontWeight: 700, marginBottom: 10, color: 'var(--ink)' },
  p: { marginBottom: 32, fontSize: 17, color: 'var(--muted)' },
  row: { display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' },
  btn: {
    display: 'inline-block',
    padding: '11px 20px',
    fontSize: 17,
    borderRadius: 3,
    minHeight: 44,
    boxSizing: 'border-box',
    textDecoration: 'none',
    background: 'var(--action)',
    color: 'var(--action-ink)',
    border: '2px solid var(--action)',
    fontWeight: 600,
  },
  btnAlt: {
    display: 'inline-block',
    padding: '11px 20px',
    fontSize: 17,
    borderRadius: 3,
    minHeight: 44,
    boxSizing: 'border-box',
    textDecoration: 'none',
    background: 'transparent',
    color: 'var(--ink)',
    border: '2px solid var(--control)',
    fontWeight: 600,
  },
};

export function NotFound() {
  return (
    <main id="main-content" style={s.page} tabIndex={-1}>
      <div style={s.mark}>◎</div>
      <h1 style={s.h1}>That page isn&rsquo;t here</h1>
      <p style={s.p}>
        The link may be out of date, or the address may have a typo in it.
        Both doors are open.
      </p>
      <div style={s.row}>
        <Link to="/" style={s.btn}>Back to the start</Link>
      </div>
    </main>
  );
}
