// The ringing call card, feedback after a choice, and where the drawings go.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync, statSync } from 'node:fs';
import Decision from '../player/Decision.jsx';
import Debrief from '../player/Debrief.jsx';
import Homepage from '../components/Homepage/Homepage.jsx';
import Setup from '../player/Setup.jsx';
import { SCENES } from '../scenes/scenes.js';
import { scenarios, byId } from '../scenarios/index.js';

const noop = () => {};
const frame = () => act(() => new Promise((r) => requestAnimationFrame(() => r())));
const home = byId('home-voice-clone');

describe('the ringing call card', () => {
  it('rings first, with no question and no transcript, then "Read the call" shows both', async () => {
    const { container } = render(<Decision node={home.nodes.start} path={[]} index={1} minDepth={4} onCommit={noop} onAdvance={noop} />);
    expect(screen.getByTestId('call-card')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Mum' })).toBeTruthy();
    expect(screen.queryByText(home.nodes.start.flags.prompt)).toBeNull();
    expect(container.textContent).not.toContain(home.nodes.start.artefact.lines[0].text);
    fireEvent.click(screen.getByRole('button', { name: 'Read the call' }));
    await frame();
    expect(screen.queryByTestId('call-card')).toBeNull();
    expect(container.textContent).toContain(home.nodes.start.artefact.lines[0].text);
    expect(screen.getByText(home.nodes.start.flags.prompt)).toBeTruthy();
    // Focus moves to the call, so keyboard and screen-reader users keep their place.
    expect(document.activeElement.getAttribute('aria-label')).toBe('The call');
  });

  it('plays no sound: there is no audio element and no audio API in the card', () => {
    const src = readFileSync('src/player/CallCard.jsx', 'utf8');
    expect(src).not.toMatch(/<audio|AudioContext|new Audio/);
  });

  it('stands still under reduced motion', () => {
    const css = readFileSync('src/player/Player.module.css', 'utf8');
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.callRings span \{ animation: none/);
  });

  it('only rings where an artefact asks for it', () => {
    for (const sc of scenarios) for (const n of Object.values(sc.nodes)) {
      if (n.artefact?.ring) {
        expect(n.artefact.type, `${sc.id}`).toBe('transcript');
        expect(n.artefact.ring.caller, `${sc.id}`).toBeTruthy();
      }
    }
  });
});

describe('feedback after a choice (O2)', () => {
  const node = home.nodes.start;
  it.each(['good', 'partial', 'poor'])('%s: a shape plus a text equivalent, and no grading word on screen', (q) => {
    const choice = node.decision.choices.find((c) => c.quality === q);
    if (!choice) return;
    render(<Decision node={node} path={[]} index={1} minDepth={4} revealedChoice={choice} onCommit={noop} onAdvance={noop} />);
    const mark = screen.getByTestId(`tone-${q}`);
    expect(mark.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
    expect(mark.querySelector('.srOnly').textContent.length).toBeGreaterThan(0);
    // The visible text is the consequence only: no "Good call", "Wrong", "Correct".
    const visible = mark.parentElement.textContent.replace(mark.textContent, '');
    expect(visible).not.toMatch(/\b(good call|correct|wrong|risky|well done)\b/i);
  });

  it('carries tone by tint, edge and shape, not colour alone', () => {
    const css = readFileSync('src/player/Player.module.css', 'utf8');
    for (const t of ['good', 'partial', 'poor']) expect(css).toMatch(new RegExp(`consequenceBody\\[data-tone='${t}'\\] \\{ background:`));
    expect(css).toMatch(/data-tone='partial'\] \{[^}]*dashed/);
    expect(css).toMatch(/data-tone='poor'\] \{[^}]*double/);
  });
});

describe('the drawings', () => {
  it('every story has its own, in the list and on its start screen, hidden from screen readers', () => {
    for (const sc of scenarios) expect(SCENES[sc.id], sc.id).toBeTruthy();
    expect(new Set(Object.values(SCENES)).size).toBe(Object.keys(SCENES).length);
    const { unmount } = render(<MemoryRouter><Homepage /></MemoryRouter>);
    for (const sc of scenarios) expect(screen.getByTestId(`scene-${sc.id}`).closest('[aria-hidden="true"]') || screen.getByTestId(`scene-${sc.id}`).querySelector('[aria-hidden="true"]'), sc.id).toBeTruthy();
    unmount();
    render(<Setup scenario={home} onBegin={noop} />);
    expect(screen.getByTestId('scene-home-voice-clone')).toBeTruthy();
  });

  it('never sit beside a decision or an outcome, where they could hint at the answer', () => {
    for (const sc of scenarios) for (const n of Object.values(sc.nodes)) {
      if (!n.decision) continue;
      const { container, unmount } = render(<Decision node={n} path={[]} index={1} minDepth={3} onCommit={noop} onAdvance={noop} />);
      expect(container.querySelector('img, [data-testid^="scene-"]'), `${sc.id}`).toBeNull();
      unmount();
    }
    const { container } = render(<Debrief outcome={Object.values(home.outcomes)[0]} path={[]} onClose={noop} />);
    expect(container.querySelector('img, [data-testid^="scene-"]')).toBeNull();
  });

  it('stay small: every drawing together is under 40 kB', () => {
    expect(statSync('src/scenes/scenes.js').size).toBeLessThan(40_000);
  });

  it('are declared on the About page as made with AI', () => {
    expect(readFileSync('src/pages/About.jsx', 'utf8')).toMatch(/drawings were made with AI/);
  });
});

describe('after a choice, the consequence stays in view (Stage 1 QA)', () => {
  it('scrolls toward "Keep going" only as far as keeps the consequence top on screen', () => {
    const node = home.nodes.start;
    const choice = node.decision.choices[0];
    const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function () {
      const c = String(this.className || '');
      if (/actions/.test(c)) return { top: 960, bottom: 1010 };
      if (/consequence/.test(c) && !/consequenceBody/.test(c)) return { top: 100, bottom: 900 };
      return { top: 0, bottom: 0 };
    });
    const scroll = vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
    const h = window.innerHeight;
    window.innerHeight = 600;
    try {
      render(<Decision node={node} path={[]} index={1} minDepth={4} revealedChoice={choice} onCommit={noop} onAdvance={noop} />);
      // The button needs 426px; the consequence top allows only 84px.
      expect(scroll).toHaveBeenCalledWith({ top: 84, behavior: 'auto' });
    } finally {
      window.innerHeight = h;
      rect.mockRestore();
      scroll.mockRestore();
    }
  });

  it('scrolls up when the consequence opens above the screen (live QA, 14 Dec)', () => {
    const node = home.nodes.start;
    const choice = node.decision.choices[0];
    const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function () {
      const c = String(this.className || '');
      if (/actions/.test(c)) return { top: 540, bottom: 588 };
      if (/consequence/.test(c) && !/consequenceBody/.test(c)) return { top: -18, bottom: 726 };
      return { top: 0, bottom: 0 };
    });
    const scroll = vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
    const h = window.innerHeight;
    window.innerHeight = 600;
    try {
      render(<Decision node={node} path={[]} index={1} minDepth={4} revealedChoice={choice} onCommit={noop} onAdvance={noop} />);
      expect(scroll).toHaveBeenCalledWith({ top: -34, behavior: 'auto' });
    } finally {
      window.innerHeight = h;
      rect.mockRestore();
      scroll.mockRestore();
    }
  });
});
