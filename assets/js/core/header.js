/* ==========================================================================
   Core · Header
   - Estado ao rolar + barra de progresso + botão "voltar ao topo"
   - Scrollspy (link ativo conforme a seção visível)
   - Menu mobile acessível (foco preso, Esc, backdrop, inert no restante)
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});
  var NAV_IDS = [
    "inicio",
    "sobre",
    "solucoes",
    "conquistas",
    "trajetoria",
    "conteudo",
    "faq",
    "contato"
  ];

  function init() {
    var dom = MI.dom;
    var qs = dom.qs;
    var qsa = dom.qsa;

    var header = qs("[data-header]");
    var progressBar = qs("[data-scroll-progress]");
    var backToTop = qs("[data-back-to-top]");
    var navLinks = qsa("[data-nav-link]");
    var sections = NAV_IDS.map(function (id) {
      return document.getElementById(id);
    }).filter(Boolean);

    var activeId = null;

    function setActive(id) {
      if (id === activeId) return;
      activeId = id;
      navLinks.forEach(function (link) {
        var href = link.getAttribute("href") || "";
        var isActive = href === "#" + id;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    var updateScroll = dom.rafThrottle(function () {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var root = document.documentElement;
      var max = root.scrollHeight - window.innerHeight;

      if (progressBar) {
        var ratio = max > 0 ? dom.clamp(y / max, 0, 1) : 0;
        progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      }

      if (header) header.classList.toggle("is-scrolled", y > 12);
      if (backToTop) backToTop.classList.toggle("is-visible", y > 620);

      if (!sections.length) return;

      var headerH = header ? header.offsetHeight : 76;
      var probe = y + headerH + 96;
      var current = sections[0].id;

      sections.forEach(function (section) {
        var top = section.getBoundingClientRect().top + y;
        if (top <= probe) current = section.id;
      });

      if (max > 0 && y >= max - 2) {
        current = sections[sections.length - 1].id;
      }
      setActive(current);
    });

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    window.addEventListener("load", updateScroll);
    updateScroll();

    /* ------------------------- Voltar ao topo ---------------------------- */
    if (backToTop) {
      backToTop.addEventListener("click", function () {
        var reduce = dom.prefersReducedMotion();
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        var brand = header ? qs(".brand", header) : null;
        if (brand) {
          window.setTimeout(
            function () {
              brand.focus({ preventScroll: true });
            },
            reduce ? 0 : 520
          );
        }
      });
    }

    /* ---------------------------- Menu mobile ---------------------------- */
    var menu = qs("[data-mobile-menu]");
    var openBtn = qs("[data-menu-open]");
    var closeBtn = menu ? qs("[data-menu-close]", menu) : null;
    var panel = menu ? qs(".mobile-menu__panel", menu) : null;

    if (!menu || !openBtn) return;

    var inertTargets = [
      header,
      qs("main"),
      qs(".site-footer"),
      qs(".fab-whatsapp"),
      qs(".back-to-top"),
      qs(".skip-link")
    ].filter(Boolean);

    var lastFocus = null;

    function isOpen() {
      return menu.classList.contains("is-open");
    }

    function setBackgroundInert(state) {
      inertTargets.forEach(function (el) {
        el.inert = state;
      });
    }

    function openMenu() {
      if (isOpen()) return;
      lastFocus = document.activeElement;
      menu.inert = false;
      menu.removeAttribute("inert");
      menu.setAttribute("aria-hidden", "false");
      menu.classList.add("is-open");
      document.body.classList.add("menu-open");
      openBtn.setAttribute("aria-expanded", "true");
      openBtn.setAttribute("aria-label", "Fechar menu de navegação");
      setBackgroundInert(true);

      window.setTimeout(function () {
        var target = closeBtn || panel;
        if (target && isOpen()) target.focus({ preventScroll: true });
      }, 70);
    }

    function closeMenu(options) {
      if (!isOpen()) return;
      var opts = options || {};
      menu.classList.remove("is-open");
      menu.setAttribute("aria-hidden", "true");
      menu.inert = true;
      menu.setAttribute("inert", "");
      document.body.classList.remove("menu-open");
      setBackgroundInert(false);
      openBtn.setAttribute("aria-expanded", "false");
      openBtn.setAttribute("aria-label", "Abrir menu de navegação");

      if (opts.restoreFocus !== false) {
        var target =
          lastFocus && document.contains(lastFocus) ? lastFocus : openBtn;
        target.focus({ preventScroll: true });
      }
    }

    openBtn.addEventListener("click", openMenu);
    if (closeBtn) closeBtn.addEventListener("click", function () { closeMenu(); });

    var backdrop = qs(".mobile-menu__backdrop", menu);
    if (backdrop) backdrop.addEventListener("click", function () { closeMenu(); });

    qsa('a[href^="#"]', menu).forEach(function (link) {
      link.addEventListener("click", function (event) {
        var hash = link.getAttribute("href");
        var target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
        if (!target) return;
        event.preventDefault();
        closeMenu({ restoreFocus: false });
        var reduce = dom.prefersReducedMotion();
        window.setTimeout(function () {
          target.scrollIntoView({
            behavior: reduce ? "auto" : "smooth",
            block: "start"
          });
          try {
            window.history.replaceState(null, "", hash);
          } catch (error) {
            /* Ambientes como file:// podem bloquear replaceState. */
          }
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        }, 90);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (!isOpen()) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }

      if (event.key !== "Tab" || !panel) return;

      var focusables = qsa(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        panel
      ).filter(function (el) {
        return el.offsetWidth > 0 || el.offsetHeight > 0;
      });

      if (!focusables.length) {
        event.preventDefault();
        return;
      }

      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      var active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    });

    var desktopQuery = window.matchMedia("(min-width: 1241px)");
    function onBreakpointChange(event) {
      if (event.matches && isOpen()) closeMenu({ restoreFocus: false });
    }
    if (typeof desktopQuery.addEventListener === "function") {
      desktopQuery.addEventListener("change", onBreakpointChange);
    } else if (typeof desktopQuery.addListener === "function") {
      desktopQuery.addListener(onBreakpointChange);
    }
  }

  MI.header = { init: init };
})();
