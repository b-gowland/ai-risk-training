// Privacy.jsx — static privacy notice page at /#/privacy
// Every event listed here must match src/utils/analytics.js; the
// privacy-claims test in analytics.test.js checks the property names.

import { Link } from 'react-router-dom';

const s = {
  page: {
    width: '100%',
    background: 'linear-gradient(var(--sky), var(--ground) 20rem)',
  },
  inner: {
    maxWidth: '44rem',
    margin: '0 auto',
    padding: '2rem 1rem 4rem',
    fontFamily: 'var(--body)',
    lineHeight: 1.6,
    color: 'var(--ink)',
  },
  back: {
    display: 'inline-flex',
    alignItems: 'center',
    minHeight: 44,
    marginBottom: 32,
    fontSize: '1rem',
    color: 'var(--ink)',
    textDecoration: 'none',
  },
  h1: { fontSize: 'clamp(2.25rem, 8vw, 3.75rem)', fontWeight: 800, lineHeight: 1.02, marginBottom: 12, color: 'var(--ink)' },
  h2: { fontSize: '1.625rem', fontWeight: 800, marginTop: 36, marginBottom: 8, color: 'var(--ink)' },
  p:  { marginBottom: 14, fontSize: '1.0625rem', color: 'var(--ink-2)' },
  ul: { paddingLeft: 20, marginBottom: 14 },
  li: { fontSize: '1.0625rem', color: 'var(--ink-2)', marginBottom: 6 },
  strong: { fontWeight: 600, color: 'var(--ink)' },
  a:  { color: 'var(--ink)', textDecoration: 'underline' },
  divider: { border: 'none', borderTop: '1px solid var(--rule)', margin: '28px 0' },
};

export function Privacy() {
  return (
    <main id="main-content" style={s.page} tabIndex={-1}>
      <div style={s.inner}>
      <Link to="/" style={s.back}>Back to the stories</Link>
      <h1 style={s.h1}>Privacy notice</h1>
      <p style={s.p}>This notice covers the AI Risk Practice app (<a style={s.a} href="https://app.airiskpractice.org/" target="_blank" rel="noopener noreferrer">app.airiskpractice.org</a>). The reference library and the governance baseline closed on 28 November 2026; their addresses now redirect and collect nothing.</p>

      <hr style={s.divider}/>
      <h2 style={s.h2}>Who receives anything</h2>
      <p style={s.p}>
        Plausible Analytics is the only third party that receives anything when you use this app. The app
        serves its own fonts, images and code, so your browser does not contact Google Fonts or any other
        outside service.
      </p>

      <hr style={s.divider}/>
      <h2 style={s.h2}>What this site collects, and what it doesn't</h2>
      <p style={s.p}>
        This site uses <a style={s.a} href="https://plausible.io" target="_blank" rel="noopener noreferrer">Plausible Analytics</a>,
        a cookieless, privacy-first analytics tool. Plausible does not use cookies, does not collect personal data,
        and does not track you across sites or devices.
      </p>
      <p style={s.p}><strong style={s.strong}>What Plausible collects about each visit:</strong></p>
      <ul style={s.ul}>
        {['The page you visited', 'How you arrived (e.g. a search engine, a shared link, direct)', 'Your country (derived from IP address, which is never stored)', 'Your browser and device type', 'Your screen size'].map(item => (
          <li style={s.li} key={item}>{item}</li>
        ))}
      </ul>
      <p style={s.p}>
        No IP address is stored. Plausible does not create a persistent visitor identifier
        or track you across days, sites, or devices. No data is shared with advertising networks.
      </p>
      <p style={s.p}>
        Plausible's data policy:{' '}
        <a style={s.a} href="https://plausible.io/data-policy" target="_blank" rel="noopener noreferrer">plausible.io/data-policy</a>
      </p>

      <hr style={s.divider}/>
      <h2 style={s.h2}>Scenario interaction data</h2>
      <p style={s.p}>When you play a scenario, we record anonymous, aggregate information about how scenarios are used.</p>
      <p style={s.p}><strong style={s.strong}>What we track:</strong></p>
      <ul style={s.ul}>{[
        'That a scenario was started (scenario identifier and title, not your name or any personal detail)',
        'That a choice was made at a decision point, and its quality rating (good, partial or poor: a label from the scenario, not your words)',
        'Whether a recall question was answered or skipped, and the answer quality rating',
        'That a debrief was viewed and a scenario was completed, including its outcome identifier and category (good / warn / bad), score, door, and play number',
        'Whether you used the share or replay features on an outcome screen, including the share method',
        'Which optional “one thing you could do this week” action identifier you selected, including “none”; the identifier maps to a displayed action, but no free text is sent',
        'That a round of five quick cases was started or finished, and which of the two sets it was; your answers and your result are not sent',
        'That the print button on the discussion cards page was used, and whether it was for one scenario or all of them',
      ].map(item => <li style={s.li} key={item}>{item}</li>)}</ul>
      <p style={s.p}><strong style={s.strong}>What we do not track:</strong></p>
      <ul style={s.ul}>{[
        'Any text you type or say',
        'Which specific decision option label you selected (decision events record only whether it was rated good, partial, or poor)',
        'Any sequence linking your decisions across multiple plays or sessions',
        'Anything that could identify you as an individual',
      ].map(item => <li style={s.li} key={item}>{item}</li>)}</ul>
      <p style={s.p}>All interaction data is aggregate and anonymous by design. We store no identifier that would let a play be tied to a person, and we publish only aggregates.</p>

      <hr style={s.divider}/>
      <h2 style={s.h2}>How we use this data</h2>
      <p style={s.p}>We use aggregate scenario data to:</p>
      <ul style={s.ul}>
        {[
          'Understand which risk areas and decision points people find most challenging',
          'Improve and redesign scenarios where patterns suggest the content is unclear or the framing is not working',
          'Share public insights about AI risk literacy, for example by publishing findings such as "players most commonly struggled with decision X in scenario Y" in plain language',
        ].map(item => <li style={s.li} key={item}>{item}</li>)}
      </ul>
      <p style={s.p}>
        We do not sell data. We do not share data with third parties except as described above (Plausible, as our analytics provider).
        We do not use data for advertising or profiling of any kind.
      </p>
      <p style={s.p}>
        <strong style={s.strong}>A note on published findings:</strong> We only publish decision-level breakdowns once a scenario has been played enough times
        that no individual play could be inferred from the aggregate. In practice this means a minimum of 30 plays per scenario.
      </p>

      <hr style={s.divider}/>
      <h2 style={s.h2}>Cookies and consent</h2>
      <p style={s.p}>This site sets no analytics cookies and does not create persistent visitor identifiers. It therefore does not show an analytics-cookie consent banner. You can inspect your browser's storage at any time.</p>
      <p style={s.p}>If you change the text size, your browser remembers your choice on this device so the next page opens at the same size. It is stored only in your browser and is never sent to us or anyone else.</p>

      <hr style={s.divider}/>
      <h2 style={s.h2}>Contact</h2>
      <p style={s.p}>Questions about this privacy notice or the data practices described here: <a style={s.a} href="mailto:hello@airiskpractice.org">hello@airiskpractice.org</a></p>
      </div>
    </main>
  );
}
