/* ==========================================================================
   Core · Tema claro/escuro
   - Persiste a escolha em localStorage ("mi-theme").
   - Usa View Transitions (revelação circular a partir do botão) quando
     disponível; caso contrário, aplica um cross-fade via classe .theme-fade.
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});
  var THEME_COLORS = { light: "#f5f8fe", dark: "#050c19" };

  function isValid(theme) {
    return theme === "light" || theme === "dark";
  }

  function storedTheme() {
    try {
      var value = window.localStorage.getItem(MI.config.THEME_KEY);
      return isValid(value) ? value : null;
    } catch (error) {
      return null;
    }
  }

  function persistTheme(theme) {
    try {
      window.localStorage.setItem(MI.config.THEME_KEY, theme);
    } catch (error) {
      /* Armazenamento indisponível: o tema continua valendo nesta sessão. */
    }
  }

  function currentTheme() {
    var attr = document.documentElement.getAttribute("data-theme");
    return isValid(attr) ? attr : "light";
  }

  function updateControls(theme) {
    var isDark = theme === "dark";
    MI.dom.qsa("[data-theme-toggle]").forEach(function (button) {
      button.setAttribute("aria-pressed", isDark ? "true" : "false");
      button.setAttribute(
        "aria-label",
        isDark ? "Ativar tema claro" : "Ativar tema escuro"
      );
      button.setAttribute(
        "title",
        isDark ? "Mudar para o tema claro" : "Mudar para o tema escuro"
      );
    });

    var meta = MI.dom.qs('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEME_COLORS[theme]);
  }

  function commit(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    updateControls(theme);
    persistTheme(theme);
  }

  function fadeFallback(theme) {
    var root = document.documentElement;
    root.classList.add("theme-fade");
    commit(theme);
    window.setTimeout(function () {
      root.classList.remove("theme-fade");
    }, 480);
  }

  function setTheme(theme, origin) {
    if (!isValid(theme) || theme === currentTheme()) {
      if (isValid(theme)) updateControls(theme);
      return;
    }

    var canViewTransition =
      typeof document.startViewTransition === "function" &&
      !MI.dom.prefersReducedMotion();

    if (!canViewTransition) {
      fadeFallback(theme);
      return;
    }

    var root = document.documentElement;
    var rect = origin && origin.getBoundingClientRect
      ? origin.getBoundingClientRect()
      : null;
    var x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    var y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    var radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    root.style.setProperty("--theme-x", x + "px");
    root.style.setProperty("--theme-y", y + "px");
    root.style.setProperty("--theme-r", Math.ceil(radius) + "px");

    try {
      var transition = document.startViewTransition(function () {
        commit(theme);
      });
      if (transition && transition.finished && transition.finished.finally) {
        transition.finished.finally(function () {
          root.style.removeProperty("--theme-x");
          root.style.removeProperty("--theme-y");
          root.style.removeProperty("--theme-r");
        });
      }
    } catch (error) {
      fadeFallback(theme);
    }
  }

  function toggleTheme(origin) {
    setTheme(currentTheme() === "dark" ? "light" : "dark", origin);
  }

  function init() {
    var initial = currentTheme();
    var stored = storedTheme();

    if (stored && stored !== initial) {
      document.documentElement.setAttribute("data-theme", stored);
      initial = stored;
    }
    updateControls(initial);

    MI.dom.qsa("[data-theme-toggle]").forEach(function (button) {
      button.addEventListener("click", function () {
        toggleTheme(button);
      });
    });

    /* Mantém o tema sincronizado entre abas abertas. */
    window.addEventListener("storage", function (event) {
      if (event.key !== MI.config.THEME_KEY) return;
      var next = isValid(event.newValue) ? event.newValue : null;
      if (next && next !== currentTheme()) commit(next);
    });
  }

  MI.theme = {
    init: init,
    get: currentTheme,
    set: setTheme,
    toggle: toggleTheme
  };
})();
