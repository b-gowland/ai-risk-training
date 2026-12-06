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
  window.Flow.share = async (text, btn) => {
    try {
      if (navigator.share) await navigator.share({ text });
      else { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; }
    } catch { /* dismissed */ }
  };
})();
