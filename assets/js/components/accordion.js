/* ==========================================================================
   Componente · Acordeão acessível (FAQ)
   - Um item aberto por vez; o primeiro já vem aberto no HTML.
   - aria-expanded / inert no painel; navegação por ↑ ↓ Home End.
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});

  function init(root) {
    var items = MI.dom.qsa(".accordion__item", root);
    if (!items.length) return;

    var entries = items.map(function (item) {
      return {
        item: item,
        trigger: MI.dom.qs(".accordion__trigger", item),
        panel: MI.dom.qs(".accordion__panel", item)
      };
    }).filter(function (entry) {
      return entry.trigger && entry.panel;
    });

    function syncPanel(entry, isOpen) {
      entry.item.classList.toggle("is-open", isOpen);
      entry.trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
      entry.panel.inert = !isOpen;
      if (isOpen) {
        entry.panel.removeAttribute("inert");
      } else {
        entry.panel.setAttribute("inert", "");
      }
    }

    function setOpen(entry, open) {
      entries.forEach(function (other) {
        syncPanel(other, other === entry ? open : false);
      });
    }

    entries.forEach(function (entry, i) {
      syncPanel(entry, entry.item.classList.contains("is-open"));

      entry.trigger.addEventListener("click", function () {
        var isOpen = entry.trigger.getAttribute("aria-expanded") === "true";
        setOpen(entry, !isOpen);
      });

      entry.trigger.addEventListener("keydown", function (event) {
        var targetIndex = null;
        if (event.key === "ArrowDown") targetIndex = (i + 1) % entries.length;
        else if (event.key === "ArrowUp") targetIndex = (i - 1 + entries.length) % entries.length;
        else if (event.key === "Home") targetIndex = 0;
        else if (event.key === "End") targetIndex = entries.length - 1;

        if (targetIndex !== null) {
          event.preventDefault();
          entries[targetIndex].trigger.focus();
        }
      });
    });
  }

  MI.accordion = { init: init };
})();
