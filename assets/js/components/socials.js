/* ==========================================================================
   Componente · Redes sociais
   Renderiza os ícones SVG (sprite inline) a partir de MI.config.SOCIALS em
   todos os containers [data-socials].
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});

  function createLink(social) {
    var link = document.createElement("a");
    link.className = "social-link";
    link.href = social.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.dataset.network = social.id;
    link.setAttribute("aria-label", social.label + " de Marcelo Intra — " + social.handle + " (abre em nova aba)");
    link.setAttribute("title", social.label + " · " + social.handle);

    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon icon--fill");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    var use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#" + social.icon);
    svg.appendChild(use);

    link.appendChild(svg);
    return link;
  }

  function render(container) {
    var socials = (MI.config && MI.config.SOCIALS) || [];
    var fragment = document.createDocumentFragment();
    socials.forEach(function (social) {
      fragment.appendChild(createLink(social));
    });
    container.replaceChildren(fragment);
  }

  function init() {
    MI.dom.qsa("[data-socials]").forEach(render);
  }

  MI.socials = { init: init, render: render };
})();
