/* ==========================================================================
   Core · Contadores animados
   Elementos [data-count] com atributos opcionais:
     data-decimals, data-prefix, data-suffix, data-duration
   O texto final já vem no HTML (funciona sem JavaScript).
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});

  function formatValue(el, value) {
    var decimals = parseInt(el.dataset.decimals || "0", 10) || 0;
    var prefix = el.dataset.prefix || "";
    var suffix = el.dataset.suffix || "";
    return prefix + MI.dom.formatNumber(value, decimals) + suffix;
  }

  function animate(el) {
    var target = parseFloat(el.dataset.count);
    if (isNaN(target)) return;

    var duration = parseInt(el.dataset.duration || "1700", 10) || 1700;
    var start = null;

    function frame(now) {
      if (start === null) start = now;
      var progress = MI.dom.clamp((now - start) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatValue(el, target * eased);
      if (progress < 1) {
        window.requestAnimationFrame(frame);
      } else {
        el.textContent = formatValue(el, target);
      }
    }

    el.textContent = formatValue(el, 0);
    window.requestAnimationFrame(frame);
  }

  function init() {
    var elements = MI.dom.qsa("[data-count]");
    if (!elements.length) return;

    var reduce = MI.dom.prefersReducedMotion();
    if (reduce || typeof window.IntersectionObserver !== "function") {
      return; /* Mantém o valor final que já está no HTML. */
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          var delay = parseInt(entry.target.dataset.countDelay || "0", 10) || 0;
          window.setTimeout(function () {
            animate(entry.target);
          }, delay);
        });
      },
      { threshold: 0.45 }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  MI.counters = { init: init };
})();
