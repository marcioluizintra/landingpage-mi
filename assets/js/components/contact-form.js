/* ==========================================================================
   Componente · Formulário de contato
   - Máscara de WhatsApp, validação em tempo real e mensagens acessíveis.
   - Sem backend: monta uma mensagem e abre o WhatsApp em nova aba.
   - Links [data-plan] pré-selecionam o assunto e destacam o campo.
   ========================================================================== */

(function () {
  "use strict";

  var MI = (window.MI = window.MI || {});
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function init() {
    var dom = MI.dom;
    var form = dom.qs("[data-contact-form]");
    if (!form) return;

    var submitBtn = dom.qs("[data-submit]", form);
    var honeypot = dom.qs("#website", form);
    var success = dom.qs("[data-form-success]", form);
    var successLink = dom.qs("[data-success-link]", form);
    var loadingTimer = null;

    function field(config) {
      var wrap = dom.qs('[data-field="' + config.key + '"]', form);
      var el = wrap ? dom.qs(config.selector, wrap) : null;
      var error = dom.qs("#" + config.errorId, form);
      var checkbox = wrap ? dom.qs(".checkbox", wrap) : null;
      return {
        key: config.key,
        wrap: wrap,
        el: el,
        error: error,
        checkbox: checkbox,
        validate: config.validate
      };
    }

    var fields = {
      name: field({
        key: "name",
        selector: "#nome",
        errorId: "nome-error",
        validate: function (el) {
          var value = el.value.trim();
          if (!value) return "Informe seu nome para eu saber com quem falo.";
          if (value.length < 2) return "O nome precisa ter pelo menos 2 caracteres.";
          return "";
        }
      }),
      phone: field({
        key: "phone",
        selector: "#whatsapp",
        errorId: "whatsapp-error",
        validate: function (el) {
          var digits = dom.onlyDigits(el.value);
          if (!digits) return "Informe um WhatsApp com DDD para eu retornar.";
          if (digits.length < 10 || digits.length > 11) {
            return "Número incompleto. Use DDD + número, ex.: (27) 99274-0189.";
          }
          if (parseInt(digits.slice(0, 2), 10) < 11) return "Confira o DDD do seu WhatsApp.";
          return "";
        }
      }),
      email: field({
        key: "email",
        selector: "#email",
        errorId: "email-error",
        validate: function (el) {
          var value = el.value.trim();
          if (!value) return "";
          return EMAIL_RE.test(value) ? "" : "Confira o e-mail ou deixe em branco.";
        }
      }),
      interest: field({
        key: "interest",
        selector: "#interesse",
        errorId: "interesse-error",
        validate: function (el) {
          return el.value ? "" : "Escolha o assunto de maior interesse.";
        }
      }),
      message: field({
        key: "message",
        selector: "#mensagem",
        errorId: "mensagem-error",
        validate: function (el) {
          return el.value.length > 600 ? "Mensagem muito longa (máximo de 600 caracteres)." : "";
        }
      }),
      consent: field({
        key: "consent",
        selector: "#consent",
        errorId: "consent-error",
        validate: function (el) {
          return el.checked ? "" : "É necessário autorizar o contato para continuar.";
        }
      })
    };

    /* ------------------------------ Máscara ------------------------------ */

    function formatPhone(value) {
      var digits = dom.onlyDigits(value).slice(0, 11);
      if (!digits) return "";
      if (digits.length <= 2) return "(" + digits;
      if (digits.length <= 6) return "(" + digits.slice(0, 2) + ") " + digits.slice(2);
      if (digits.length <= 10) {
        return "(" + digits.slice(0, 2) + ") " + digits.slice(2, 6) + "-" + digits.slice(6);
      }
      return "(" + digits.slice(0, 2) + ") " + digits.slice(2, 7) + "-" + digits.slice(7);
    }

    /* ---------------------------- Erros / UI ----------------------------- */

    function setError(entry, message) {
      if (!entry.wrap) return;
      entry.wrap.classList.toggle("has-error", Boolean(message));
      if (entry.checkbox) entry.checkbox.classList.toggle("has-error", Boolean(message));
      if (entry.error) entry.error.textContent = message || "";
      if (entry.el) {
        if (message) {
          entry.el.setAttribute("aria-invalid", "true");
        } else {
          entry.el.removeAttribute("aria-invalid");
        }
      }
    }

    function validateEntry(entry) {
      if (!entry.el) return "";
      return entry.validate(entry.el);
    }

    function clearAllErrors() {
      Object.keys(fields).forEach(function (key) {
        setError(fields[key], "");
      });
    }

    function focusInvalid(el) {
      var reduce = dom.prefersReducedMotion();
      var wrap = el.closest(".field, .form__consent") || el;
      wrap.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "center"
      });
      window.setTimeout(
        function () {
          el.focus({ preventScroll: true });
        },
        reduce ? 0 : 280
      );
    }

    function setLoading(state) {
      if (!submitBtn) return;
      submitBtn.classList.toggle("is-loading", state);
      submitBtn.disabled = state;
      if (state) {
        submitBtn.setAttribute("aria-busy", "true");
      } else {
        submitBtn.removeAttribute("aria-busy");
      }
    }

    function hideSuccess() {
      if (success && !success.hidden) success.hidden = true;
    }

    /* ------------------------------ Eventos ------------------------------ */

    Object.keys(fields).forEach(function (key) {
      var entry = fields[key];
      if (!entry.el) return;

      if (entry.el === fields.phone.el) {
        entry.el.addEventListener("input", function () {
          entry.el.value = formatPhone(entry.el.value);
        });
      }

      entry.el.addEventListener("input", function () {
        if (key !== "consent") hideSuccess();
        if (entry.wrap && entry.wrap.classList.contains("has-error")) {
          setError(entry, validateEntry(entry));
        }
      });

      entry.el.addEventListener("change", function () {
        hideSuccess();
        if (key === "consent" || key === "interest") {
          setError(entry, validateEntry(entry));
        } else if (entry.wrap && entry.wrap.classList.contains("has-error")) {
          setError(entry, validateEntry(entry));
        }
      });

      entry.el.addEventListener("blur", function () {
        if (key === "consent") return;
        var value = entry.el.value.trim();
        if (!value && key !== "message") {
          if (entry.wrap && entry.wrap.classList.contains("has-error")) {
            setError(entry, validateEntry(entry));
          }
          return;
        }
        if (key === "message") return;
        setError(entry, validateEntry(entry));
      });
    });

    function buildMessage() {
      var data = {
        name: fields.name.el.value.trim(),
        phone: fields.phone.el.value.trim(),
        email: fields.email.el.value.trim(),
        interest: fields.interest.el.value,
        message: fields.message.el.value.trim()
      };

      var lines = [
        "Olá, Marcelo! Vim pelo site e gostaria de um atendimento.",
        "",
        "*Nome:* " + data.name,
        "*WhatsApp:* " + data.phone
      ];

      if (data.email) lines.push("*E-mail:* " + data.email);
      lines.push("*Interesse:* " + data.interest);
      if (data.message) {
        lines.push("", "*Mensagem:* " + data.message);
      }

      return MI.config.WHATSAPP_BASE + "?text=" + encodeURIComponent(lines.join("\n"));
    }

    function openWhatsApp(url) {
      var link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      window.setTimeout(function () {
        if (link.parentNode) link.parentNode.removeChild(link);
      }, 100);
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      /* Campo-armadilha: se preenchido, é um bot. Encerra em silêncio. */
      if (honeypot && honeypot.value.trim() !== "") return;

      var firstInvalid = null;

      Object.keys(fields).forEach(function (key) {
        var entry = fields[key];
        var message = validateEntry(entry);
        setError(entry, message);
        if (message && !firstInvalid) firstInvalid = entry.el;
      });

      if (firstInvalid) {
        focusInvalid(firstInvalid);
        if (MI.toast) {
          MI.toast.show("Confira os campos destacados antes de enviar.", {
            type: "info",
            duration: 3800
          });
        }
        return;
      }

      var url = buildMessage();

      setLoading(true);
      openWhatsApp(url);

      window.clearTimeout(loadingTimer);
      loadingTimer = window.setTimeout(function () {
        setLoading(false);

        if (success) {
          if (successLink) successLink.href = url;
          success.hidden = false;
        }

        form.reset();
        clearAllErrors();

        if (MI.toast) {
          MI.toast.show("Mensagem preparada! Continue a conversa no WhatsApp.", {
            type: "success"
          });
        }
      }, 520);
    });

    /* Atalhos das soluções: pré-selecionam o assunto no formulário. */
    dom.qsa("[data-plan]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var entry = fields.interest;
        if (!entry.el) return;
        var value = trigger.getAttribute("data-plan") || "";
        var exists = Array.prototype.some.call(entry.el.options, function (option) {
          return option.value === value;
        });
        if (!exists) return;

        entry.el.value = value;
        setError(entry, "");
        hideSuccess();

        var control = entry.wrap ? dom.qs(".field__control", entry.wrap) : null;
        if (control) {
          control.classList.remove("is-highlighted");
          /* Força um reflow para reiniciar a animação de destaque. */
          void control.offsetWidth;
          control.classList.add("is-highlighted");
          window.setTimeout(function () {
            control.classList.remove("is-highlighted");
          }, 1400);
        }
      });
    });

    clearAllErrors();
  }

  MI.contactForm = { init: init };
})();
