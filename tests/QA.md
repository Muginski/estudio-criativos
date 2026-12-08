# QA de integração — Estúdio de Criativos — 08/12/2026

**Atualização após correções:** os quatro achados passaram no reteste (**1381/1381**, exit 0). A reprovação abaixo é o registro histórico da rodada anterior. Ver [Reteste](#reteste--onda-única-de-correções) e [.obs/ENTREGA-fix.md](../.obs/ENTREGA-fix.md).

**Veredito: REPROVADO para o aceite integral.** Rodada final: **920/1009 checks**, com **4 achados distintos: 0 P0, 2 P1 e 2 P2**. Os 89 checks vermelhos são repetições dos mesmos defeitos em larguras/controles diferentes, não 89 bugs. Nenhuma correção de produto foi aplicada.

Repositório: `F:/BrainSecondary/02-projetos/repos/estudio-criativos`. Base Git `ff10b8152fdeb68ed32febaa9234ffeaf499adfb` **mais as alterações locais entregues por shell/tools**; não é validação da base Git isolada. Contrato: [BUILD-CONTEXT §§1.3, 3, 4.2 e 5.1](../docs/BUILD-CONTEXT.md). Modelo/esforço informados pelo painel: **CLI Codex, gpt-6.1-sol, high**; não aferidos por introspecção.

## Ambiente, escopo e método

- Windows; `playwright-core 1.65.2`; Chromium-1255 headless, `C:/Users/Administrador/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe`. É navegador diagnóstico isolado com toque emulado, não aparelho móvel real.
- Matriz: **320, 390, 768, 1024 e 1440 × 900 px**. O harness legado também verifica a home nas cinco larguras com altura 844 px e Pro em 390×844.
- Build real servido localmente na porta 5204, inclusive `/estudio-criativos/`. Vite isolado com `envFile:false` nas portas 5205/5206/5209 para RPC simulado, preço alternativo e Pix opcional. As portas de teste são encerradas pelo runner.
- RPC de ativação interceptado no navegador com endpoint fictício `https://qa.invalid`; relógio/localStorage simulados em contexto limpo. Não houve login real, ativação remota, compra, OTP ou pagamento. O payload Pix de prova usa `qa@example.test` e não foi pago.
- Leitura/reuso das evidências das frentes anteriores: [shell](../.obs/ENTREGA-shell.md), [tools](../.obs/RESUMO-PROVAS.md). P0.4/P0.7 têm provas de limites/exportação da frente tools; essas exportações não foram reexecutadas por esta frente de integração.
- `npm i --no-save --package-lock=false playwright-core` concluiu. `package.json` e `package-lock.json` não têm diff. A instalação alterou somente a árvore local de dependências; não foi criada dependência de produto.
- Posse respeitada: somente `tests/*` e capturas `.obs/EV-qa-*`. Nenhum commit, push, deploy ou edição de `src`, `index.html`, config ou docs de produto.

## Comandos e provas numéricas

| Comando / grupo | Resultado | Registro |
|---|---|---|
| `npm run build` | **exit 0**, Vite, 24 módulos | [qa-prerequisites.log](qa-prerequisites.log) |
| `node tests/vlib.mjs` | **exit 0**, 6 grupos | [qa-prerequisites.log](qa-prerequisites.log) |
| `node tests/plan.mjs` | **exit 0**, contagem/arredondamento/vencimento/estúdio | [qa-prerequisites.log](qa-prerequisites.log) |
| `landing-ui.cjs`, pelo runner | **exit 0**, asserts anteriores preservados | [log](qa-landing-ui.log) |
| `pro-ui.cjs`, pelo runner | **exit 0**, asserts anteriores preservados | [log](qa-pro-ui.log) |
| `qa-integration.cjs`, pelo runner | **exit 1**, 920/1009; falhas de produto abaixo | [log](qa-qa-integration.log), [JSON completo](qa-results.json) |
| `node tests/qa-run.mjs` | **exit 1** coerente com os achados | [saída consolidada](qa-run-console.log), [exit codes](qa-command-results.json) |
| `git diff --check -- tests` | **exit 0** | conferido na entrega |
| Captura OBS | **exit 1**, conexão recusada em localhost:4455 | [qa-obs.log](qa-obs.log) |

A saída PowerShell de build contém o invólucro `NativeCommandError` ao redirecionar avisos do npm para stderr; o processo de build concluiu e o `$LASTEXITCODE` gravado é 0. Não tratar esse invólucro como falha do build.

### Cobertura final

- **75/75 rotas diretas:** quinze hashes × cinco larguras. **0 pageerror e 0 console error** na matriz; erro por rota registrado no JSON, não inferido de screenshot.
- **143/145 medidas sem overflow.** As duas violações são `compress` e `vresize` desbloqueados em 320 px. Home, catálogo, quatro free, dez gates, Pro, FAQ/footer e demais ferramentas desbloqueadas passaram nas medidas restantes.
- **4 free e 10 Pro** conferidas em cada largura: free sem login/gate; Pro com `.locked` e CTA `#pro`; estado simulado remove gate e cadeados, remoção de estado restaura dez cadeados. A validade do teste é de UI local.
- Harness Pro verde para ativação **pendente após tick de 1,2 s**, resposta simulada, contagem, expiração na fronteira, renovação, eventos `storage` reais entre duas páginas do mesmo contexto, remoção do storage e estúdio com prazo vencido. Não prova entitlement de servidor.
- **15 cards alcançados por Tab em cada largura**; foco visível, Enter abre OCR e tap abre resizer. Toque por hit-test nos 15 cards; OCR abre file chooser por tap. Upload por teclado falha conforme QA-01.
- Desktop 1024/1440: hover de 60 ms não abre; após mais 150 ms abre; saída fecha após 300 ms; ArrowDown foca primeiro link; Escape fecha/restaura trigger; Tab percorre as 14 ferramentas na ordem dos grupos; Enter navega; `aria-current=page` confere.
- Mobile 320/390/768: diálogo modal, bloqueio de scroll de fundo, disclosure, accordion com só um grupo aberto, foco contido no ciclo de Tab, Escape em dois níveis, restauração ao botão Menu, toque/Enter navegam e fecham. Item ativo marcado. Drawer observado deslizando no modo normal, com transform intermediário, e estático em reduce. Na imagem 390×900 o CTA Plano Pro do painel permanece visível; o chip não sobrepõe os controles do diálogo nativo.
- `pushState` pelo app, `hashchange` por atribuição de hash, back/forward por `popstate`, duas âncoras de volta da ferramenta e hash desconhecido→home passaram nas cinco larguras.
- **45/45 aberturas de FAQ por teclado** (9×5). **14 links** encontrados no footer/FAQ: âncoras e rotas resolvem; os dois links externos encontrados apontam ao checkout documentado e responderam HTTP 200 por GET. Não houve compra. FAQ não tem links internos adicionais nos parágrafos desta versão.
- Dois JSON-LD parseiam com `JSON.parse`: `SoftwareApplication` e `FAQPage`; nove perguntas/respostas coincidem com o DOM. Canonical/OG absolutos apontam ao Vercel documentado; `robots.txt` e `sitemap.xml` servem HTTP 200 localmente e publicam somente a home pública, sem admin/hashes.
- `/estudio-criativos/assets/moeda-neon.webp` carregou no servidor estático com subpath simulado. Isso não atesta um deploy novo no GitHub Pages.
- Emulação `reduce`/`no-preference` nas larguras 390/1440: moeda sem mudança de transform/posição em 650 ms e `animation-name:none` nos dois modos. Reduce sem animação em execução após navegar ao FAQ; drawer sem animação. Normal: drawer medido de translateX 390 px até identidade, em amostras de 60 ms. Preferência real do SO não inferida.

## Achados para os donos

### QA-01 — P1 — Seleção de arquivos indisponível pelo teclado

**Dono sugerido: tools.** Impacto: usuário que depende de teclado consegue entrar na ferramenta, mas não selecionar o arquivo para começar. Reproduzido nas cinco larguras.

**Seletores confirmados:** `#oc-drop`, `#rz-drop`, `#wm-drop`, `#cl-drop`, `#cl-imgdrop`, `#cn-drop`, `#cp-drop`, `#cc-drop`, `#au-vdrop`, `#au-odrop`, `#vr-drop`, `#tr-drop`, `#vm-drop`, `#pv-drop`, `#bt-drop`.

**Reprodução:** abrir `/#ocr` em contexto limpo; pressionar Tab desde o início. O foco passa pelo skip link, marca, menu/nav e botão de retorno; não chega em `#oc-drop`. O `#oc-input` está `hidden`; o contêiner é `div`, `tabIndex=-1`, sem papel de botão nem evento de teclado. O tap no mesmo contêiner abre o file chooser. Nos módulos Pro, ativar o estado local de prova antes da mesma verificação.

**Esperado:** seleção de arquivo por Tab + Enter/Espaço, com nome e foco visíveis. **Observado:** somente clique/toque ou arrastar permite iniciar. Os quinze contêineres visíveis de arquivo falharam em cinco larguras (**75 checks**), além de cinco percursos efetivos de Tab no OCR. Controles nativos visíveis restantes passaram na checagem de tabulação.

**Provas:** [OCR 390](../.obs/EV-qa-ocr-390.png), [OCR 1440](../.obs/EV-qa-ocr-1440.png), `keyboard` e checks `upload keyboard ...`/`tab reaches OCR ...` no [qa-results.json](qa-results.json). Leitura da causa: handlers de clique locais em OCR/imagens e `bindDrop` em `src/lib/vtool.js`. As imagens mostram o alvo; a prova da ausência no teclado está no trace JSON.

### QA-02 — P1 — Selects do Pro estouram a largura em 320 px

**Dono sugerido: shell**, com tools como apoio para opções dos selects. Impacto: campos e texto de opções ficam cortados e a página passa a rolar na horizontal. Afeta Pro desbloqueado; gate fechado mascara o defeito.

**Seletores:** `#sec-compress #cc-tgt`, `#sec-vresize #vr-fmt`, pais `label.fld.grow`.

**Reprodução:** viewport 320×900; executar a simulação abaixo; abrir `#compress` e depois `#vresize`; medir `document.documentElement.scrollWidth` e `innerWidth`.

```js
localStorage.setItem('ec_state_v1', JSON.stringify({
  pro: { active: true, until: Date.now() + 60000 },
  usage: { date: '', prints: 0 }
}));
window.__ecRenderChip();
location.hash = 'compress'; // depois 'vresize'
```

**Esperado:** scrollWidth ≤ 320 e selects dentro do painel. **Observado:** compress **364 px** (+44); vresize **387 px** (+67). `#cc-tgt` começa em x30 e termina em x364; `#vr-fmt` termina em x387. Pais têm larguras intrínsecas 334/357 px. Nas larguras 390/768/1024/1440, esses estados passaram.

**Provas:** [compress 320](../.obs/EV-qa-overflow-compress-unlocked-320.png), [vresize 320](../.obs/EV-qa-overflow-vresize-unlocked-320.png), objetos `measures[].overflow` no [JSON](qa-results.json). Não corrigido por esta frente.

### QA-03 — P2 — WhatsApp prometido sem canal confirmado

**Dono sugerido: tools**, dependente do dono humano para informar canal oficial. Divergência solicitada expressamente: somente relato.

**Seletores:** `#sec-pro .ticks li:last-child` e segundo item de `#sec-pro .steps` (aprox. `src/tools/pro.js:59` e os dois ramos de pagamento).

**Reprodução:** abrir `#pro`; ler “Suporte direto pelo WhatsApp” e “apoio: WhatsApp do suporte”; procurar link `a[href*="wa.me"]` ou `a[href*="whatsapp.com"]` no documento. Repetir com Pix opcional configurado.

**Esperado:** promessa acompanhada de destino oficial verificável ou copy compatível com a informação disponível. **Observado:** **zero links WhatsApp** nos três cenários (default, override, Pix). Footer/FAQ dizem que os canais oficiais ainda não foram informados e remetem ao atendimento da compra. A presença de WhatsApp dentro do checkout não foi verificada; HTTP 200 do checkout não confirma canal.

**Provas:** [default](../.obs/EV-qa-price-default-1440.png), [Pix](../.obs/EV-qa-price-pix-1440.png), [FAQ](../.obs/EV-qa-faq-390.png), `measures[].price` no [JSON](qa-results.json). Não foi inventado telefone nem handle.

### QA-04 — P2 — VITE_PRECO_PRO altera Pro/Pix, mas shell e SEO conservam 29,99

**Dono sugerido: shell**, coordenando tools e docs; ambos precisam usar a mesma decisão de preço. Divergência solicitada expressamente: somente relato. **Default vigente permanece coerente**; defeito condicionado a override.

**Seletores:** `.landing-price`, `.tcard[data-t="pro"]`, `.badge-pro`, `#pr-checkout`, `#pr-payload`, JSON-LD `SoftwareApplication.offers.price` e metas de descrição.

**Reprodução:** rodar o runner, que cria Vite isolado com `VITE_PRECO_PRO=37.50` definido em memória; comparar home/SEO com `#pro`. A porta 5209 também define chave Pix fictícia para medir o fallback, sem tocar em `.env`.

| Caminho | Home/shell | SEO Offer | Pro/CTA | Pix EMV |
|---|---|---|---|---|
| Default 5205 | 29,99 | 29.99 | 29,99 | não configurado |
| Override 5206 | **29,99** | **29.99** | **37,50** | não configurado |
| Override + Pix 5209 | **29,99** | **29.99** | **37,50** | campo 54 = **37.50** |

**Esperado:** mesma oferta em todos os caminhos, após decisão do dono. **Observado:** preço alternativo diverge R$7,51 do anunciado pela home/SEO. O teste mede a oferta renderizada e payload local; não mede o valor final do checkout externo nem valida cobrança real.

**Provas:** [default](../.obs/EV-qa-price-default-1440.png), [override](../.obs/EV-qa-price-override-1440.png), [Pix](../.obs/EV-qa-price-pix-1440.png), `measures[].price` no [JSON](qa-results.json). Variável não persistida em arquivo.

## Arquivos e evidências desta frente

Alterados: [landing-ui.cjs](landing-ui.cjs), [pro-ui.cjs](pro-ui.cjs). Novos harnesses: [browser.cjs](browser.cjs), [qa-run.mjs](qa-run.mjs), [qa-integration.cjs](qa-integration.cjs). Os asserts legados foram comparados com `git show HEAD:<arquivo>` e mantidos; só houve adaptação de navegador/URL, nome de prova, abertura do disclosure e captura adicional de console errors.

Registros: este [QA.md](QA.md), [JSON de resultado/medidas/teclado/links](qa-results.json), [exits](qa-command-results.json), [índice de PNGs](qa-evidence-index.json), [hashes dos fontes/config](qa-source-hashes.json), [pré-requisitos](qa-prerequisites.log), [landing](qa-landing-ui.log), [Pro](qa-pro-ui.log), [integração](qa-qa-integration.log), [saída completa](qa-run-console.log), [OBS](qa-obs.log).

**42 PNGs** `EV-qa-*` preservados, com caminhos individuais no índice JSON. Conjunto principal:

- `.obs/EV-qa-home-{390,768,1440}.png`
- `.obs/EV-qa-catalogo-{390,768,1440}.png`
- `.obs/EV-qa-ocr-{390,768,1440}.png`
- `.obs/EV-qa-gate-{390,768,1440}.png`
- `.obs/EV-qa-pro-{390,768,1440}.png`
- `.obs/EV-qa-unlocked-{390,768,1440}.png`
- `.obs/EV-qa-menu-mobile-{390,768}.png` e `.obs/EV-qa-menu-desktop-1440.png` (cada formato no breakpoint em que realmente existe).
- `.obs/EV-qa-faq-{390,768,1440}.png`
- `.obs/EV-qa-footer-{390,768,1440}.png`
- `.obs/EV-qa-reduced-{390,1440}.png` e `.obs/EV-qa-motion-default-{390,1440}.png`
- `.obs/EV-qa-pro-countdown-{390,1440}.png`, `EV-qa-landing-*`, preços e overflows acima.

**Inspeção visual realizada**, além de contar arquivos: home, catálogo, gate, Pro, FAQ, footer e reduce em 390/1440; menu mobile 390/desktop1440; ambos os overflows320. O movimento foi medido em amostras temporais; screenshot isolada não foi usada como prova de ausência de movimento.

OBS tentado com `F:/BrainSecondary/tools/.venv/Scripts/python.exe F:/BrainSecondary/tools/obs_capture.py --fonte estudio-criativos --saida <repo>/.obs/EV-qa-obs-1440.png`. Falhou por `ConnectionRefusedError` em 4455, sem PNG OBS. **Fallback: Playwright/Chromium headless**. Não é captura da sessão real. Prévia local aberta no painel do Regente em `http://127.0.0.1:5199/`, sem abrir janela externa automaticamente.

## Como reproduzir e retestar

Na raiz do repo:

```powershell
npm i --no-save --package-lock=false playwright-core
npm run build
node tests/vlib.mjs
node tests/plan.mjs
node tests/qa-run.mjs
```

O runner inicia os servidores locais necessários, executa os dois harnesses antigos e a integração, grava resultados e fecha as portas de teste. Enquanto os achados existirem, **exit 1 é o resultado esperado** da integração. Para repetir apenas essa parte: `node tests/qa-run.mjs qa-integration.cjs`. Os harnesses antigos isolados aceitam `QA_URL` (padrão 5199) e `QA_CHROMIUM` opcional; o cenário remoto pendente de Pro exige o servidor de RPC simulado do runner. As portas 5204/5205/5206/5209 precisam estar livres.

Após correção pelos donos: retestar QA-01 com Tab/Enter/Espaço em todos os uploads; QA-02 em 320 px com estado desbloqueado; QA-03 com destino oficial confirmado/copy alinhada; QA-04 com default e override/Pix. Depois conferir novamente os checks vermelhos e os efeitos dos arquivos alterados. Este relatório não autoriza commit, push ou publicação.

## Skills e limites

Aplicadas: **skills-router** (roteamento manual), **e2e-testing**, **interface-quality** (contrato e módulo de acessibilidade), **motion-completo** (verification), **superpowers:verification-before-completion**, **systematic-debugging** (diagnóstico do harness e das falhas), **ecc:search-first** (reuso dos harnesses/evidências locais), **Ponytail full**. Brainstorming/writing-plans/TDD foram consultadas: a missão já definiu contrato, posse e sequência; não houve redesign ou implementação de produto, nem ciclo RED/GREEN de correção a declarar. Skills QA com os nomes test-planning/risk-based-testing/etc. não estavam disponíveis no catálogo como arquivos próprios; usados como guia de cobertura, sem alegar leitura inexistente. Nenhum subagente novo; comunicação somente com o maestro pelo cabo autorizado. Não foram criadas notas/memória fora da posse desta frente.

Não conferidos: Safari, Firefox, iOS/Android real, leitor de tela, preferência real do SO, compra/licença/webhook reais, serviço Whisper real ou nova publicação. Exportações/limites detalhados pertencem às provas já entregues por tools e não foram reexecutados aqui. Risco remanescente: teclado bloqueia o início de uploads, 320 px corta dois selects e as duas divergências comerciais continuam abertas.

## Reteste — onda única de correções

08/12/2026. **APROVADO para QA-01/02/03/04 e alinhamento documental P1.4**, com limites de ambiente abaixo. Repositório inteiro assumido por um único implementador, sem paralelos ou commits. Base `ff10b8152fdeb68ed32febaa9234ffeaf499adfb` + entregas locais herdadas; não houve reversão dessas entregas.

- RED original reexecutado: **920/1009**, exit 1 ([log](../.obs/fix-original-red.log)). RED com checks ampliados: **989/1381**, exit 1 ([JSON](../.obs/fix-before-results.json), [log](../.obs/fix-before-console.log)).
- GREEN final: **1381/1381**, **zero runtime errors**, exit 0 ([JSON](../.obs/fix-after-results.json), [log](../.obs/fix-after-console.log)). Landing e Pro legados exit 0; [exits dos três harnesses](../.obs/fix-after-command-results.json).
- **75/75 rotas**, **145/145 medidas sem overflow**, **75/75 uploads por Tab**, nome/papel em **75/75**, **150/150 choosers por Enter/Espaço** (15 alvos × 5 larguras × 2 teclas). Foco visível verificado no percurso de Tab.

| Achado | Correção | Prova principal |
|---|---|---|
| QA-01 | `bindFileButton()` em vtool reutilizado por bindDrop e OCR/resizer/watermark; role button, tabIndex 0, aria-label; Enter/Espaço acionam o clique existente. Bloqueio busy do OCR e handlers de drag/drop preservados. | [antes OCR390](../.obs/EV-fix-QA-01-ocr-keyboard-before-390.png), [depois OCR390](../.obs/EV-fix-QA-01-ocr-keyboard-after-390.png), checks `upload chooser`, `upload Tab`, `upload name and role` no JSON. |
| QA-02 | Campos flex com min-width 0/max-width 100%; `.fld.grow` pode encolher, select limitado ao pai. | [compress320 depois](../.obs/EV-fix-QA-02-compress-unlocked-after-320.png), [vresize320 depois](../.obs/EV-fix-QA-02-vresize-unlocked-after-320.png). Ambos **scrollWidth=innerWidth=320**; antes 364/387. |
| QA-03 | `SUPPORT_WA` único em offer.js; sem canal, atendimento da compra/FAQ. Com `VITE_SUPORTE_WHATS`, botão wa.me em Pro/footer. | [sem canal](../.obs/EV-fix-QA-03-no-channel-5205-after-1440.png), [com canal sintético](../.obs/EV-fix-QA-03-with-channel-5211-after-1440.png). Cenários sem canal: 0 links; configurado: 2 links ao mesmo destino. |
| QA-04 | `getPrecoPro()`/`fmtPreco()` em offer.js para UI/Pix; plugin Vite usa o mesmo getter no HTML/SEO estático. | [override antes](../.obs/EV-fix-QA-04-override-before-1440.png), [override depois](../.obs/EV-fix-QA-04-override-after-1440.png), [build padrão](../.obs/EV-fix-QA-04-build-default-home-after-1440.png), [build override](../.obs/EV-fix-QA-04-build-override-home-after-1440.png), [resultado dos builds](../.obs/fix-offer-build-results.json). |
| P1.4 | README/ARCHITECTURE/PENDENCIAS-PAGO: 29,99/checkout direto, vídeo local, Whisper opt-in pendente, gate client-side e limites por ferramenta. `.env.example` alinhado. ROADMAP intacto. | [entrega detalhada](../.obs/ENTREGA-fix.md), [hashes](../.obs/fix-source-hashes.json). |

Obrigatórios: build, vlib (6 grupos), plan e qa-run **exit 0**. Adicionais: offer, drop e dois builds estáticos default/override **exit 0**. Logs em `.obs/fix-{build,vlib,plan,offer-green,drop,offer-build}.log`. Reprodução: comandos originais desta página, mais `node tests/offer.mjs`, `node tests/drop.mjs` e `node tests/offer-build.mjs`. O runner agora preserva logs/JSON em `.obs/fix-after-*`; `QA_PHASE=before` muda o prefixo de evidência sem mudar configuração de produto. Porta 5211 adicionada ao QA; builds de oferta usam 5214/5215 e fecham seus servidores.

Asserts dos harnesses legados preservados. Houve duas rodadas intermediárias com falhas intermitentes de chooser; logs em `.obs/fix-attempt1-*` e `fix-attempt2-*`. Teste focalizado fez 25/25 aberturas. O harness final fecha o chooser com seleção vazia, aguarda 100 ms após foco e usa locator.press/timeout 5 s, sem retry nem remoção de asserts.

Inspecionadas visualmente capturas de OCR390 com foco, compress/vresize320, Pro com/sem canal, padrão/override de produção e estado anterior de overflow. OBS foi tentado novamente: **exit 1, ConnectionRefusedError localhost:4455**, [log](../.obs/fix-obs.log); prova visual é Chromium-1255 headless, não sessão real OBS/aparelho móvel. Prévia do build aberta no painel em `http://127.0.0.1:5217/`.

Modelo/esforço informados no pedido/painel: **CLI Codex, gpt-6.1-sol, high**, não aferidos por introspecção nem alterados pelo implementador. Skills aplicadas/consultadas e inventário completo na entrega. Número sintético existe só na configuração isolada do QA; número oficial ainda depende do Muginski. Sem compra, pagamento, webhook, Whisper real, Safari/iOS ou nova validação de exportações; a cobertura anterior de tools permanece em RESUMO-PROVAS. Preço configurado localmente precisa ser alinhado na Shark pelo responsável.

## Reteste independente (2026-12-08)

**VEREDITO FINAL: REPROVADO (1 item: DnD do OCR / QA-05).** As correções específicas de teclado QA-01, overflow QA-02, suporte QA-03 e preço QA-04 passaram. O aceite integral pedido inclui DnD intacto: a amostra OCR falhou. É um defeito preexistente, descoberto nesta rodada, não uma regressão atribuída ao implementador. A aprovação acima pertence ao implementador; este é o parecer independente.

Revisor: CLI Codex, **gpt-6.1-sol / medium**, conforme pedido/painel, sem introspecção do processo. Base conferida: `ff10b8152fdeb68ed32febaa9234ffeaf499adfb`, árvore local modificada. Nenhum produto ou assert foi alterado; nenhum commit/push/publicação. Escopo escrito: este append, logs/JSON em tests e artefatos diagnósticos em .obs. Chromium-1255 headless com executablePath em `C:/Users/Administrador/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe`; playwright-core existente, nenhuma instalação necessária.

### Resultados novos, executados pelo revisor

| Item | Veredito / números | Prova desta rodada |
|---|---|---|
| Pré-requisitos | build **exit 0**; vlib **exit 0, 6 grupos**; plan **exit 0** | [build](reteste-build.log), [vlib](reteste-vlib.log), [plan](reteste-plan.log) |
| Harness completo | **920/1009 antes → 1381/1381 agora**, **0 runtime errors**; landing-ui, pro-ui e integração **exit 0**. A matriz ampliou a quantidade de asserts; não é comparação de denominadores idênticos. | [console](reteste-harness.log), [exits](../.obs/fix-reteste-command-results.json), [JSON](../.obs/fix-reteste-results.json) |
| QA-01 teclado | **APROVADO**: 75/75 alvos por Tab (15 × 5 larguras), 150/150 choosers Enter/Space, 88/88 percursos com foco visível. Amostras adicionais alcançadas por Tab: OCR390 e vresize1440, ambas :focus-visible e outline verde sólido 2 px. | [OCR390](../.obs/EV-reteste-QA-01-ocr-390.png), [vresize1440](../.obs/EV-reteste-QA-01-vresize-1440.png), [dados extras](reteste-independent-results.json) |
| DnD adicional | **REPROVADO no OCR**, **APROVADO no vresize**. PNG gerado por canvas não habilitou OCR; o mesmo arquivo selecionado pelo input habilitou. Vídeo MP4 válido de 31.331 bytes foi aceito por drop e habilitou Converter. | [OCR após drop](../.obs/EV-reteste-QA-01-dnd-ocr.png), [vresize após drop](../.obs/EV-reteste-QA-01-dnd-vresize.png), [MP4 controle](reteste-dnd-video.json), [log](reteste-dnd-video.log) |
| QA-02 | **APROVADO**: compress e vresize desbloqueados, mesmo ec_state_v1 do contrato, ambos **scrollWidth=320 / innerWidth=320**. Matriz completa: **145/145 medidas** sem overflow. | [compress320](../.obs/EV-reteste-QA-02-compress-320.png), [vresize320](../.obs/EV-reteste-QA-02-vresize-320.png), dados extras e JSON do harness |
| QA-03 | **APROVADO**: sem configuração, zero links WhatsApp/zero promessa órfã; copy aponta atendimento da compra/FAQ. Dummy `5511999990000` gera **2 links** Pro/footer, ambos `https://wa.me/5511999990000`. Harness verifica default, override, Pix e canal configurado. Sem contato real. | [sem canal](../.obs/EV-reteste-QA-03-default.png), [dummy configurado](../.obs/EV-reteste-QA-03-override.png), measures.price no JSON |
| QA-04 | **APROVADO**: dois builds isolados envFile:false; default **29,99**, override literal **37,50 com vírgula**. Home, chip/title, card Pro, Pro, FAQ, footer, description e OG mudam juntos; JSON-LD **29.99→37.50**; campo 54 Pix **540529.99→540537.50**. Harness adicional cobre gates/OCR e override com ponto. | [home default](../.obs/EV-reteste-QA-04-default-home.png), [home override](../.obs/EV-reteste-QA-04-override-home.png), [Pro/Pix override](../.obs/EV-reteste-QA-03-override.png), [valores medidos](reteste-independent-results.json) |
| Regressão | **APROVADO**: **75/75 rotas** (15 × 5), zero pageerror/console error na matriz. Gates bloqueados/desbloqueados/restaurados, ativação pendente/RPC simulado, contagem, expiração e storage entre abas passaram no harness Pro completo. | logs landing/pro e integração com prefixo fix-reteste, JSON e exits acima |
| OBS | **INDISPONÍVEL**, exit 1: ConnectionRefusedError localhost:4455. PNGs são Chromium diagnóstico, não sessão real OBS. Capturas principais abertas e inspecionadas visualmente pelo revisor. | [log OBS](reteste-obs.log) |

### Bug descoberto: QA-05 — P2 — OCR promete arrastar, mas não recebe drop

**Dono sugerido: tools.** `src/tools/ocr.js:51` anuncia “Arraste o print aqui”. No mesmo módulo, `#oc-drop` recebe clique/teclado e `#oc-input` recebe onchange, mas não existem handlers dragover/drop. Busca focalizada e `git show HEAD:src/tools/ocr.js` confirmam que a ausência já existia no HEAD. A função de teclado nova não adicionou nem removeu handlers DnD do OCR.

Repro: build local, `#ocr`, viewport 390×900; criar PNG válido por canvas.toBlob; adicionar a File/DataTransfer; despachar dragover e drop no `#oc-drop`. Após 1,2 s, **#oc-run.disabled=true**, nenhum arquivo aceito. Controle positivo: colocar os mesmos bytes em `#oc-input` via setInputFiles → **#oc-run.disabled=false**. Imagem de prova: EV-reteste-QA-01-dnd-ocr.png; dados `route=ocr`, `dndLoaded=false`, `chooserControl=true` em reteste-independent-results.json. A imagem sozinha não prova ausência de evento: os dados e o controle positivo sustentam o achado. Nenhuma extração OCR remota foi iniciada.

Limite do diagnóstico de vídeo: o primeiro WebM gerado por MediaRecorder foi recusado como arquivo sem metadados válidos; esse `dndLoaded=false` permanece no JSON bruto como tentativa inconclusiva, **não é bug de vresize**. Controle conclusivo usa a fixture válida `.obs/EV-tools-fixture-av.mp4` já entregue por tools; `reteste-dnd-video.json` confirma botão habilitado e rótulo do arquivo após drop.

### Como repetir e arquivos escritos

Rodar `npm run build`, `node tests/vlib.mjs`, `node tests/plan.mjs`, depois `$env:QA_PHASE='reteste'; node tests/qa-run.mjs` (portas 5204/5205/5206/5209/5211 livres). `node tests/drop.mjs` e `node tests/offer.mjs` também foram reexecutados e passaram. Nenhum harness foi ajustado ou assert removido. O runner existente gera `.obs/fix-reteste-*` e `EV-fix-*-reteste-*`; esse nome herdado não indica autoria do implementador nesta rodada.

Builds adicionais: `.obs/reteste-default-dist` e `.obs/reteste-override-dist`, isolados de dist e .env, com previews 5224/5225 encerrados. O segundo usa `VITE_PRECO_PRO='37,50'`, ambos usam Pix sintético `qa@example.test`; suporte dummy somente no override. Automação adicional foi executada em memória por node --input-type=module; não foi criado script de teste nem alterado produto. Valores e seletores completos estão em reteste-independent-results.json. Logs: reteste-independent.log (tentativa interrompida por timeout DnD OCR), reteste-independent-final.log (rodada com coleta sem abortar), reteste-dnd-video.log (controle positivo de vídeo). Preservadas tentativas anteriores e suas limitações.

Arquivos desta frente: append em tests/QA.md; `tests/reteste-{build,vlib,plan,harness,independent,independent-final,dnd-video,obs}.log`; `tests/reteste-independent-results.json`, `tests/reteste-dnd-video.json`; resultados/capturas do runner em .obs com fase reteste, builds isolados acima e `.obs/EV-reteste-*.png`. Não foram editados arquivos do implementador em src/config/docs nem seus relatórios de entrega.

Skills lidas/aplicadas: **skills-router**, **e2e-testing**, **superpowers:verification-before-completion**, **superpowers:systematic-debugging** (isolar falha de arquivo vs drop), **ecc:search-first** (reuso local, sem pesquisa/instalação externas), **Ponytail full**. Skills QA test-planning/risk-based-testing/exploratory-testing/bug/teste/execucao/reteste/playwright-automation/api-testing/bug-reproduction/qa-report-humanizer/docx não estão no catálogo como caminhos próprios: nomes usados como guia, sem alegar leitura inexistente. Não houve desenvolvimento de produto/TDD, nem necessidade de novo plano de implementação, documento Word ou delegação. Consulta ao cérebro/inbox feita somente para contexto; nenhum registro fora da posse desta frente.

Não conferidos: Safari/Firefox, dispositivo real, leitor de tela, compra/entitlement/webhook real, WhatsApp oficial ou exportações completas. Risco remanescente comprovado: arrastar imagem no OCR não funciona; seleção por teclado/input funciona. Gate client-side e preço no checkout externo permanecem limites já documentados, sem validação de segurança ou cobrança real nesta tarefa.

### QA-05 corrigido

**VEREDITO: CORRIGIDO** nesta rodada focal. O parecer de reprovação acima permanece como histórico anterior à correção.

Causa raiz: o OCR ligava somente `bindFileButton` e `input.onchange`, sem handlers `dragover`/`drop`. Em [src/tools/ocr.js:92](../src/tools/ocr.js#L92), o binding agora usa `bindDrop` de [src/lib/vtool.js:43](../src/lib/vtool.js#L43), encaminhando input e drop ao mesmo callback com `checkMedia` e leitura `Image`. MIME `image/png` sem filename já era aceito em `isImageFile`, `src/lib/vtool.js:8`; não foi necessário mudar filtros nem acrescentar fallback items-only. O callback protege `busy`; clique/teclado seguem o helper existente. Nenhuma alteração desta frente em vtool, nos demais containers, nos IDs BUILD-CONTEXT §1.3 ou em `ec_state_v1`.

Prova RED: PNG real de canvas, **4.765 bytes**, mesmo conteúdo no input e no drop. Input habilitou OCR; Blob sem nome e File de nome vazio falharam no drop, sem prevenção dos eventos: **1/3**, exit **1**. [JSON antes](../.obs/QA05-qa05-before.json), [captura antes](../.obs/EV-fix-QA05-before.png). GREEN: os dois drops agora habilitam OCR, além do input; MIME inválido segue rejeitado e troca durante `busy` é ignorada: **5/5**, exit **0**. [JSON final no build](../.obs/QA05-qa05-regression.json), [captura depois](../.obs/EV-fix-QA05-after.png). Capturas abertas e comparadas.

Provas finais em Chromium-1255 headless: `npm run build` **exit 0**; `node tests/vlib.mjs` **6 grupos**, `node tests/plan.mjs` e `node tests/drop.mjs` **exit 0**. Harness completo `QA_PHASE=qa05-regression node tests/qa-run.mjs landing-ui.cjs pro-ui.cjs qa-integration.cjs qa05.cjs`: quatro processos **exit 0**, integração **1381/1381**, **0 runtime errors**, QA-05 **5/5**; teclado dos 15 drops em cinco larguras preservado. [Console](../.obs/QA05-harness.log), [exits](../.obs/fix-qa05-regression-command-results.json), [integração](../.obs/fix-qa05-regression-results.json), [build](../.obs/QA05-build.log), [vlib](../.obs/QA05-vlib.log), [plan](../.obs/QA05-plan.log), [drop](../.obs/QA05-drop.log).

Modelo/esforço informados pelo painel: **gpt-6.1-sol / medium**, CLI Codex. Skills aplicadas: skills-router, systematic-debugging, test-driven-development, verification-before-completion, ecc:search-first, e2e-testing e Ponytail full. Tree herdado preservado, sem commit. Arquivos e instruções completas: [.obs/ENTREGA-QA05.md](../.obs/ENTREGA-QA05.md).

Não conferidos: arraste físico do SO, Safari/Firefox, dispositivo real, Tesseract/CDN ou novas exportações dos demais containers. OBS tentado e indisponível em localhost:4455 ([log](../.obs/QA05-obs.log)); evidências de navegador são diagnósticas e sintéticas. O código compartilhado de DnD dos demais containers não foi alterado.

### Revalidação QA-05 (maestro, 2026-12-08)

- Veredito: **APROVADO**. `node tests/qa05.cjs` → 5/5 pass, exit 0 (drop de canvas PNG sem filename aceito; MIME inválido ainda rejeitado; busy guard ok).
- Suite completa rerodada: landing-ui + pro-ui + qa-integration + qa05 → **TOTAL 1383/1383, 0 runtime errors**, exit 0.
- Provas: `.obs/EV-fix-QA05-before.png`, `.obs/EV-fix-QA05-after.png`, `.obs/ENTREGA-QA05.md`.
- Nota: painel do reteste P-b001d6a0 ficou com a fila do TUI emperrada (mensagens não consumidas); validação final executada diretamente pelo maestro conforme regra de conferir o resultado antes de declarar concluído.
