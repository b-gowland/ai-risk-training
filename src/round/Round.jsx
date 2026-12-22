// Five quick questions, played on the phone at the top of the home page. One
// tap gets what happened, one more brings the next. At the end: how you went,
// the rule, and where to go next.
// The answers live in this component only: never stored, never sent. Two
// anonymous events say that a round was started and finished, and which set.

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ToneMark } from '../player/Decision.jsx';
import { downloadReminder } from '../player/reminder.js';
import { byId } from '../scenarios/index.js';
import { trackRoundFinished, trackRoundStarted } from '../utils/analytics.js';
import { ROUNDS, RULE, TITLE, resultWords, roundUrl, tally, toneOf } from './cases.js';
import Message from './Message.jsx';
import s from './Round.module.css';

export default function Round({ set = 'a', onStep, onList }) {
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
    if (!el) return;
    el.focus({ preventScroll: true });
    // Bring the top of the phone up if the reader has scrolled past it, or if
    // what happened would run off the bottom of the screen.
    const { top, bottom } = el.getBoundingClientRect();
    if (top < 0 || (answer && bottom > window.innerHeight)) (caseRef.current ?? el).scrollIntoView?.({ block: 'start' });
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
    onStep?.(at + 1);
  };

  if (!c) return <End round={round} answers={answers} endRef={endRef} onList={onList} />;

  const tone = answer && toneOf(c, answer);
  return (
    <section className={s.phone} aria-label={`Question ${at + 1} of ${total}`} data-testid="round">
      <div className={s.screen} ref={caseRef} tabIndex={-1}>
        <Steps now={at + 1} total={total} />
        {/* The message stays, so you can look at it again knowing what it was. */}
        <Message c={c} answered={Boolean(answer)} />
        {!answer ? (
          <>
            <h2 className={s.question}>{c.question}</h2>
            <ul className={s.choices}>
              {['go', 'check'].map((k) => (
                <li key={k}>
                  <button type="button" className={s.choice} onClick={() => pick(k)}>{c[k].label}</button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className={s.result} ref={resultRef} tabIndex={-1} data-tone={tone}>
            <p className={s.chosen}>You chose: {c[answer].label}</p>
            <div className={s.reaction}>
              <p className={s.verdict}>
                {/* The words beside it say what the shape shows. */}
                <span className={s.mark} aria-hidden="true"><ToneMark tone={tone} /></span>
                {verdict(c, answer)}
              </p>
              <p>{c[answer].reaction}</p>
              <p className={s.keep}><strong>{c.needs === 'check' ? 'The check:' : 'How to tell:'}</strong> {c.keep}</p>
            </div>
            <button type="button" className={s.full} onClick={next}>
              {at + 1 < total ? 'See the next one' : 'See how you went'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function Steps({ now, total }) {
  return (
    <div className={s.steps} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => <i key={i} data-on={i < now || undefined} />)}
    </div>
  );
}

function verdict(c, answer) {
  if (c.needs === 'check') return answer === 'check' ? `This one needed a check.` : `This one needed a check first.`;
  return answer === 'go' ? `This one was fine to act on.` : `You didn't need to check this one.`;
}

function End({ round, answers, endRef, onList }) {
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

  const read = t.checked.n + t.went.n;
  return (
    <section className={s.phone} aria-labelledby="round-end" data-testid="round-end">
      <div className={s.screen} ref={endRef} tabIndex={-1}>
        <Steps now={answers.length} total={answers.length} />
        <h2 id="round-end" className={s.endTitle}>You read {read} of {answers.length} right</h2>
        <p className={s.counts}>You {resultWords(t)}.</p>
        <ul className={s.recap}>
          {round.cases.map((c, i) => {
            const tone = toneOf(c, answers[i]);
            return (
              <li key={c.id} data-tone={tone}>
                <ToneMark tone={tone} />
                <span>{c.short}</span>
                <span className="srOnly">: {verdict(c, answers[i])}</span>
              </li>
            );
          })}
        </ul>
        <div className={s.rule}>
          <h3>One rule to keep</h3>
          <p>{RULE}{round.extra && ` ${round.extra}`}</p>
        </div>

        <Link className={s.full} to={`/scenario/${round.longer}`}>Now try a story: {byId(round.longer).title}</Link>
        <button type="button" className={s.second} onClick={onList}>See all the stories</button>

        <ul className={s.more}>
          <li><Link to={`/round/${round.other}`}>Play the other five</Link></li>
          <li>
            <button type="button" onClick={send}>
              {copied ? 'Copied, ready to paste' : 'Send these five to someone'}
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => downloadReminder({
                id: `round-${round.other}`, title: TITLE, tell: RULE, url: roundUrl(round.other),
                line: `Five quick ones to see if it stuck`,
              })}
            >
              Add a reminder for two weeks
            </button>
          </li>
        </ul>
        <span className="srOnly" role="status">{copied ? 'Copied' : ''}</span>

        {round.sources.length > 0 && (
          <ul className={s.sources} aria-label="Sources">
            {round.sources.map((src) => (
              <li key={src.url}>
                Source for {src.claim}: {src.who}, <a href={src.url} target="_blank" rel="noreferrer">{src.title}</a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
