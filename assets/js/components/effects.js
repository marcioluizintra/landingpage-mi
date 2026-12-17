/* ==========================================================================
   Componente · Efeitos de interação
   - Brilho que segue o ponteiro nos cartões de solução (--mx / --my).
   - Parallax/inclinação suave do cartão do hero (--px / --py).
   Ambos só são ativados em dispositivos com ponteiro fino e sem preferência
   por movimento reduzido.
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});

  function canHover() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !MI.dom.prefersReducedMotion()
    );
  }

  function initPointerGlow() {
    if (!canHover()) return;

    MI.dom.qsa(".solution-card").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var x = ((event.clientX - rect.left) / rect.width) * 100;
        var y = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", x.toFixed(1) + "%");
        card.style.setProperty("--my", y.toFixed(1) + "%");
      });
    });
  }

  function initHeroParallax() {
    if (!canHover()) return;

    var hero = MI.dom.qs(".hero");
    var wrap = MI.dom.qs(".hero-card-wrap");
    if (!hero || !wrap) return;

    var targetX = 0;
    var targetY = 0;
    var currentX = 0;
    var currentY = 0;
    var frameId = null;

    function tick() {
      currentX += (targetX - currentX) * 0.1;
      currentY += (targetY - currentY) * 0.1;
      wrap.style.setProperty("--px", currentX.toFixed(3));
      wrap.style.setProperty("--py", currentY.toFixed(3));

      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        frameId = null;
      }
    }

    function schedule() {
      if (frameId === null) frameId = window.requestAnimationFrame(tick);
    }

    hero.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      var rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = MI.dom.clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      targetY = MI.dom.clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
      schedule();
    });

    hero.addEventListener("pointerleave", function () {
      targetX = 0;
      targetY = 0;
      schedule();
    });
  }

  function init() {
    initPointerGlow();
    initHeroParallax();
  }

  MI.effects = { init: init };
})();
