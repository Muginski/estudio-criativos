# ANATA DO HOT — referências e especificação visual

Pesquisa em 08/12/2026. Entrega documental: produto mantido somente em leitura. Configuração **informada pelo solicitante no painel: CLI Codex, gpt-6.1-sol, esforço high**; não há introspecção independente do modelo nesta coleta.

**Direção proposta: estúdio noturno de criativos, com navy profundo, verde de ação e prata no Pro.** Preservar o título aprovado “DA IDEIA AO CRIATIVO”, a composição da landing, a moeda e a navegação por hash. A melhoria concentra-se na qualidade das superfícies, na descoberta das ferramentas e no fechamento da página. Os números de tokens, dimensões e tempos abaixo são decisões propostas para ANATA, não medidas copiadas dos concorrentes.

**Antes do acabamento, restaurar a moeda publicada.** O hero requisitou `https://muginski.github.io/assets/moeda-neon.webp`: HTTP 404 e `naturalWidth: 0`. O arquivo em `https://muginski.github.io/estudio-criativos/assets/moeda-neon.webp` respondeu 200. A imagem do header usa esse segundo caminho e carregou. Evidências: [hero](refs/anata-hero-desktop.png), [mobile](refs/anata-mobile.png), [requisições e dimensões](refs/detail-evidence.json). A fonte Anybody aparece como **loaded**; testar uma URL absoluta de fonte isoladamente e obter 404 não demonstra falha do CSS compilado.

## 1. Método, evidência e limites

- Fetch de **15 URLs**: 13 HTTP 200, Behance 403 e Dribbble 202 sem conteúdo útil no navegador. Navegação headless chegou a 13 páginas com resposta 200, incluindo o portão de login do Pinterest. HTTP 200 não significa referência visual validada.
- **12 entradas curadas** abaixo: dez sites de produto/serviço, um catálogo de descoberta e Pinterest com acesso limitado. O próprio ANATA é a linha de base, fora dessa contagem.
- **6 sites-chave com 18 PNGs**: ANATA, Rateio Hot, Capivara, Supabase, Resend e Vercel. Incluem hero, região final, mobile e dropdowns. Capturas estáticas; uma imagem isolada não prova movimento, acessibilidade completa ou desempenho.
- Chromium instalado em `chromium-1255/chrome-win64/chrome.exe`, Playwright Core 1.65.2, viewport desktop 1440 × 1000, mobile 390 × 844, DPR 1, esquema dark e `no-preference` **emulados em sessão diagnóstica isolada**. Não é a sessão real do usuário nem um celular real. Nenhuma preferência do Windows foi alterada.
- Menus Product/Supabase e Products/Vercel foram efetivamente abertos por hover; `aria-expanded` mudou para `true`. Não medi o tempo interno de hover-intent desses sites. Os delays prescritos abaixo são nossos.
- Fontes de prova: [manifesto com status, URLs finais, DOM e CSS](refs/fetch-manifest.json), [detalhes, assets e contrastes](refs/detail-evidence.json), [HTML público coletado](refs/sources/anata.html), [CSS publicado coletado](refs/sources/anata-published-0.css).
- **Legenda:** “capturado” = PNG visto nesta pesquisa; “DOM” = estrutura e estilos computados extraídos, sem avaliação visual integral; “proposta” = especificação nossa; “não verificado” = sem prova suficiente. Nada abaixo implica copiar assets ou identidade dos outros sites.

## 2. Lista curada: o que extrair de cada fonte

| ID / referência | Evidência e estado | O que ensina e aplicação na ANATA |
|---|---|---|
| **R01 — [Rateio Hot](https://rateiohot.com/)** | HTML e DOM 200; [primeira visita com guia](refs/rateiohot-hero-desktop.png); [após dispensar avisos](refs/rateiohot-sem-guia-desktop.png); [tentativa de região final](refs/rateiohot-footer-sem-guia-desktop.png). **Footer não visível nesta sessão**, apesar do nome do arquivo; sua estrutura foi lida no HTML/DOM. | Navegação persistente separa loja, ferramentas e materiais; ícones, setas e agrupamentos orientam um catálogo extenso. Extrair **categorias de ferramentas + suporte localizável**. A sidebar comercial e os popups de entrada ocupam muita área para nosso estúdio; manter a ANATA acessível direto, com menu compacto. Não tomar alegações de resultado/comércio como fatos nossos. |
| **R02 — [Capivara Club Hot](https://capivaraclubhot.com/)** | HTML/DOM 200; [hero](refs/capivaraclubhot-hero-desktop.png), [FAQ e fechamento](refs/capivaraclubhot-footer-desktop.png), ambos vistos. | Preto, título expressivo, acento único, cartões de criação e CTA com hierarquia. Aplicar **display de marca + demonstração do produto + CTA destacado**, preservando nosso verde e nossa moeda. O rodapé deles é curto; nossa suíte precisa de mais destinos. O carrossel e a FAQ foram vistos em estado estático, sem auditoria completa de interação. |
| **R03 — [Supabase](https://supabase.com/)** | HTML/DOM 200; [cards](refs/supabase-hero-desktop.png), [dropdown aberto](refs/supabase-dropdown-desktop.png), [footer](refs/supabase-footer-desktop.png). Hover confirmado no JSON de detalhes. | Melhor matriz para **painel escuro organizado em grupos**, ícone contido + título + descrição e borda discreta. O verde fica nos pontos de ação. Adaptar o menu em três grupos e reduzir o footer corporativo à escala do nosso produto. |
| **R04 — [Resend](https://resend.com/)** | HTML/DOM 200; [hero](refs/resend-hero-desktop.png), [região de footer](refs/resend-footer-desktop.png), vistos. | Luz rasante e botão com relevo em fundo quase preto criam profundidade sem saturar tudo. Adaptar **prata/cromo no Pro**, separadores e grupos de links. A serif do hero pertence à linguagem deles; manter Anybody aqui. O PNG do footer tem marca gigante ornamental, não necessária à ANATA. |
| **R05 — [Vercel](https://vercel.com/)** | HTML/DOM 200; [hero](refs/vercel-hero-desktop.png), [menu aberto](refs/vercel-dropdown-desktop.png), [região final](refs/vercel-footer-desktop.png), vistos. Hover confirmado. | O menu agrupa vários destinos em colunas com leitura direta; a peça central tem um único halo dominante. Aplicar **uma luz principal na moeda** e painel com grupos legíveis. Nosso painel pode ser menor e flutuante; não reproduzir toda a largura do menu deles. |
| **R06 — [Linear](https://linear.app/homepage)** | DOM 200, body `rgb(8,9,10)`; navegação Product/Resources com `aria-expanded`; footer agrupado. Registro `id: linear` no [manifesto](refs/fetch-manifest.json). Sem PNG nesta seleção. | A estrutura organiza o produto por etapas e separa produto, recursos e contato. Aplicar **footer por intenção e capítulos de uso**, em vez de uma lista indiferenciada. Não atribuir blur, animação ou qualidade de contraste ao site sem uma captura específica. |
| **R07 — [Raycast](https://www.raycast.com/)** | DOM 200; body `rgb(7,8,10)`; grupos de extensões por produtividade/engenharia/design/escrita identificados no HTML/DOM. [Fonte coletada](refs/sources/raycast.html). Sem PNG. | Catálogo de utilidades apresentado por tarefa e demonstrações. Aplicar **categorias Texto, Imagem, Vídeo** e descrições orientadas ao resultado. Não copiar o teclado/launcher nem assumir seus efeitos de scroll. |
| **R08 — [Framer](https://www.framer.com/)** | DOM 200; header Platform/Solutions/Resources; capítulos de criar/refinar/publicar e footer por famílias. [Fonte](refs/sources/framer.html). Sem PNG. | Separar jornada de uso e recursos ajuda a apresentar uma suíte grande. Aplicar **menu curto no primeiro nível + grupos no painel**, sem acrescentar páginas que nosso produto não tem. Cor de body preta foi medida; isso não prova que todas as seções são dark. |
| **R09 — [Spline](https://spline.design/)** | DOM 200; botões Products/Resources com estado; conteúdo por etapas e footer Products/Learn/Contact. [Fonte](refs/sources/spline.html). Sem PNG. | Demonstração do objeto e organização do produto são referências para a moeda como assinatura e o bloco “Abriu. Editou. Baixou.”. **Hierarquia observada no DOM; materiais, 3D e movimento não avaliados visualmente aqui.** Não é indicação de instalar Spline. |
| **R10 — [Rive](https://rive.app/)** | DOM 200; navegação Products/Use Cases/Resources, cinco etapas de trabalho e footer por função. [Fonte](refs/sources/rive.html). Sem PNG. | Serve para estruturar **efeitos como feedback de etapas**, com catálogo organizado e contato separado. Não se verificou a execução das animações; não importar runtime Rive para os pequenos efeitos CSS/JS desta landing. |
| **R11 — [Awwwards — URL dark](https://www.awwwards.com/websites/dark/)** | Fetch/browser 200, mas a página se identificou como **Awwwards Nominees**, com lista geral e body claro. [Fonte](refs/sources/awwwards.html), DOM no manifesto. | Fonte de **descoberta**, com limitação: não assumi que a rota aplicou um filtro dark. Só incorporar um exemplo encontrado ali depois de abrir o site autor e verificar o comportamento. Não fundamenta tokens nem efeitos desta entrega. |
| **R12 — [Pinterest — dark green website design](https://www.pinterest.com/search/pins/?q=dark%20green%20website%20design)** | Fetch/browser 200; apareceu “Você não entrou na conta” e formulário. [Fonte](refs/sources/pinterest.html), DOM no manifesto. **Pins específicos não verificados.** | Fonte pedida e tentada. Busca sugerida para continuar o moodboard: `dark green website design`, `chrome dark landing`, `dark mega menu`. Não atribuo autoria nem padrão a pins invisíveis; Supabase, Resend e Vercel são os substitutos efetivamente vistos. |

Tentativas adicionais, excluídas da curadoria aplicável: [Behance — Aether](https://www.behance.net/gallery/243119481/Aether-Luxury-Fintech-Web-Design-UI-Concept), 403 no fetch e falha de navegação; [Dribbble — dark SaaS](https://dribbble.com/tags/dark_saas), 202 e DOM sem body útil. Não houve login, contorno de portão, compra ou coleta de conteúdo privado.

## 3. Especificação visual consolidada

### 3.1 Direção e hierarquia

**Proposta:** atmosfera de sala de edição à noite. A moeda cromada faz o papel de peça de marca; o verde identifica ação, seleção e acesso gratuito; prata identifica Pro. O conteúdo dos criativos permanece discreto: sem thumbnails íntimas na landing, autoplay ou sons de entrada. A especificidade hot já aparece no nome e nas funções de criação. Fundamentação visual: moeda e grade existentes [ANATA](refs/anata-cards-desktop.png), acento único [R02](refs/capivaraclubhot-hero-desktop.png), hierarquia de superfícies [R03](refs/supabase-hero-desktop.png), luz neutra [R04](refs/resend-hero-desktop.png).

Ordem de leitura: marca/navegação → promessa aprovada → “Explorar ferramentas” → grade por tarefas → processo → oferta Pro → footer útil. Conservar o CTA principal sempre visível; os efeitos não devem atrasar o texto do hero. Não há evidência de conversão nesta pesquisa: a hierarquia é uma decisão de design, não promessa de aumento percentual.

### 3.2 Paleta por função

Manter **`#35ff8f`**: já é o acento de marca em `styles.css:13` e na moeda. Recuperar navy nos cards, hoje esverdeados por overrides em `styles.css:306`. Os valores propostos prolongam os tokens existentes; a inspiração de profundidade vem de R03/R04/R05.

| Token proposto | Valor | Aplicação |
|---|---|---|
| `--bg` | `#05070c` | Canvas, hero, fundo geral. |
| `--bg-2` | `#0a0f18` | Footer, cards em repouso, superfícies secundárias. |
| `--bg-3` | `#0f1622` | Card hover e painel elevado; fundo mais claro do contrato de contraste. |
| `--menu-bg` | `#0b111c` | Base opaca do dropdown; usar `rgba(11,17,28,.96)` com blur se suportado. |
| `--line` | `#1c2635` | Divisórias decorativas, sem depender delas para identificar controles. |
| `--line-2` | `#2b3a50` | Bordas de cards e destaque estrutural. |
| `--control-line` | `#596b83` | Quando a borda for necessária para reconhecer um input/controle. |
| `--txt` | `#edf6ef` | Títulos, itens e texto primário. |
| `--mut` | `#a6b2c2` | Descrições, links secundários e texto de footer. |
| `--subtle` | `#8795a9` | Metadados, números de etapas e legendas curtas. |
| `--acc` | `#35ff8f` | CTA principal, foco, seleção e pequeno detalhe de marca. |
| `--acc-hover` | `#8bffb7` | Hover do CTA, reaproveitando valor já existente. |
| `--acc-ink` | `#05130b` | Texto escuro sobre botão verde. |
| `--silver` | `#c4cedd` | Label, ícone de coroa e borda do Pro. Renomear o antigo `--vio` se o escopo futuro permitir. |
| `--chrome-hi / --chrome-mid / --chrome-low` | `#f2f5fa / #a9b5c7 / #57667c` | Gradiente ornamental do contorno/coroa Pro. Texto funcional permanece sólido `--silver`. |
| `--ok / --warn / --err` | `#3ddc85 / #ffb454 / #ff5c7a` | Preservar estados já existentes; acompanhar de texto/ícone, não comunicar somente pela cor. |

Proporção visual alvo: **85–90% superfícies neutras, 8–12% texto/prata, até 3–5% acento saturado**, estimativa compositiva, não medição dos concorrentes. Um halo verde atrás da moeda; outro somente no elemento focado/hover. Evitar bordas luminosas permanentes em todos os cards. O H1 aprovado já usa uma grande palavra verde: deixar o entorno calmo. Base: [hero atual](refs/anata-hero-desktop.png), [Supabase](refs/supabase-hero-desktop.png), [Vercel](refs/vercel-hero-desktop.png).

Contraste calculado pela luminância relativa sRGB, sem transparência ou gradiente. Estes pares usam `#0f1622`, o fundo sólido mais claro proposto. [Dados e autocheck](refs/detail-evidence.json); critérios: [WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

| Par | Razão calculada | Uso |
|---|---:|---|
| `#edf6ef` / `#0f1622` | 16,43:1 | Texto principal. |
| `#a6b2c2` / `#0f1622` | 8,43:1 | Descrição/link. |
| `#8795a9` / `#0f1622` | 5,96:1 | Texto pequeno secundário. |
| `#35ff8f` / `#0f1622` | 13,69:1 | Acento textual. |
| `#05130b` / `#35ff8f` | 14,35:1 | Texto no CTA verde. |
| `#c4cedd` / `#0f1622` | 11,41:1 | Label Pro. |
| `#596b83` / `#0f1622` | 3,33:1 | Borda quando necessária para identificar controle; não é aprovação global de componentes. |
| Footer atual `#52685b` / `#05070c` | **3,35:1** | Não atinge 4,5:1 para o texto normal de 10px hoje definido. Trocar o texto funcional por `--mut`. |

Texto normal deve alcançar 4,5:1; texto grande, 3:1. Glow não conta como contraste. Prata em gradiente fica na decoração, com label sólido por cima. Para blur, reavaliar o pixel composto sobre os conteúdos possíveis. A tabela não equivale a uma auditoria AA completa.

### 3.3 Tipografia, espaçamento e elevação

**Par principal, sem compra de fonte:** `"Anybody", ui-sans-serif, system-ui, "Segoe UI", sans-serif` para display; `ui-sans-serif, system-ui, "Segoe UI", Roboto, Arial, sans-serif` para texto. Anybody já está local em `styles.css:250–255`; não adicionar requisição ao Google Fonts. Licença/distribuição do arquivo local não foi auditada. Alternativa de zero novo asset: display `"Arial Black", "Segoe UI", system-ui, sans-serif`, texto no mesmo stack de sistema; conferir quebra antes de adotar. **Preferir manter o par atual**, pois o hero já foi aprovado. Referências: display próprio R02, contraste de papéis R04, fonte local da ANATA.

| Papel | Desktop / mobile | Peso / entrelinha / tracking |
|---|---|---|
| H1 | Manter `clamp(56px, 6.9vw, 100px)` e regras atuais de 45px em telas muito estreitas; conferir em 320px. | Anybody 750; 1,03; `-.04em`. Preservar as duas linhas aprovadas quando couberem. |
| H2 | 32–42px / 28–32px | Anybody 600; 1,18; `-.025em`. |
| Título card | 16px / 15px | Sistema 650; 1,4; `-.015em`. |
| Corpo/descrição | 15–16px / 14–16px | Sistema 400; 1,6–1,7. |
| Menu/footer | 14px | Sistema 500 para links, 650 para títulos; 1,5. |
| Metadado | 11–12px; nunca 6–8px para função essencial | `ui-monospace, Consolas, monospace`; 1,5; `.04em` no máximo em textos longos. |

Aumentar leitura dos cards sem escalar o hero: hoje `.home .td` tem 12px, cai para 11px no mobile; o rodapé de card chega a 6px. [Fonte `styles.css:311–316, 374–379`](../src/styles.css), [captura da grade](refs/anata-cards-desktop.png).

**Proposta de tokens de layout:** escala 4/8/12/16/24/32/48/64/96px. Container máximo 1280px (compatível com a área útil atual em 1440px); gutters 64–80px desktop, 32px tablet, 20px mobile e 16px em 320–360px. Seções separadas por 96px desktop / 64px mobile; título→texto 16px; texto→CTA 24px; grid gap 16px desktop / 12px mobile. Cards: padding 24px / 20px; mínimo de altura 224px, crescendo com conteúdo. Breakpoints propostos: ≥1100px quatro colunas; 640–1099px duas; <640px uma. A coluna única no celular prioriza as descrições maiores. Evidências: [grade atual](refs/anata-cards-desktop.png), cartões com respiro [R03](refs/supabase-hero-desktop.png).

**Raio:** 8px botão/input, 12px card, 16px dropdown/Pro, 999px somente chips. Evitar arredondar toda a interface como pílulas. **Elevação:** card repouso sem sombra; hover `0 12px 28px #00000040`; painel `0 24px 64px #00000066, inset 0 1px 0 #ffffff0d`; glow de ação `0 0 20px #35ff8f1f`; halo de moeda radial estático com alpha máximo .14, contido na área da arte. São propostas inspiradas em [R03](refs/supabase-dropdown-desktop.png) e [R04](refs/resend-hero-desktop.png).

### 3.4 Header e menus cascata

**Proposta de primeiro nível:** marca → `Ferramentas ▾` → `Como funciona` → `Suporte ▾` → `Plano Pro ↗`. Se os canais de suporte ainda não estiverem disponíveis, omitir o trigger Suporte até haver um destino real. Manter a logo com 40px e a identificação do produto; mínimo de 44px nos alvos. Header 82px no topo e 68px compacto no desktop; mobile 72px fixos em altura. Evidência do ponto de partida: [index.html:18–29](../index.html), `.top` sticky/blur em [styles.css:40–44](../src/styles.css), [menu de R03](refs/supabase-dropdown-desktop.png).

**Painel Ferramentas:** 720px de largura máxima, `max-width: calc(100vw - 40px)`, afastamento visual de 8px abaixo do trigger, padding 20px, raio 16px, borda `--line-2`, fundo `--menu-bg` e blur 16px como melhoria progressiva. Fallback opaco sem blur. Três colunas por tarefa, headings de 11–12px e links de 14px; cada link tem ícone 18px, nome, descrição de uma linha e badge Grátis/Pro quando útil. Separar por espaço e pequenos divisores; nenhuma fotografia no menu. Base: anatomia [R03](refs/supabase-dropdown-desktop.png) e colunas [R05](refs/vercel-dropdown-desktop.png).

| Grupo | Links reais da ANATA — preservar os hashes |
|---|---|
| Texto | Print → Texto `#ocr`; Fontes & Cloaker de Texto `#fonts`. |
| Imagem | Redimensionar imagem `#resizer`; Legenda & marca `#watermark`; Limpar metadados `#clean` (é multiformato: mostrar isso na descrição). |
| Vídeo | Cloaker `#cloaker`; Legendas `#captions`; Comprimir `#compress`; Áudio `#audio`; Redimensionar `#vresize`; Cortar `#trim`; Marca `#vm`; Preview `#preview`; Lote `#batch`. |

Rodapé interno do painel: “Ver todas as ferramentas” → `#ferramentas`, e “Conhecer o Pro” → `#pro`, em faixa discreta separada. Fonte dos destinos: [TOOLS, main.js:79–97](../src/main.js). Há 14 ferramentas e um card de plano: não inventar ferramenta para fechar a grade. Com 9 links no grupo Vídeo, aceitar que essa coluna seja mais alta; usar `max-height: min(70svh, 560px); overflow-y: auto` no painel quando necessário. Não forçar linhas vazias nas outras colunas.

“Cascata” aqui é trigger → painel → grupos/links diretos. **Não adicionar flyout horizontal de terceiro nível para estes 14 destinos**: tornaria o trajeto de ponteiro mais frágil sem reduzir muito a densidade. Se o catálogo crescer, uma categoria pode virar subpainel por clique, com Voltar; isso é expansão futura, fora da primeira implementação. O pedido atual de dropdown estilizado é atendido pelo painel agrupado.

**Interação desktop proposta:**

1. Em `(hover: hover) and (pointer: fine)`, abrir após 140ms de permanência; cancelar ao sair antes disso. Fechar 220ms depois de sair do conjunto trigger+painel; cancelar fechamento ao reentrar. Manter uma ponte invisível cobrindo o gap de 8px. Esses tempos não foram medidos nas referências.
2. Clique, Enter e Espaço alternam imediatamente; toque usa clique, sem depender de hover. Só um painel aberto. Chevron gira 180° em 160ms; link ativo e trigger aberto usam cor clara/verde, sem deslocamento de layout.
3. Tab percorre links na ordem DOM. Escape fecha e devolve foco ao trigger. Clique fora fecha; foco saindo do conjunto também fecha, sem roubar o foco do novo destino. Não fechar o painel enquanto o teclado navega dentro dele.
4. Usar `<nav aria-label="Navegação principal">`, `<button aria-expanded aria-controls>` e lista de `<a>` reais. Links não usam `role="menuitem"`: esta é navegação de site, padrão disclosure. Painel fechado usa `hidden`/inert para sair da navegação. Base técnica: [WAI Disclosure Navigation](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/). Não copiar o exemplo sem testar tecnologias assistivas.
5. Se JS falhar, a navegação deve expor ao menos links de âncora para ferramentas, processo e plano; somente ocultar painéis após inicialização bem-sucedida. Não perder o acesso gratuito por uma falha de animação.

**Mobile <900px:** marca à esquerda; botão Menu com nome acessível à direita e, se couber, Pro compacto. Abrir painel lateral ancorado à direita, largura `min(100vw, 420px)`, altura `100dvh`, padding 24px e safe-area; slide X de 100%→0 em 220ms, overlay preto .64. Dentro dele: Ferramentas como accordion, e Texto/Imagem/Vídeo como grupos expansíveis, com uma categoria aberta por vez. Alvos ≥44px; corpo 14–16px; nenhuma dependência de hover. O drawer é modal: mover foco para Fechar/Menu, conter Tab, tornar o restante da página inert, bloquear scroll preservando a posição e restaurá-la ao fechar. Escape, overlay e seleção de link fecham; foco retorna ao trigger no fechamento sem navegação. Em `reduce`, abrir/fechar imediatamente. A estrutura é proposta, não reprodução de comportamento mobile verificado nos concorrentes.

**Integração obrigatória:** a ANATA usa hashes tanto para ferramentas quanto para seções. `#pro` abre a view do plano, não apenas um scroll até o bloco comercial. Links de `#ferramentas` e `#como-funciona` precisam retornar à home antes de posicionar a seção. Reutilizar `go`, `paint`, `onNav` e `BY_ID`; não criar um segundo roteador nem reescrever a pilha com `replaceState`. Evidência: [main.js:136–173, 235 em diante](../src/main.js).

### 3.5 Footer útil para o nosso produto

**Proposta:** footer em `--bg-2`, borda superior `--line-2`; padding 64px 0 24px; quatro colunas `1.4fr 1.3fr 1fr 1fr`, gap 40px, mesmo container da landing. Heading 12px/650; links 14px; espaçamento vertical 12px. Dois níveis: mapa de destinos + faixa final. Evidência: o footer atual contém só marca, frase e retorno [ANATA](refs/anata-footer-desktop.png); [R03](refs/supabase-footer-desktop.png) e [R04](refs/resend-footer-desktop.png) mostram o ganho de grupos persistentes. Não precisamos da quantidade de links corporativos desses sites.

| Coluna/faixa | Conteúdo proposto | Estado/destino |
|---|---|---|
| Marca | ANATA DO HOT, “Seu arquivo. Sua criação. Seu controle.”; breve identificação de estúdio de imagem/vídeo. | Reaproveitar marca e frase já aprovadas. Sem nova promessa técnica. |
| Ferramentas | “Todas as ferramentas”, Print → Texto, Imagem, Vídeo; mostrar 4–6 links de maior procura. | `#ferramentas`, `#ocr`, `#resizer`, `#captions`, `#compress`, `#preview`; são destinos existentes. Os títulos de categoria sem view própria não viram links fictícios. |
| Plano | Conhecer Pro; Como funciona; resumo “30 dias · renovação manual”. | `#pro`, `#como-funciona`. Preço e condição vêm do produto vigente; não criar assinatura recorrente. |
| Contato | WhatsApp do estúdio; canal social principal; horário se fornecido. | **Número/handles oficiais não encontrados nos arquivos lidos.** Reservar no desenho; só renderizar links depois de obter os destinos reais. Não usar os contatos dos concorrentes nem links `#` de mentira. |
| Socials | Ícones de Instagram/Telegram ou outros canais efetivamente mantidos, com rótulo acessível e área 44px. | Colocar junto à marca ou contato; não pressupor que a marca possui todas essas contas. |
| Faixa inferior | Copyright; discrição; termos/privacidade se houver páginas reais. | Copy proposta: “Ferramentas para criadores adultos. Use arquivos próprios ou autorizados.” Sem alegar certificação ou inventar política jurídica. |

**Discrição:** exibir aviso factual junto ao contato: “Ao abrir o WhatsApp, você sai do estúdio.” Evitar número flutuante cobrindo a edição, notificações promocionais e previews sensíveis na home. A afirmação “nada é enviado a lugar nenhum” existe no meta atual, mas **não foi auditada por ferramenta nesta pesquisa**; não ampliar essa promessa no footer. Explicar processamento local/serviços externos só após conferir os módulos correspondentes. Evidência da frase atual: [index.html:7](../index.html); necessidade de um caminho explícito de suporte: [sidebar R01](refs/rateiohot-sem-guia-desktop.png) e estrutura de suporte no [HTML R01](refs/sources/rateiohot.html).

**Responsivo:** 900–1099px, duas colunas com marca ocupando a primeira linha; <600px, blocos empilhados, títulos e links sempre visíveis; faixa inferior quebra linhas. Garantir espaço para o chip de plano atual no canto inferior: padding final mínimo 72px mais safe-area, ou reposicionamento do chip quando houver contato fixo. Não criar outro botão fixo concorrente. Fonte do chip: [styles.css:54–60](../src/styles.css), [mobile atual](refs/anata-mobile.png).

### 3.6 Cards, glows e Pro

**Cards:** substituir fundos verde-oliva da landing por `--bg-2`, preservando a mesma hierarquia título→descrição→ação. Hover/focus: `--bg-3`, borda de acento com alpha .35, sombra curta; deslocamento máximo Y −2px somente com ponteiro fino e movimento permitido. Foco visível sólido 2px verde, offset 4px, sem depender do glow. Ícones 20px num quadrado 36px, stroke consistente 1,75px; usar SVGs locais/inline, reduzindo a mistura de emojis que varia por SO. Labels Grátis em verde discreto, Pro em prata sólida. Base: [grade atual](refs/anata-cards-desktop.png), [R03](refs/supabase-hero-desktop.png).

**Pro:** painel navy `#0b111c`, borda externa prata .28, highlight superior `#ffffff1a`, coroa prata e label `ESTÚDIO PRO` em `--silver`. Gradiente cromado somente no aro/ícone, com `--chrome-*`; textos/preço sólidos. Manter CTA verde: ele indica ação, enquanto o cromo diferencia o plano. No máximo um reflexo estático diagonal, sem shimmer infinito. Base: token prata `styles.css:16`, moeda cromada declarada no alt em `main.js:194`, acabamento neutro [R04](refs/resend-hero-desktop.png). O bloco comercial atual está verde; a proposta torna a prata efetiva na landing também.

Não adicionar tilt guiado pelo mouse, partículas em todos os cards, WebGL ou biblioteca de animação para esses efeitos. São dispensáveis para esta entrega e aumentariam o custo de validar em aparelhos modestos. O objetivo é superfície nítida e feedback breve.

## 4. Catálogo de scroll effects

Todos os efeitos desta tabela são **propostas para implementação**, não funcionalidades já observadas na ANATA nem cópias comprovadas das animações de R01–R10. As referências visuais sustentam a composição; as fontes técnicas sustentam os mecanismos. Não se mediu FPS, INP, CLS ou bateria.

| Efeito e finalidade | Parâmetros propostos | CSS versus JS / ligação ao produto | `prefers-reduced-motion` e fallback |
|---|---|---|---|
| **Reveal de capítulos**: dar ritmo à chegada da grade, processo e Pro. | `opacity: 0→1`, `translateY(14px→0)`, 420ms, `cubic-bezier(.22,1,.36,1)`; disparar a cerca de 15% de visibilidade; uma vez por visita à home. Cards com stagger 40ms por coluna, máximo 120ms. | CSS faz transição; um `IntersectionObserver` observa blocos e para após revelar. Inicializar depois de inserir `home.innerHTML`. Conteúdo nasce visível: só habilitar estado de entrada depois de observer instalado; ao erro de inicialização, remover estado oculto. Não animar o H1/CTA acima da dobra. [MDN IO](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API). | `reduce`: tudo visível, sem deslocamento/atraso. Sem JS ou API: conteúdo estático. Se foco chegar a um item ainda não revelado, revelá-lo imediatamente. |
| **Parallax suave da moeda**: profundidade opcional, preservando o objeto aprovado. | Deslocamento total máximo 16px no desktop; progressão apenas enquanto hero cruza viewport; sem rotação contínua ou zoom. Rotação de base continua −9°. | CSS de transform em wrapper, ou `translateY(var(--coin-y)) rotate(-9deg)` sem sobrescrever a rotação atual. JS: listener passivo sinaliza atualização, `requestAnimationFrame` único escreve só quando visível; desligar ao sair da home/viewport/aba. Não fazer leitura+escrita repetitiva de layout a cada pixel. IO limita área ativa. | Padrão aprovado atual permanece **estático**; parallax é variação proposta, posterior à correção do asset. Desativar em `reduce`, touch/mobile e ferramentas. Sem JS: moeda estática. [MDN reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion). |
| **Header sticky compacto**: liberar área ao navegar. | Já sticky; acrescentar estado compacto depois de 48px, retornar ao topo abaixo de 16px. Altura visual 82→68px desktop, 180ms; logo 40→34px. Mobile mantém 72px. | CSS mantém sticky; IO sobre sentinela ou JS mínimo decide classe. Preservar espaço no fluxo para impedir salto (casca sticky de altura constante com superfície interna compactada, por exemplo); menu ancora na superfície interna. Nenhum hide-on-scroll. `scroll-margin-top` deve cobrir a maior altura +16px. Origem: [CSS atual:40–44, 256](../src/styles.css). | Estado compacto pode mudar instantaneamente em `reduce`. Se JS falhar, header sticky de 82px continua usável. Não iniciar dois observers concorrentes para a mesma classe. |
| **Barra de progresso da landing**: indicar posição na página longa. | Linha de 2px junto à base do header, `transform-origin: left`, `scaleX(0→1)`; verde com brilho máximo .12. Sem porcentagem textual. | Preferir CSS scroll-driven com `animation-timeline: scroll(root block)` e feature query `@supports`; reservar só para `.home` visível. Se a biblioteca/arquitetura não justificar JS, omitir em browsers sem suporte. A propriedade não é universalmente disponível; ver [MDN animation-timeline](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-timeline). Não confundir com progresso de render/export de vídeo. | `reduce`: ocultar essa decoração. Sem suporte: sem barra, nenhuma perda de navegação. Ocultar nas views de ferramentas, onde o progresso do documento teria outro significado. |
| **Acento do processo “Abriu. Editou. Baixou.”**: relacionar etapa e explicação. | Ao entrar o bloco, traço vertical neutro ganha um segmento verde na etapa visível; transição de cor 160ms, sem prender scroll. | Opcional P2: IO determina etapa, CSS muda cor do número/traço. Texto permanece sempre visível, mesma ordem. Referência estrutural: etapas atuais `main.js:220–225`, capítulos R06/R09/R10 via DOM. | Sem deslocamento; em `reduce` manter todas as etapas estáticas e legíveis. Sem API: nenhum acento dinâmico. |

**Ordem recomendada:** reveal discreto e header compacto primeiro; barra apenas se continuar útil após o footer; parallax e acento de processo por último. Nunca scroll-jacking, `preventDefault` na roda, pin de vários viewports, vídeo autoplay ou carregamento de texto condicionado a animação. Na troca de `prefers-reduced-motion` em runtime, cancelar rAF/timers, revelar conteúdo e neutralizar transforms decorativos. Fontes técnicas: [IO](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API), [reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion).

## 5. Como o site atual se compara

Leitura focada de `index.html`, `src/styles.css`, `src/main.js` e `vite.config.js`, com complemento de captura da versão publicada. Não auditei engines de mídia, autenticação, pagamentos ou toda a aplicação. [Hashes dos três fontes centrais](refs/source-hashes.json); verificação final de preservação em [detail-evidence.json](refs/detail-evidence.json).

| Já existe | Evidência local/publicada | Implicação para o implementador |
|---|---|---|
| Shell com logo e três links: Ferramentas, Como funciona, Pro. | `index.html:18–29`; [hero publicado](refs/anata-hero-desktop.png). | Não reconstruir a marca. Transformar Ferramentas em disclosure, acrescentar menu mobile. |
| Header sticky, fundo translúcido e blur de 10px; altura visual atual 82px. | `styles.css:40–44, 256`; DOM em `detail-evidence.json`. | Sticky já está pronto. Encolher é incremento, não correção de ausência de sticky. |
| Navy/neon/prata como tokens; fonte sistema e Anybody local. | `styles.css:6–23, 250–255`; fonte loaded em runtime. | Reutilizar tokens e fonte. A raiz tem prata, mas overrides da landing continuam dominados por verde. |
| Hero aprovado, moeda, grade/orbita e CTA gratuito. | `main.js:180–204`, `styles.css:268–299`; [desktop](refs/anata-hero-desktop.png). | Preservar estrutura. Restaurar o asset do hero antes de atribuir vazio a uma decisão de layout. |
| Grade gerada de TOOLS com 14 ferramentas + plano. | `main.js:79–97, 207–217`; [grade](refs/anata-cards-desktop.png). | Menu deve derivar da mesma lista/mapeamento. Não duplicar catálogo manualmente sem vínculo. |
| Cards com hover já diferenciado; regra da landing neutraliza o translate antigo. | Regra base `styles.css:83`; override `.home .tcard:hover` em `:307` aplica `transform: none`. | Não afirmar que os cards atuais sobem: vence o override da landing. Nova elevação exige editar a regra efetiva. |
| Processo de três passos e painel comercial Pro. | `main.js:219–230`, `styles.css:317–332`. | Melhorar cromo e leitura; não criar seção repetindo a oferta. |
| Footer curto dentro do HTML criado pelo JS, não no shell. | `main.js:231`, `styles.css:333–336`; [footer atual](refs/anata-footer-desktop.png). | Footer novo pertence à home; considerar sua disponibilidade também nas ferramentas, sem forçar visual de landing na edição. |
| Navegação por hash com `pushState`, `popstate/hashchange`, home escondida nas ferramentas. | `main.js:136–173, 235 em diante`. | Respeitar Voltar/Avançar, deep links e gates Pro. Não perder histórico ao acrescentar menu. |
| Mobile oculta Como funciona; grade mantém duas colunas; alguns metadados caem a 6–8px. | `styles.css:340–396`, [mobile](refs/anata-mobile.png). | Trocar ocultação de navegação por menu completo; ampliar texto útil e rever grid. |
| `scroll-behavior: smooth` e media query reduce, sem IO/parallax/reveal/barra encontrados nos fontes centrais. | `styles.css:28, 399–402`; busca e leitura de `main.js`. | Novos efeitos são adição planejada, não ajuste de algo já ativo. A media query atual só cobre algumas transições. |
| Base Vite `./`; string da moeda do hero continua absoluta em HTML dinâmico. | `vite.config.js:3–5`, `main.js:194`; 404 observado. | HTML em template JS não deve depender de reescrita automática de strings pelo Vite. Resolver assets com `import.meta.env.BASE_URL` ou import estático apropriado; preservar funcionamento na raiz e no subpath. Não apliquei o patch. |

### Dez upgrades por impacto e critério de aceite

| Ordem | Upgrade concreto | Evidência / aceite proposto |
|---|---|---|
| **P0 · 1** | Corrigir a URL da moeda no hero para o base path do deploy. | [404 + naturalWidth 0](refs/detail-evidence.json). Após implementar: imagem 200, `naturalWidth > 0`, moeda presente em 390 e 1440px. Não presumir falha da fonte, que carregou. |
| **P1 · 2** | Dropdown de ferramentas agrupado + menu mobile completo. | `index.html:24–28`, [R03](refs/supabase-dropdown-desktop.png). Todos os 14 hashes acessíveis, Tab/Enter/Escape funcionais e retorno da ferramenta para seção correto. |
| **P1 · 3** | Footer com mapa de produto/plano/contato e faixa discreta. | `main.js:231`, [R04](refs/resend-footer-desktop.png). Grupos legíveis, destinos válidos e nenhuma conta social inventada. Canais faltantes documentados/omitidos. |
| **P1 · 4** | Corrigir tamanho/contraste do texto funcional de cards e footer. | `styles.css:316,333,379`; razão atual de footer **3,35:1**. Proposta: ≥14px nos links/descrições principais e ≥4,5:1 para texto normal. Não usar razão 4,48:1 arredondada como aprovação. |
| **P1 · 5** | Dar prata ao Pro na landing e nos badges, preservando o verde de ação. | Token `--vio` atual e [R04](refs/resend-hero-desktop.png). Pro distinguível por label/coroa e não só por cor; preço sólido legível. |
| **P1 · 6** | Unificar cards em navy, sombras curtas e ícones coerentes. | [grade atual](refs/anata-cards-desktop.png), [R03](refs/supabase-hero-desktop.png). Mesma geometria em hover/foco, sem emojis desalinhados nem neon permanente em cada borda. |
| **P2 · 7** | Grade de uma coluna em mobile estreito, descrições maiores e alvos 44px. | Regras atuais mobile `styles.css:370–379`. Em 320/390px não cortar label, descrição ou foco; nenhuma rolagem horizontal de página. |
| **P2 · 8** | Reveal somente abaixo da dobra, uma vez e com fallback visível. | Ausência nos fontes atuais; mecanismo [MDN IO](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API). H1/CTA imediatos; `reduce` e falha de JS preservam texto. |
| **P2 · 9** | Estado compacto do header e offsets de âncora consistentes. | Sticky já existe `styles.css:40–44`. Sem salto perceptível/obstrução do destino; dropdown continua ligado ao trigger. |
| **P3 · 10** | Barra de progresso e teste opcional de parallax contido. | Catálogo §4; moeda aprovada estática em `styles.css:291`. Sem scroll-jacking; barra some em ferramentas; moeda continua estática em mobile/reduce. Manter estático se o teste piorar legibilidade ou desempenho. |

## 6. Handoff, verificação e arquivos

**Alcance futuro da implementação:** `index.html` para triggers/estrutura de header; `src/main.js` para footer, grupos e integração com roteamento; `src/styles.css` para tokens, estados, responsivo e motion. Se substituir ícones ou corrigir referências, conferir assets afetados. Consultar os testes de navegação existentes antes de alterar o roteador. Esta pesquisa **não editou esses arquivos**, não criou feature, não rodou build nem publicou.

**Como conferir esta entrega agora:** abrir os PNGs da tabela, comparar as observações com os arquivos indicados e consultar os dois JSONs. Para repetir coleta, Node 24: `node docs/refs/capture-refs.mjs`; depois `node docs/refs/inspect-details.mjs`. Os scripts usam Chromium no caminho registrado e Playwright Core instalado **apenas em `docs/refs/capture-tool/node_modules`**, sem alteração de dependências da aplicação. Repetir sobrescreve as evidências desta pesquisa com estado novo; preservar cópia datada antes, se a comparação histórica importar. Asserções do script de detalhes validam contraste branco/preto 21:1, cores iguais 1:1 e hashes dos três fontes.

**Aceite da implementação futura, ainda não executado:** verificar 320/390/768/1024/1440px, zoom 200%, teclado completo e leitor de tela nos menus; abrir hashes diretamente, usar Voltar/Avançar e retornar de uma ferramenta para seção; conferir foco/contraste sobre blur; navegar com JS/motion indisponível; testar reduce/no-preference em sessão diagnóstica e informar qual é emulação. Para cada efeito, observar propriedades ao longo de dois instantes/scroll real, além de screenshot. Conferir a prévia real segundo as regras do projeto, incluindo OBS depois de mudanças visuais. Nenhum novo front foi construído para mostrar nesta entrega.

**Inventário produzido, todo dentro de `docs`:**

- [Esta especificação](refs-visuais.md).
- [Coletor reproduzível](refs/capture-refs.mjs), [inspeção dirigida e cálculos](refs/inspect-details.mjs), [log da última inspeção](refs/detail-run.log).
- [Manifesto de 15 páginas](refs/fetch-manifest.json), [provas detalhadas](refs/detail-evidence.json), [hashes dos fontes](refs/source-hashes.json).
- [Verificação final](refs/verification.json): 12 referências, 18 PNGs, zero links locais quebrados, três fontes centrais preservados, dois scripts com sintaxe válida e dois autochecks de contraste. [Ignore local da dependência de captura](refs/.gitignore).
- 18 capturas: [ANATA hero](refs/anata-hero-desktop.png), [ANATA footer](refs/anata-footer-desktop.png), [ANATA mobile](refs/anata-mobile.png), [ANATA cards](refs/anata-cards-desktop.png); [Rateio hero com guia](refs/rateiohot-hero-desktop.png), [Rateio região final com guia](refs/rateiohot-footer-desktop.png), [Rateio hero após dispensas](refs/rateiohot-sem-guia-desktop.png), [Rateio tentativa de footer, não visível](refs/rateiohot-footer-sem-guia-desktop.png); [Capivara hero](refs/capivaraclubhot-hero-desktop.png), [Capivara final](refs/capivaraclubhot-footer-desktop.png); [Supabase hero](refs/supabase-hero-desktop.png), [Supabase footer](refs/supabase-footer-desktop.png), [Supabase dropdown](refs/supabase-dropdown-desktop.png); [Resend hero](refs/resend-hero-desktop.png), [Resend footer](refs/resend-footer-desktop.png); [Vercel hero](refs/vercel-hero-desktop.png), [Vercel região final](refs/vercel-footer-desktop.png), [Vercel dropdown](refs/vercel-dropdown-desktop.png).
- 15 respostas HTML públicas: [ANATA](refs/sources/anata.html), [Rateio](refs/sources/rateiohot.html), [Capivara](refs/sources/capivaraclubhot.html), [Supabase](refs/sources/supabase.html), [Resend](refs/sources/resend.html), [Vercel](refs/sources/vercel.html), [Linear](refs/sources/linear.html), [Raycast](refs/sources/raycast.html), [Framer](refs/sources/framer.html), [Spline](refs/sources/spline.html), [Rive](refs/sources/rive.html), [Pinterest](refs/sources/pinterest.html), [Behance, resposta 403](refs/sources/behance.html), [Dribbble, resposta 202](refs/sources/dribbble.html), [Awwwards](refs/sources/awwwards.html); [CSS compilado de produção](refs/sources/anata-published-0.css).
- Dependência operacional `refs/capture-tool/node_modules/playwright-core/` e metadado npm local: suporte de coleta, não entrega de produto. Diretório ignorado pelo `.gitignore` local de refs; não precisa ser versionado. Sem downloads de navegadores ou mudança no lockfile da aplicação.

**Skills usadas:** skills-router (rota web/specification), design-system-completo + módulo design-system/contrato, ecc:frontend-design-direction, ecc:deep-research, mattpocock-skills:research (fontes primárias e Markdown), ecc:search-first (reuso de ferramentas), motion-completo + `references/verification.md` (contrato do catálogo e do aceite), superpowers:verification-before-completion (conferência final de provas/links). Não acionei delegação: esta é a frente de pesquisa atribuída pelo maestro, com escrita restrita. TDD/debug/revisão de código de produto não se aplicaram a uma entrega sem implementação.

**O que ficou faltando / riscos:** pins e projetos Behance/Dribbble não puderam ser inspecionados; cinco referências secundárias tiveram inspeção de DOM, sem PNG; a rota dark do Awwwards não provou filtro ativo; o footer do Rateio não foi visualmente alcançado. Faltam contatos oficiais e validação do texto de privacidade por ferramenta. Os efeitos são especificados, sem implementação/teste de movimento, teste de Safari/Firefox, aparelho real, OBS ou métrica de conversão. O risco visual concreto encontrado é a moeda quebrada no GitHub Pages. Nenhuma escrita em memória fora de `docs`, commit ou publicação foi feita, para respeitar o escopo desta frente.
