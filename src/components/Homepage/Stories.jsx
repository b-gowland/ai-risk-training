// Every story, as two plain lists: at home and at work. A row is the story's
// picture, its title and how long it takes, and the whole row opens it.
import { Link } from 'react-router-dom';
import { scenarios } from '../../scenarios/index.js';
import { minutesShort, rangeDigits } from '../../engine/timing.js';
import Scene from '../../scenes/Scene.jsx';
import s from './Stories.module.css';

const LISTS = [['home', 'At home'], ['work', 'At work']];

export default function Stories() {
  return (
    <section className={s.stories} id="stories" aria-labelledby="stories-title">
      <h2 id="stories-title" className={s.title} tabIndex={-1}>Then try a whole story</h2>
      <p className={s.sub}>
        You make the choices, and they change how it ends. Each takes {rangeDigits(scenarios)}.
      </p>
      <div className={s.lists}>
        {LISTS.map(([door, label]) => (
          <section key={door} className={s.list} data-door={door} aria-labelledby={`door-${door}`}>
            <h3 id={`door-${door}`} className={s.door}>{label}</h3>
            <ul className={s.rows}>
              {scenarios.filter((sc) => sc.door === door).map((sc) => (
                <li key={sc.id}>
                  <Link to={`/scenario/${sc.id}`} className={s.row}>
                    <Scene id={sc.id} className={s.pic} />
                    <span>
                      <span className={s.name}>{sc.title}</span>
                      <span className={s.time}>{minutesShort(sc)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
