/* ==========================================================================
   Dados centrais da landing page
   Um único lugar para atualizar links, contatos e textos reutilizados.
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});

  var WHATSAPP_NUMBER = "5527992740189";
  var WHATSAPP_DISPLAY = "(27) 99274-0189";
  var WHATSAPP_BASE = "https://wa.me/" + WHATSAPP_NUMBER;
  var WHATSAPP_DEFAULT_MESSAGE =
    "Olá, Marcelo! Vim pelo site e gostaria de uma cotação de plano de saúde.";

  var WHATSAPP_LINK = WHATSAPP_BASE + "?text=" + encodeURIComponent(WHATSAPP_DEFAULT_MESSAGE);

  var SOCIALS = [
    {
      id: "instagram",
      label: "Instagram",
      handle: "@marcelointra",
      url: "https://www.instagram.com/marcelointra/",
      icon: "i-instagram"
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      handle: WHATSAPP_DISPLAY,
      url: WHATSAPP_LINK,
      icon: "i-whatsapp"
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "Marcelo Intra",
      url: "https://www.linkedin.com/in/marcelo-intra-7a076888/",
      icon: "i-linkedin"
    },
    {
      id: "x",
      label: "X (Twitter)",
      handle: "@MarceloIntra",
      url: "https://x.com/MarceloIntra",
      icon: "i-x"
    },
    {
      id: "facebook",
      label: "Facebook",
      handle: "/marcelointra",
      url: "https://www.facebook.com/marcelointra",
      icon: "i-facebook"
    },
    {
      id: "youtube",
      label: "YouTube",
      handle: "@marcelointra",
      url: "https://www.youtube.com/@marcelointra",
      icon: "i-youtube"
    }
  ];

  var LINKS = {
    instagram: "https://www.instagram.com/marcelointra/",
    linkedin: "https://www.linkedin.com/in/marcelo-intra-7a076888/",
    linkedinWorkshop:
      "https://pt.linkedin.com/posts/marcelo-intra-7a076888_conhecimento-que-transforma-e-conecta-activity-7531073180195737600--NBz",
    newsMedSenior:
      "https://www.vilavelhaemdia.com.br/post/marcelo-intra-%C3%A9-destaque-no-reconhecimento-2025-da-meds%C3%AAnior",
    x: "https://x.com/MarceloIntra",
    youtube: "https://www.youtube.com/@marcelointra",
    facebook: "https://www.facebook.com/marcelointra",
    maps: "https://www.google.com/maps/place/Vila+Velha,+ES"
  };

  MI.config = {
    WHATSAPP_NUMBER: WHATSAPP_NUMBER,
    WHATSAPP_DISPLAY: WHATSAPP_DISPLAY,
    WHATSAPP_BASE: WHATSAPP_BASE,
    WHATSAPP_LINK: WHATSAPP_LINK,
    WHATSAPP_DEFAULT_MESSAGE: WHATSAPP_DEFAULT_MESSAGE,
    SOCIALS: SOCIALS,
    LINKS: LINKS,
    THEME_KEY: "mi-theme"
  };
})();
