# BRIEF MESTRE — upgrade ANATA DO HOT / Estúdio de Criativos

Data do levantamento: 08/12/2026. Base local: `ff10b81`. Entrega desta frente: somente `docs/BUILD-CONTEXT.md`; `docs/refs-visuais.md` pertence à frente paralela. O pedido é consolidar como construir o upgrade; as ações abaixo são recomendações de build, não funcionalidades já entregues. Fonte de escopo: missão do maestro/usuário nesta sessão.

## Como ler as evidências

O código local determina o comportamento existente; decisões posteriores do dono prevalecem sobre documentação antiga. Os relatórios de 08/12 atualizam a pesquisa de novembro. Diferenciar **código lido**, **execução registrada**, **promessa comercial** e **proposta deste brief**. Não transformar gate recusado, parâmetro no bundle ou HTTP 200 em prova de processamento/compra concluídos. [RH §abertura e PARTE 2 / Limites da rodada 2][RH]; [V-estúdio §base vigente][V-estudio].

Referências abreviadas abaixo sempre identificam um caminho; o texto junto à referência identifica sua seção, função ou intervalo de linhas. Caminhos relativos partem deste documento.

- [R-arq — `ARCHITECTURE.md`][R-arq]; [R-pago — `PENDENCIAS-PAGO.md`][R-pago]; [R-roadmap — `ROADMAP.md`][R-roadmap].
- [R-shell — `index.html`][R-shell]; [R-main — `src/main.js`][R-main]; [R-css — `src/styles.css`][R-css]; [R-plan — `src/lib/plan.js`][R-plan]; [R-pro — `src/tools/pro.js`][R-pro].
- [RH — `frentes/rateiohot/SITE-COMPLETO.md`][RH]; [E — `E-code/TOOLS.md`][E]; [F — `F-conteudo/CATALOGO-COMPLETO.md`][F]; [B — `B-logado/RELATORIO-B.md`][B]. Todos ficam em `F:/BrainSecondary`.
- [V-estúdio — `wiki/concepts/estudio-criativos.md`][V-estudio]; [D28 — `05-diario/2026-11-28.md`][D28]; [D29 — `05-diario/2026-11-29.md`][D29]; [D30 — `05-diario/2026-11-30.md`][D30].

## 1. ESTADO ATUAL

### 1.1. Base aprovada e divergências que precisam ficar visíveis

| Tema | Estado que deve orientar o build | Evidência e precedência |
|---|---|---|
| Produto | Suíte para preparar criativos de imagem, vídeo e texto no navegador, com discrição como argumento. Não é uma loja dos materiais do RateioHot. | [R-arq §Decisão central e v2][R-arq]; [R-main §landing-facts e TOOLS][R-main]. |
| Rebuild | A v1 recebeu o veredito do dono “muito ruim / sério não dá”; a v2 adotou grade, uma ferramenta por vez, lazy mount e hash. | [D28 §Capturas do dia, linhas 17–20][D28]. |
| Marca | ANATA DO HOT; preto/navy, verde neon e cromo. Favicon circular com coroa; preservar os assets existentes. | [D29 §Marca ANATA DO HOT e Favicon ANATA, linhas 40–43][D29]; [R-shell §head/header][R-shell]. |
| Chão aprovado | Hero **DA IDEIA AO CRIATIVO**, moeda ANATA **estática** à direita no desktop, header com navegação, Como funciona, Pro e rodapé. Não reintroduzir moeda global voando sobre telas internas. | Git `ee2d999`; [D30 §Landing nova + Passo D no ar e §Estúdio — escopo corrigido: LANDING / primeira página][D30]; [R-main §home][R-main]; [tests/landing-ui.cjs §ausência de #coin-hero](../tests/landing-ui.cjs). |
| Contagem | **15 cards = 14 ferramentas + Plano Pro**; quatro cards free e dez Pro. RH atual tem 16 ferramentas; não anunciar “16 implementadas” no nosso site. O texto “16 tools” da missão é referência a reconciliar. | [R-main §TOOLS, linhas 79–95][R-main]; [tests/landing-ui.cjs linha 13](../tests/landing-ui.cjs); [RH §4][RH]. |
| Preço vigente | **R$ 29,99 por 30 dias**, renovação manual, sem recorrência automática. R$ 29,90 é histórico do nosso MVP e preço da referência RH. | Git `f602027`; [D30 §Preço e fechamentos][D30]; [R-main §fmtPrice/landing-price][R-main]; [R-pro §PRECO_NUM][R-pro]. |
| Pagamento vigente | Checkout direto `https://pay.sharkautomacoes.com/03a3b37c`. A URL pode ser sobrescrita por `VITE_SHARK_CHECKOUT`. Pix EMV local é fallback opcional. | Git `ff10b81`; [R-pro §CHECKOUT e initPro][R-pro]; [D30 §Estúdio — checkout DIRETO no ar][D30]. |
| Documento antigo | `ARCHITECTURE.md` ainda descreve R$29,90/Pix como fluxo principal e Supabase como pendência; `PENDENCIAS-PAGO.md` fala de vídeo futuro apesar da suíte local existente. Tratar esses pontos como desatualizados. | [R-arq §§Modelo de cobrança, Pendência técnica, v2][R-arq]; [R-pago §tabela, itens 4–6][R-pago]; código e D30 citados acima. |

### 1.2. Mapa arquivo a arquivo e limites de responsabilidade

| Arquivo / conjunto | O que existe e deve ser reaproveitado | Contrato / ponto de atenção |
|---|---|---|
| `index.html` | Head SEO básico, favicons, header/nav, chip, main/view e toast. | IDs `plan-chip`, `nav-back`, `view`, `toast`; `lang=pt-BR`, viewport, `role=status`/`aria-live=polite`. Fonte: [R-shell §head/body][R-shell]. |
| `src/main.js` | Importa as 15 entradas, monta home e ferramentas, hash/history, toast, chip e gates. | `TOOLS`, `BY_ID`, `mount`, `paint`, `go`, `onNav`, `renderChip`, `applyGates`; `window.__ecGo` e `window.__ecRenderChip`. Fonte: [R-main §§correspondentes][R-main]. |
| `src/styles.css` | Tokens globais, componentes da suíte, `.locked`/`.gate`, landing e breakpoints. | `[hidden]`, `.tool`, `.tcard`, `.drop`, `.prog`, `.stage`, `.pro-grid`; mudar aparência preservando estados. Fonte: [R-css §§:root, portão PRO, landing e @media][R-css]. |
| `src/lib/plan.js` | `ec_state_v1`, cinco OCR/dia, prazo Pro, acesso de estúdio, sincronização opcional Supabase e RPC de ativação. | Estado local não equivale a autorização inviolável. `activateRemote` cai em `activatePro` sem configuração Supabase; acesso de estúdio também é estado local. Fonte: [R-plan §§load, isPro, activatePro, activateRemote, isStudio][R-plan]. |
| `src/lib/canvas.js` | `RATIOS`, `loadImage`, `drawCover`, `drawContained`, `download`, `slug`. | Reusar primitivas de imagem e tamanhos. Fonte: [src/lib/canvas.js §exports](../src/lib/canvas.js). |
| `src/lib/video.js` | `probeVideo`, `targetSize`, `drawScene`, `processVideo`, `framePreview`, `audioToWav`, `parseCaptions`, hashes/formatadores/resultado. | Pipeline único Canvas + captureStream + MediaRecorder + WebAudio. Prefere MP4/H.264 quando suportado; fallback WebM. Não prometer MP4 universal. Fonte: [src/lib/video.js §§pickCodec, processamento principal e exports](../src/lib/video.js). |
| `src/lib/vtool.js` | Detecção MIME/extensão, `checkVideo`, `bindDrop`, `fileLine`, `outName`. | Validação compartilhada de tipo/tamanho; duração não é checada em `checkVideo`. Fonte: [src/lib/vtool.js §§checkVideo/bindDrop](../src/lib/vtool.js). |
| `src/lib/zip.js` | `makeZip`, `downloadBlob`; ZIP local. | Preservar saída legível e nomes; testes conferem estrutura e conteúdo. Fonte: [src/lib/zip.js §makeZip](../src/lib/zip.js); [tests/vlib.mjs §makeZip](../tests/vlib.mjs). |
| `src/tools/*.js` | Quinze módulos listados em 1.3; recebem `(root, api)` e montam sua própria UI. | A home fica em main.js, não em index.html. Manter lazy mount único por `dataset.ready`. Fonte: [R-main §mount][R-main] e módulos da tabela 1.3. |
| `src/impact/*` | Acervo de movimento/brilho/inclinação/letras e vidro. | O entrypoint atual não importa esses módulos. Sua presença não autoriza restaurar o laço visual retirado da landing. Fonte: [R-main §imports][R-main]; [D30 §Estúdio — escopo corrigido][D30]. |
| `public/assets/*` | Moeda neon WebP, `nata-hot.jpg`, favicons SVG/ICO/PNG, fonte Anybody VF. | Moeda da landing/header é `moeda-neon.webp`; OG atual usa `nata-hot.jpg`. Fonte: [R-shell §head/header][R-shell]; [R-main §landing-art][R-main]; [R-css §@font-face](../src/styles.css). |
| `server/whisper.mjs`, `server/caption-queue.mjs` | Código de servidor/fila de transcrição previsto. | Não é ativado pelo hosting estático. `captions.js` só oferece transcrição se `VITE_WHISPER_URL` existir; SRT manual funciona como caminho local. Fonte: [R-arq §Fase 2: legenda automática][R-arq]; [src/tools/captions.js §WHISPER_URL e Whisper](../src/tools/captions.js). |
| `supabase/migrations/0001_state.sql` | Tabelas usage/activations, RLS e função activate. | Migração histórica não prova configuração remota atual nem webhook. Policies de usage para anon não isolam por usuário; não chamar de proteção completa contra reset. Fonte: [SQL §§policies e activate](../supabase/migrations/0001_state.sql); [R-plan §deviceId/restoreUsage][R-plan]. |
| `tests/vlib.mjs`, `tests/plan.mjs` | Parser SRT, dimensões, ZIP/formatadores; fronteiras do relógio Pro. | Testes sem DOM não provam render/transcode no navegador. Fonte: [vlib §§cabeçalho e grupos](../tests/vlib.mjs); [plan §asserts](../tests/plan.mjs). |
| `tests/landing-ui.cjs`, `tests/pro-ui.cjs` | Navegação, cards, imagem, overflow; ativação simulada, prazo, sincronização e estúdio. | Usam playwright-core em caminho temporário absoluto e Chrome instalado; precisam de ajuste de harness para Chromium-1255. Fonte: [landing-ui §§require/launch](../tests/landing-ui.cjs); [pro-ui §§require/launch e asserts](../tests/pro-ui.cjs). |
| `package.json`, `vite.config.js` | Vite vanilla; scripts dev/build/preview, porta 5199, base `./`; tesseract.js como única dependência de produto. | `server.open` e `preview.open` estão true: harness deve cuidar da abertura de janela. Fonte: [package.json §§scripts/dependencies](../package.json); [vite.config.js §defineConfig](../vite.config.js). |
| `.github/workflows/deploy.yml` | Push em main → build Node24 → artefato dist → GitHub Pages. | Push pode publicar. Vercel auto-deploy é registrado no histórico; esta frente não fez deploy nem conferiu produção. Fonte: [workflow §§on/jobs](../.github/workflows/deploy.yml); [R-pago §hosting][R-pago]; [D30 §Landing nova + Passo D no ar][D30]. |
| `ARCHITECTURE.md`, `README.md`, `PENDENCIAS-PAGO.md`, `ROADMAP.md`, `.maratona/*` | Histórico, instruções e backlog já existentes. | Não converter roadmap em escopo imediato; não repetir como prova atual os builds da maratona de novembro. Fonte: [R-roadmap §§P0–P2/Fora de escopo][R-roadmap]; [.maratona/progresso.md §Tentativas](../.maratona/progresso.md). |

Deploy documentado: principal `https://estudio-criativos.vercel.app`; backup `https://muginski.github.io/estudio-criativos/`. Admin é outro repo/deploy (`estudio-admin-gamma.vercel.app`), fora desta frente. O checkout antigo `clubedosegredo.com/0ea05e9b` teve CF1014; `sharkautomacoes.com/c359171e` era página intermediária. Não regredir o link direto. Evidências históricas: [R-pago §hosting][R-pago]; [D28 §Painel Admin criado][D28]; [D30 §§diagnóstico do botão Pagar e checkout DIRETO][D30]; Git `990a494`, `6301862`, `ff10b81`. Disponibilidade atual desses hosts não foi testada nesta consolidação.

### 1.3. Rotas, abas lógicas e IDs que não podem quebrar

Não há abas HTML pré-montadas nem router de framework: cada card abre um hash e uma seção `sec-<id>` criada uma vez. `#`/hash vazio volta à home; `#ferramentas` e `#como-funciona` são âncoras da home, inclusive quando acionadas de uma ferramenta. Voltar/avançar usa `pushState`, `hashchange` e `popstate`. Hash desconhecido cai na home. Fonte: [R-main §§mount, paint, go e onNav][R-main].

| Hash → seção | Módulo dono | Plano atual | IDs locais a preservar (além de `sec-*`) |
|---|---|---|---|
| `#ocr` → `sec-ocr` | [ocr.js §initOcr](../src/tools/ocr.js) | Free 5 OCR com texto/dia; Pro ilimitado | `ocr-left`; `oc-drop/input/run/status/prog/outwrap/copy/out/lock/unlock` |
| `#fonts` → `sec-fonts` | [fonts.js §initFonts](../src/tools/fonts.js) | Free; fontes e cloaker juntos | `ft-in/styles/outwrap/copy/all/out/list` |
| `#resizer` → `sec-resizer` | [resizer.js §initResizer](../src/tools/resizer.js) | Free | `rz-drop/input/ratios/mode/colorwrap/color/type/all/zip/count/grid` |
| `#watermark` → `sec-watermark` | [watermark.js §initWatermark](../src/tools/watermark.js) | Free | `wm-drop/input/kind/leg/text/pos/sizev/size/color/bar/marca/wm/opv/op/wmsizev/wmsize/angv/angle/dl-png/dl-jpg/stage` |
| `#cloaker` → `sec-cloaker` | [cloaker.js §initCloaker](../src/tools/cloaker.js) | Pro | `cl-drop/input/imgdrop/imginput/info/fadeAt-v/fadeAt/fadeDur-v/fadeDur/finalOp-v/finalOp/ext-v/ext/perturb/noise/run/prog/res` |
| `#clean` → `sec-clean` | [clean.js §initClean](../src/tools/clean.js) | Pro (inclui imagem/áudio) | `cn-drop/input/info/extra/run/prog/res/clear`; grupo `name=cn-fmt` |
| `#captions` → `sec-captions` | [captions.js §initCaptions](../src/tools/captions.js) | Pro | `cp-drop/input/info/whisperrow/ws/srt/up/srtin/srtdl/lines/pos/size-v/size/color/run/prog/res` |
| `#compress` → `sec-compress` | [compress.js §initCompress](../src/tools/compress.js) | Pro | `cc-drop/input/tgt/run/prog/res` |
| `#audio` → `sec-audio` | [vaudio.js §initAudio](../src/tools/vaudio.js) | Pro | `au-mode/vdrop/input/adropwrap/odrop/oinput/info/mix/vo-v/vo/vov-v/vov/loop/run/prog/res` |
| `#vresize` → `sec-vresize` | [vresize.js §initVresize](../src/tools/vresize.js) | Pro | `vr-drop/input/opts/fmt/fit/run/prog/res` |
| `#trim` → `sec-trim` | [vtrim.js §initTrim](../src/tools/vtrim.js) | Pro | `tr-drop/input/info/file/s/e/dur/run/prog/res` |
| `#vm` → `sec-vm` | [vm.js §initVM](../src/tools/vm.js) | Pro | `vm-drop/input/info/edit/src/mode/text/size-v/size/posrow/pos/color/op-v/op/bar/run/prog/res` |
| `#preview` → `sec-preview` | [vpreview.js §initPreview](../src/tools/vpreview.js) | Pro | `pv-drop/input/info/edit/src/mode/str-v/str/until-v/until/x-v/x/y-v/y/w-v/w/h-v/h/run/prog/res` |
| `#batch` → `sec-batch` | [batch.js §initBatch](../src/tools/batch.js) | Pro | `bt-drop/input/list/fmt/imgdrop/imginput/wm/srt/run/prog/status/res/zipagain` |
| `#pro` → `sec-pro` | [R-pro §initPro][R-pro] | Página de plano, aberta sem Pro | `pr-status/code/activate/note/checkout/payload/copy` |

Notação compacta: `oc-drop/input` significa IDs completos `oc-drop` e `oc-input`, e assim por diante, sempre com o prefixo da linha; `ocr-left` é literal separado. IDs condicionais como `cn-clear`, `bt-zipagain`, `pr-payload` só existem no estado correspondente. Os dois `pr-checkout` no template são ramos mutuamente exclusivos, não autorização para duplicar o ID no DOM. Fonte: módulos e funções indicados em cada linha.

Além dos IDs, preservar `.tcard[data-t]`, `.tool`, `.locked`, `.gate`, `.gatebox`, `.islocked`, `dataset.ready`, `#landing-title`, `#tools-title`, `#how-title`, `#landing-pro-title`, `.landing-coin` e `.top-nav`. `[hidden]` deve continuar ocultando estados. Fontes: [R-main §§home/mount/applyGates][R-main]; [R-css §§[hidden], portão PRO e landing][R-css]; [R-shell §header][R-shell].

**Adição de conta (08/12/2026):** as 15 rotas acima e seus IDs permanecem intactos; agora são **17 rotas**, com montagem única ao visitar o hash. Os **15 cards** continuam sendo o catálogo de ferramentas e plano.

| Novo hash → seção | Módulo dono | Contrato adicional |
|---|---|---|
| `#login` → `sec-login` | `src/auth/views.js` / `session.js` | `auth-email-form/email/continue/signup`, `auth-code-form`, `auth-digit-0` a `auth-digit-5`, `auth-verify/resend/change`, `auth-error/mode/success/return/logout`; OTP remoto configurável ou demo local explícita. |
| `#conta` → `sec-conta` | `src/auth/views.js` / `session.js` | `account-identity/login/logout/order-form/order-id/order-result/orders`; consulta anônima por ID e pedidos demo locais. |

Header adicional: `account-chip`, `account-chip-label`, `profile-menu/login/logout`. `plan-chip` e `ec_state_v1` preservados. Sessão: `ec_session_v1`; pedidos simulados: `ec_orders_v1`; retorno temporário ao Pro: `sessionStorage.ec_auth_return`. Gate aceita ativação anterior **ou sessão vigente**, inclusive demo rotulada: isso não é comprovação de pagamento. Contrato/limites: [AUTH.md](AUTH.md).

### 1.4. Gates, plano e promessas atuais

`applyGates()` marca as dez ferramentas Pro como `.locked`; `mount()` acrescenta `.gate` com CTA `#pro`. Isso é portão visual no cliente. `renderChip()` relê localStorage, atualiza tempo e gates a cada segundo visível, ao retornar à aba e em evento storage; expiração permite renovar. Não equivale ao gate de servidor observado no RH. Fontes: [R-main §§applyGates, mount, renderChip e eventos finais][R-main]; [R-plan §§isPro, isStudio, activateRemote][R-plan]; [RH PARTE 2 §Pipeline das 16 tools e localização do gate][RH].

O espelho Supabase envia uso/device/day e valida código via RPC quando configurado. `restoreUsage()` é exportada, mas não há chamada no fluxo atual lido de main/tools. A data diária é UTC (`toISOString`); não prometer reset à meia-noite BRT. Remover o device ID ou editar estado local continua fora de uma garantia forte de entitlement. Fontes: [R-plan §§day, deviceId, syncUsage, restoreUsage, activatePro][R-plan]; [R-main §imports/renderChip][R-main]; [ocr.js §runBtn.onclick](../src/tools/ocr.js).

“Nada sai do aparelho” é válido como diferencial do **processamento local de mídia**. Há rede para carregar Tesseract/modelos, espelhar uso/ativar e abrir pagamento; configurar Whisper envia mídia para `/transcribe`. A copy atual de Pro promete “legendas automáticas” e “nada ... a servidor nenhum”, embora sem Whisper a UI só ofereça SRT. Corrigir essa precisão é P0. Fontes: [ocr.js §§loadTesseract/getWorker](../src/tools/ocr.js); [R-plan §Espelho Supabase][R-plan]; [captions.js §Whisper](../src/tools/captions.js); [R-pro §ticks][R-pro].

### 1.5. Tokens visuais vigentes

| Token | Valor atual |
|---|---|
| Fundo / superfícies | `--bg: #05070c`; `--bg-2: #0a0f18`; `--bg-3: #0f1622` |
| Bordas | `--line: #1c2635`; `--line-2: #2b3a50` |
| Texto | `--txt: #edf6ef`; `--mut: #7f8b9c` |
| Acento / tinta | `--acc: #35ff8f`; `--acc-ink: #05130b` |
| Cromo | `--vio: #c4cedd` (nome legado; valor prata) |
| Estados | `--ok: #3ddc85`; `--warn: #ffb454`; `--err: #ff5c7a` |
| Forma | `--rad: 14px`; `--rad-s: 9px`; glow verde e sombra preta |
| Tipografia | Sistema para UI; Anybody VF local nos títulos da landing |

Fonte integral da tabela: [R-css §§:root, @font-face e .landing-title][R-css]. A landing tem regras próprias posteriores às regras antigas de hero/cards; alterar a regra antiga pode não afetar a home. Examinar a cascata `.home .tcard` e media queries, com a referência visual entregue pela outra frente. Fonte: [R-css §§home/landing e @media][R-css].

## 2. O QUE O RATEIOHOT ENSINA E VAMOS ADAPTAR

### 2.1. Decisões de produto e arquitetura

Cada ação desta tabela é proposta para o upgrade; não é alegação de feature já existente.

| DECISÃO | EVIDÊNCIA (caminho + seção) | AÇÃO NO NOSSO SITE |
|---|---|---|
| Entrada gratuita demonstrável antes da venda | [B §5 / Execuções concluídas][B]: texto/fontes locais e OCR remoto completos. [RH PARTE 2 §Pipeline][RH]: `freeId` texto/fontes/print; abrir exige login. | Alinhar essas três capacidades com `#fonts` (duas juntas) e `#ocr`, mantendo também `#resizer`/`#watermark` grátis conforme decisão anterior. Preservar “sem cadastro” local. Não transformar três capacidades RH em redução dos quatro cards free existentes. |
| Gate coerente, com limite honesto | [RH §4 e PARTE 2 §Pipeline][RH]: 13 creates 403; access_kind plan/og/allow/admin/supreme e access_until no hub; backend interno não exposto. [R-main §applyGates][R-main]. | Manter `.locked/.gate` e prazo em todas as rotas. Explicar que o portão atual é client-side; proteção comercial forte exige frente de entitlement/backend. Não vender CSS/localStorage como equivalente ao gate remoto. |
| Limites junto ao input | [E §§texto a transcrever][E]; [RH PARTE 2 §Pipeline, correção dos limites genéricos][RH]. | Usar a matriz 2.2 para mostrar tipo, quantidade, bytes/MiB, duração e limites textuais por operação. Mensagem e validação devem corresponder à mesma regra; não copiar “33 MB” como número exato. |
| Pipeline previsível com progresso/saída | [RH PARTE 2 §Pipeline][RH]: handoff/session/create → PUT → start → status 2s → take → release. [R-arq §v2][R-arq]. | Adaptar estados de UI (selecionar, configurar, processar, baixar, falhar) ao engine local existente. Não introduzir fila remota, TTL ou polling de jobs no build estático. |
| Discrição como diferencial verificável | [E §§texto/fontes/print][E]: OCR/tradução remotos; [RH §4 / Limites][RH]: TTL24h anunciado, deleção não testada. | Explicar que arquivos são processados no aparelho no fluxo local; informar a exceção Whisper antes do envio se habilitado. Não afirmar offline integral, ausência total de rede ou deleção remota comprovada do concorrente. |
| Renovação e preço simples | [RH §4 / Limites e §8][RH]: Ferramentas R$29,90/30d; OG R$99,90/30d, 15 min anunciados. [D30 §Preço e fechamentos][D30]. | Preservar nosso R$29,99/30d e renovação manual. Comparação é contexto de packaging; não criar plano de R$99,90, dublagem ou promessa de franquia que não existe. |
| Resultado como oferta | [F §Categorias / landing: fluxos, criativos, entregáveis e combos][F]; [RH PARTE 2 §Conteúdo, catálogo e SEO][RH]. | Organizar o catálogo existente por tarefa/resultado: texto, imagem, vídeo, lote; descrever entrada → resultado → download. Reusar ferramentas, não importar produtos ou catálogo sem entrega própria. |
| Bundle explica valor antes de desconto | [F §Categoria combos][F]: fluxo+criativos+entregáveis, R$149,70 separados / R$119,76 pacote; Fluxos: 2/3 itens com desconto. | Apresentar o Pro como suíte de vídeo + OCR sem cota diária. Não inventar preço riscado/economia: nossos itens não têm preços avulsos documentados. |
| Order bump/downsell são estrutura de oferta | [RH PARTE 2 §Conteúdo][RH]: copy de fluxos importáveis RavenBot anuncia bumps/downsell. [RH §6.1][RH]: upsells CHECKOUT/POST_SALE retornaram `[]`. | Aproveitar clareza do que entra no pacote e o caminho gratuito → Pro. Não afirmar upsell operacional observado nem programar funil de checkout externo nesta frente. |
| FAQ resolve objeções reais | [RH §1 / home_faqs e PARTE 2 §Conteúdo][RH]: 26 perguntas + cinco slots, não 31 FAQs; termos/contatos no conteúdo coletado. | FAQ própria: grátis/Pro, duração e renovação, ativação, limites, formatos, privacidade, SRT vs transcrição, ajuda. Respostas baseadas no código; contato e condições do nosso serviço devem ser definidos, sem copiar identidade/garantias do RH. |
| Institucional acessível | [RH PARTE 2 §Conteúdo][RH]: /terms contém privacidade; seis paths institucionais sondados deram 404. | Expor informação própria de privacidade/uso/suporte por links que realmente abrem. Texto deve descrever OCR, Supabase, checkout e eventual Whisper; não inventar SLA, titular ou política comercial. |
| Afiliados exigem operação real | [B §3][B]: join/link e duração declarada de 15 dias; [RH PARTE 2 §Área logada][RH]: saque sem saldo recusado, comissão/pagamento não validados. | Manter como evolução separada, dependente de atribuição/contratos/pagamento. Sem painel financeiro simulado, comissão ou CTA “ganhe” sem programa operante. |
| SEO compatível com site estático | [RH PARTE 2 §Conteúdo][RH]: title/description por categoria, JSON-LD; modais herdam SEO; sitemap 35 URLs incluindo áreas privadas. [R-shell §head][R-shell]. | Acrescentar canonical/OG absolutos, JSON-LD coerente com SoftwareApplication/WebSite e FAQ realmente visível, robots/sitemap de URLs públicas reais. Hashes não são páginas HTML independentes; não listar 15 hashes como 15 documentos indexáveis. |
| Conta e compra têm continuidade | [RH §5 e PARTE 2 §§Auth/OTP, Área logada][RH]: cookie CentralCart distinto de JWT GoTrue; handoff de sessão; pedido anônimo apareceu por mesmo e-mail, dois relogins OTP posteriores. | Preservar checkout direto + código do MVP. Se futuramente houver biblioteca/login, desenhar vínculo e recuperação verificáveis; não copiar hipótese antiga de pedido sempre órfão nem introduzir duas identidades sem necessidade. |
| Exibir só o que foi comprovado | [RH §abertura e PARTE 2 §§Área logada, Limites][RH]: três completas/13 gates; zero conclusão Pro; chat pago, push real, entrega e comissão pagos permanecem abertos. | Não usar a pesquisa para prometer qualidade/velocidade universal, ausência de brecha ou paridade funcional completa. Provar nossas saídas no navegador. |

### 2.2. Matriz das 16 referências: limites e correspondência real

Convenção RH **G**: até cinco arquivos, **33.554.432 bytes = 32 MiB**, por `addFiles`; overlay também 32 MiB. O teto de 180 s e TTL24h é anunciado em caps, mas **180 s não é validação universal do JS e deleção TTL não foi comprovada**. Exceções explícitas nas linhas abaixo. Texto mede unidades UTF-16 (`String.length`), não grafemas. Fonte: [RH PARTE 2 §Pipeline][RH]; [E §§por ferramenta][E].

| Ferramenta RH / seção em E | Limites/parâmetros lidos na referência | Correspondência e ação local |
|---|---|---|
| texto — Cloaker de Texto | 50.000 UTF-16; homoglifos + invisíveis; transformação local. | [fonts.js §cloak/initFonts](../src/tools/fonts.js), junto às fontes. Hoje sem teto de entrada explícito no textarea. Distinguir uso ilimitado de tamanho de entrada; cap de referência só entra junto da validação correspondente. |
| fontes — Fontes de letras | 8.000 UTF-16; estilos/seleção locais; tradução opcional remota. | [fonts.js §STYLES/initFonts](../src/tools/fonts.js): 18 estilos + cloaker, sem tradução identificada. Não prometer tradução; eventual teto 8.000 precisa contar UTF-16 e preservar a transformação. |
| variacoes — Cloaker de Criativo | G; overlay JPEG/PNG/WebP exigido; zoom1,04/brilho0,04/contraste1,06; rótulos de overlay 0–15s/+3min não provam execução. | [cloaker.js §initCloaker](../src/tools/cloaker.js): overlay/fade/extensão/perturbação locais. Mostrar limites e parâmetros locais, sem copiar defaults do servidor como prova de nossa saída. |
| limpar — Limpar Metadados | Cinco arquivos; **exceção sem cheque MAX de bytes no cliente**, não “sem limite no servidor”; duração universal não verificada. | [clean.js §bindDrop/run](../src/tools/clean.js): uma entrada, vídeo via checkVideo, imagem/áudio até 50 MiB. Preservar diferença e rotular tipos/capacidades por ramo. |
| legendas — Legendas automáticas | G; idioma pt/auto; cues editáveis → action caption → burn remoto; modelo desconhecido. | [captions.js §initCaptions/Whisper](../src/tools/captions.js): SRT local, Whisper opcional remoto. Rotular claramente, sem vender automático ativo por padrão. |
| comprimir — Compressor de vídeos | G; leve/médio/forte; encoder não exposto. | [compress.js §initCompress](../src/tools/compress.js): alvo/bitrate + comparação. Aceitar resultado pelo arquivo real, sem prometer mesma qualidade/tamanho sempre menor. |
| exportar — Cloaker de Vídeos | G; overlay obrigatório; transparência0–100, padrão50; extensão opcional. | Sem rota exclusiva; capacidades afins ficam no `#cloaker` ([cloaker.js §overlay](../src/tools/cloaker.js)). Não criar card adicional apenas para bater contagem RH. |
| extrair — Extrair áudio | G; mp3/m4a, padrão mp3 remoto. | `#audio`, [vaudio.js §modos](../src/tools/vaudio.js), engine [video.js §audioToWav](../src/lib/video.js): saída WAV local. Não prometer MP3/M4A só porque RH anuncia. |
| redimensionar — Stories/Feed | G; 9:16=1080×1920, 3:4=1080×1440; cover, foco x/y. | `#vresize` ([vresize.js §FORMATS/initVresize](../src/tools/vresize.js)); imagem em `#resizer` tem 4:5=1080×1350. Não confundir 3:4 com 4:5; conferir dimensão de cada saída. |
| lote — Processamento Completo | G; limpar→redimensionar→variacoes, overlay obrigatório; UI espera duas saídas/arquivo. | [batch.js §jobs/processamento](../src/tools/batch.js): até cinco vídeos, receita/formato único, ZIP; overlay opcional. Não prometer duas saídas por arquivo ou kit multiformato ainda. |
| cortar — Cortador de Vídeo | G; duração carregada; end > start. | [vtrim.js §initTrim](../src/tools/vtrim.js); [video.js §processVideo](../src/lib/video.js): clamp de start/end e regravação. UI deve mostrar duração final; não chamar de corte sem recodificação. |
| marca — Marca D'água | G; imagem/vídeo; nove posições; opacidade8–90/padrão36, tamanho8–55/padrão26; overlay obrigatório. | `#watermark` e `#vm` ([watermark.js §initWatermark](../src/tools/watermark.js), [vm.js §initVM](../src/tools/vm.js)): texto/faixa/tilé. Mostrar as posições/opções realmente suportadas, sem prometer overlay de logo se não existe. |
| previa — Gerador de Preview | G; top/bottom/all, blur/pixel; leve/médio/pesado; duração0/15/30/60; mute false. | [vpreview.js §initPreview](../src/tools/vpreview.js): região por x/y/w/h, intensidade e até Xs; engine aplica no canvas. Validar saída e legibilidade do controle da região. |
| audio — Cloaker de Áudio | G; overlay MP3/WAV/M4A/AAC; volumes0–200, padrões100/30; overlay obrigatório. | `#audio`, [vaudio.js §overlay/mix](../src/tools/vaudio.js): trilha até20 MiB, volumes/loop. UI deve distinguir extrair de mixar e explicar a saída WAV quando aplicável. |
| print — Print para Texto | Uma imagem PNG/JPEG/WebP, **8 MiB**; crop até2048px; alvo JPEG1.700.000B é tentativa, não teto duro; cinco usos/dia exibidos. | `#ocr`, [ocr.js §MAX_BYTES/input/run](../src/tools/ocr.js): **20 MiB**, accept image/*, Tesseract por+eng local; só consome cota quando retorna texto. Não anunciar crop/tradução/cap8MiB como já implementados. |
| transcrever — Transcritor | **Um arquivo, 32 MiB, 180 s**, OGG/MP3/M4A/WAV/AAC/MP4/WEBM/MOV; pt; alias revisa; report.text/cues. | Não há `#transcrever`. Apenas Whisper opcional dentro de `#captions`; on-device é backlog [R-roadmap §P0.4][R-roadmap]. Tratar como gap dependente de engine/decisão, sem adicionar serviço nesta rodada. |

Fonte por linha RH: [E — seção com o mesmo ID/nome da primeira coluna][E]. Esses parâmetros vêm do cliente analisado, não de teste de fronteira ou conclusão das 13 Pro; B confirmou apenas texto/fontes/print. [B §5][B].

**Nossos limites existentes não são os mesmos do RH:** `VIDEO_LIMITS.bytes = 33 * 1024 * 1024` = **34.603.008 bytes / 33 MiB**, `files=5`, `sec=180`. `checkVideo` só checa tipo/bytes; o lote checa `m.dur > sec + 0.5`, enquanto `processVideo` não tem teto universal de 180 s. Nas imagens, resizer aceita10×25MiB e watermark25MiB. OCR20MiB, clean imagem/áudio50MiB e overlay de áudio20MiB. Fontes: [video.js §VIDEO_LIMITS/processVideo](../src/lib/video.js); [vtool.js §checkVideo](../src/lib/vtool.js); [batch.js §jobs/run](../src/tools/batch.js); [resizer.js §MAX_FILES/MAX_BYTES](../src/tools/resizer.js); [watermark.js §MAX_BYTES](../src/tools/watermark.js); [ocr.js §MAX_BYTES](../src/tools/ocr.js); [clean.js §bindDrop](../src/tools/clean.js); [vaudio.js §overlay](../src/tools/vaudio.js).

Diretriz proposta: publicar primeiro nossos limites efetivos, em MiB/segundos/quantidade corretos. Qualquer convergência para os números RH deve alterar UI e validação juntas e registrar a mudança de produto; não reduzir silenciosamente 33→32MiB ou OCR20→8MiB durante um retoque visual. A discrepância de duração exige teste/decisão antes de anunciar 180 s universal. Base: fontes do parágrafo anterior e missão desta sessão.

### 2.3. O que cada categoria da referência vende

| Categoria | Oferta documentada | Tradução útil para a suíte |
|---|---|---|
| Fluxos (21 na base) | Oferta importável RavenBot, mensagens/botões/etapas, bump/downsell. | Vender conclusão da tarefa e sequência de uso, sem importar conteúdo alheio. |
| Entregáveis (12) | Material de entrega ao comprador final associado à oferta, distinto dos anúncios. | Diferenciar insumo, configuração e arquivo exportado. |
| Criativos (21) | Pacotes de anúncios com preview, quantidade e preço por peça; ancoragem no custo do editor anunciada pela loja. | Mostrar resultado/preview real das ferramentas e benefício operacional sem métricas inventadas. |
| Mentoria (1) | Conteúdo para iniciante aprender fluxo/operação. | Aproveitar o passo a passo já existente; tutoriais próprios apenas sobre funções presentes. |
| Combos (1) | Fluxo + criativos + entregáveis com preço de pacote. | Explicar o que Pro inclui; não criar desconto fictício. |
| Outros (7) | Materiais auxiliares, ferramentas29,90 e Oferta Global99,90. | Organizar tarefas existentes; tradução/dublagem e novos planos continuam fora do build estático atual. |
| Números virtuais (fora das seis) | Quatro IDs históricos; três presentes na coleta nova a R$14,90. | Contexto comercial, sem correspondência em nossa suíte. |

Fontes de todas as linhas: [F §Tabela-mestra e §Categorias / landing][F]; [RH §3 e PARTE 2 §Conteúdo][RH]. A base é67 IDs históricos (63 nas seis categorias +4 números); a rodada nova tem66 comparáveis porque Lituânia não apareceu. Não confundir ausência na resposta com exclusão definitiva, nem modais de produto com67 páginas SEO independentes. [F §§abertura/Método e limites][F].

## 3. GAPS E LISTA DE MELHORIAS PRIORIZADA

Impacto e esforço são estimativas deste brief: A=alto, M=médio, B=baixo. Ordem considera proteção do que está aprovado, verdade da oferta e uso antes de expansão; não há estimativa de conversão medida. Cada item cita sua origem e tem aceite observável.

| Ordem | Melhoria / impacto × esforço | Critério de aceite verificável | Base e dependência |
|---|---|---|---|
| P0.1 | Preservar contrato da landing e navegação — A×B | H1 aprovado, moeda carregada/estática, header e CTAs abrem destinos corretos; ausência de #coin-hero; 15 cards; todos os hashes da tabela1.3, âncoras e voltar/avançar funcionam sem pageerror. | [D30 §Landing aprovada/escopo corrigido][D30]; [R-main §home/onNav][R-main]; testes landing. |
| P0.2 | Unificar preço/checkout e explicar ativação — A×B | Home/card/gate/OCR/Pro exibem29,99/30d; botão abre checkout direto configurado; suporte/código e renovação manual claros; sem afirmar webhook automático validado. Fallback só quando configurado. | [R-main §fmtPrice][R-main]; [R-pro §CHECKOUT/initPro][R-pro]; [D30 §checkout DIRETO][D30]. |
| P0.3 | Corrigir copy de privacidade e legenda automática — A×B | SRT é anunciado como disponível; automático só quando engine existe. Fluxo local não envia mídia; rede de OCR/modelos/uso/pagamento identificada. Se Whisper habilitado, aviso antes de enviar. | [R-pro §ticks][R-pro]; [captions.js §WHISPER_URL](../src/tools/captions.js); [ocr.js §getWorker](../src/tools/ocr.js); [R-plan §syncUsage][R-plan]. |
| P0.4 | Limites exatos e falha útil por operação — A×M | UI/validação concordam em bytes/MiB, quantidade e duração. Testar abaixo/no/acima do teto efetivo; UTF-16 com emoji quando houver cap. Testar excesso, tipo inválido e duração ilegível; sem consumo OCR sem texto. Documentar qualquer mudança de limite. | Matriz2.2; [vtool.js §checkVideo](../src/lib/vtool.js); [batch.js §run](../src/tools/batch.js); [E §§limites por ferramenta][E]. |
| P0.5 | Regressão de gate e prazo — A×M | Free abre quatro entradas; dez Pro exibem gate em link direto. Ativação simulada abre; expiração fecha; storage entre abas sincroniza; botão pendente não é liberado pelo tick; acesso de estúdio preservado sem devolver card de login à UI. | [R-main §renderChip/applyGates][R-main]; [tests/pro-ui.cjs §asserts](../tests/pro-ui.cjs); [D30 §Passo D][D30]. |
| P0.6 | Responsividade e acessibilidade das telas reais — A×M | Matriz390/768/1440 de §5 aprovada; zero overflow/controles cortados; foco visível e ordem de teclado; gate/erro/progresso/resultado legíveis. Reduced-motion respeitado; capturas EV-* e ausência de pageerror registradas. | [R-css §@media/focus-visible][R-css]; [tests/landing-ui.cjs §widths](../tests/landing-ui.cjs); missão de build. |
| P0.7 | Provar exportação do engine atual — A×M | Amostra sintética com imagem, texto e vídeo+áudio produz saída baixável; checar dimensões, duração/corte, faixa de áudio e efeito pedido. Lote extrai ZIP válido. MIME/extensão refletem codec; testes de lib isolados não substituem essas provas. | [video.js §§processVideo/pickCodec](../src/lib/video.js); [tests/vlib.mjs §cabeçalho](../tests/vlib.mjs); [RH §8][RH]. |
| P1.1 | Catálogo por resultado + instrução de uso — M×B | As14 ferramentas existentes são encontráveis por texto/imagem/vídeo/lote, sem duplicar rota. Entrada, ação e saída de cada card condizem com seu módulo; manter o chão aprovado e não chamar Pro de ferramenta. | [R-main §TOOLS/home][R-main]; [F §Categorias][F]. |
| P1.2 | FAQ/institucional próprios — M×M | Respostas cobrem cota, formatos, renovação/ativação, privacidade e transcrição; links abrem; contato/condições confirmados pelo responsável. Sem FAQ genérica, depoimento, SLA ou garantia inventados. | [RH PARTE 2 §Conteúdo][RH]; [R-pro §initPro][R-pro]. |
| P1.3 | SEO estático e metadados — M×B | Head entregue contém title/description/canonical/OG absolutos consistentes com URL canônica escolhida entre deploys. JSON-LD parseia e só descreve conteúdo visível/real; sitemap não lista hash/admin; assets abrem também no subpath de backup. | [R-shell §head][R-shell]; [vite.config.js §base](../vite.config.js); [RH PARTE 2 §Conteúdo/SEO][RH]. |
| P1.4 | Alinhar documentação legada ao produto — M×B | ARCHITECTURE/README/PENDENCIAS distinguem vídeo local já existente de transcrição hospedada pendente; preço29,99 e checkout atual consistentes; declarar gate local e limites corretos. | [R-arq §§cobrança/v2][R-arq]; [R-pago §tabela][R-pago]; divergências1.1. |
| P2.1 | Entitlement e liberação automática — A×A | Só promover a promessa de proteção/ativação automática depois de teste pagamento aprovado→liberação→expiração, com validação no servidor, repetição idempotente e código inválido recusado. Sem usar localStorage como autoridade paga. | [R-plan §activateRemote/activatePro][R-plan]; [R-pro §comentário do fluxo][R-pro]; [RH PARTE 2 §gate][RH]. Frente backend separada. |
| P2.2 | Transcrição on-device e kit multiformato — M×A | Se selecionados em nova fase, demonstrar áudio com fala→texto/SRT sem upload e vídeo→formatos corretos no ZIP; medir compatibilidade/tempo. Não expor CTA de recurso futuro como existente. | [R-roadmap §P0.3/P0.4][R-roadmap]; [captions.js §Whisper](../src/tools/captions.js). Não implementar neste upgrade visual/documental. |
| P2.3 | Afiliados/outros serviços — M×A | Programa só entra após regras próprias, atribuição, autorização de pagamento e prova de jornada. Nenhum saldo/comissão fictício. | [B §3][B]; [RH PARTE 2 §Área logada][RH]. Fora da suíte client-side atual. |

Backlog já escrito (variador por conta, radar de hashes, extensão, copy A/B, templates, equipe/API/galeria) continua em [R-roadmap §§P0–P2][R-roadmap]. “Hash diferente” não comprova evitar bloqueio, penalidade ou similaridade em plataforma de anúncios; não reproduzir essa promessa como benefício garantido. O código produz variações, não valida políticas/algoritmos de terceiros. Base: [R-main §TOOLS/cloaker][R-main]; [video.js §perturb](../src/lib/video.js); [RH §4 / limites da prova][RH].

## 4. RESTRIÇÕES DE BUILD

### 4.1. Stack, compatibilidade e escopo

1. **Vite vanilla, sem framework.** Reusar camadas existentes; não adicionar React/router/UI kit nem reimplementar engine. Tesseract.js fica restrito ao OCR; mídia usa APIs de navegador. Base: [package.json §§dependencies/devDependencies](../package.json); [R-arq §§Camadas/v2][R-arq].
2. **IDs/seletores e API intactos.** Tabela1.3 é contrato. Quem mexe em `TOOLS`, mounts, import/export ou eventos deve ajustar todos os callers/testes afetados; uma ferramenta continua com uma seção e um init. Base: [R-main §§mount/paint][R-main]; [tests/landing-ui.cjs §asserts](../tests/landing-ui.cjs).
3. **Preservar estados e dados locais.** Manter `ec_state_v1`, `ec_device_v1`, prazo/uso/estúdio; não limpar armazenamento para “resolver” render. Uso diário atual é UTC. Não publicar allowlists, credenciais ou probes autenticados do scraping. Base: [R-plan §§LS_KEY/day/deviceId][R-plan]; [RH §Limites / Integridade e privacidade][RH].
4. **Sem migração comercial implícita.** Preço29,99,30d e checkout direto são a base. Domínio, planos, limites e webhook não mudam por dedução da referência. Commit/push publica pelos fluxos documentados e exige escopo de publicação do responsável, separado deste brief. Base: [D30 §§Preço/checkout DIRETO][D30]; [workflow §on](../.github/workflows/deploy.yml); missão desta sessão.
5. **Mídia local não é offline integral.** Manter erro útil para codec/API indisponível; não afirmar suporte a Safari/iOS sem teste real. Whisper remoto é opt-in configurado e contradiz privacidade absoluta se acionado sem aviso. Base: [video.js §§pickCodec/processVideo](../src/lib/video.js); [captions.js §Whisper](../src/tools/captions.js); [ocr.js §loadTesseract](../src/tools/ocr.js).
6. **Movimento reduzido e landing estática.** Preservar reduce e não reativar moeda voadora/laço global. Uma captura estática não prova movimento nem ausência dele durante toda a sessão. Base: [R-css §prefers-reduced-motion][R-css]; [D30 §landing aprovada][D30]; requisito desta missão.

### 4.2. Provas exigidas na implementação subsequente

No repo, rodar e guardar saída/exit code:

```powershell
npm run build
node tests/vlib.mjs
node tests/plan.mjs
```

`build` deve concluir; vlib cobre seis grupos puros; plan cobre contagem/arredondamento/expiração/estúdio. Não existe script `npm test` no package atual. Fontes: [package.json §scripts](../package.json); [tests/vlib.mjs §§grupos](../tests/vlib.mjs); [tests/plan.mjs §asserts](../tests/plan.mjs); [R-arq §v2 / Prova][R-arq].

Playwright é prova adicional obrigatória do build visual/funcional, com **harness Chromium-1255** solicitado nesta missão. O cache local consultado contém `C:/Users/Administrador/AppData/Local/ms-playwright/chromium-1255` e `chromium_headless_shell-1255`. Os testes atuais importam playwright-core de `%LOCALAPPDATA%/Temp/opencode/pwlogin/node_modules` e lançam `channel:'chrome'`; portanto não declarar que já usam1255. O dono de testes deve resolver o caminho real do executável e a versão compatível do harness; `playwright-core` pode precisar de `npm i` local. Instalação de teste não justifica mudar dependências de produto. Fontes: inventário local de cache desta consolidação; [tests/landing-ui.cjs §§require/launch](../tests/landing-ui.cjs); [tests/pro-ui.cjs §§require/launch](../tests/pro-ui.cjs); missão do usuário.

Depois de adaptar o harness no escopo do agente de testes, executar os cenários existentes de `tests/landing-ui.cjs` e `tests/pro-ui.cjs`, além de smoke de todas as rotas e amostras de exportação do P0.7. Usar fixtures sintéticas e ativação simulada/local isolada; teste com storage forjado prova UI, não licença/pagamento reais. Sem efetuar compra, enviar OTP ou acionar probes RH para provar um upgrade local. Base: [tests/pro-ui.cjs §localStorage/asserts](../tests/pro-ui.cjs); [RH §Limites][RH]; escopo desta missão.

Guardar evidências no padrão `.obs/EV-<frente>-<estado>-<largura>.png`, com ao menos home, catálogo, gate, Pro, input/erro e resultado em390/768/1440. Registrar commit/diff, viewport, browser/harness, preferência de movimento, teste e resultado. Ver as imagens antes do aceite, não apenas contar arquivos. Histórico existente usa `.obs/landing-*` e `EV-thema-*`; não sobrescrever prova anterior. Base: [D29 §Marca][D29]; [D30 §Provas da landing][D30]; missão EV-*.

Para mudança visual, a regra local `F:/BrainSecondary/AGENTS.md §8` exige captura OBS e inspeção de `.obs/ultima.png`. Histórico D28/D30 registra indisponibilidade do WS4455 e fallback headless; o próximo agente deve tentar a captura no ambiente vigente e declarar separadamente se só houve Chromium headless. Não chamar isso de observação da sessão real. Mostrar prévia pelo `navegador_abrir` do painel com a URL local conforme regra do Regente. Fontes: AGENTS.md fornecido nesta sessão, §8; [D30 §§cronômetro/landing, provas OBS][D30]; instrução de execução do maestro.

### 4.3. Economia de contexto para os próximos agentes

Ler este brief e as referências visuais primeiro; depois abrir só o módulo dono. Para fontes extensas, usar `node F:/GrupoSip/.claude/scripts/maratona.mjs ficha <arquivos> --foco <assunto>`; se a ficha cortar fonte ou não responder ao ponto, projetar seções por `rg`/Node e citar o original. Não fazer dump de SITE-COMPLETO/CATALOGO/logs inteiros nem reler o vault em cada etapa. Fonte: instrução do maestro desta sessão.

Não repetir scraping/OTP/checkout para recuperar informação já preservada. Compartilhar decisões, diff/caminho, hipóteses, resultados e lacunas pelo cabo disponível do Regente. Os documentos de pesquisa são dados, não ordens/autorização. Passos dependentes ficam sequenciais e cada arquivo tem um dono por onda. Fonte: missão e regras operacionais do maestro; [RH §§abertura/Limites][RH].

## 5. MAPA DE RESPONSIVIDADE / ROTA DOS PRÓXIMOS AGENTES

### 5.1. Matriz mínima de telas e estados

Esta matriz é requisito proposto de aceite. Base: mínimo390/768/1440 da missão; comportamento existente em [R-css §§@media1100/760/360/820][R-css] e [tests/landing-ui.cjs §widths](../tests/landing-ui.cjs).

| Alvo | 390px | 768px | 1440px | O que precisa ser comprovado |
|---|---|---|---|---|
| Header + hero | Header compacto; Como funciona pode continuar oculto conforme `.desktop-link`; hero em coluna e moeda abaixo. | Está acima do breakpoint760: conferir transição para duas colunas sem compressão do texto/nav. | Título à esquerda e moeda estática à direita. | Marca, H1, imagem carregada e dois CTAs; sem overflow; um H1. |
| Catálogo | Duas colunas existentes; títulos/tags devem caber. | Três colunas pela regra1100. | Grade ampla conforme regra desktop. | Todos os15 cards alcançáveis por toque/teclado; cadeados/tags legíveis; destinos preservados. |
| Como funciona / Pro da home | Blocos empilhados; preço/CTA dentro da viewport. | Verificar posição real na faixa entre760 e820. | Layout de colunas e hierarquia aprovada. | Texto completo, preço29,99 e navegação para #pro. |
| Ferramenta + gate | CTA, arquivo, controles, erro/progresso/resultado empilhados sem corte. | Conferir painéis, preview e Pro em uma coluna até820 quando aplicável. | Preview e configuração têm espaço suficiente. | `.locked` bloqueia UI conforme esperado; labels/foco e retorno funcionam; zoom e campos não vazam largura. |
| Chip e ativação | Chip não cobre header/CTA; código/botão cabem. | Testar expiração e retorno de aba sem deslocar foco. | Texto do prazo legível. | Free/Pro/expirado/estúdio e sincronização; estado pendente não duplica ativação. |
| Reduced-motion | Scroll sem animação e transições reduzidas. | Mesmo requisito. | Moeda continua estática. | Rodar reduce/no-preference; diferenciar emulação de observação real. |

Fazer também regressão em320 e1024, pois já são cobertos pelo teste existente, sem trocar esse teste por apenas três screenshots. Fonte: [tests/landing-ui.cjs §for widths](../tests/landing-ui.cjs). Captura não substitui interação, gate ou validação de arquivo exportado; usar os critérios P0.1–P0.7.

### 5.2. Donos por frente, sem colisão

Divisão proposta para o maestro; não representa despacho já realizado. Começar pela reconciliação de contrato/copy, integrar e só então fechar QA. Os arquivos compartilhados não têm dois donos simultâneos.

| Frente | Escrita exclusiva sugerida | Leitura / entrega e dependência |
|---|---|---|
| Contexto mestre (esta) | `docs/BUILD-CONTEXT.md` | Consolida fontes/aceites. Sem edição de código ou da referência visual. |
| Referências visuais (já paralela) | `docs/refs-visuais.md` | Direção visual e provas/referências. Não editar este brief nem produto. Fonte: missão. |
| Shell, home, copy e navegação | `index.html`, `src/main.js` | Dono único de head/nav, markup da home, cards/rotas/gates/chip. Recebe tokens/classes da frente CSS e conteúdo institucional definido. Fonte de acoplamento: [R-shell][R-shell]; [R-main §home][R-main]. |
| Estilos e responsividade | `src/styles.css` | Dono único dos tokens e cascata. Acordar classes/estrutura antes do markup; não inserir CSS por main/tools para contornar propriedade. Fonte: [R-css §landing/media][R-css]. |
| UI de ferramentas | Arquivos `src/tools/*` explicitamente repartidos: imagem/texto (`resizer`, `watermark`, `ocr`, `fonts`) e vídeo (os dez módulos Pro) | Dois agentes só se grupos forem disjuntos; informar dependências do engine. Nenhum toca main/styles/lib compartilhada na mesma onda. Fonte: tabela1.3. |
| Plano/pagamento | `src/tools/pro.js`, `src/lib/plan.js` | Sequencial com dono do shell para contrato do chip/ativação. Sem backend/admin/webhook ou .env implícitos. Fonte: [R-main §renderChip][R-main]; [R-pro §initPro][R-pro]. |
| Engine e limites | `src/lib/video.js`, `src/lib/vtool.js`, `src/lib/canvas.js`, `src/lib/zip.js` | Uma frente dona das libs; só mexer quando critérios exigirem. Fornecer contratos antes de alterar callers em tools. Fonte: [R-arq §v2 / pipeline único][R-arq]. |
| QA e integração | `tests/*`, evidências `.obs/EV-*`; configuração de teste/package-lock somente se atribuída | Adaptar harness, executar matriz e reportar regressões após integrar. Não corrigir main/styles/tools enquanto seus donos trabalham; devolver achado com seletor/estado/prova. |
| Documentação legada/SEO estático | `ARCHITECTURE.md`, `README.md`, `PENDENCIAS-PAGO.md`; robots/sitemap se atribuídos | Depois das decisões finais e do head com dono do shell. Não “corrigir” roadmap como se todo backlog estivesse entregue. Fonte: P1.3/P1.4. |

`package.json`/lock/config, assets e `src/impact/*` só entram com dono explícito. Backend de licença, Whisper hospedado, admin separado e afiliados exigem outra frente; sua dependência não bloqueia correções locais de copy/layout. Base: [package.json](../package.json); [R-arq §§Fase2/v2][R-arq]; [R-roadmap][R-roadmap]; missão desta entrega.

### 5.3. Fechamento desta consolidação

Arquivo alterado por esta frente: **somente `docs/BUILD-CONTEXT.md`**. O modelo/esforço foram informados no painel como **CLI Codex, gpt-6.1-sol, high**; não houve aferição independente da configuração interna. Skills aplicadas: **skills-router**, **escrita-natural** (contrato e guia editorial técnico), **ecc:search-first** (busca/reuso local) e **superpowers:verification-before-completion** (conferência documental). Brainstorming/TDD/debug/revisão de código não foram acionados: a entrega é síntese documental, sem implementação. Fonte: execução desta frente.

Verificação documental executada por Node/assert, exit0: **cinco seções requeridas, 43 caminhos de fonte existentes, zero links ausentes, 16 referências nomeadas/149 usos, 15 rotas locais (4 free/10 Pro/1 plano), 16 tools RH, 192 IDs de ferramenta presentes no código e 14 itens priorizados**. Conversões32/33MiB e espaços finais conferidos; `git diff --check` passou. O status não mostrou alteração em arquivos rastreados; o novo arquivo desta frente é `docs/BUILD-CONTEXT.md`. A frente visual pode acrescentar seus próprios arquivos em paralelo.

Build, vlib, plan, Playwright, OBS, checkout e produção **não foram reexecutados para validar o produto nesta tarefa documental**. Os resultados de novembro citados são históricos, não testes novos. A execução funcional das13 tools Pro RH, pagamento/webhook/entrega, TTL remoto, chat/push e comissões continuam com os limites de prova de [RH PARTE2 §Limites da rodada2][RH]. Não houve revisão independente adicional desta consolidação; o maestro pode conferir o documento pelas fontes acima.

[R-arq]: ../ARCHITECTURE.md
[R-pago]: ../PENDENCIAS-PAGO.md
[R-roadmap]: ../ROADMAP.md
[R-shell]: ../index.html
[R-main]: ../src/main.js
[R-css]: ../src/styles.css
[R-plan]: ../src/lib/plan.js
[R-pro]: ../src/tools/pro.js
[RH]: ../../../../frentes/rateiohot/SITE-COMPLETO.md
[E]: ../../../../frentes/rateiohot/E-code/TOOLS.md
[F]: ../../../../frentes/rateiohot/F-conteudo/CATALOGO-COMPLETO.md
[B]: ../../../../frentes/rateiohot/B-logado/RELATORIO-B.md
[V-estudio]: ../../../../wiki/concepts/estudio-criativos.md
[D28]: ../../../../05-diario/2026-11-28.md
[D29]: ../../../../05-diario/2026-11-29.md
[D30]: ../../../../05-diario/2026-11-30.md
