# Arquitetura do projeto

Landing page estática de **Marcelo Intra** — HTML, CSS e JavaScript puros, sem etapa de build, sem dependências de runtime e sem requisições externas (fontes auto-hospedadas, ícones em sprite SVG inline).

---

## 1. Princípios

- **Separação entre UI/UX e lógica:** cada seção tem seu CSS próprio em `assets/css/sections/`; cada comportamento tem seu módulo em `assets/js/core/` ou `assets/js/components/`.
- **Progressivo e resiliente:** o HTML já entrega conteúdo, links e textos finais. O JavaScript adiciona tema, animações, carrossel, acordeão e validação. O estado “oculto para revelar” só existe quando o `<html>` recebe a classe `.js`.
- **Sem build:** CSS modular via `@import` em `main.css`; JS em scripts clássicos com `defer` e namespace global `window.MI` (funciona também via `file://`, sem módulos ES).
- **Acessível por padrão:** navegação por teclado, foco visível, `aria-*`, `inert`, skip link, respeito a `prefers-reduced-motion` e contraste adequado em tema claro e escuro.
- **Conteúdo controlado:** todos os dados de contato e links ficam centralizados em `assets/js/data.js`; alegações factuais estão referenciadas em `docs/PESQUISA.md`.

---

## 2. Estrutura de pastas

```
landingpage_mi/
├── index.html                     # Página única (HTML semântico + sprite SVG + JSON-LD)
├── README.md                      # Visão geral, como rodar e como personalizar
├── docs/
│   ├── PESQUISA.md                # Fontes, fatos verificados e decisões editoriais
│   └── ARQUITETURA.md             # Este documento
└── assets/
    ├── fonts/                     # Roboto variável (woff2, latin + latin-ext, normal + itálico)
    ├── icons/
    │   └── favicon.svg
    ├── css/
    │   ├── main.css               # Ponto de entrada (@import das camadas)
    │   ├── fonts.css              # @font-face da Roboto
    │   ├── tokens.css             # Design tokens (cores, tipografia, espaços, sombras, tema)
    │   ├── base.css               # Reset, tipografia base, utilitários, skip link, foco
    │   ├── animations.css         # Keyframes, reveal, transições e reduced motion
    │   ├── ui/
    │   │   ├── buttons.css        # Botões e links de ação
    │   │   ├── badges.css         # Chips, pills e selos
    │   │   └── forms.css          # Campos, erros, checkbox, sucesso do formulário
    │   ├── layout/
    │   │   ├── header.css         # Header fixo, nav desktop, menu mobile, progresso
    │   │   ├── footer.css         # Rodapé
    │   │   └── floating.css       # FAB WhatsApp, voltar ao topo, toasts
    │   └── sections/
    │       ├── hero.css           # Início
    │       ├── partners.css       # Faixa de trajetória (marquee)
    │       ├── about.css          # Sobre
    │       ├── solutions.css      # Soluções
    │       ├── achievements.css   # Conquistas (bento grid)
    │       ├── timeline.css       # Trajetória
    │       ├── marketing.css      # Conteúdo / carrossel
    │       ├── process.css        # Como funciona
    │       ├── faq.css            # FAQ (acordeão)
    │       └── contact.css        # Contato (canais + formulário)
    └── js/
        ├── data.js                # window.MI.config (WhatsApp, redes, links)
        ├── main.js                # Orquestrador (safeInit de cada módulo)
        ├── core/
        │   ├── dom.js             # Utilitários de DOM e ambiente (qs, qsa, clamp, throttle…)
        │   ├── theme.js           # Tema claro/escuro + persistência + View Transitions
        │   ├── header.js          # Header, progresso, scrollspy, menu mobile
        │   ├── reveal.js          # Scroll reveal via IntersectionObserver
        │   ├── counters.js        # Contadores animados
        │   ├── timeline.js        # Progresso da linha do tempo
        │   ├── toast.js           # Notificações não intrusivas
        ├── components/
        │   ├── socials.js         # Renderiza ícones sociais em [data-socials]
        │   ├── effects.js         # Microinterações (tilt do hero etc.)
        │   ├── carousel.js        # Carrossel de conteúdo
        │   ├── accordion.js       # Acordeão acessível do FAQ
        │   └── contact-form.js    # Validação, máscara e envio via WhatsApp
```

---

## 3. CSS

### Ordem de importação (`main.css`)
1. `fonts.css` — `@font-face` da Roboto (4 arquivos: normal/italico × latin/latin-ext; `font-display: swap`).
2. `tokens.css` — variáveis em `:root` e sobrescritas em `[data-theme="dark"]` (cores, superfícies, bordas, sombras, gradientes, tipografia, largura do container, altura do header, easing).
3. `base.css` — reset, estilos globais, foco, `scroll-padding-top`, utilitários (`.container`, `.section`, `.sr-only`), skip link.
4. `animations.css` — keyframes, `[data-reveal]`, atalhos e `@media (prefers-reduced-motion: reduce)`.
5. Camadas `ui/`, `layout/` e `sections/` — cada arquivo cuida apenas do seu bloco (BEM: `.hero__title`, `.solution-card__link`, `.achievement--feature`).

### Tema claro/escuro
- O tema vive no atributo `data-theme="light|dark"` do `<html>`.
- Um script inline no `<head>` adiciona a classe `.js`, lê `localStorage["mi-theme"]` e, se não houver escolha salva, usa `prefers-color-scheme`. Isso evita “flash” de tema errado na primeira pintura.
- `theme.js` escuta os botões `[data-theme-toggle]`, persiste a escolha, atualiza `aria-pressed`, `aria-label`, `title` e `<meta name="theme-color">`.
- A troca usa **View Transitions API** (revelação circular a partir do botão, via `--theme-x`, `--theme-y`, `--theme-r`) quando disponível e sem movimento reduzido; caso contrário aplica um cross-fade com a classe `.theme-fade`.
- Abas abertas permanecem sincronizadas pelo evento `storage`.

### Breakpoints principais
| Faixa | Comportamento |
| --- | --- |
| `≥ 1241px` | Nav desktop visível; menu hambúrguer oculto |
| `≤ 1240px` | Menu mobile (painel lateral + backdrop) |
| `≤ 1020px` | Bento de conquistas em 2 colunas; carrossel com 2 cards por vez (5 posições) |
| `≤ 980px` | Hero em coluna única, conteúdo centralizado, cards flutuantes reposicionados |
| `≤ 680px` | Carrossel com 1 card por vez (6 posições) |
| `≤ 980px` | FAQ, Contato e Hero em coluna única |
| `≤ 660px` | Bento de conquistas e cards de soluções em 1 coluna |
| `≤ 640px` | Hero compacto, ações em largura total, card flutuante 4 oculto, card 3 abaixo do cartão |
| `≤ 380px` | Card flutuante 2 oculto |

---

## 4. JavaScript

### Carregamento
Todos os scripts usam `defer`, na ordem: `data.js` → `core/dom.js` → módulos `core/*` → módulos `components/*` → `main.js`. Cada arquivo registra sua API em `window.MI` (IIFE, `"use strict"`). `main.js` roda no `DOMContentLoaded` e chama cada `init` dentro de `safeInit`, de modo que uma falha isolada não derruba os demais módulos.

### Responsabilidades
| Módulo | Responsabilidade | Ganchos no HTML |
| --- | --- | --- |
| `data.js` | Fonte única de número do WhatsApp, mensagem padrão, redes sociais e links | `MI.config` |
| `core/dom.js` | `qs`, `qsa`, `clamp`, `rafThrottle`, `onlyDigits`, `formatNumber`, `pad2`, `prefersReducedMotion` | — |
| `core/theme.js` | Tema, persistência, sincronização entre abas | `[data-theme-toggle]` |
| `core/header.js` | Header ao rolar, barra de progresso, scrollspy, botão voltar ao topo, menu mobile com foco preso e `inert` | `[data-header]`, `[data-scroll-progress]`, `[data-nav-link]`, `[data-back-to-top]`, `[data-mobile-menu]`, `[data-menu-open]`, `[data-menu-close]` |
| `core/reveal.js` | Adiciona `.is-visible` quando `[data-reveal]` entra na viewport | `[data-reveal]` |
| `core/counters.js` | Anima `[data-count]` quando visível; mantém o valor final do HTML sem JS | `[data-count]`, `data-decimals`, `data-prefix`, `data-suffix`, `data-duration` |
| `core/timeline.js` | Preenche a trilha (`.timeline__rail-fill`) e ativa cada marco (`.timeline-item.is-active`) conforme a rolagem; com movimento reduzido deixa tudo ativo | `.timeline`, `.timeline-item`, `.timeline__rail-fill`, `.timeline-item__marker` |
| `core/toast.js` | Cria toasts temporários na região `[data-toast-region]` (máx. 2 simultâneos) | `MI.toast.show(msg, {type, duration})` |
| `components/socials.js` | Renderiza os 6 links sociais com ícones SVG em cada `[data-socials]` | `[data-socials]` |
| `components/effects.js` | Brilho que segue o ponteiro nos `.solution-card` (`--mx`/`--my`) e inclinação/parallax suave do cartão do hero (`--px`/`--py`); só em ponteiro fino com hover e sem movimento reduzido | `.solution-card`, `.hero`, `.hero-card-wrap` |
| `components/carousel.js` | Rolagem com scroll-snap, setas, dots, teclado, contador, autoplay pausável (hover, foco, aba oculta, fora da viewport) | `[data-carousel]`, `[data-carousel-viewport]`, `[data-carousel-track]`, `[data-carousel-prev]`, `[data-carousel-next]`, `[data-carousel-dots]`, `[data-carousel-current]`, `[data-carousel-total]`, `[data-carousel-autoplay]`, `[data-carousel-status]` |
| `components/accordion.js` | Um item aberto por vez, `aria-expanded`, `inert` no painel fechado, navegação ↑ ↓ Home End | `[data-accordion]`, `.accordion__item`, `.accordion__trigger`, `.accordion__panel` |
| `components/contact-form.js` | Máscara de telefone, validação em tempo real e no envio, honeypot, mensagem para WhatsApp, sucesso inline, atalhos `[data-plan]` | `[data-contact-form]`, `[data-field]`, `[data-submit]`, `[data-form-success]`, `[data-success-link]`, `[data-plan]` |
| `main.js` | Inicialização orquestrada e ano dinâmico do rodapé | `[data-year]` |

### Menu mobile
- O menu (`#mobile-menu`) é irmão do `<header>` e começa com `inert` e `aria-hidden="true"`.
- Ao abrir: `body.menu-open`, foco vai para o botão fechar, e `header`, `main`, footer, FAB, voltar ao topo e skip link ficam `inert`.
- Armadilha de foco manual para `Tab`/`Shift+Tab`, fechamento por `Esc`, botão X, clique no backdrop, clique em qualquer link interno (rola até a seção, atualiza o hash e move o foco para a seção) e ao cruzar o breakpoint para desktop (`matchMedia("(min-width: 1241px)")`).
- Os 9 links do menu mobile (incluindo “Como funciona”) têm `data-nav-link`, então o scrollspy também marca o item ativo no painel.

### Carrossel
- 6 cards editoriais; a quantidade de páginas é calculada em tempo real: `pages = round(maxScroll / (larguraDoCard + gap)) + 1` → 4 posições no desktop (3 por vez), 5 no tablet (2 por vez) e 6 no mobile (1 por vez).
- Autoplay a cada 5,6 s, pausado por hover, foco, aba oculta, fora da viewport, interação manual ou botão “Pausar/Retomar”; desabilitado com `prefers-reduced-motion`.
- `ResizeObserver` e `matchMedia` recalculam as páginas ao redimensionar, preservando o índice dentro do novo intervalo.

### Formulário sem backend
1. Validação no envio: nome (mín. 2), WhatsApp (10–11 dígitos, DDD ≥ 11), e-mail opcional válido, interesse obrigatório, mensagem até 600 caracteres, consentimento obrigatório. Erros aparecem inline (`role="alert"`), com `aria-invalid` e foco no primeiro campo inválido, além de toast informativo.
2. Honeypot `#website` preenchido encerra o envio em silêncio.
3. Válido: monta a mensagem (`*Nome:*`, `*WhatsApp:*`, `*E-mail:*`, `*Interesse:*`, `*Mensagem:*`), abre `https://wa.me/5527992740189?text=…` em nova aba por âncora sintética (`target="_blank"`, `rel="noopener noreferrer"`), exibe estado de carregamento, depois sucesso inline com link de fallback, toast de sucesso, limpa o formulário e os erros. Nenhum dado é armazenado ou enviado a servidores próprios.
4. Links `[data-plan]` (cards de soluções e coluna do rodapé) pré-selecionam `#interesse`, removem erro do campo e destacam o controle por 1,4 s.

---

## 5. HTML e SEO

- Página única com `<header>`, `<main>`, seções semânticas e `<footer>` em fluxo normal (não fixo).
- Ordem das seções: `inicio` → `partners` → `sobre` → `solucoes` → `conquistas` → `trajetoria` → `conteudo` → `como-funciona` → `faq` → `contato`.
- Metadados: `title`, `description`, `robots`, `theme-color`, `color-scheme`, Open Graph e Twitter Card; favicon SVG.
- Dados estruturados JSON-LD (`@graph` com `Person` e `FAQPage`).
- Sprite SVG inline (39 símbolos `i-*`) no início do `<body>`; ícones de interface usam traço (`stroke`) e ícones sociais usam preenchimento (`icon--fill`; Facebook, X e YouTube são referenciados dinamicamente por `socials.js`).
- Um único `<h1>` (hero); títulos de seção em `<h2>`; cards em `<h3>`.
- Sem imagens raster: todo o visual é CSS + SVG, o que mantém a página leve e nítida em qualquer densidade de tela.

---

## 6. Acessibilidade e movimento

- Skip link “Pular para o conteúdo” como primeiro elemento focável.
- Foco visível (`:focus-visible`) em todos os controles; `scroll-padding-top` compensa o header fixo.
- Landmarks, `aria-labelledby` nas seções, `aria-controls`, `aria-expanded`, `aria-pressed`, `aria-current`, `aria-live` (status do carrossel, toasts, erros).
- FAQ e menu mobile usam `inert` para retirar conteúdo fechado da ordem de foco e da árvore de acessibilidade.
- `prefers-reduced-motion: reduce`: revelações já visíveis, contadores mostram o valor final, autoplay do carrossel desabilitado, transições/scroll instantâneos e troca de tema sem View Transition.
- Alvos de toque com dimensões confortáveis no mobile; menu com botão de fechar explícito.

---

## 7. Desempenho

- Zero dependências externas em runtime; fontes locais com `preload` da Roboto latina normal e `font-display: swap`.
- Scripts pequenos e `defer`; CSS dividido por camada para manutenção (em produção, se desejado, os `@import` podem ser concatenados/minificados sem alterar o HTML).
- Animações restritas a `transform`/`opacity`; listeners de rolagem com `passive: true` e `requestAnimationFrame`.
- IntersectionObserver para revelações, contadores e pausa do autoplay fora da viewport.

---

## 8. Decisões, trade-offs e limitações conhecidas

| Tema | Decisão / limitação |
| --- | --- |
| Abertura via `file://` | HTML/CSS/JS funcionam, mas o Chromium bloqueia o carregamento de `.woff2` por CORS em `file://`. A página cai para a fonte `sans-serif` do sistema. Para ver a Roboto, sirva por HTTP local (ver README). |
| Links duplicados no HTML | Os ícones sociais são renderizados por `socials.js` a partir de `MI.config`, mas os CTAs diretos de WhatsApp, links do JSON-LD e o FAB têm URLs escritas no HTML (para funcionar sem JS e ajudar SEO). Ao trocar o número, atualize `data.js`, o JSON-LD e os `href` de WhatsApp no HTML. |
| Conteúdo do carrossel | São prévias editoriais ilustradas, não posts reais; o Instagram não permite incorporar posts de forma confiável sem API/token. |
| Fotos | Não há foto oficial; o hero usa cartão com monograma “MI”. |
| Formulário | Não há backend nem armazenamento; o envio é uma ponte para o WhatsApp. Se houver e-mail/CRM no futuro, trocar `openWhatsApp` por uma chamada de API. |
| Dados sensíveis | O formulário coleta nome, telefone, e-mail opcional, assunto e mensagem apenas para montar a mensagem no WhatsApp; o envio depende da ação do usuário no app. |
| Facebook e YouTube | Links incluídos, mas a página do Facebook não pôde ser verificada e o canal do YouTube está vazio; revisar antes de divulgar. |
| Sem bundler | Não há transpilação/minificação; o código usa sintaxe compatível com navegadores modernos (ES5 nos módulos, com APIs modernas como `IntersectionObserver`, `inert`, `matchMedia`; há fallbacks para View Transitions e `ResizeObserver`). |

---

## 9. Verificação realizada

Além de validações estáticas (IDs únicos, referências `aria-*`, âncoras, símbolos SVG, JSON-LD, `node --check` em todos os JS), a página foi testada em Chromium 136 automatizado com Playwright em **129 verificações** cobrindo:

- **Desktop 1440:** estrutura, metadados, fonte Roboto, ausência de overflow, 6 links sociais por bloco, navlinks, seções, `h1` único, contadores, JSON-LD.
- **Tema:** alternância, `aria-pressed`/`aria-label`/`theme-color`, persistência em `localStorage` após recarregar.
- **Navegação:** scrollspy, barra de progresso, header ao rolar, voltar ao topo com foco na marca.
- **Carrossel:** estado inicial, setas, dots, teclado (Home/End/←/→), anúncio em `aria-live`, contagem por viewport (4/5/6 posições), autoplay avançando e pausa bloqueando o avanço.
- **FAQ:** primeiro item aberto, um aberto por vez, fechar todos, setas/Home/End e Enter.
- **Formulário:** erros no envio vazio, foco no primeiro inválido, máscara de telefone, DDD inválido, e-mail inválido, consentimento por rótulo, URL e texto da mensagem do WhatsApp, sucesso inline, limpeza, toast, honeypot, `[data-plan]` e destaque do campo.
- **Menu mobile (390):** abertura, `inert` no fundo, foco inicial, armadilha de foco (Tab/Shift+Tab), Esc, backdrop, botão X, navegação por link com hash/scrollspy/foco, breakpoint 1241/1240.
- **Responsividade:** ausência de overflow horizontal em 18 larguras (320 a 1920) e páginas do carrossel por faixa.
- **Movimento reduzido:** revelações visíveis, autoplay desligado, contadores estáticos, transições instantâneas.
- **`file://`:** funcionamento sem servidor e fallback de fonte.

Os relatórios de screenshot (claro/escuro, desktop/tablet/mobile) foram inspecionados visualmente; artefatos de elementos `position: fixed` em capturas por seção não representam defeitos do layout.
