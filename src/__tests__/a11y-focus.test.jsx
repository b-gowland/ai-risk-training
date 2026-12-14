// Focus and contrast fixes from the 6 Dec 2026 accessibility review
// (design-skills trial). A button that unmounts when pressed must hand focus
// to what replaced it, and the artefact frames' greys must pass 4.5:1.

import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import Decision from '../player/Decision.jsx';
import Close from '../player/Close.jsx';
import { byId } from '../scenarios/index.js';
const readCall = () => { const b = screen.queryByRole('button', { name: 'Read the call' }); if (b) fireEvent.click(b); };

const noop = () => {};
const frame = () => act(() => new Promise((r) => requestAnimationFrame(() => r())));

describe('focus is kept when the pressed button goes away', () => {
  const home = byId('home-voice-clone');

  it('skipping the flags step moves focus to the question', async () => {
    render(<Decision node={home.nodes.start} path={[]} revealedChoice={null} onCommit={noop} onAdvance={noop} index={1} minDepth={4} />);
    readCall();
    fireEvent.click(screen.getByRole('button', { name: 'Skip this' }));
    await frame();
    expect(document.activeElement.textContent).toBe(home.nodes.start.decision.prompt);
  });

  it('a decision screen has an h1', () => {
    render(<Decision node={home.nodes.start} path={[]} revealedChoice={null} onCommit={noop} onAdvance={noop} index={1} minDepth={4} />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Decision 1');
  });

  it('answering the recall question moves focus to the answer; skipping moves it to the next question', async () => {
    const props = { scenario: home, actChoice: null, onRecall: noop, onAct: noop, onReplay: noop, onShared: noop };
    const wrap = (recallAnswer) => <MemoryRouter><Close {...props} recallAnswer={recallAnswer} /></MemoryRouter>;
    const opt = home.recall.options[0];
    const { rerender } = render(wrap(null));
    rerender(wrap(opt.id));
    await frame();
    expect(document.activeElement.textContent).toContain(opt.note);

    const second = render(wrap(null));
    second.rerender(wrap('skipped'));
    await frame();
    expect(document.activeElement.textContent).toBe(home.recallTwin.prompt);
  });
});

describe('artefact frame contrast', () => {
  const css = readFileSync(resolve('src/components/Artefact/Artefact.module.css'), 'utf8');
  const lum = (hex) => {
    const h = hex.replace('#', '');
    const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
    const c = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
      .map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const grey = css.match(/--frame-grey:\s*(#[0-9a-f]{3,6})/i)[1];
  const lightBackgrounds = [...css.matchAll(/background:\s*(#[0-9a-f]{3,6})\b/gi)].map((m) => m[1]).filter((h) => lum(h) > 0.5);

  it('the frame grey passes 4.5:1 on every light frame background', () => {
    expect(lightBackgrounds.length).toBeGreaterThan(5);
    for (const bg of lightBackgrounds) expect(ratio(grey, bg), `${grey} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  });

  it('no dark-on-light text colour in the frames is below 4.5:1 on white', () => {
    const colours = [...css.matchAll(/(?<![-\w])color:\s*(#[0-9a-f]{3,6})\b/gi)].map((m) => m[1]).filter((h) => lum(h) < 0.5);
    for (const c of colours) expect(ratio(c, '#ffffff'), c).toBeGreaterThanOrEqual(4.5);
  });

  it('secondary text never fades by opacity', () => {
    expect(css).not.toMatch(/\.bubbleMeta\s*\{[^}]*opacity/);
  });
});
