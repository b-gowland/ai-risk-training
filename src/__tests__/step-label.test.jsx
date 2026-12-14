import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Decision from '../player/Decision.jsx';
import { depthBand, stepLabel } from '../player/depth.js';
import { scenarios } from '../scenarios/index.js';

const noop = () => {};

describe('the progress rail says how many decisions are left', () => {
  it('names the total when every route from here is the same length', () => {
    expect(stepLabel(2, { min: 3, max: 3 })).toBe('Decision 2 of 4');
  });

  it('says "up to" when the remaining routes differ', () => {
    expect(stepLabel(1, { min: 3, max: 5 })).toBe('Decision 1 of up to 5');
  });

  it('counts from the current node, so the number narrows as you play', () => {
    for (const sc of scenarios) {
      const whole = depthBand(sc);
      const fromStart = depthBand(sc, sc.entry || 'start');
      expect(fromStart).toEqual(whole);
      for (const id of Object.keys(sc.nodes)) {
        if (!sc.nodes[id].decision) continue;
        const rest = depthBand(sc, id);
        expect(rest.min).toBeGreaterThanOrEqual(1);
        expect(rest.max).toBeLessThanOrEqual(whole.max);
      }
    }
  });

  it('the screen reader hears the same label once, as the h1', () => {
    const sc = scenarios.find((s) => s.id === 'home-voice-clone');
    render(<Decision node={sc.nodes.start} path={[]} index={1} minDepth={4} rest={depthBand(sc, 'start')} onCommit={noop} onAdvance={noop} />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Decision 1 of up to 5');
  });
});
