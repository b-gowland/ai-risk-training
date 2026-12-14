// Decision: prose, optional artefact, the question, the options.
//
// §4.3–4.4. Committing is irreversible, and the consequence is returned in
// place: the screen does not change to deliver a verdict, and no word in it
// grades the choice. The player draws the conclusion.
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
  const actionsRef = useRef(null);
  useEffect(() => {
    if (!revealedChoice || !consequenceRef.current) return;
    consequenceRef.current.focus({ preventScroll: true });
    actionsRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [revealedChoice]);

  const ticks = Math.max(minDepth, index, rest ? index - 1 + rest.min : 0);
  const label = rest ? stepLabel(index, rest) : `Decision ${index}`;
  const split = Boolean(node.artefact && node.decision);

  const question = node.decision && (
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
        <div className={s.consequence}>
          <p className={s.chosen}><span className={s.chosenLabel}>You chose:</span> {revealedChoice.label}</p>
          <div
            className={s.consequenceBody}
            ref={consequenceRef}
            tabIndex={-1}
            data-tone={revealedChoice.quality}
          >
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
          {node.artefact && <Artefact artefact={node.artefact} marked={marked} />}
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
