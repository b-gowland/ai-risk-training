// Home: one page, in the order a stranger needs it (22 Dec 2026, owner: "there
// is nothing saying what that is, what to do after").
//   1. What this is, with the kitchen-table picture and one button.
//   2. The quick round, with how it works beside it.
//   3. Whole situations: one At home, one At work, then the full list.
//   4. The printable cards.
// Before this, the round opened the page with no introduction, because the home
// page was scored on how fast a visitor could play and not on whether they knew
// what they were playing.
//
// Pictures show a door's setting and sit here and on the start screen, never
// beside a decision (placement rule I6), so none sits beside the round.

import { Link } from 'react-router-dom';
import { scenarios, FEATURED_PAIR } from '../../scenarios/index.js';
import { rangeDigits, minutesShort, minutesWords } from '../../engine/timing.js';
import { DoorArt, DoorTile } from '../DoorArt/DoorArt.jsx';
import Round from '../../round/Round.jsx';
import { ROUNDS, TITLE, roundMinutesWords } from '../../round/cases.js';
import s from './Homepage.module.css';

// The app routes on the hash, so "#all" and "#quick" can't be plain links.
function goTo(id) {
  const el = document.getElementById(id);
  el?.scrollIntoView({ block: 'start' });
  el?.querySelector('h2')?.focus({ preventScroll: true });
}

export default function Homepage() {
  const pair = FEATURED_PAIR.map((id) => scenarios.find((sc) => sc.id === id)).filter(Boolean);
  const home = scenarios.filter((sc) => sc.door === 'home');
  const work = scenarios.filter((sc) => sc.door === 'work');

  return (
    <main id="main-content" className={s.page} tabIndex={-1}>
      <section className={s.hero} aria-labelledby="home-title">
        <div className={s.heroWords}>
          <h1 id="home-title" className={s.headline}>Free practice for AI scams and AI mistakes</h1>
          <p className={s.lede}>
            You get a message or an answer from AI, decide what you&rsquo;d do, and see what
            happens. No sign-up and nothing to install.
          </p>
          <div className={s.heroFoot}>
            <button type="button" className={s.start} onClick={() => goTo('quick')}>Try five quick ones</button>
            <span>Takes {roundMinutesWords(ROUNDS.a)}</span>
          </div>
        </div>
        <DoorArt door="home" className={s.heroArt} eager sizes="(min-width: 760px) 28rem, 100vw" />
      </section>

      <section className={s.quick} id="quick" aria-labelledby="quick-title">
        <div className={s.quickWords}>
          <h2 id="quick-title" className={s.sectionTitle} tabIndex={-1}>{TITLE}</h2>
          <p>Five short messages and AI answers. For each one, choose what you&rsquo;d do. Some are fine to act on.</p>
          <p>At the end you see how you went and get one rule to keep.</p>
        </div>
        <Round set="a" nested onList={() => goTo('all')} />
      </section>

      <section className={s.whole} aria-labelledby="whole-title">
        <h2 id="whole-title" className={s.sectionTitle}>Then try a whole situation</h2>
        <p className={s.sectionLine}>
          You&rsquo;re in the story, and your choices change how it ends. Each takes {rangeDigits(scenarios)}.
        </p>
        <div className={s.featured}>
          {pair.map((sc) => (
            <section key={sc.id} className={s.feature} data-door={sc.door} aria-labelledby={`f-${sc.id}`}>
              <DoorArt door={sc.door} className={s.featureArt} />
              <p className={s.kicker}>{sc.door === 'home' ? 'At home' : 'At work'}</p>
              <h3 id={`f-${sc.id}`} className={s.featureTitle}>{sc.title}</h3>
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
        <h2 id="all-title" className={s.sectionTitle} tabIndex={-1}>All {scenarios.length} situations</h2>
        <p className={s.sectionLine}>Start with whichever one sounds most like your week.</p>
        <div className={s.directory}>
          <Group label="At home" items={home} />
          <Group label="At work" items={work} />
        </div>

        <Link to="/cards" className={s.cards}>
          <span className={s.cardsTitle}>Running a group session?</span>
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
