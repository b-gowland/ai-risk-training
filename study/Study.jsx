// Study — the whole remote usability round on one page.
//
// Steps: consent → case 1 (baseline) → scenario → what it teaches → case 2
// (matched) → case 3 (genuine call) → feedback → submit → back to Prolific.
//
// Nothing here loads analytics. Answers stay in memory until the final submit,
// which posts once to /api/response on this study's own host (see
// functions/api/response.js). In preview mode (no Prolific ID in the address,
// or ?preview=1) nothing is sent and the answers are shown on screen instead.

import { useState, useMemo, useEffect, useRef } from 'react';
import {
  CASES, CONFIDENCE, GENUINE_REVEAL, FEEDBACK, CONSENT, TEXT_LIMIT, SCENARIO, STUDY_VERSION, studyMinutes,
} from './questions.js';
import StudyScenario from './StudyScenario.jsx';
import { shuffled, assignOrder } from './order.js';
import p from '../src/player/Player.module.css';
import st from './study.module.css';

const params = new URLSearchParams(window.location.search);
const PID = params.get('PROLIFIC_PID') || '';
const STUDY_ID = params.get('STUDY_ID') || '';
const SESSION_ID = params.get('SESSION_ID') || '';
const PREVIEW = !PID || params.get('preview') === '1';
// Read once at load, outside render.
const SEED = PID || SESSION_ID || String(Math.random());
const LOADED_AT = performance.now();

const deviceClass = () => {
  const w = window.innerWidth;
  return w < 600 ? 'phone' : w < 1024 ? 'tablet' : 'computer';
};

const STEPS = ['consent', 'pre', 'scenario', 'teach', 'post', 'genuine', 'feedback', 'done'];

export default function Study() {
  const seed = SEED;
  const [order] = useState(() => assignOrder(seed));
  const [step, setStep] = useState('consent');
  const [answers, setAnswers] = useState({});
  const [times, setTimes] = useState({});
  const started = useRef(LOADED_AT);
  const top = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    top.current?.focus({ preventScroll: true });
  }, [step]);

  const next = (patch = {}) => {
    const now = performance.now();
    setTimes((t) => ({ ...t, [step]: Math.round((now - started.current) / 1000) }));
    started.current = now;
    setAnswers((a) => ({ ...a, ...patch }));
    setStep(STEPS[STEPS.indexOf(step) + 1]);
  };

  const index = STEPS.indexOf(step);
  const total = STEPS.length - 2;

  return (
    <main id="main-content" className={step === 'scenario' ? `${st.wrap} ${st.wide}` : st.wrap} tabIndex={-1} ref={top}>
      <header className={st.head}>
        <p className={st.brand}>AI Risk Practice: user study</p>
        {step !== 'consent' && step !== 'done' && (
          <p className={st.progress}>Part {index} of {total}</p>
        )}
        {PREVIEW && <p className={st.preview}>Preview: answers are not sent anywhere.</p>}
      </header>

      {step === 'consent' && <Consent onAgree={() => next({ consent: true })} />}
      {step === 'pre' && (
        <Case key="pre" c={CASES[order[0]]} seed={seed} label="Question 1" onDone={(r) => next({ pre: r })} />
      )}
      {step === 'scenario' && (
        <StudyScenario scenario={SCENARIO} onDone={(r) => next({ scenario: r })} />
      )}
      {step === 'teach' && <Teach onDone={() => next()} />}
      {step === 'post' && (
        <Case key="post" c={CASES[order[1]]} seed={seed} label="Question 2" onDone={(r) => next({ post: r })} />
      )}
      {step === 'genuine' && (
        <Case key="genuine" c={CASES.G} seed={seed} label="Question 3" reveal={GENUINE_REVEAL}
          onDone={(r) => next({ genuine: r })} />
      )}
      {step === 'feedback' && <Feedback onDone={(r) => next({ feedback: r })} />}
      {step === 'done' && (
        <Submit record={{
          version: STUDY_VERSION, pid: PID, studyId: STUDY_ID, sessionId: SESSION_ID,
          order: order.join(''), device: deviceClass(), seconds: times, ...answers,
        }} />
      )}
    </main>
  );
}

function Consent({ onAgree }) {
  const [ok, setOk] = useState(false);
  return (
    <article className={p.screen} tabIndex={-1} aria-labelledby="consent-title">
      <div className={p.body}>
        <h1 id="consent-title" className={p.title}>{CONSENT.title}</h1>
        <div className={p.prose}>
          {CONSENT.paras.map((t, i) => <p key={i}>{t}</p>)}
          <p>It takes about {studyMinutes()} minutes.</p>
          <h2 className={st.h2}>What we keep</h2>
          <ul>{CONSENT.stored.map((t, i) => <li key={i}>{t}</li>)}</ul>
          <p>{CONSENT.notStored}</p>
          <p>{CONSENT.use}</p>
          <p>{CONSENT.keep}</p>
          <p>{CONSENT.withdraw}</p>
        </div>
        <label className={st.agree}>
          <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} />
          <span>{CONSENT.agree}</span>
        </label>
        <button type="button" className={p.primary} disabled={!ok} onClick={onAgree}>Start the study</button>
      </div>
    </article>
  );
}

function Radio({ name, legend, options, value, onChange, disabled = false }) {
  return (
    <fieldset className={st.fieldset} disabled={disabled}>
      <legend className={st.legend}>{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className={st.option}>
          <input type="radio" name={name} value={o.value} checked={value === o.value}
            onChange={() => onChange(o.value)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Case({ c, seed, label, reveal, onDone }) {
  const options = useMemo(() => shuffled(c.options, seed + c.id), [c, seed]);
  const [choice, setChoice] = useState(null);
  const [sure, setSure] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const ready = choice && sure;
  const record = () => ({
    case: c.id, choice, confidence: Number(sure),
    shownOrder: options.map((o) => o.code).join(','),
  });

  return (
    <article className={p.screen} tabIndex={-1} aria-labelledby={`case-${c.id}`}>
      <div className={p.body}>
        <p className={p.beat}>{label}</p>
        <h1 id={`case-${c.id}`} className={st.caseTitle}>{c.question}</h1>
        <div className={p.prose}>{c.prompt.map((t, i) => <p key={i}>{t}</p>)}</div>
        <Radio name={`choice-${c.id}`} legend="Choose one" value={choice} onChange={setChoice}
          options={options.map((o) => ({ value: o.code, label: o.label }))} disabled={revealed} />
        <Radio name={`sure-${c.id}`} legend={CONFIDENCE.question} value={sure} onChange={setSure}
          options={CONFIDENCE.options.map((t, i) => ({ value: String(i + 1), label: t }))} disabled={revealed} />
        {revealed && <p className={st.reveal} role="status">{reveal}</p>}
        <button type="button" className={p.primary} disabled={!ready}
          onClick={() => (reveal && !revealed ? setRevealed(true) : onDone(record()))}>
          {reveal && !revealed ? 'Save my answer' : 'Next'}
        </button>
      </div>
    </article>
  );
}

function Teach({ onDone }) {
  return (
    <article className={p.screen} tabIndex={-1} aria-labelledby="teach-title">
      <div className={p.body}>
        <p className={p.beat}>What this scenario is about</p>
        <h1 id="teach-title" className={p.title}>{SCENARIO.title}</h1>
        <div className={p.prose}>
          {SCENARIO.debrief.frame.map((t, i) => <p key={i}>{t}</p>)}
          <p><strong>{SCENARIO.tell}</strong></p>
        </div>
        <button type="button" className={p.primary} onClick={onDone}>Next</button>
      </div>
    </article>
  );
}

function Feedback({ onDone }) {
  const [v, setV] = useState({});
  const set = (id, value) => setV((x) => ({ ...x, [id]: value }));
  const ready = FEEDBACK.filter((f) => f.kind !== 'text').every((f) => v[f.id]);
  return (
    <article className={p.screen} tabIndex={-1} aria-labelledby="fb-title">
      <div className={p.body}>
        <p className={p.beat}>Last part</p>
        <h1 id="fb-title" className={st.caseTitle}>Tell us what was hard or unclear</h1>
        <p className={st.note}>Please don't type your name or other personal details.</p>
        {FEEDBACK.map((f) => {
          if (f.kind === 'text') {
            return (
              <label key={f.id} className={st.textLabel}>
                <span className={st.legend}>{f.label} <span className={st.optional}>(optional)</span></span>
                <textarea rows={3} maxLength={TEXT_LIMIT} value={v[f.id] || ''}
                  onChange={(e) => set(f.id, e.target.value)} />
              </label>
            );
          }
          const options = f.options.map((t, i) => ({ value: f.kind === 'scale' ? String(i + 1) : t, label: t }));
          return <Radio key={f.id} name={f.id} legend={f.label} options={options} value={v[f.id]}
            onChange={(x) => set(f.id, x)} />;
        })}
        <button type="button" className={p.primary} disabled={!ready} onClick={() => onDone(v)}>
          Finish
        </button>
      </div>
    </article>
  );
}

function Submit({ record }) {
  const [payload] = useState(record);
  const [state, setState] = useState(PREVIEW ? 'preview' : 'sending');
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (PREVIEW) return;
    let cancelled = false;
    fetch('/api/response', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(({ completionUrl }) => {
        if (cancelled) return;
        setState('saved');
        window.location.assign(completionUrl);
      })
      .catch(() => !cancelled && setState('failed'));
    return () => { cancelled = true; };
  }, [payload, tries]);

  return (
    <article className={p.screen} tabIndex={-1} aria-labelledby="done-title">
      <div className={p.body}>
        <h1 id="done-title" className={p.title}>Thank you</h1>
        {state === 'sending' && <p role="status">Saving your answers…</p>}
        {state === 'saved' && <p role="status">Saved. Taking you back to Prolific…</p>}
        {state === 'failed' && (
          <>
            <p role="alert">Your answers didn't save. Please check your connection and try again.</p>
            <button type="button" className={p.primary} onClick={() => { setState('sending'); setTries((n) => n + 1); }}>
              Try again
            </button>
            {tries >= 2 && (
              <p>If it still doesn't work, send us a message through Prolific and we'll sort out your payment.</p>
            )}
          </>
        )}
        {state === 'preview' && (
          <>
            <p>Preview mode. This is what would be saved:</p>
            <pre className={st.pre}>{JSON.stringify(payload, null, 2)}</pre>
          </>
        )}
      </div>
    </article>
  );
}
