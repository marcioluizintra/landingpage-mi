# Landing Page — Marcelo Intra

Landing page institucional e de conversão para **Marcelo Intra**, consultor de planos de saúde em Vila Velha/ES e Grande Vitória. Projeto estático em **HTML, CSS e JavaScript puros**, responsivo, com tema claro/escuro, animações de transição, carrossel de conteúdo, FAQ acessível e formulário que envia a mensagem pronta pelo WhatsApp.

> Pasta do projeto: `landingpage_mi/` — não requer build, npm ou backend.

---

## Como abrir

### Opção recomendada — servidor local

```bash
cd landingpage_mi
python3 -m http.server 8765
# abra http://localhost:8765
```

Qualquer servidor estático funciona (`npx serve`, `php -S localhost:8765`, extensão Live Server etc.).

### Abrir direto pelo arquivo (`file://`)

Dá para abrir `index.html` com dois cliques: HTML, CSS, JavaScript, tema, carrossel, FAQ, formulário e ícones funcionam. **Porém**, o Chromium/Chrome bloqueia o carregamento dos arquivos `.woff2` por CORS quando a origem é `file://`; nesse caso a página usa a fonte `sans-serif` do sistema no lugar da Roboto. Para ver a tipografia Roboto corretamente, use o servidor local (ou publique em qualquer hospedagem estática).

### Publicação

Envie a pasta `landingpage_mi/` como está para GitHub Pages, Netlify, Vercel, Cloudflare Pages ou hospedagem compartilhada. Não há etapa de compilação. Antes de divulgar, revise os itens da seção [Pendências e limitações](#pendências-e-limitações).

---

## O que a página tem

- **Header fixo** com marca, 8 links de navegação (Início, Sobre, Soluções, Conquistas, Trajetória, Conteúdo, FAQ, Contato), alternador de tema e CTA “Solicitar cotação”. No mobile (≤ 1240 px), menu lateral acessível com 9 links (inclui “Como funciona”), foco preso, fechamento por Esc/backdrop/X e `inert` no restante da página.
- **Hero** com badge do reconhecimento MedSênior 2025, título de impacto, CTAs, prova social do Instagram e cartão de perfil ilustrado com monograma “MI” e cards flutuantes em glassmorphism (sem foto real, por falta de material autorizado).
- **Faixa de trajetória** em marquee com MedSênior, SM Saúde, Itaú Unibanco, Fococred e UVV.
- **Sobre** com citação do LinkedIn, texto biográfico verificado, pilares (escuta, transparência, acompanhamento) e selo circular animado.
- **Soluções** em 6 cards (plano individual/familiar, odontológico, seguro de vida, PME, orientação para quem ainda não sabe, troca de plano). Cada card pré-seleciona o assunto no formulário ao ser clicado.
- **Conquistas** em bento grid: 3º lugar no Reconhecimento 2025 MedSênior — Dinâmica Corretora (com link para a matéria), 1º lugar na operação de fechamento de vendas (LinkedIn), 4,6 mil+ seguidores no Instagram, 20+ anos de experiência, workshop “Autonomia com IA” (Quali Conecta) e citação da bio do Instagram, com nota de fontes.
- **Trajetória** em linha do tempo animada (1992–presente) com progresso ligado à rolagem.
- **Conteúdo / Marketing** em carrossel com 6 prévias editoriais ilustradas (não são posts reais), setas, dots, contador, teclado, swipe/scroll-snap e autoplay pausável; links para o Instagram real.
- **Como funciona** em 4 etapas (conversa inicial → estudo das opções → proposta → implantação e pós-venda).
- **FAQ** em acordeão acessível com 7 perguntas e navegação por teclado (↑ ↓ Home End).
- **Contato** com canais diretos e formulário validado em tempo real que monta a mensagem e abre o WhatsApp em nova aba, com sucesso inline, toast e link de fallback.
- **Rodapé** em fluxo normal com navegação, soluções, CTA, redes sociais, ano dinâmico e aviso legal de consultor independente.
- **Extras:** skip link, botão flutuante de WhatsApp, voltar ao topo, barra de progresso de leitura, toasts, favicon SVG, Open Graph/Twitter Card e JSON-LD (`Person` + `FAQPage`).
- **Tema claro/escuro** com persistência em `localStorage` (`mi-theme`), aplicação antes da primeira pintura (sem flash), transição por View Transitions (revelação circular) com fallback de fade e sincronização entre abas.
- **Acessibilidade:** navegação por teclado, foco visível, `aria-*`, `inert`, `prefers-reduced-motion` respeitado em animações, revelações, contadores, carrossel e troca de tema.
- **Zero dependências externas em runtime:** Roboto auto-hospedada, ícones em sprite SVG inline, sem imagens raster.

---

## Estrutura do projeto

```
landingpage_mi/
├── index.html              # Página completa (conteúdo, sprite SVG, JSON-LD, scripts)
├── README.md
├── docs/
│   ├── PESQUISA.md         # Fontes consultadas, fatos verificados, decisões editoriais
│   └── ARQUITETURA.md      # Camadas CSS, módulos JS, contratos e decisões técnicas
└── assets/
    ├── fonts/              # Roboto variável (woff2): normal/italic × latin/latin-ext
    ├── icons/favicon.svg
    ├── css/
    │   ├── main.css        # @import das camadas
    │   ├── fonts.css, tokens.css, base.css, animations.css
    │   ├── ui/             # buttons, badges, forms
    │   ├── layout/         # header, footer, floating
    │   └── sections/       # hero, partners, about, solutions, achievements,
    │                       # timeline, marketing, process, faq, contact
    └── js/
        ├── data.js         # MI.config: WhatsApp, redes sociais, links
        ├── main.js         # Inicialização orquestrada
        ├── core/           # dom, theme, header, reveal, counters, timeline, toast
        └── components/     # socials, effects, carousel, accordion, contact-form
```

Detalhes de cada camada e módulo em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

---

## Como personalizar

### 1. Contatos, links e redes sociais

A fonte central da lógica é `MI.config` em **`assets/js/data.js`** (número do WhatsApp, mensagem padrão, lista de redes sociais com rótulo/handle/URL/ícone, links de matérias e mapa). Os ícones sociais de rodapé, menu mobile e contato são renderizados a partir daí.

> **Atenção:** para funcionar sem JavaScript e facilitar SEO, alguns links também estão escritos diretamente no `index.html`:
> - `href` de WhatsApp nos CTAs (hero, contato, WhatsApp do rodapé, FAB e link de fallback do sucesso) — procure por `wa.me/5527992740189`;
> - URLs em `sameAs` e nos links de matérias/Instagram no JSON-LD e no conteúdo (procure por `instagram.com`, `linkedin.com`, `vilavelhaemdia.com.br`);
> - textos visíveis como “(27) 99274-0189” e “@marcelointra”.
>
> Ao trocar o número ou um perfil, atualize `data.js` **e** esses trechos do HTML.

### 2. Cores, fontes e tema

- Cores, sombras, gradientes e tokens de layout: `assets/css/tokens.css` (blocos `:root` e `[data-theme="dark"]`).
- Cor da barra do navegador: `theme.js` (`THEME_COLORS`) e `<meta name="theme-color">` no `<head>`.
- Tipografia: `assets/css/fonts.css` + arquivos em `assets/fonts/`.

### 3. Textos, seções e FAQ

Todo o conteúdo está em `index.html`. Ao alterar perguntas/respostas do FAQ, atualize também o bloco `FAQPage` do JSON-LD para manter os dados estruturados coerentes. Seção de conquistas e trajetória seguem as fontes listadas em `docs/PESQUISA.md` e a nota “Fontes consultadas em dezembro de 2026”.

### 4. Formulário

O formulário não tem backend: `assets/js/components/contact-form.js` valida os campos, monta a mensagem e abre `MI.config.WHATSAPP_BASE` com o texto codificado. Para integrar com e-mail, CRM ou planilha, substitua a função `openWhatsApp(url)` por uma chamada de API mantendo o restante do fluxo (validação, sucesso inline, toast, reset). Regras atuais: nome ≥ 2 caracteres, WhatsApp com DDD (10–11 dígitos, DDD ≥ 11), e-mail opcional válido, interesse obrigatório, mensagem até 600 caracteres e consentimento obrigatório; campo-armadilha `#website` contra bots.

### 5. Carrossel de conteúdo

Os 6 cards ficam em `#conteudo` (`.post-card`) e o estilo em `assets/css/sections/marketing.css`. O carrossel recalcula as páginas automaticamente (3 cards por vez no desktop, 2 no tablet, 1 no mobile). Se você trocar a quantidade de cards, o número de posições e dots se ajusta sozinho.

---

## Pendências e limitações

- **Facebook (`facebook.com/marcelointra`):** link incluído, mas a página não pôde ser verificada automaticamente — confirme se é o perfil correto antes de divulgar.
- **YouTube (`@marcelointra`):** o canal existe, porém estava vazio na consulta; o link é apenas institucional.
- **Fotos e posts reais:** o hero usa cartão com monograma “MI” e o carrossel usa prévias editoriais ilustradas, sinalizadas como tal. Substitua por fotos autorizadas e conteúdos reais quando disponíveis.
- **Depoimentos, e-mail, endereço e registro profissional:** não foram inventados por falta de fonte verificável (ver `docs/PESQUISA.md`).
- **Sem backend:** o formulário depende do WhatsApp aberto pelo usuário; nenhum dado é salvo.
- **`file://` e fontes:** a Roboto pode ser bloqueada por CORS nesse modo; use servidor HTTP local ou hospedagem.
- **Sem bundler/minificação:** decisão proposital para manter o projeto simples de editar; se quiser otimizar, concatene/minifique o CSS e o JS no deploy.

---

## Verificação

O projeto foi validado em Chromium 136 com Playwright (129 verificações automatizadas) e inspeção visual de screenshots em tema claro e escuro nos tamanhos desktop (1440), tablet (768/980) e mobile (360/390). Cobertura: estrutura e SEO, tema + persistência, scrollspy, carrossel (setas, dots, teclado, autoplay, páginas por viewport), FAQ (clique e teclado), formulário (erros, máscara, URL do WhatsApp, sucesso, honeypot, `[data-plan]`), menu mobile (foco preso, Esc, backdrop, inert, breakpoint 1241 px), overflow horizontal em 18 larguras (320–1920), `prefers-reduced-motion` e abertura via `file://`. Detalhes em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md#9-verificação-realizada).

---

## Créditos

- **Fonte Roboto** — Google Fonts, licença SIL Open Font License 1.1, auto-hospedada em `assets/fonts/`.
- **Ícones** — sprite SVG próprio em `index.html`, sem bibliotecas externas.
- **Conteúdo e dados** — fontes públicas listadas em `docs/PESQUISA.md`.
