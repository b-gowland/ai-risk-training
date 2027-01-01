// The five quick questions on the phone at the top of the home page.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import Homepage from '../components/Homepage/Homepage.jsx';
import Round from '../round/Round.jsx';
import RoundPage from '../round/RoundPage.jsx';
import { ROUNDS, RULE, tally, toneOf, roundMinutes, roundMinutesWords } from '../round/cases.js';
import { reminderFile, SITE } from '../player/reminder.js';
import { byId, scenarios } from '../scenarios/index.js';

const sets = Object.values(ROUNDS);
const all = sets.flatMap((r) => r.cases);
const button = (c, k) => screen.getByRole('button', { name: c[k].label });
const renderRound = (set) => render(<MemoryRouter><Round set={set} /></MemoryRouter>);
const play = (round, choose) => round.cases.forEach((c, i) => {
  fireEvent.click(button(c, choose(c, i)));
  fireEvent.click(screen.getByRole('button', { name: /See (the next one|how you went)/ }));
});

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('the cases', () => {
  it('two sets of five, with ids and buttons that never repeat', () => {
    expect(sets.map((r) => r.cases.length)).toEqual([5, 5]);
    expect(new Set(all.map((c) => c.id)).size).toBe(10);
    for (const r of sets) {
      expect(ROUNDS[r.other], r.id).toBeTruthy();
      expect(byId(r.longer), r.id).toBeTruthy();
      expect(r.sources.every((x) => x.url.startsWith('https://') && x.who && x.title && x.claim)).toBe(true);
    }
  });

  it('about half are fine to act on, in every set', () => {
    for (const r of sets) {
      const go = r.cases.filter((c) => c.needs === 'go').length;
      expect(go, r.id).toBeGreaterThanOrEqual(2);
      expect(go, r.id).toBeLessThanOrEqual(3);
    }
    expect(all.filter((c) => c.needs === 'go').length).toBe(5);
  });

  it('gives nothing away by place in the round', () => {
    for (const r of sets) {
      const seq = r.cases.map((c) => c.needs);
      const changes = seq.slice(1).filter((x, i) => x !== seq[i]).length;
      expect(changes, `${r.id} alternates`).toBeLessThan(seq.length - 1);
      expect(seq.join(), r.id).not.toMatch(/(\w+),\1,\1/);
    }
  });

  it('gives nothing away by the length of a button', () => {
    const longer = all.filter((c) => c[c.needs].label.length > c[c.needs === 'go' ? 'check' : 'go'].label.length).length;
    expect(longer).toBeGreaterThanOrEqual(3);
    expect(longer).toBeLessThanOrEqual(7);
  });

  it('asks a question each time, and invents no real address', () => {
    for (const c of all) {
      expect(c.question.trim().endsWith('?'), c.id).toBe(true);
      for (const d of JSON.stringify(c.lines).match(/\b[\w-]+\.(?:com|org|net|au|example)\b/g) || []) expect(d, c.id).toMatch(/\.example$/);
    }
  });

  it('an answer never looks picked because the pointer is resting on it', () => {
    for (const [f, cls] of [['src/round/Round.module.css', 'choice'], ['src/player/Player.module.css', 'option']]) {
      const rule = readFileSync(f, 'utf8').match(new RegExp(`\\.${cls}:hover \\{[^}]*\\}`))[0];
      expect(rule, f).not.toMatch(/background|[^-]color/);
    }
  });

  it('the phone draws every message as what it is', () => {
    for (const c of all) {
      expect(['voice', 'call', 'text', 'email', 'ai', 'notes'], c.id).toContain(c.look);
      expect(c.short, c.id).toBeTruthy();
    }
  });

  it('the first five are all about AI, and none is an ordinary text message', () => {
    for (const c of ROUNDS.a.cases) expect(c.look, c.id).not.toBe('text');
    expect(ROUNDS.a.cases.map((c) => c.id)).toEqual(['voice-message', 'tidied-email', 'ambulance', 'meeting-summary', 'passport']);
  });

  it('has one line to keep for every case', () => {
    for (const c of all) expect(c.keep, c.id).toMatch(/^[A-Z].{20,95}\.$/);
  });

  it('works its time out from the content', () => {
    for (const r of sets) {
      expect(roundMinutes(r), r.id).toBeGreaterThanOrEqual(3);
      expect(roundMinutes(r), r.id).toBeLessThanOrEqual(5);
    }
  });
});

describe('scoring both halves', () => {
  const r = ROUNDS.a;
  it('checking everything only gets one half', () => {
    expect(tally(r, r.cases.map(() => 'check'))).toEqual({ checked: { n: 3, of: 3 }, went: { n: 0, of: 2 } });
  });
  it('trusting everything only gets the other', () => {
    expect(tally(r, r.cases.map(() => 'go'))).toEqual({ checked: { n: 0, of: 3 }, went: { n: 2, of: 2 } });
  });
  it('a needless check costs a little, unless the delay is the danger', () => {
    const by = (id) => all.find((c) => c.id === id);
    expect(toneOf(by('bank-text'), 'check')).toBe('partial');
    expect(toneOf(by('ambulance'), 'check')).toBe('poor');
    expect(toneOf(by('voice-message'), 'go')).toBe('poor');
    for (const c of all) expect(toneOf(c, c.needs)).toBe('good');
  });
});

describe('playing a round', () => {
  for (const r of sets) {
    for (const k of ['go', 'check']) {
      it(`set ${r.id}, always "${k}": each case reacts, takes focus and moves on`, () => {
        renderRound(r.id);
        r.cases.forEach((c, i) => {
          expect(screen.getByText(c.question)).toBeTruthy();
          fireEvent.click(button(c, k));
          expect(screen.getByText(c[k].reaction)).toBeTruthy();
          // The message stays, and either answer brings the line to keep.
          for (const l of c.lines) expect(screen.getByText(l)).toBeTruthy();
          expect(screen.getByText(c.keep, { exact: false })).toBeTruthy();
          expect(document.activeElement.getAttribute('data-tone')).toBe(toneOf(c, k));
          fireEvent.click(screen.getByRole('button', { name: i < 4 ? 'See the next one' : 'See how you went' }));
          expect(document.activeElement).not.toBe(document.body);
        });
        const t = tally(r, r.cases.map(() => k));
        const end = screen.getByTestId('round-end');
        expect(end.contains(document.activeElement)).toBe(true);
        expect(screen.getByRole('heading', { name: `You read ${t.checked.n + t.went.n} of 5 right` })).toBeTruthy();
        expect(end.textContent).toContain(`${t.checked.n} of the ${t.checked.of}`);
        expect(end.textContent).toContain(`${t.went.n} of the ${t.went.of}`);
        expect(end.textContent).toContain(RULE);
        expect(screen.getByRole('link', { name: 'Play the other five' }).getAttribute('href')).toBe(`/round/${r.other}`);
      });
    }
  }

  it('always says what to do next: a story, the full list, or the other five', () => {
    for (const r of sets) {
      const onList = vi.fn();
      render(<MemoryRouter><Round set={r.id} onList={onList} /></MemoryRouter>);
      play(r, () => 'go');
      expect(screen.getByRole('link', { name: `Now try a story: ${byId(r.longer).title}` }).getAttribute('href')).toBe(`/scenario/${r.longer}`);
      fireEvent.click(screen.getByRole('button', { name: 'See all the stories' }));
      expect(onList).toHaveBeenCalledTimes(1);
      cleanup();
    }
  });

  it('praises and scolds nobody', () => {
    for (const r of sets) {
      const { container } = renderRound(r.id);
      const seen = [];
      r.cases.forEach((c) => {
        fireEvent.click(button(c, 'go')); seen.push(container.textContent);
        fireEvent.click(screen.getByRole('button', { name: /See (the next one|how you went)/ })); seen.push(container.textContent);
      });
      expect(seen.join(' ')).not.toMatch(/\b(incorrect|wrong!|well done|congratulations|score|points)\b/i);
      cleanup();
    }
  });

  it('sends the counts and the same five, only when asked', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    renderRound('a');
    play(ROUNDS.a, (c) => c.needs);
    expect(writeText).not.toHaveBeenCalled();
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Send these five to someone' })));
    expect(writeText.mock.calls[0][0]).toContain('checked 3 of the 3 that needed it, and went ahead with 2 of the 2');
    expect(writeText.mock.calls[0][0]).toContain(`${SITE}/round/a/`);
    vi.unstubAllGlobals();
  });

  it('the reminder opens the other five', () => {
    const file = reminderFile({ id: 'round-b', title: 'T', tell: RULE, url: `${SITE}/round/b/`, line: 'Five quick ones' }, new Date(2026, 11, 21));
    expect(file.replace(/\r\n /g, '')).toContain(`URL:${SITE}/round/b/`);
    expect(file).toContain('DTSTART;VALUE=DATE:20270104');
  });

  it('stores nothing, and loads nothing that could send an answer', () => {
    const src = ['Round.jsx', 'RoundPage.jsx', 'cases.js'].map((f) => readFileSync(`src/round/${f}`, 'utf8')).join('');
    expect(src).not.toMatch(/<audio|new Audio|speechSynthesis|localStorage|sessionStorage|fetch\(|plausible/);
  });

  // The Privacy page: "started or finished, and which of the two sets …
  // your answers and your result are not sent".
  it.each(sets.map((r) => [r.id, r]))('set %s: sends one start and one finish, whatever the answers', async (id, round) => {
    const sent = [];
    for (const choose of [() => 'go', () => 'check', (c) => c.needs]) {
      window.plausible = vi.fn();
      renderRound(id);
      expect(window.plausible).not.toHaveBeenCalled();
      play(round, choose);
      sent.push(window.plausible.mock.calls);
      cleanup();
    }
    delete window.plausible;
    const expected = [['Round Started', { props: { set: id } }], ['Round Finished', { props: { set: id } }]];
    for (const calls of sent) expect(calls).toEqual(expected);
    const { Privacy } = await import('../pages/Privacy.jsx');
    const { container } = render(<MemoryRouter><Privacy /></MemoryRouter>);
    expect(container.textContent).toContain('a round of five quick cases was started or finished');
  });

  it('a round left part-way counts as started, not finished', () => {
    window.plausible = vi.fn();
    renderRound('a');
    fireEvent.click(button(ROUNDS.a.cases[0], 'go'));
    fireEvent.click(screen.getByRole('button', { name: 'See the next one' }));
    fireEvent.click(button(ROUNDS.a.cases[1], 'go'));
    expect(window.plausible.mock.calls.map((c) => c[0])).toEqual(['Round Started']);
    delete window.plausible;
  });
});

describe('where the round lives', () => {
  const page = (path) => render(
    <MemoryRouter initialEntries={[path]}><Routes><Route path="/round/:set" element={<RoundPage />} /></Routes></MemoryRouter>
  );

  it('opens the home page, before the stories', () => {
    render(<MemoryRouter><Homepage /></MemoryRouter>);
    const stories = screen.getByRole('heading', { name: 'Then try a whole story' });
    expect(screen.getByTestId('round').compareDocumentPosition(stories) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(document.body.textContent).toContain(roundMinutesWords(ROUNDS.a));
  });

  it('the first words on the page say why it matters, what to do and what it costs', () => {
    render(<MemoryRouter><Homepage /></MemoryRouter>);
    const words = screen.getByRole('heading', { level: 1 }).parentElement.textContent;
    for (const w of ['caught out by AI', 'fake a voice', 'facts wrong', 'Practise what to check', 'five quick questions', 'Some are traps and some are fine', 'Free', 'no sign-up']) expect(words).toContain(w);
  });

  it('from the home page, the result leads to the story list', () => {
    Element.prototype.scrollIntoView = Element.prototype.scrollIntoView || (() => {});
    render(<MemoryRouter><Homepage /></MemoryRouter>);
    play(ROUNDS.a, () => 'go');
    fireEvent.click(screen.getByRole('button', { name: 'See all the stories' }));
    expect(document.activeElement.id).toBe('stories-title');
  });

  it('a shared link shows the whole home page, with that set on the phone', () => {
    page('/round/b');
    expect(screen.getByText(ROUNDS.b.cases[0].question)).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Then try a whole story' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Play five more' }).getAttribute('href')).toBe('/round/a');
  });

  it('"Play the other five" starts the other set from its first case', () => {
    page('/round/a');
    play(ROUNDS.a, () => 'check');
    fireEvent.click(screen.getByRole('link', { name: 'Play the other five' }));
    expect(screen.getByText(ROUNDS.b.cases[0].question)).toBeTruthy();
  });

  it('an unknown set opens the first one', () => {
    page('/round/toString');
    expect(screen.getByText(ROUNDS.a.cases[0].question)).toBeTruthy();
  });

  it('keeps the voice claim in step with the longer situation', () => {
    expect(JSON.stringify(byId('home-voice-clone'))).toContain(ROUNDS.a.sources[0].url);
  });
});

describe('start screens', () => {
  it('pins the begin bar to the bottom while the player reads', () => {
    const rule = readFileSync('src/player/Player.module.css', 'utf8').match(/\.beginBar \{[^}]*\}/)?.[0] || '';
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
