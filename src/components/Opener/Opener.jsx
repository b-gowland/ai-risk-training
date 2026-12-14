// O5, "make one call first": one quick call on the home page, before the
// shelf. One tap gets an instant reaction (shape, tint and words, as in the
// player), the check, and a way on: the full situation or the list below.
// Nothing is stored or sent; it resets on a fresh visit.

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ToneMark } from '../../player/Decision.jsx';
import { OPENER } from './opener.js';
import s from './Opener.module.css';

export default function Opener({ fullTitle, count }) {
  const [picked, setPicked] = useState(null);
  const resultRef = useRef(null);
  const choice = OPENER.choices.find((c) => c.id === picked);

  useEffect(() => {
    if (choice) resultRef.current?.focus();
  }, [choice]);

  // The app routes on the hash, so "#all" can't be a plain link.
  const toList = () => {
    const list = document.getElementById('all');
    list?.scrollIntoView({ block: 'start' });
    list?.querySelector('h2')?.focus({ preventScroll: true });
  };

  return (
    <section className={s.opener} aria-labelledby="opener-q" data-testid="opener">
      <div className={s.message}>
        <p className={s.messageHead}>
          <span className={s.kind}>{OPENER.kind}</span> {OPENER.from}
        </p>
        <blockquote className={s.lines}>
          {OPENER.lines.map((l) => <p key={l}>{l}</p>)}
        </blockquote>
      </div>

      <h2 id="opener-q" className={s.question}>{OPENER.question}</h2>

      {!choice ? (
        <ul className={s.choices}>
          {OPENER.choices.map((c) => (
            <li key={c.id}>
              <button type="button" className={s.choice} onClick={() => setPicked(c.id)}>
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className={s.result} ref={resultRef} tabIndex={-1} data-tone={choice.quality}>
          <p className={s.chosen}>
            <span className={s.chosenLabel}>You chose:</span> {choice.label}
          </p>
          <div className={s.reaction}>
            <span className={s.mark}><ToneMark tone={choice.quality} /></span>
            <p>{choice.reaction}</p>
          </div>
          <p className={s.check}><strong>The check:</strong> {OPENER.check}</p>
          <div className={s.next}>
            <Link className={s.full} to={`/scenario/${OPENER.scenario}`}>
              Try the longer one: {fullTitle}
            </Link>
            <button type="button" className={s.more} onClick={toList}>
              Or pick from all {count} situations
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
