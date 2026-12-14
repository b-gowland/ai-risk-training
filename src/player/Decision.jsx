// Decision: prose, optional artefact, the question, the options.
//
// §4.3–4.4. Committing is irreversible, and the consequence is returned in
// place: the screen does not change to deliver a verdict, and no word in it
// grades the choice. The player draws the conclusion.
//
// O2 (owner, 14 Dec 2026): the play-through found players couldn't tell a
// good choice from a poor one, because the tone was a thin side border that
// all but vanished in dark mode. The consequence now sits on a tinted panel
// with a strong edge and a shape (a tick, a half circle, a warning triangle),
// still with no grading word on screen. The shape has a short text
// equivalent for screen readers (WCAG 1.1.1), worded as what happened.
//
// Layout (design sprint, 6 Dec 2026, prototype D): when there is evidence (an
// artefact) and a question, they sit side by side on wide screens, so the
// player can look at the call while they answer, and the question is in view
// in a 960x600 LMS frame. On a phone they stack in reading order.
//
// The step bar is a learning feature, not decoration: unclear decision points
// are one of the documented ways branching scenarios lose people.

import { useEffect, useMemo, useRef, useState } from 'react';
import Artefact from '../components/Artefact/Artefact.jsx';
import { FlagPicker, FlagReveal } from './Flags.jsx';
import { stepLabel } from './depth.js';
import CallCard from './CallCard.jsx';
import { resolveParas } from '../engine/narrativeEngine.js';
import s from './Player.module.css';

export default function Decision({ node, path, revealedChoice, onCommit, onAdvance, index, minDepth, rest, scenarioTitle }) {
  const consequenceRef = useRef(null);
  const promptRef = useRef(null);
  // Flags are per node: what was picked is kept with the node it belongs to,
  // so a new node starts with nothing picked. `done` is null until the player
  // presses "See the choices" or "Skip this".
  const [flagState, setFlagState] = useState({ node: null, picked: [], done: null });
  const mine = flagState.node === node ? flagState : { node, picked: [], done: null };
  const flagged = mine.done;
  const toggle = (id) => setFlagState({
    ...mine,
    picked: mine.picked.includes(id) ? mine.picked.filter((x) => x !== id) : [...mine.picked, id],
  });
  // The flags step unmounts the button that was just pressed; without this,
  // focus falls to <body> and a keyboard or screen-reader user is sent back
  // to the top of the page (WCAG 2.4.3, 6 Dec 2026). Focus the question.
  const finishFlags = (picked) => {
    setFlagState({ node, picked, done: picked });
    requestAnimationFrame(() => promptRef.current?.focus());
  };
  // The ringing call card (Stage 1, 14 Dec 2026): a call artefact with `ring`
  // shows the phone ringing first. The question waits until the call is read.
  const [callRead, setCallRead] = useState(null);
  const evidenceRef = useRef(null);
  const ringing = Boolean(node.artefact?.ring) && callRead !== node && !revealedChoice;
  const readCall = () => {
    setCallRead(node);
    requestAnimationFrame(() => evidenceRef.current?.focus());
  };
  const needsFlags = Boolean(node.flags) && flagged === null && !revealedChoice;

  // Where the ticked signs are in the call. Shown while picking; after the
  // reveal, the real signs are shown in the list, not the call.
  const marked = useMemo(() => {
    if (!node.flags || revealedChoice) return null;
    const set = new Set();
    for (const f of node.flags.items) if (mine.picked.includes(f.id)) for (const a of f.at || []) set.add(a);
    return set;
  }, [node.flags, mine.picked, revealedChoice]);

  // After a choice, "Keep going" can sit below the fold on a laptop (found in
  // a play-through at 1536x730, 14 Dec 2026), so the player sees the
  // consequence and no way on. Focus the consequence without jumping, then
  // bring the button into view with the least scrolling that shows it.
  //
  // Stage 1 QA (14 Dec 2026): scrolling the button into view could push the
  // consequence itself off the top at 1536x730 (125%), so the player saw the
  // warning signs but not what their choice did. Scroll only as far as keeps
  // the top of the consequence in view; the consequence wins over the button.
  const actionsRef = useRef(null);
  const resultRef = useRef(null);
  useEffect(() => {
    if (!revealedChoice || !consequenceRef.current) return;
    consequenceRef.current.focus({ preventScroll: true });
    const a = actionsRef.current?.getBoundingClientRect();
    const r = resultRef.current?.getBoundingClientRect();
    if (!a || !r) return;
    const needed = a.bottom - window.innerHeight + 16;
    const room = r.top - 16;
    // The consequence opens where the choices were, so if the page was
    // already scrolled down its top can sit above the screen (live QA,
    // 14 Dec: the voice-clone call at 960x600 hid "You chose:"). Then
    // scroll up to it; otherwise scroll down as far as the rule above allows.
    const by = room < 0 ? room : Math.min(needed, room);
    if (by !== 0) window.scrollBy({ top: by, behavior: 'auto' });
  }, [revealedChoice]);

  const ticks = Math.max(minDepth, index, rest ? index - 1 + rest.min : 0);
  const label = rest ? stepLabel(index, rest) : `Decision ${index}`;
  const split = Boolean(node.artefact && node.decision && !ringing);

  const question = node.decision && !ringing && (
    <section className={s.panel} aria-label="Your decision">
      {!needsFlags && <h2 className={s.prompt} ref={promptRef} tabIndex={-1}>{node.decision.prompt}</h2>}

      {needsFlags && (
        <FlagPicker flags={node.flags} picked={mine.picked} onToggle={toggle} onDone={finishFlags} />
      )}

      {!revealedChoice && !needsFlags && (
        <ul className={s.options}>
          {node.decision.choices.map((c) => (
            <li key={c.id}>
              <button type="button" className={s.option} onClick={() => onCommit(c)}>
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      )}

      {revealedChoice && (
        <div className={s.consequence} ref={resultRef}>
          <p className={s.chosen}><span className={s.chosenLabel}>You chose:</span> {revealedChoice.label}</p>
          <div
            className={s.consequenceBody}
            ref={consequenceRef}
            tabIndex={-1}
            data-tone={revealedChoice.quality}
          >
            <ToneMark tone={revealedChoice.quality} />
            <p>{revealedChoice.consequence}</p>
          </div>
          {node.flags && <FlagReveal flags={node.flags} picked={flagged || []} />}
          <div className={s.actions} ref={actionsRef}>
            <button type="button" className={s.primary} onClick={onAdvance}>Keep going</button>
          </div>
        </div>
      )}
    </section>
  );

  return (
    <article className={s.screen} tabIndex={-1} aria-labelledby="decision-step">
      <div className={s.stepBar}>
        {scenarioTitle && <p className={s.caseTitle}>{scenarioTitle}</p>}
        <p className={s.stepCount} aria-hidden="true">{label}</p>
        <div className={s.rail} aria-hidden="true">
          {Array.from({ length: ticks }, (_, i) => (
            <span
              key={i}
              className={`${s.tick} ${i < index - 1 ? s.tickDone : ''} ${i === index - 1 ? s.tickNow : ''}`}
            />
          ))}
        </div>
        {/* The page's h1 (the question is an h2); visually it is the step count. */}
        <h1 id="decision-step" className="srOnly">{label}</h1>
      </div>

      <div className={split ? s.workbench : s.single}>
        <div className={s.evidence}>
          <div className={s.prose}>
            {resolveParas(node.prose, path).map((para, i) => <p key={i}>{para}</p>)}
          </div>
          {node.artefact && ringing && <CallCard ring={node.artefact.ring} onRead={readCall} />}
          {node.artefact && !ringing && (
            <div ref={evidenceRef} tabIndex={-1} aria-label={node.artefact.ring ? 'The call' : undefined}>
              <Artefact artefact={node.artefact} marked={marked} />
            </div>
          )}
          {!split && question}
        </div>
        {split && question}
      </div>

      {!node.decision && (
        <div className={s.actions}>
          <button type="button" className={s.primary} onClick={onAdvance}>Keep going</button>
        </div>
      )}
    </article>
  );
}

// The shape that carries the tone, so it never relies on colour alone.
const TONE_TEXT = {
  good: 'This helped.',
  partial: 'This went partly well.',
  poor: 'This made things worse.',
};

export function ToneMark({ tone }) {
  if (!TONE_TEXT[tone]) return null;
  return (
    <span className={s.toneMark} data-testid={`tone-${tone}`}>
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false">
        {tone === 'good' && (
          <>
            <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {tone === 'partial' && (
          <>
            <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2.5" />
            <path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor" />
          </>
        )}
        {tone === 'poor' && (
          <>
            <path d="M12 2.5L22 20.5H2z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M12 9v5.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="12" cy="17.4" r="1.4" fill="currentColor" />
          </>
        )}
      </svg>
      <span className="srOnly">{TONE_TEXT[tone]}</span>
    </span>
  );
}
