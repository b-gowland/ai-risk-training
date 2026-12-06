// StudyScenario — the real scenario player, without analytics, SCORM or the
// Close screen. It reuses the engine and the Setup, Decision and Debrief
// screens, so participants see exactly what the public site shows up to the
// end of the debrief. The Close screen is left out because its recall
// questions overlap with the study's own cases; its teaching content (the
// frame and the tell) is shown on the screen after the debrief instead.

import { useReducer, useEffect, useMemo, useRef } from 'react';
import {
  STATES, reducer, createInitialState, getNode, getOutcome, getRevealedChoice, getNext,
} from '../src/engine/narrativeEngine.js';
import { depthBand } from '../src/player/depth.js';
import Setup from '../src/player/Setup.jsx';
import Decision from '../src/player/Decision.jsx';
import Debrief from '../src/player/Debrief.jsx';
import s from '../src/player/Player.module.css';

export default function StudyScenario({ scenario, onDone }) {
  const stageRef = useRef(null);
  const [state, dispatch] = useReducer(reducer, scenario, createInitialState);
  const node = getNode(scenario, state.nodeId);
  const outcome = getOutcome(scenario, state.outcomeId);
  const revealedChoice = getRevealedChoice(scenario, state);
  const band = useMemo(() => depthBand(scenario), [scenario]);
  const decisionIndex = state.path.filter((p) => p.nodeId !== state.nodeId).length + 1;

  useEffect(() => {
    window.scrollTo(0, 0);
    const target = stageRef.current?.querySelector('article') || stageRef.current;
    target?.focus({ preventScroll: true });
  }, [state.phase, state.nodeId]);

  const finish = () => onDone({
    path: state.path.map((p) => `${p.nodeId}.${p.choiceId}`),
    outcome: state.outcomeId,
  });

  return (
    <div className={s.stage} ref={stageRef}>
      {state.phase === STATES.SETUP && (
        <Setup scenario={scenario} onBegin={() => dispatch({ type: 'BEGIN' })} />
      )}
      {state.phase === STATES.DECISION && node && (
        <Decision
          node={node}
          path={state.path}
          index={decisionIndex}
          minDepth={band.min}
          scenarioTitle={scenario.title}
          revealedChoice={revealedChoice}
          onCommit={(choice) => dispatch({ type: 'COMMIT', payload: { nodeId: state.nodeId, choice } })}
          onAdvance={() => dispatch({ type: 'ADVANCE', payload: { next: getNext(scenario, state) } })}
        />
      )}
      {state.phase === STATES.DEBRIEF && outcome && (
        <Debrief outcome={outcome} path={state.path} onClose={finish} />
      )}
    </div>
  );
}
