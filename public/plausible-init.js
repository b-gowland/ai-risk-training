// Plausible's queue stub: calls made before the analytics script has loaded
// are queued, not lost. Lives in a file, not inline, so the Content Security
// Policy can allow scripts from this site and plausible.io only
// (scripts/lib/csp.mjs). Stripped from LMS packages by build-scorm.mjs.
//
// The app routes with the URL hash (#/scenario/…), so its page tag carries
// data-hash-routing: Plausible keeps the hash in the address it records. The
// script's own pageview counting only listens for the browser's hashchange
// event, which the app's router never fires (it moves with pushState), so
// every visit showed as "/" (dashboard, 6 Dec 2026). In the app the script
// therefore counts nothing itself, and the router sends one pageview per
// screen (src/components/RoutePageview.jsx). The static pages are real paths,
// leave the attribute off, and are counted by the script as normal.
(function () {
  const p = (window.plausible = window.plausible || function () { (p.q = p.q || []).push(arguments); });
  p.init = p.init || function (i) { p.o = i || {}; };
  p.init(document.currentScript && 'hashRouting' in document.currentScript.dataset
    ? { hashBasedRouting: true, autoCapturePageviews: false }
    : undefined);
})();
