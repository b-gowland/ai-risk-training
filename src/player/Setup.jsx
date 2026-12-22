// Setup: the frame, not the story.
//
// §4.2: "Setup contains only what the player cannot infer." It carries the
// standing, the authority (what you cannot do matters more than what you
// can), how it ends, and its shape. It also carries the cold open, read here
// for the first time however the player arrived.
//
// The coloured strip at the top holds the story's picture.

import { depthBand, spell } from './depth.js';
import { minutesWords } from '../engine/timing.js';
import Scene from '../scenes/Scene.jsx';
import s from './Player.module.css';

export default function Setup({ scenario, onBegin }) {
  const { min, max } = depthBand(scenario);
  const shape = min === max ? `${spell(min)} decisions` : `${spell(min)} to ${spell(max)} decisions`;

  return (
    <article className={`${s.screen} ${s.sheet} ${s.narrow} ${s.setup}`} data-door={scenario.door} tabIndex={-1} aria-labelledby="setup-title">
      <div className={s.setupHead}>
        <Scene id={scenario.id} className={s.setupArt} />
        <div className={s.setupText}>
          <p className={`${s.kicker} ${s.doorKicker}`}>{scenario.door === 'home' ? 'At home' : 'At work'}, {minutesWords(scenario)}</p>
          <h1 id="setup-title" className={s.title}>{scenario.title}</h1>
        </div>
      </div>

      <div className={s.coldOpen}>
        {scenario.coldOpen.map((para, i) => <p key={i}>{para}</p>)}
      </div>

      <dl className={s.standing}>
        {scenario.standing && (
          <div>
            <dt>You are</dt>
            <dd>{scenario.standing}</dd>
          </div>
        )}
        <div>
          <dt>You can</dt>
          <dd>{scenario.authority}</dd>
        </div>
        <div>
          <dt>How it ends</dt>
          <dd>
            {scenario.ending}
            {scenario.determinacy === 'open' && (
              <> There is no clean answer here, and the debrief says so.</>
            )}
          </dd>
        </div>
      </dl>

      <div className={`${s.actions} ${s.beginBar}`}>
        <button type="button" className={s.primary} onClick={onBegin}>
          {scenario.begin || 'Start'}
        </button>
        <span className={s.muted}>Takes {shape}, with nothing scored.</span>
      </div>
    </article>
  );
}
