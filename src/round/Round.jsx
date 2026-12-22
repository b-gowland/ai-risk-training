// One round of five quick cases, played in place on the home page (set A)
// or on its own page (/round/a, /round/b). One tap gets a reaction, one more
// brings the next case. At the end: two plain counts, the rule, and a way on.
// The answers live in this component only: never stored, never sent. Two
// anonymous events say that a round was started and finished, and which set.

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ToneMark } from '../player/Decision.jsx';
import { downloadReminder } from '../player/reminder.js';
import { byId } from '../scenarios/index.js';
import { trackRoundFinished, trackRoundStarted } from '../utils/analytics.js';
import { ROUNDS, RULE, TITLE, resultWords, roundUrl, tally, toneOf } from './cases.js';
import s from './Round.module.css';

// `nested`: the round sits under a page section with its own h2.
export default function Round({ set = 'a', nested = false, onList }) {
  const H = nested ? 'h3' : 'h2';
  const round = ROUNDS[set];
  const total = round.cases.length;
  const [answers, setAnswers] = useState([]);
  const [at, setAt] = useState(0);
  const caseRef = useRef(null);
  const resultRef = useRef(null);
  const endRef = useRef(null);
  const c = round.cases[at];
  const answer = answers[at];

  // Move focus to what each tap brought up. Nothing moves on first load, so
  // the skip link stays the first stop.
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    const el = !c ? endRef.current : answer ? resultRef.current : caseRef.current;
    el?.focus({ preventScroll: !answer });
    if (!answer) el?.scrollIntoView?.({ block: 'start' });
  }, [at, answer, c]);

  const pick = (choice) => {
    moved.current = true;
    if (at === 0) trackRoundStarted(set);
    setAnswers([...answers, choice]);
  };
  const next = () => {
    moved.current = true;
    if (at + 1 === total) trackRoundFinished(set);
    setAt(at + 1);
  };

  if (!c) return <End H={H} round={round} answers={answers} endRef={endRef} onList={onList} />;

  const tone = answer && toneOf(c, answer);
  return (
    <section className={s.round} ref={caseRef} tabIndex={-1} aria-label={`${at + 1} of ${total}`} data-testid="round">
      <div className={s.steps} aria-hidden="true">
        {round.cases.map((x, i) => <span key={x.id} data-on={i <= at || undefined} />)}
      </div>
      <div className={s.message}>
        <p className={s.messageHead}>
          <span><span className={s.kind}>{c.kind}</span> {c.from}</span>
          <span className={s.count} aria-hidden="true">{at + 1} of {total}</span>
        </p>
        <blockquote className={s.lines}>
          {c.lines.map((l) => <p key={l}>{l}</p>)}
        </blockquote>
      </div>

      <H className={s.question}>{c.question}</H>

      {!answer ? (
        <ul className={s.choices}>
          {['go', 'check'].map((k) => (
            <li key={k}>
              <button type="button" className={s.choice} onClick={() => pick(k)}>
                <strong>{k === 'go' ? 'Go ahead:' : 'Check first:'}</strong> {c[k].label}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className={s.result} ref={resultRef} tabIndex={-1} data-tone={tone}>
          <p className={s.chosen}>
            <span className={s.chosenLabel}>You chose:</span> {c[answer].label}
          </p>
          <div className={s.reaction}>
            {/* The words beside it say what the shape shows. */}
            <span className={s.mark} aria-hidden="true"><ToneMark tone={tone} /></span>
            <div>
              <p className={s.verdict}>{verdict(c, answer)}</p>
              <p>{c[answer].reaction}</p>
            </div>
          </div>
          <div className={s.next}>
            <button type="button" className={s.full} onClick={next}>
              {at + 1 < total ? 'See the next one' : 'See how you went'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function verdict(c, answer) {
  if (c.needs === 'check') return answer === 'check' ? `This one needed a check.` : `This one needed a check first.`;
  return answer === 'go' ? `This one was fine to act on.` : `You didn't need to check this one.`;
}

function End({ H, round, answers, endRef, onList }) {
  const [copied, setCopied] = useState(false);
  const t = tally(round, answers);
  const url = roundUrl(round.id);

  const send = async () => {
    const text = `${TITLE} I ${resultWords(t)}. Try the same five: ${url}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 4000);
      }
    } catch { /* closed the share sheet, or no clipboard: the link is on screen */ }
  };

  return (
    <section className={s.round} ref={endRef} tabIndex={-1} aria-labelledby="round-end" data-testid="round-end">
      <H id="round-end" className={s.endTitle}>How you went</H>
      <dl className={s.counts}>
        <div>
          <dt>Needed a check, and you checked</dt>
          <dd>{t.checked.n} of {t.checked.of}</dd>
        </div>
        <div>
          <dt>Didn&rsquo;t need one, and you went ahead</dt>
          <dd>{t.went.n} of {t.went.of}</dd>
        </div>
      </dl>
      <p className={s.check}>{RULE}{round.extra && ` ${round.extra}`}</p>

      <div className={s.next}>
        <Link className={s.full} to={`/round/${round.other}`}>Play the other five</Link>
        <button type="button" className={s.second} onClick={send}>
          {copied ? 'Copied, ready to paste' : 'Send these five to someone'}
        </button>
        <button
          type="button"
          className={s.second}
          onClick={() => downloadReminder({
            id: `round-${round.other}`, title: TITLE, tell: RULE, url: roundUrl(round.other),
            line: `Five quick ones to see if it stuck`,
          })}
        >
          Add a reminder for two weeks
        </button>
      </div>
      <span className="srOnly" role="status">{copied ? 'Copied' : ''}</span>

      <p className={s.onward}>
        Want a longer one? <Link to={`/scenario/${round.longer}`}>{byId(round.longer).title}</Link>
        {onList && <>, or <button type="button" className={s.more} onClick={onList}>pick from the full list</button></>}.
      </p>
      <ul className={s.sources} aria-label="Sources">
        {round.sources.map((src) => (
          <li key={src.url}>
            Source for {src.claim}: {src.who}, <a href={src.url} target="_blank" rel="noreferrer">{src.title}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
