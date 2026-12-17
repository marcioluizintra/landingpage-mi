/* ==========================================================================
   Componente · Carrossel de publicações
   - Rolagem nativa com scroll-snap (swipe/trackpad), setas, bolinhas e teclado.
   - Autoplay pausável (hover, foco, aba oculta, fora da viewport).
   - Totalmente responsivo: recalcula páginas a cada mudança de largura.
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});
  var AUTOPLAY_INTERVAL = 5600;

  function init(root) {
    var dom = MI.dom;
    var viewport = dom.qs("[data-carousel-viewport]", root);
    var track = dom.qs("[data-carousel-track]", root);
    if (!viewport || !track) return;

    var cards = Array.prototype.slice.call(track.children);
    if (!cards.length) return;

    var prevBtn = dom.qs("[data-carousel-prev]", root);
    var nextBtn = dom.qs("[data-carousel-next]", root);
    var dotsWrap = dom.qs("[data-carousel-dots]", root);
    var currentEl = dom.qs("[data-carousel-current]", root);
    var totalEl = dom.qs("[data-carousel-total]", root);
    var playBtn = dom.qs("[data-carousel-autoplay]", root);
    var playText = playBtn ? dom.qs(".carousel__play-text", playBtn) : null;
    var statusEl = dom.qs("[data-carousel-status]", root);

    var reduce = dom.prefersReducedMotion();
    var index = 0;
    var pages = 1;
    var step = 0;
    var autoplay = true;
    var timer = null;
    var hovering = false;
    var focused = false;
    var inView = true;
    var scrollTimer = null;

    /* ------------------------------ Medição ------------------------------ */

    function measure() {
      var first = cards[0];
      if (!first) return;

      var trackStyle = window.getComputedStyle(track);
      var gap = parseFloat(trackStyle.columnGap || trackStyle.gap) || 0;
      var cardWidth = first.getBoundingClientRect().width;
      var newStep = cardWidth + gap;
      if (newStep <= 0) return;

      step = newStep;
      var maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      pages = Math.max(1, Math.round(maxScroll / step) + 1);

      buildDots();

      index = dom.clamp(index, 0, pages - 1);
      scrollToIndex(index, false);
      updateUI(false);
      syncAutoplay();
    }

    function scrollToIndex(i, smooth) {
      var left = i * step;
      viewport.scrollTo({
        left: left,
        behavior: smooth && !reduce ? "smooth" : "auto"
      });
    }

    function goTo(i, smooth, announce) {
      index = dom.clamp(i, 0, pages - 1);
      scrollToIndex(index, smooth);
      updateUI(announce);
    }

    /* ---------------------------- Interface ------------------------------ */

    function buildDots() {
      if (!dotsWrap) return;

      if (dotsWrap.children.length !== pages) {
        dotsWrap.textContent = "";
        for (var i = 0; i < pages; i++) {
          var dot = document.createElement("button");
          dot.type = "button";
          dot.className = "carousel__dot";
          dot.setAttribute("data-carousel-dot", String(i));
          dot.addEventListener("click", onDotClick);
          dotsWrap.appendChild(dot);
        }
      }

      Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
        dot.setAttribute(
          "aria-label",
          "Ir para a posição " + (i + 1) + " de " + pages
        );
      });
    }

    function updateUI(announce) {
      if (dotsWrap) {
        Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
          if (i === index) {
            dot.setAttribute("aria-current", "true");
          } else {
            dot.removeAttribute("aria-current");
          }
        });
      }

      if (currentEl) currentEl.textContent = dom.pad2(index + 1);
      if (totalEl) totalEl.textContent = dom.pad2(pages);
      if (prevBtn) prevBtn.disabled = index <= 0;
      if (nextBtn) nextBtn.disabled = index >= pages - 1;

      if (announce && statusEl) {
        statusEl.textContent = "Posição " + (index + 1) + " de " + pages + ".";
      }
    }

    function onDotClick(event) {
      var i = parseInt(event.currentTarget.getAttribute("data-carousel-dot"), 10);
      if (isNaN(i)) return;
      stopAutoplay();
      goTo(i, true, true);
    }

    /* ----------------------------- Autoplay ------------------------------ */

    function stopTimer() {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function setPlayState(playing) {
      autoplay = playing;
      if (!playBtn) return;
      playBtn.setAttribute("aria-pressed", playing ? "true" : "false");
      playBtn.setAttribute(
        "aria-label",
        playing
          ? "Pausar reprodução automática do carrossel"
          : "Retomar reprodução automática do carrossel"
      );
      if (playText) playText.textContent = playing ? "Pausar" : "Retomar";
    }

    function stopAutoplay() {
      stopTimer();
      if (playBtn && !playBtn.disabled) setPlayState(false);
    }

    function startAutoplay() {
      if (!playBtn || reduce || pages <= 1) return;
      stopTimer();
      setPlayState(true);
      timer = window.setInterval(function () {
        if (!autoplay || hovering || focused || !inView || document.hidden) return;
        goTo(index >= pages - 1 ? 0 : index + 1, true, false);
      }, AUTOPLAY_INTERVAL);
    }

    function syncAutoplay() {
      if (!playBtn) return;
      if (reduce || pages <= 1) {
        stopTimer();
        playBtn.disabled = true;
        setPlayState(false);
        return;
      }
      playBtn.disabled = false;
      if (!timer && autoplay) startAutoplay();
    }

    /* ----------------------------- Eventos ------------------------------- */

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        stopAutoplay();
        goTo(index - 1, true, true);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        stopAutoplay();
        goTo(index + 1, true, true);
      });
    }

    if (playBtn) {
      playBtn.addEventListener("click", function () {
        if (autoplay) {
          stopTimer();
          setPlayState(false);
        } else {
          startAutoplay();
        }
      });
    }

    viewport.addEventListener("keydown", function (event) {
      var key = event.key;
      if (key === "ArrowLeft") {
        event.preventDefault();
        stopAutoplay();
        goTo(index - 1, true, true);
      } else if (key === "ArrowRight") {
        event.preventDefault();
        stopAutoplay();
        goTo(index + 1, true, true);
      } else if (key === "Home") {
        event.preventDefault();
        stopAutoplay();
        goTo(0, true, true);
      } else if (key === "End") {
        event.preventDefault();
        stopAutoplay();
        goTo(pages - 1, true, true);
      }
    });

    /* Sincroniza o índice quando a rolagem é feita por gesto/trackpad. */
    viewport.addEventListener(
      "scroll",
      function () {
        window.clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(function () {
          if (step <= 0) return;
          var next = dom.clamp(Math.round(viewport.scrollLeft / step), 0, pages - 1);
          if (next !== index) {
            index = next;
            updateUI(false);
          }
        }, 90);
      },
      { passive: true }
    );

    root.addEventListener("pointerenter", function () {
      hovering = true;
    });
    root.addEventListener("pointerleave", function () {
      hovering = false;
    });
    root.addEventListener("focusin", function () {
      focused = true;
    });
    root.addEventListener("focusout", function () {
      window.setTimeout(function () {
        focused = root.contains(document.activeElement);
      }, 0);
    });

    var resize = dom.rafThrottle(measure);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("load", measure);

    if (typeof window.ResizeObserver === "function") {
      var observer = new ResizeObserver(resize);
      observer.observe(root);
    }

    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(resize);
    }

    if (typeof window.IntersectionObserver === "function") {
      var visibilityObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            inView = entry.isIntersecting;
          });
        },
        { threshold: 0.15 }
      );
      visibilityObserver.observe(root);
    }

    setPlayState(true);
    measure();
  }

  MI.carousel = { init: init };
})();
