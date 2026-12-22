// Home, top to bottom:
//   1. The phone: what this is, and five quick questions you can start at once.
//   2. The stories: two plain lists, at home and at work.
//   3. More: the other five quick questions, and printable cards for a group.
// /round/a and /round/b show the same page with that set on the phone, so a
// link someone was sent lands on the whole site, not on a dead end.

import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Round from '../../round/Round.jsx';
import { ROUNDS, TITLE, roundMinutesWords } from '../../round/cases.js';
import Stories from './Stories.jsx';
import useField from '../useField.js';
import s from './Homepage.module.css';

// One field per question, in order.
const FIELDS = ['--pink', '--yellow', '--blue', '--orange', '--green'];

// The app routes on the hash, so "#stories" can't be a plain link.
function toStories() {
  const el = document.getElementById('stories');
  el?.scrollIntoView?.({ block: 'start' });
  el?.querySelector('h2')?.focus({ preventScroll: true });
}

export default function Homepage({ set = 'a' }) {
  const [step, setStep] = useState(0);
  const location = useLocation();
  useField(`var(${FIELDS[Math.min(step, FIELDS.length - 1)]})`);

  useEffect(() => {
    if (location.state?.to !== 'stories') return undefined;
    const t = setTimeout(toStories, 0);
    return () => clearTimeout(t);
  }, [location.key, location.state]);

  return (
    <main id="main-content" className={s.page} tabIndex={-1}>
      <section className={s.hero} aria-labelledby="home-title">
        <div className={s.heroIn}>
          <div className={s.words}>
            <h1 id="home-title" className={s.headline}>{TITLE}</h1>
            <p className={s.lede}>
              Free practice for AI scams and AI mistakes. Some of these five are traps and some are
              fine. Pick what you&rsquo;d do and see what happens.
            </p>
            <p className={s.facts}>Takes {roundMinutesWords(ROUNDS[set])}. No sign-up.</p>
          </div>
          <Round set={set} onStep={setStep} onList={toStories} />
        </div>
      </section>

      <Stories />

      <section className={s.more} aria-label="More to use">
        <div className={s.moreIn}>
          <div>
            <h2 className={s.moreTitle}>Five more quick ones</h2>
            <p>Different messages, same idea. Good to come back to in a couple of weeks.</p>
            <Link to={`/round/${ROUNDS[set].other}`} className={s.moreLink}>Play five more</Link>
          </div>
          <div>
            <h2 className={s.moreTitle}>Running a group session?</h2>
            <p>Every story also comes as printable cards for a table of three to six people.</p>
            <Link to="/cards" className={s.moreLink}>See the printable cards</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
