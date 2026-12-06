// Shared flow for the Dec 2026 design-sprint prototypes. Each prototype
// supplies its own render(state, go, C); this file holds only the order of
// screens and the scenario logic, so the three differ in design, not content.
(function () {
  const C = window.CONTENT;
  const order = ['home', 'cold', 'call', 'flags', 'decide', 'consequence', 'callback', 'outcome', 'takeaway'];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.Flow = function (render) {
    const st = { screen: new URLSearchParams(location.search).get('screen') || 'home', flags: [], choice: null, cb: null };
    const go = (patch) => {
      Object.assign(st, patch);
      st.outcome = st.choice ? (st.choice.quality === 'good' ? 'good' : st.choice.quality) : null;
      render(st, go, C);
      // Every screen change lands focus on the screen's heading, so keyboard
      // and screen-reader users keep their place (sprint floor F2).
      const h = document.querySelector('[data-focus]');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    go({});
    return go;
  };
  // Next screen after the consequence: only the good routes ring back.
  window.Flow.next = (st) => {
    if (st.screen === 'consequence') return st.outcome === 'good' ? 'callback' : 'outcome';
    return order[order.indexOf(st.screen) + 1];
  };
  window.Flow.reduce = reduce;
  // Choices in a fixed random order per visit: the data lists the best option
  // first, and the app's rule is that position must not give it away.
  const seed = Math.random();
  window.Flow.shuffle = (list) => list.map((x, i) => [((Math.sin((i + 1) * 9301 * seed) + 1) * 1e4) % 1, x]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  window.Flow.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Words that are not part of a design's idea are the same in all three, so
  // the test compares designs, not wording (review loop 2, 6 Dec).
  window.Flow.UI = {
    homeTitle: 'Practise the moments AI is used to fool you',
    homeLede: 'Short situations at home and at work. You decide what to do, then see what happens. Free, no sign-up, and nothing is scored.',
    signsHeading: 'What should have made you pause',
    frameHeading: 'How it was built to fool you',
    toTell: 'See the check to keep',
    tellHeading: 'The check to keep',
    again: 'Read the call again',
    steps: 'Practical steps',
  };
  window.Flow.url = 'https://app.airiskpractice.org/scenarios/home-voice-clone/';
  window.Flow.source = (m) => (m.source ? `Source: ${window.Flow.esc(m.source.who)}, ${window.Flow.esc(m.source.title)}, ${window.Flow.esc(m.source.date)}.` : '');
  // A plain re-read of the call, for designs that hide it while you decide.
  window.Flow.again = (m, open) => `<details class="again"${open ? ' open' : ''}><summary>${window.Flow.UI.again}</summary><ol class="again-lines">${m.call.lines.map((l) => `<li><b>${l.speaker === 'You' ? 'You' : 'Caller'}:</b> ${window.Flow.esc(l.text)}</li>`).join('')}</ol></details>`;
  // Added 6 Dec so A, B and C show the same content as D (the outcome's judgement line and the three practical steps).
  window.Flow.judgement = (o) => (o.judgement ? `<p class="judgement">${window.Flow.esc(o.judgement)}</p>` : '');
  window.Flow.steps = (m) => (m.act && m.act.length ? `<h2 class="steps-head">${window.Flow.UI.steps}</h2><ol class="steps">${m.act.map((a) => `<li>${window.Flow.esc(a.label)}</li>`).join('')}</ol>` : '');
  window.Flow.share = async (body, btn) => {
    const text = `${body}\n\nTry it yourself: ${window.Flow.url}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
    } catch { /* dismissed */ }
  };
})();
