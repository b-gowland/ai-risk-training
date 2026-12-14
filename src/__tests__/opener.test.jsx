// O5, "make one call first" (owner, 14 Dec 2026): one quick call on the
// home page before the shelf.
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import Homepage from '../components/Homepage/Homepage.jsx';
import { OPENER } from '../components/Opener/opener.js';
import { byId, scenarios } from '../scenarios/index.js';

const renderHome = () => render(<MemoryRouter><Homepage /></MemoryRouter>);
const tick = () => act(() => Promise.resolve());

describe('the opening call on the home page', () => {
  it('comes before the featured situations and the list', () => {
    const { container } = renderHome();
    const opener = screen.getByTestId('opener');
    const firstStart = screen.getAllByRole('link', { name: /Start this situation/ })[0];
    expect(opener.compareDocumentPosition(firstStart) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.querySelector('#all')).toBeTruthy();
  });

  it('asks a question and offers three answers, one of each tone', () => {
    renderHome();
    expect(OPENER.question.trim().endsWith('?')).toBe(true);
    expect(OPENER.choices.map((c) => c.quality).sort()).toEqual(['good', 'partial', 'poor']);
    for (const c of OPENER.choices) expect(screen.getByRole('button', { name: c.label })).toBeTruthy();
  });

  it('does not give the best answer away by position or length', () => {
    const i = OPENER.choices.findIndex((c) => c.quality === 'good');
    expect(i).toBeGreaterThan(0);
    const best = OPENER.choices[i].label.length;
    expect(OPENER.choices.some((c) => c.quality !== 'good' && c.label.length >= best)).toBe(true);
  });

  for (const c of OPENER.choices) {
    it(`"${c.quality}" answer: reacts at once with its tone, the check and a way on`, async () => {
      renderHome();
      fireEvent.click(screen.getByRole('button', { name: c.label }));
      await tick();
      expect(screen.getByTestId(`tone-${c.quality}`)).toBeTruthy();
      expect(screen.getByText(c.reaction)).toBeTruthy();
      expect(screen.getByText(OPENER.check)).toBeTruthy();
      // No grading word (O2): the tone is a shape, a tint and screen-reader text.
      expect(screen.getByTestId('opener').textContent).not.toMatch(/\b(correct|incorrect|wrong|well done|score|points)\b/i);
      const full = screen.getByRole('link', { name: `Try the longer one: ${byId(OPENER.scenario).title}` });
      expect(full.getAttribute('href')).toBe(`/scenario/${OPENER.scenario}`);
      expect(screen.getByRole('button', { name: `Or pick from all ${scenarios.length} situations` })).toBeTruthy();
      // Focus moves to the reaction, so keyboard and screen-reader users hear it.
      expect(document.activeElement.getAttribute('data-tone')).toBe(c.quality);
    });
  }

  it('"pick from all" takes focus to the list heading', async () => {
    renderHome();
    fireEvent.click(screen.getByRole('button', { name: OPENER.choices[0].label }));
    await tick();
    Element.prototype.scrollIntoView = Element.prototype.scrollIntoView || (() => {});
    fireEvent.click(screen.getByRole('button', { name: /Or pick from all/ }));
    expect(document.activeElement.id).toBe('all-title');
  });

  it('plays no sound, stores nothing and sends nothing', () => {
    const src = readFileSync('src/components/Opener/Opener.jsx', 'utf8') + readFileSync('src/components/Opener/opener.js', 'utf8');
    expect(src).not.toMatch(/<audio|new Audio|speechSynthesis|localStorage|sessionStorage|fetch\(|track[A-Z]|plausible/);
  });

  it('matches the voice-clone situation it shortens: the same check, a different caller', () => {
    const full = byId(OPENER.scenario);
    expect(full).toBeTruthy();
    expect(JSON.stringify(full)).toMatch(/few seconds of audio/);
    expect(OPENER.check).toMatch(/few seconds of audio/);
    expect(OPENER.from).not.toMatch(/Mum/);
  });
});

describe('start screens keep the begin button on screen (cleanup, 14 Dec 2026)', () => {
  it('pins the begin bar to the bottom while the player reads', () => {
    const css = readFileSync('src/player/Player.module.css', 'utf8');
    const rule = css.match(/\.beginBar \{[^}]*\}/)?.[0] || '';
    expect(rule).toMatch(/position: sticky/);
    expect(rule).toMatch(/bottom: 0/);
    expect(readFileSync('src/player/Setup.jsx', 'utf8')).toMatch(/s\.beginBar/);
  });

  it('no scenario keeps the removed scene fields, and the watercolours are gone', () => {
    for (const sc of scenarios) {
      expect(sc.scene, sc.id).toBeUndefined();
      expect(sc.doorScene, sc.id).toBeUndefined();
    }
    expect(() => readFileSync('public/scenes/phone-call.webp')).toThrow();
  });
});
