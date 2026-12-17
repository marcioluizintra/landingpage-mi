/* ==========================================================================
   Core · Scroll reveal
   Adiciona .is-visible aos elementos [data-reveal] quando entram na viewport.
   O estado inicial (oculto) só existe com a classe .js no <html>.
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});

  function init() {
    var elements = MI.dom.qsa("[data-reveal]");
    if (!elements.length) return;

    var reduce = MI.dom.prefersReducedMotion();
    if (reduce || typeof window.IntersectionObserver !== "function") {
      elements.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  MI.reveal = { init: init };
})();
