/* ==========================================================================
   Core · Utilitários de DOM e ambiente
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});

  function qs(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function qsa(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function rafThrottle(fn) {
    var scheduled = false;
    var lastArgs = null;

    return function throttled() {
      lastArgs = arguments;
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(function () {
        scheduled = false;
        fn.apply(null, lastArgs);
      });
    };
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function formatNumber(value, decimals) {
    var digits = typeof decimals === "number" ? decimals : 0;
    try {
      return new Intl.NumberFormat("pt-BR", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits
      }).format(value);
    } catch (error) {
      return value.toFixed(digits).replace(".", ",");
    }
  }

  function pad2(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function onlyDigits(value) {
    return String(value || "").replace(/\D+/g, "");
  }

  MI.dom = {
    qs: qs,
    qsa: qsa,
    prefersReducedMotion: prefersReducedMotion,
    rafThrottle: rafThrottle,
    clamp: clamp,
    formatNumber: formatNumber,
    pad2: pad2,
    onlyDigits: onlyDigits
  };
})();
