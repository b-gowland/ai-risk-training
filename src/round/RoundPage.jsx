// /round/a and /round/b: the home page with that set on the phone, for a link
// someone was sent and for the two-week reminder.
import { Navigate, useParams } from 'react-router-dom';
import Homepage from '../components/Homepage/Homepage.jsx';
import { ROUNDS } from './cases.js';

export default function RoundPage() {
  const { set } = useParams();
  if (!Object.hasOwn(ROUNDS, set)) return <Navigate to="/round/a" replace />;
  return <Homepage key={set} set={set} />;
}
