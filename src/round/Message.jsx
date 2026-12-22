// The message on the phone, drawn as the thing it is: a voice message, a call,
// a text, an email, an AI chat or AI notes. The words carry everything; the
// drawing is hidden from screen readers.
import s from './Message.module.css';

const ICON = {
  email: 'M3 6h18v12H3zM3 7l9 7 9-7',
  notes: 'M5 3h10l4 4v14H5zM9 11h6M9 15h6',
  ai: 'M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z',
};
// Heights of a voice message's bars, in twentieths.
const BARS = [6, 12, 8, 16, 20, 11, 7, 14, 18, 9, 13, 19, 10, 6, 15, 12, 17, 8, 11, 5, 14, 9, 6];

export default function Message({ c, answered }) {
  const icon = ICON[c.look];
  return (
    <div className={s.message} data-look={c.look} data-answered={answered || undefined}>
      <div className={s.who}>
        <span className={s.avatar} aria-hidden="true">
          {icon ? <svg viewBox="0 0 24 24" width="24" height="24"><path d={icon} /></svg> : c.from[0]}
        </span>
        <p>
          <strong>{c.from}</strong>
          <span className="srOnly">, </span>
          <span className={s.kind}>{c.kind}</span>
        </p>
        {c.look === 'call' && <span className={s.live} aria-hidden="true"><i /><i /><i /></span>}
      </div>
      {c.asked && <p className={s.asked}><span className="srOnly">You asked: </span>{c.asked}</p>}
      <blockquote className={s.lines}>
        {c.look === 'voice' && (
          <span className={s.wave} aria-hidden="true">{BARS.map((h, i) => <i key={i} style={{ height: `${h * 5}%` }} />)}</span>
        )}
        {c.lines.map((l) => <p key={l}>{l}</p>)}
      </blockquote>
    </div>
  );
}
