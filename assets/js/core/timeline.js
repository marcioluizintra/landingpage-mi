/* ==========================================================================
   Core · Linha do tempo
   - Preenche a trilha (.timeline__rail-fill) conforme a rolagem.
   - Ativa cada marco (.timeline-item.is-active) ao cruzar a linha de leitura.
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});

  function init() {
    var timeline = MI.dom.qs(".timeline");
    if (!timeline) return;

    var fill = MI.dom.qs(".timeline__rail-fill", timeline);
    var items = MI.dom.qsa(".timeline-item", timeline);
    var reduce = MI.dom.prefersReducedMotion();

    function setAllActive(state) {
      items.forEach(function (item) {
        item.classList.toggle("is-active", state);
      });
    }

    if (reduce) {
      if (fill) fill.style.transform = "scaleY(1)";
      setAllActive(true);
      return;
    }

    function update() {
      var rect = timeline.getBoundingClientRect();
      var viewportH = window.innerHeight || document.documentElement.clientHeight;
      var anchor = viewportH * 0.62;

      if (fill) {
        var progress = MI.dom.clamp((anchor - rect.top) / Math.max(rect.height, 1), 0, 1);
        fill.style.transform = "scaleY(" + progress.toFixed(4) + ")";
      }

      items.forEach(function (item) {
        var marker = item.querySelector(".timeline-item__marker") || item;
        var markerTop = marker.getBoundingClientRect().top;
        item.classList.toggle("is-active", markerTop <= anchor);
      });
    }

    var onScroll = MI.dom.rafThrottle(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("load", update);
    update();
  }

  MI.timeline = { init: init };
})();
