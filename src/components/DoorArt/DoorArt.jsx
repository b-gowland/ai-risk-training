// DoorArt: the setting picture for a door (At home, At work).
//
// Stage 1 of the 14 Dec 2026 road to deploy (owner: "light pictures and
// colour"; look: Ink & Proof, O1). The rule it follows (re-scored 14 Dec,
// option I6 in the private rules re-score): a picture shows the scenario's
// setting and sits on the home page, the start screen or beside "Try another",
// never beside a decision, a transcript or an artefact the player is reading
// for the answer. Irrelevant pictures next to the material lower learning
// (Sundararajan and Adesope, 2020), so the player screens keep the scenario's
// own objects.
//
// The pictures were made with an AI image tool, have no faces and no words in
// them, and say so on the About page. They only set the scene, so the alt
// text is empty: the words around them carry everything.

import s from './DoorArt.module.css';

const base = import.meta.env.BASE_URL;

export function DoorArt({ door, className = '', eager = false, sizes = '(min-width: 760px) 30rem, 100vw' }) {
  const d = door === 'home' ? 'home' : 'work';
  return (
    <img
      className={`${s.art} ${className}`.trim()}
      src={`${base}art/${d}-600.webp`}
      srcSet={`${base}art/${d}-600.webp 600w, ${base}art/${d}-900.webp 900w`}
      sizes={sizes}
      width="600"
      height="400"
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      data-testid={`door-art-${d}`}
    />
  );
}

export function DoorTile({ door, className = '' }) {
  const d = door === 'home' ? 'home' : 'work';
  return (
    <img
      className={`${s.tile} ${className}`.trim()}
      src={`${base}art/tile-${d}.webp`}
      width="48"
      height="48"
      alt=""
      loading="lazy"
      decoding="async"
    />
  );
}
