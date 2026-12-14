// Stage 1 (14 Dec 2026): pictures and colour on today's product, the ringing
// call card (text only) and clearer feedback after a choice (O2).
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync, statSync, readdirSync } from 'node:fs';
import Decision from '../player/Decision.jsx';
import Debrief from '../player/Debrief.jsx';
import Homepage from '../components/Homepage/Homepage.jsx';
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

describe('where pictures may appear (I6, 14 Dec 2026)', () => {
  it('home page: one setting picture per featured door, all with empty alt text', () => {
    render(<MemoryRouter><Homepage /></MemoryRouter>);
    const art = [...document.querySelectorAll('img[src*="/art/"]')];
    expect(art.length).toBeGreaterThan(0);
    for (const img of art) expect(img.getAttribute('alt')).toBe('');
    expect(screen.getByTestId('door-art-home')).toBeTruthy();
    expect(screen.getByTestId('door-art-work')).toBeTruthy();
  });

  it('never beside a decision or an outcome', () => {
    for (const sc of scenarios) for (const n of Object.values(sc.nodes)) {
      if (!n.decision) continue;
      const { container, unmount } = render(<Decision node={n} path={[]} index={1} minDepth={3} onCommit={noop} onAdvance={noop} />);
      expect(container.querySelector('img'), `${sc.id}`).toBeNull();
      unmount();
    }
    const outcome = Object.values(home.outcomes || {})[0];
    if (outcome) {
      const { container } = render(<Debrief outcome={outcome} path={[]} onClose={noop} />);
      expect(container.querySelector('img')).toBeNull();
    }
  });

  it('keeps every picture small: under 100 kB each, under 260 kB together', () => {
    const files = readdirSync('public/art');
    const sizes = files.map((f) => statSync(`public/art/${f}`).size);
    for (const [i, b] of sizes.entries()) expect(b, files[i]).toBeLessThan(100_000);
    expect(sizes.reduce((a, b) => a + b, 0)).toBeLessThan(260_000);
  });

  it('says on the About page that the drawings were made with AI', () => {
    expect(readFileSync('src/pages/About.jsx', 'utf8')).toMatch(/made with an AI image tool/);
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
