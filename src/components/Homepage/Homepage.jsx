// Home: one page. One quick call first (O5, 14 Dec 2026), then the task,
// the two featured situations (one per door, fixed, §3), then every
// situation listed by door.
//
// Layout from the 6 Dec 2026 design sprint (prototype D, "civic workbook").
// Stage 1 (14 Dec 2026, owner: light pictures and colour): each featured
// situation opens with its door's setting picture, and each door has its
// colour (rust for home, Prussian blue for work), always next to its words.
// The pictures sit here and on the start screen, never beside a decision.

import { Link } from 'react-router-dom';
import { scenarios, FEATURED_PAIR } from '../../scenarios/index.js';
import { rangeDigits, minutesShort, minutesWords } from '../../engine/timing.js';
import { DoorArt, DoorTile } from '../DoorArt/DoorArt.jsx';
import Opener from '../Opener/Opener.jsx';
import { OPENER } from '../Opener/opener.js';
import s from './Homepage.module.css';

export default function Homepage() {
  const pair = FEATURED_PAIR.map((id) => scenarios.find((sc) => sc.id === id)).filter(Boolean);
  const home = scenarios.filter((sc) => sc.door === 'home');
  const work = scenarios.filter((sc) => sc.door === 'work');

  return (
    <main id="main-content" className={s.page} tabIndex={-1}>
      <section className={s.hero} aria-labelledby="home-title">
        <h1 id="home-title" className={s.headline}>What would you do?</h1>
        {/* O5 (owner, 14 Dec 2026): one quick call before the shelf. */}
        <Opener
          fullTitle={scenarios.find((sc) => sc.id === OPENER.scenario)?.title}
          count={scenarios.length}
        />
        <p className={s.lede}>
          Free practice for when AI goes wrong: a call that sounds like family, an AI answer
          that&rsquo;s confidently wrong, a shortcut at work. You decide, then see what follows.
        </p>
        <p className={s.facts}>
          {rangeDigits(scenarios)} each. Free, no sign-up, and nothing is scored.
        </p>

        <div className={s.featured}>
          {pair.map((sc) => (
            <section key={sc.id} className={s.feature} data-door={sc.door} aria-labelledby={`f-${sc.id}`}>
              <div className={s.featureTop}>
                <DoorArt door={sc.door} className={s.featureArt} eager sizes="9rem" />
                <div>
                  <p className={s.kicker}>{sc.door === 'home' ? 'At home' : 'At work'}</p>
                  <h2 id={`f-${sc.id}`} className={s.featureTitle}>{sc.title}</h2>
                </div>
              </div>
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
        <h2 id="all-title" className={s.indexTitle} tabIndex={-1}>All {scenarios.length} situations</h2>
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
  const door = label === 'At home' ? 'home' : 'work';
  return (
    <section className={s.group} data-door={door} aria-labelledby={id}>
      <h3 id={id} className={s.groupTitle}><DoorTile door={door} />{label}</h3>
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
