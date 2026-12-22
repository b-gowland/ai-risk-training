// ScenarioPlayer — hosts the four-beat machine and nothing else.
// All hooks live here so App() stays a pure router (an old defect class:
// hooks in App made ordering bugs that only showed in the browser).
//
// WHY THE KEY ON THE EXPORTED WRAPPER MATTERS (bug found 2 Aug from user
// feedback). The Close screen offers two other scenarios. Those are ordinary
// route changes to the same component at the same position in the tree, so
// React reuses the instance and the useReducer lazy initialiser does NOT run
// again. The reducer kept the finished scenario's `phase`, so tapping "Try
// another" swapped the content underneath the player without resetting the
// machine: from the Close screen you landed on the NEXT scenario's Close
// screen — its frame analysis, its recall answer and its tell — having never
// played it. On screen that reads as the card redrawing shorter and the link
// doing nothing, which is exactly how it was reported.
//
// Keying the inner component on the scenario id forces a remount, which is the
// React-idiomatic reset and is why the id is read in a wrapper rather than in
// the component that owns the state.

import { useReducer, useEffect, useMemo, useRef } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { scenarios, RETIRED, REPLACED } from '../scenarios/index.js';
import {
  STATES, reducer, createInitialState,
  getNode, getOutcome, getRevealedChoice, getNext,
} from '../engine/narrativeEngine.js';
import {
  trackScenarioStarted, trackDecisionMade, trackDebriefViewed,
  trackScenarioCompleted, trackRecallAnswered, trackCommitmentSelected,
  trackReplayChosen, trackCardShared,
} from '../utils/analytics.js';
import { scormInit, scormComplete, scormTerminate } from '../utils/scorm.js';
import { depthBand } from './depth.js';
import Setup from './Setup.jsx';
import Decision from './Decision.jsx';
import Debrief from './Debrief.jsx';
import Close from './Close.jsx';
import useField from '../components/useField.js';
import s from './Player.module.css';

export default function ScenarioPlayer() {
  const { id } = useParams();
  if (Object.hasOwn(REPLACED, id)) return <Navigate to={`/scenario/${REPLACED[id]}`} replace />;
  // The key is the whole fix: a new scenario id is a new player.
  return <ScenarioMachine key={id} id={id} />;
}

function ScenarioMachine({ id }) {
  const stageRef = useRef(null);
  const scenario = scenarios.find((sc) => sc.id === id) || null;

  const [state, dispatch] = useReducer(reducer, scenario, createInitialState);

  const node = scenario ? getNode(scenario, state.nodeId) : null;
  const outcome = scenario ? getOutcome(scenario, state.outcomeId) : null;
  const revealedChoice = scenario ? getRevealedChoice(scenario, state) : null;

  const band = useMemo(() => (scenario ? depthBand(scenario) : { min: 1, max: 1 }), [scenario]);

  const rest = useMemo(
    () => (scenario && state.nodeId ? depthBand(scenario, state.nodeId) : { min: 1, max: 1 }),
    [scenario, state.nodeId]
  );

  const decisionIndex = useMemo(
    () => state.path.filter((p) => p.nodeId !== state.nodeId).length + 1,
    [state.path, state.nodeId]
  );

  useEffect(() => {
    window.scrollTo(0, 0);
    const target = stageRef.current?.querySelector('article') || stageRef.current;
    target?.focus({ preventScroll: true });
  }, [id, state.phase, state.nodeId]);

  // SCORM lifecycle. Every call is a no-op outside an LMS launch, and
  // scormInit is idempotent, so remounting on a scenario change is safe.
  useEffect(() => {
    scormInit();
    window.addEventListener('pagehide', scormTerminate);
    return () => window.removeEventListener('pagehide', scormTerminate);
  }, []);

  useEffect(() => {
    if (state.phase === STATES.DEBRIEF && scenario && outcome) {
      trackDebriefViewed(scenario.id, state.outcomeId);
      trackScenarioCompleted(
        scenario.id, state.outcomeId, outcome.tone, scenario.door,
        outcome.score, 1
      );
      // Reports completion and score to the LMS. Lost in the four-beat
      // rebuild (7c0b064) and restored Oct 2026.
      scormComplete({
        scenarioId: scenario.id, outcomeId: state.outcomeId,
        tone: outcome.tone, door: scenario.door, score: outcome.score,
      });
    }
  }, [state.phase, state.outcomeId, scenario, outcome]);

  const wash = scenario ? `var(--${scenario.door}-wash)` : 'var(--sky)';
  useField(wash, scenario && wash);

  if (!scenario) {
    // An old link to a retired scenario is a real and common case, not an
    // error. Say so plainly and offer what can be played now, and where to
    // go for more.
    const retired = RETIRED.has(id);
    return (
      <main id="main-content" className={s.missing} tabIndex={-1} ref={stageRef}>
        <h1 className={s.title}>
          {retired ? 'This story has been retired' : 'That story isn\u2019t here'}
        </h1>
        <p>
          {retired
            ? 'It was part of an earlier version of the app. The stories you can play now are one tap away.'
            : 'The link may be old or mistyped. Everything that is playable is one tap away.'}
        </p>
        <p className={s.missingLinks}>
          <Link to="/">See what you can play</Link>
          <Link to="/about">See where to go next</Link>
        </p>
      </main>
    );
  }

  const begin = () => {
    trackScenarioStarted(scenario.id, scenario.title);
    dispatch({ type: 'BEGIN' });
  };

  const commit = (choice) => {
    trackDecisionMade(scenario.id, state.nodeId, choice.quality);
    dispatch({ type: 'COMMIT', payload: { nodeId: state.nodeId, choice } });
  };

  const advance = () => {
    const next = getNext(scenario, state);
    dispatch({ type: 'ADVANCE', payload: { next } });
  };

  const answerRecall = (choiceId) => {
    const opt = scenario.recall.options.find((o) => o.id === choiceId);
    trackRecallAnswered(scenario.id, scenario.recall.id || 'recall', opt ? opt.quality : 'skipped');
    dispatch({ type: 'ANSWER_RECALL', payload: { choiceId } });
  };

  // The benign twin reuses the Recall Answered event under its own item id,
  // so no new kind of data is collected.
  const answerRecallTwin = (choiceId) => {
    const opt = scenario.recallTwin?.options.find((o) => o.id === choiceId);
    trackRecallAnswered(scenario.id, scenario.recallTwin?.id || 'recall-twin', opt ? opt.quality : 'skipped');
  };

  const chooseAct = (actId) => {
    trackCommitmentSelected(scenario.id, actId);
    dispatch({ type: 'CHOOSE_ACT', payload: { actId } });
  };

  const replay = () => {
    trackReplayChosen(scenario.id);
    dispatch({ type: 'REPLAY', payload: { scenario } });
  };

  return (
    <main id="main-content" className={s.stage} data-door={scenario.door} tabIndex={-1} ref={stageRef}>
      {state.phase === STATES.SETUP && (
        <Setup scenario={scenario} onBegin={begin} />
      )}

      {state.phase === STATES.DECISION && node && (
        <Decision
          node={node}
          path={state.path}
          index={decisionIndex}
          minDepth={band.min}
          rest={rest}
          scenarioTitle={scenario.title}
          revealedChoice={revealedChoice}
          onCommit={commit}
          onAdvance={advance}
        />
      )}

      {state.phase === STATES.DEBRIEF && outcome && (
        <Debrief outcome={outcome} path={state.path} onClose={() => dispatch({ type: 'TO_CLOSE' })} />
      )}

      {state.phase === STATES.CLOSE && (
        <Close
          scenario={scenario}
          recallAnswer={state.recallAnswer}
          actChoice={state.actChoice}
          onRecall={answerRecall}
          onAct={chooseAct}
          onReplay={replay}
          onRecallTwin={answerRecallTwin}
          onShared={(method) => trackCardShared(scenario.id, outcome?.tone, method || 'tell')}
        />
      )}
    </main>
  );
}
