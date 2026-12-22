// A story's drawing. Decoration only, so it is hidden from screen readers.
import { SCENES } from './scenes.js';
import s from './Scene.module.css';

export default function Scene({ id, className = '' }) {
  return (
    <span className={`${s.scene} ${className}`.trim()} aria-hidden="true" data-testid={`scene-${id}`}>
      <svg viewBox="0 0 240 180" focusable="false" dangerouslySetInnerHTML={{ __html: SCENES[id] }} />
    </span>
  );
}
