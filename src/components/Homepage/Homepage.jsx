// Home: one page. The task first, then the two featured situations (one per
// door, fixed, §3), then every situation listed by door.
//
// Layout from the 6 Dec 2026 design sprint (prototype D, "civic workbook").
// The starter watercolours are gone: the pictures are the scenarios' own
// objects, drawn small (a phone ringing, a work document), because
// decorative images lower learning and these were probably AI-made
// (experience review, 6 Dec).

import { Link } from 'react-router-dom';
import { scenarios, FEATURED_PAIR } from '../../scenarios/index.js';
import { rangeDigits, minutesShort, minutesWords } from '../../engine/timing.js';
import s from './Homepage.module.css';

function PhoneRinging() {
  return (
    <svg className={s.object} viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
      <rect x="20" y="8" width="24" height="48" rx="4" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M28 49h8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="24" r="5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M10 22c-3 6-3 14 0 20M15 26c-1.5 3.5-1.5 8.5 0 12M54 22c3 6 3 14 0 20M49 26c1.5 3.5 1.5 8.5 0 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function WorkDocument() {
  return (
    <svg className={s.object} viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
      <path d="M16 6h24l10 10v42H16z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M40 6v10h10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M22 26h22M22 33h22M22 40h14" stroke="currentColor" strokeWidth="2.5" />
      <path d="M22 47h18" stroke="var(--marker)" strokeWidth="5" />
    </svg>
  );
}

export default function Homepage() {
  const pair = FEATURED_PAIR.map((id) => scenarios.find((sc) => sc.id === id)).filter(Boolean);
  const home = scenarios.filter((sc) => sc.door === 'home');
  const work = scenarios.filter((sc) => sc.door === 'work');

  return (
    <main id="main-content" className={s.page} tabIndex={-1}>
      <section className={s.hero} aria-labelledby="home-title">
        <h1 id="home-title" className={s.headline}>What would you do?</h1>
        <p className={s.lede}>
          Free practice for when AI goes wrong: a call that sounds like family, an AI answer
          that&rsquo;s confidently wrong, a shortcut at work. You decide, then see what follows.
        </p>
        <p className={s.facts}>
          {rangeDigits(scenarios)} each. Free, no sign-up, and nothing is scored.
        </p>

        <div className={s.featured}>
          {pair.map((sc) => (
            <section key={sc.id} className={s.feature} aria-labelledby={`f-${sc.id}`}>
              <div className={s.featureTop}>
                {sc.door === 'home' ? <PhoneRinging /> : <WorkDocument />}
                <p className={s.kicker}>{sc.door === 'home' ? 'At home' : 'At work'}</p>
              </div>
              <h2 id={`f-${sc.id}`} className={s.featureTitle}>{sc.title}</h2>
              <p className={s.featureHook}>{sc.hook}</p>
              <div className={s.featureFoot}>
                <Link className={s.start} to={`/scenario/${sc.id}`} aria-describedby={`f-${sc.id}`}>
                  Start this situation
                </Link>
                <span className={s.muted}>Takes {minutesWords(sc)}</span>
              </div>
            </section>
          ))}
        </div>
      </section>

      <section className={s.index} id="all" aria-labelledby="all-title">
        <h2 id="all-title" className={s.indexTitle}>All {scenarios.length} situations</h2>
        <p className={s.indexSub}>Start with whichever one sounds most like your week.</p>
        <div className={s.directory}>
          <Group label="At home" items={home} />
          <Group label="At work" items={work} />
        </div>

        <Link to="/cards" className={s.cards}>
          <span className={s.cardsTitle}>Running a session?</span>
          <span className={s.cardsLine}>
            Every situation also comes as printable discussion cards for a table of three to
            six, at work, in a class or at a community group.
          </span>
        </Link>
      </section>
    </main>
  );
}

function Group({ label, items }) {
  const id = `door-${label.replace(/\s+/g, '-').toLowerCase()}`;
  return (
    <section className={s.group} aria-labelledby={id}>
      <h3 id={id} className={s.groupTitle}>{label}</h3>
      <ul className={s.rows}>
        {items.map((sc) => (
          <li key={sc.id}>
            <Link to={`/scenario/${sc.id}`} className={s.row}>
              <span className={s.rowTitle}>{sc.title}</span>
              <span className={s.rowTime}>{minutesShort(sc)}</span>
              <span className={s.rowLine}>{sc.shelfLine}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
