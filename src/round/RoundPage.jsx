// /round/a and /round/b: the round on its own, for a link someone was sent
// and for the two-week reminder.
import { Navigate, useParams } from 'react-router-dom';
import Round from './Round.jsx';
import { ROUNDS, TITLE, roundMinutesWords } from './cases.js';
import s from './Round.module.css';

export default function RoundPage() {
  const { set } = useParams();
  if (!Object.hasOwn(ROUNDS, set)) return <Navigate to="/round/a" replace />;
  return (
    <main id="main-content" className={s.page} tabIndex={-1}>
      <h1 className={s.title}>{TITLE}</h1>
      <p className={s.intro}>Five messages and AI answers, {roundMinutesWords(ROUNDS[set])}. Some are fine to act on.</p>
      <Round key={set} set={set} />
    </main>
  );
}
