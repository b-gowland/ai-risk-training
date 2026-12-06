// Debrief: one screen. What happened, and how it reads.
//
// This was three paced screens, which was itself a fix for a single 350-word
// wall. Testers found five wrap-up screens too many: the segmenting principle
// argues for one idea per screen during instruction, not for stretching an
// ending across five taps after the decisions are over.
//
// Design sprint, 6 Dec 2026: the outcome sits in a panel whose edge carries
// its tone (good, mixed, costly) in colour and line style together, so it
// reads without colour. No word grades the player: the score is never shown.

import s from './Player.module.css';
import { resolveParas } from '../engine/narrativeEngine.js';

export default function Debrief({ outcome, path, onClose }) {
  return (
    <article className={`${s.screen} ${s.sheet} ${s.medium}`} tabIndex={-1} aria-labelledby="debrief-title">
      <p className={s.beat}>What happened</p>

      <div className={s.outcome} data-tone={outcome.tone}>
        <h1 id="debrief-title" className={s.title}>{outcome.heading}</h1>
        <p className={s.reaction}>{outcome.reaction}</p>
        <div className={s.proseSoft}>
          {resolveParas(outcome.description, path).map((para, i) => <p key={i}>{para}</p>)}
        </div>
        {outcome.judgement && <p className={s.judgement}>{outcome.judgement}</p>}
      </div>

      <div className={s.actions}>
        <button type="button" className={s.primary} onClick={onClose}>
          See the takeaway
        </button>
      </div>
    </article>
  );
}
