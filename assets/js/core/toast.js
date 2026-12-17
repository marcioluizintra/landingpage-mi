/* ==========================================================================
   Core · Toasts (notificações não intrusivas)
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});

  function getRegion() {
    var region = MI.dom.qs("[data-toast-region]");
    if (!region) {
      region = document.createElement("div");
      region.className = "toast-region";
      region.setAttribute("data-toast-region", "");
      region.setAttribute("role", "status");
      region.setAttribute("aria-live", "polite");
      document.body.appendChild(region);
    }
    return region;
  }

  function show(message, options) {
    var opts = options || {};
    var duration = typeof opts.duration === "number" ? opts.duration : 4600;
    var region = getRegion();

    var toast = document.createElement("div");
    toast.className = "toast" + (opts.type === "success" ? " toast--success" : "");
    toast.setAttribute("role", "status");
    // Estilos iniciais para transition de entrada (biblioteca Sonner-inspired)
    toast.setAttribute("data-starting-style", "opacity: 0; transform: scale(0.97)");
    toast.setAttribute("data-ending-style", "opacity: 0; transform: scale(0.97) translateY(10px)");

    var icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("class", "icon");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    var use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute(
      "href",
      opts.type === "success" ? "#i-check-circle" : "#i-info"
    );
    icon.appendChild(use);

    var text = document.createElement("span");
    text.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(text);
    region.appendChild(toast);

    // Trigger entrada: navegador anima do estilo inicial para .visible
    requestAnimationFrame(function () {
      toast.classList.add("visible");
    });

    var removeTimer = null;

    function dismiss() {
      if (!toast.parentNode) return;
      window.clearTimeout(removeTimer);
      toast.classList.remove("visible");
      toast.classList.add("is-leaving");
      // Remove após a duração da transition de saída (400ms)
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 400);
    }

    /* Limita a dois toasts simultâneos para não cobrir o conteúdo. */
    while (region.children.length > 2) {
      region.removeChild(region.firstElementChild);
    }

    removeTimer = window.setTimeout(dismiss, duration);
    toast.addEventListener("click", dismiss);

    return { dismiss: dismiss, element: toast };
  }

  MI.toast = { show: show };
})();
