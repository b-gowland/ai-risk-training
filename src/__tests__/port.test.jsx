// The civic-workbook port (design sprint, 6 Dec 2026): what it added that the
// older tests don't cover.

import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Decision from '../player/Decision.jsx';
import Close from '../player/Close.jsx';
import TextSize from '../components/TextSize.jsx';
import { KEY } from '../components/textSize.js';
import { scenarios, byId } from '../scenarios/index.js';
const readCall = () => { const b = screen.queryByRole('button', { name: 'Read the call' }); if (b) fireEvent.click(b); };

const noop = () => {};
afterEach(() => { cleanup(); localStorage.clear(); delete document.documentElement.dataset.size; });

describe('ticking a sign highlights it in the call', () => {
  const withAt = scenarios.flatMap((sc) => Object.entries(sc.nodes)
    .filter(([, n]) => n.flags?.items.some((f) => f.at))
    .map(([key, n]) => [`${sc.id} ${key}`, n]));

  it('at least one scenario uses it', () => expect(withAt.length).toBeGreaterThan(0));

  it.each(withAt)('%s: every sign lights up exactly its own places, and nothing before', (_, node) => {
    const { container } = render(<Decision node={node} path={[]} index={1} minDepth={3} onCommit={noop} onAdvance={noop} />);
    readCall();
    const lit = () => container.querySelectorAll('[class*="marked"]').length;
    expect(lit()).toBe(0);
    for (const f of node.flags.items) {
      const button = screen.getByRole('button', { name: f.label });
      fireEvent.click(button);
      // Same feedback for every item, right or wrong: otherwise the highlight
      // would give the answer away.
      expect(lit(), f.id).toBe(new Set(f.at).size);
      fireEvent.click(button);
      expect(lit(), f.id).toBe(0);
    }
  });
});

describe('text size', () => {
  it('cycles Standard, Large, Larger and remembers the choice on this device', () => {
    render(<TextSize />);
    const button = screen.getByRole('button', { name: /Text size: Standard/ });
    fireEvent.click(button);
    expect(document.documentElement.dataset.size).toBe('large');
    expect(localStorage.getItem(KEY)).toBe('large');
    fireEvent.click(button);
    expect(document.documentElement.dataset.size).toBe('larger');
    fireEvent.click(button);
    expect(document.documentElement.dataset.size).toBeUndefined();
    expect(localStorage.getItem(KEY)).toBe('standard');
  });

  it('opens at the size chosen last time', () => {
    localStorage.setItem(KEY, 'larger');
    render(<TextSize />);
    expect(screen.getByRole('button', { name: /Text size: Larger/ })).toBeTruthy();
  });
});

describe('the takeaway card', () => {
  it('can be printed, and printing sends nothing', () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {});
    const onShared = vi.fn();
    render(<MemoryRouter><Close scenario={byId('home-voice-clone')} recallAnswer={null} actChoice={null}
      onRecall={noop} onAct={noop} onReplay={noop} onShared={onShared} /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Print it as a card' }));
    expect(print).toHaveBeenCalledTimes(1);
    expect(onShared).not.toHaveBeenCalled();
    print.mockRestore();
  });
});

describe('marked transcript lines', () => {
  it('turns every grey in a marked line to the marker ink, so it passes contrast in dark mode', async () => {
    const { readFileSync } = await import('node:fs');
    const css = readFileSync('src/components/Artefact/Artefact.module.css', 'utf8');
    expect(css).toMatch(/\.lines li\.marked \.time[^{]*\{ color: var\(--marker-ink\)/);
    expect(css).toMatch(/\.transcriptHead\.marked \.transcriptDur \{ color: var\(--marker-ink\)/);
  });
});
