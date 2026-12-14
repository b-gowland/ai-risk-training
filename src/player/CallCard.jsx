// CallCard: the phone ringing, before the call is read.
//
// Chosen in the 6 Dec 2026 experience review (`experience.md` §4 item 3) and
// built in Stage 1 (owner, 14 Dec): text only, because call audio is parked.
// So the card offers "Read the call" and nothing plays. The ring is drawn
// rings that pulse, and they stand still under reduced motion.
//
// It shows what a real phone shows: the name saved in your contacts. That is
// the point of the scenario, since caller ID can be faked.

import s from './Player.module.css';

export default function CallCard({ ring, onRead }) {
  return (
    <section className={s.callCard} aria-labelledby="call-who" data-testid="call-card">
      <p className={s.callState}>Incoming call</p>
      <div className={s.callRings} aria-hidden="true">
        <span /><span /><span />
        <svg viewBox="0 0 24 24" width="36" height="36" focusable="false">
          <path
            d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"
            fill="currentColor"
          />
        </svg>
      </div>
      <h2 id="call-who" className={s.callWho}>{ring.caller}</h2>
      {ring.line && <p className={s.callLine}>{ring.line}</p>}
      <button type="button" className={s.callRead} onClick={onRead}>Read the call</button>
    </section>
  );
}
