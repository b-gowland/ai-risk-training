// Flags — "what makes you pause", before the choices (27 Nov 2026).
//
// Ported from the commercial module's evidence-flagging step, which the free
// product review (kept privately) had listed as a trial. Tapping
// details before choosing is a small forcing step: it asks the player to look
// at the evidence before acting on the feeling. After the choice, the reveal
// separates the warning signs from the details that settle nothing either
// way, which is the transferable part.
//
// Nothing is recorded. The step is skippable, and choices never depend on it.

import { useState } from 'react';
import s from './Player.module.css';

// The picker is controlled by Decision, which also highlights each ticked
// sign's place in the call (design sprint, 6 Dec 2026). Every item points at
// the call, so ticking any of them highlights something: the highlight never
// tells the player which ones are the real signs (scenario audit checks this).
export function FlagPicker({ flags, picked, onToggle, onDone }) {
  const [nudged, setNudged] = useState(false);

  return (
    <section className={s.flags} aria-labelledby="flags-prompt">
      <h2 id="flags-prompt" className={s.prompt} tabIndex={-1}>{flags.prompt}</h2>
      <ul className={s.flagList}>
        {flags.items.map((f) => {
          const on = picked.includes(f.id);
          return (
            <li key={f.id}>
              <button
                type="button"
                className={on ? s.flagOn : s.flag}
                aria-pressed={on}
                onClick={() => onToggle(f.id)}
              >
                <span className={s.box} aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 14 14"><path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
                <span>{f.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {/* The instruction is text, not a disabled button's label: a disabled
          button is skipped by Tab, so keyboard and screen-reader users never
          reached it (6 Dec 2026). The button stays focusable and says what it
          does; pressing it with nothing chosen points back to the hint. */}
      <p id="flags-hint" className={nudged ? s.flagHintOn : s.flagHint} aria-live="polite">
        {nudged ? "Choose at least one first, or skip this." : "Choose at least one, or skip this."}
      </p>
      <div className={s.actions}>
        <button
          type="button"
          className={s.primary}
          aria-disabled={picked.length === 0}
          aria-describedby="flags-hint"
          onClick={() => (picked.length === 0 ? setNudged(true) : onDone(picked))}
        >
          See the choices
        </button>
        <button type="button" className={s.secondary} onClick={() => onDone([])}>
          Skip this
        </button>
      </div>
    </section>
  );
}

export function FlagReveal({ flags, picked }) {
  const signs = flags.items.filter((f) => f.matters);
  const neutral = flags.items.filter((f) => !f.matters);
  const mark = (f) => (picked.includes(f.id) ? ' (you tapped this)' : '');
  return (
    <section className={s.flagReveal} aria-label="What mattered in that call">
      <div className={s.revealGrid}>
        <div className={s.revealSigns}>
          <h3 className={s.flagHead}>{flags.signsHead}</h3>
          <ul>
            {signs.map((f) => <li key={f.id}><strong>{f.label}</strong><span className={s.flagMine}>{mark(f)}</span></li>)}
          </ul>
        </div>
        <div className={s.revealNeutral}>
          <h3 className={s.flagHead}>{flags.neutralHead}</h3>
          <ul>
            {neutral.map((f) => <li key={f.id}>{f.label}<span className={s.flagMine}>{mark(f)}</span></li>)}
          </ul>
        </div>
      </div>
      {flags.note && <p className={s.flagNote}>{flags.note}</p>}
    </section>
  );
}
