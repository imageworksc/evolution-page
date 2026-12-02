/* ==========================================================================
   ImageWorks Creative — Website Support & Evolution
   Behaviour for the page:
     1. setupReveals   — the scroll-triggered entrances (.reveal)
   plus the one line that runs before the body is parsed (see below).
   Nothing here writes a style attribute: every state is a class.

   Loaded in <head> without defer on purpose: the hero's entrance hides its
   own content until it plays, and the flag that gates that hidden state must
   be on <html> before the first paint. Everything else waits for the DOM.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Set before the body is parsed. A page that never runs this line shows the
     hero outright instead of a blank band. */
  root.setAttribute('data-hero-anim', 'on');

  /* ------------------------------------------------------------------
     1. Entrance reveals. Each element is revealed once, and only when
     the browser supports IntersectionObserver and the visitor has not
     asked for reduced motion — otherwise everything is shown at once.
     ------------------------------------------------------------------ */
  function setupReveals() {
    const targets = [...document.querySelectorAll('.reveal')];
    if (!targets.length) return;

    root.setAttribute('data-anim', 'on');

    if (reduced.matches || !('IntersectionObserver' in window)) {
      for (const el of targets) el.classList.add('is-revealed');
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });

    for (const el of targets) observer.observe(el);

    // The negative rootMargin means anything sitting in the last slice of a
    // fully-scrolled page would never trigger. Once the visitor reaches the
    // bottom, reveal whatever is still waiting.
    const revealRemainder = () => {
      const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
      if (!atBottom) return;
      for (const el of targets) {
        if (el.classList.contains('is-revealed')) continue;
        el.classList.add('is-revealed');
        observer.unobserve(el);
      }
      window.removeEventListener('scroll', revealRemainder);
    };

    window.addEventListener('scroll', revealRemainder, { passive: true });
    window.addEventListener('load', revealRemainder);
    revealRemainder();
  }

  function init() {
    setupReveals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
