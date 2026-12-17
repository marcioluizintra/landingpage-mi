/* ==========================================================================
   Main · Orquestrador da landing page
   Inicializa cada módulo depois que o DOM está pronto (scripts com defer).
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});

  function safeInit(name, fn) {
    if (typeof fn !== "function") return;
    try {
      fn();
    } catch (error) {
      /* Um módulo com problema não deve impedir os demais de funcionar. */
      if (window.console && console.error) {
        console.error("[MI] Falha ao iniciar " + name + ":", error);
      }
    }
  }

  function init() {
    safeInit("socials", MI.socials && MI.socials.init);
    safeInit("theme", MI.theme && MI.theme.init);
    safeInit("header", MI.header && MI.header.init);
    safeInit("reveal", MI.reveal && MI.reveal.init);
    safeInit("counters", MI.counters && MI.counters.init);
    safeInit("timeline", MI.timeline && MI.timeline.init);
    safeInit("effects", MI.effects && MI.effects.init);

    if (MI.carousel) {
      MI.dom.qsa("[data-carousel]").forEach(function (root) {
        safeInit("carousel", function () {
          MI.carousel.init(root);
        });
      });
    }

    if (MI.accordion) {
      MI.dom.qsa("[data-accordion]").forEach(function (root) {
        safeInit("accordion", function () {
          MI.accordion.init(root);
        });
      });
    }

    safeInit("contactForm", MI.contactForm && MI.contactForm.init);

    MI.dom.qsa("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
