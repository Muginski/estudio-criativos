# Estúdio de Criativos — ANATA DO HOT

Vite vanilla para preparar texto, imagem e vídeo. Edição de mídia local com Canvas, MediaRecorder e WebAudio. OCR baixa Tesseract/modelos; uso e ativação podem consultar Supabase; pagamento abre a Shark. Transcrição remota só é oferecida com serviço configurado e confirmação antes de enviar áudio.

## Rodar e verificar

```sh
npm install
npm run dev
npm run build
npm run preview
node tests/vlib.mjs
node tests/plan.mjs
node tests/offer.mjs
node tests/drop.mjs
node tests/offer-build.mjs
node tests/qa-run.mjs
```

Dev/preview: localhost:5199. Build: `dist/`. O QA usa `playwright-core` e Chromium-1255 locais; ver [tests/QA.md](tests/QA.md). Não existe script `npm test`.

## Produto vigente

Quatro ferramentas grátis: Print → Texto (5 resultados com texto/dia; erro/vazio não consome), Fontes & Cloaker de Texto (ilimitado), Redimensionar imagem e Legenda & marca em imagem.

Pro: **R$ 29,99 por 30 dias**, renovação manual, sem cobrança recorrente automática; libera OCR sem cota diária e dez ferramentas: cloaker de criativo, limpar metadados, legendas SRT, comprimir, áudio, redimensionar vídeo, cortar, marca em vídeo, preview e lote. Vídeo já funciona localmente; corte e efeitos recodificam, com saída MP4/WebM conforme codecs disponíveis. Lote exporta até cinco vídeos num ZIP. Redimensionar vídeo exporta um formato por execução. Não há garantia de hash único, ausência absoluta de rastros ou qualidade inalterada.

Checkout direto vigente: **https://pay.sharkautomacoes.com/03a3b37c**. Compra confirmada → código entregue pelo atendimento → `activateRemote` → RPC `activate(codigo,p_device)` → Pro com prazo visível. Webhook automático segue pendente. Com Supabase configurado e migrações `0001` + `0002_entitlement.sql` + `0003_activation.sql` aplicadas, os gates consultam o prazo da ativação do aparelho: só `until > agora` libera, mesmo com sessão OTP/estúdio ou `ec_state_v1` alterado. Consulta na abertura, a cada minuto visível e ao retornar à aba; durante a consulta inicial, Pro bloqueado. Sem Supabase, preserva o acesso local anterior (`local/demo` no estado).

A RPC serializa o consumo do código: repetir no mesmo aparelho devolve o prazo original (`used_at + days × 24 h`, padrão 30 dias), sem renovação; outro aparelho recebe recusa. Código vencido não renova. Erro da transação não consome; falha de rede/JSON depois de um commit pode significar código já ativado: tente novamente no mesmo aparelho para recuperar o prazo. Não há promessa de desfazer um commit por falha da resposta. Status de pedido não libera Pro. Contrato e lacunas em [docs/ATIVACAO.md](docs/ATIVACAO.md); prova simulada: `node tests/activation.mjs`.

Falha de rede/HTTP/contrato (timeout 8 s): usa o último prazo remoto em memória/cache deste aparelho, sem estender a validade; sem cache, usa o acesso local anterior. Com servidor indisponível, a UI rotula **local/demo**. Reset só de `ec_state_v1` recupera a licença no servidor pelo `ec_device_v1`; apagar todos os dados perde esse identificador e não cria licença. O ID é uma credencial local do aparelho, não identidade autenticada. Os gates e o fallback continuam no navegador e são alteráveis; isso não protege operações em backend. Contratos simulados não provam RPC/RLS em Supabase real; implantação remota e proteção de recursos de servidor seguem pendentes.

## Conta e pedidos

`#login` usa OTP remoto configurável ou demo local identificada. Em `#conta`, pedidos demo e consultas por ID ficam em `ec_orders_v1`, separados pelo e-mail da sessão, neste aparelho; reaparecem após reload/relogin. Com `VITE_WEBSTORE_URL`, GET `/order_status/:id` salva somente ID e status reconhecido na biblioteca do e-mail que consultou; deslogado, consulta sem salvar. IDs já vinculados a outro e-mail neste aparelho retornam “Acesso restrito”. Campos pessoais da API são descartados. Sem webstore, pedidos demo continuam funcionando.

Esse vínculo registra uma consulta, não comprova titularidade ou pagamento. A API pública por ID não oferece lista por e-mail nem isolamento autenticado entre aparelhos; localStorage é alterável. A biblioteca não libera Pro. Contrato e limites em [docs/AUTH.md](docs/AUTH.md). Provas: `node tests/order-link.mjs` e `node tests/qa-run.mjs` (inclui `order-link-ui.cjs` headless).

## Configuração opcional (requer novo build)

Valores `VITE_` entram no bundle público; nunca incluir segredos.

| Variável | Efeito |
|---|---|
| `VITE_PRECO_PRO` | Oferta global; padrão `29.99`, exemplo `37.50`. `src/lib/offer.js` exporta `getPrecoPro()` canônico e `fmtPreco()`; app, SEO estático e Pix usam a mesma fonte. Inválido volta ao padrão. O preço cobrado na Shark precisa ser alinhado pelo responsável no provedor. |
| `VITE_SHARK_CHECKOUT` | Substitui o checkout direto acima. |
| `VITE_SUPORTE_WHATS` | **Slot aguardando número oficial do Muginski**: DDI+número, 10–15 dígitos, sem `+`, espaços ou URL. `SUPPORT_WA` compartilhado habilita botões `wa.me` em Pro/footer; ausente ou inválido mantém atendimento da compra/FAQ, sem link WhatsApp. |
| `VITE_PIX_CHAVE`, `VITE_PIX_NOME`, `VITE_PIX_CIDADE` | Fallback Pix copia-e-cola opcional; sem chave o checkout continua disponível. |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Ativação via `activate`, consulta de prazo via `entitlement(p_device)` (migração `0002`) e espelho de uso. Somente chave pública anon; nunca `service_role`. Sem ambos, modo local/demo anterior. |
| `VITE_WHISPER_URL` | Opt-in para serviço de transcrição hospedado. Sem ele, importar/colar SRT local continua disponível. Hospedagem/modelo remoto reais seguem pendentes. |

## Limites atuais

MiB = 1.048.576 bytes. Vídeo: **33 MiB (34.603.008 B), até 180 s por arquivo**, um por operação; lote até **5**. Duração deve ser legível/positiva e codec compatível.

| Operação | Limite adicional |
|---|---|
| OCR | 1 imagem, 20 MiB; 5 resultados com texto/dia no grátis (dia UTC). |
| Redimensionar imagem | Até 10 imagens, 25 MiB cada; PNG/JPEG/ZIP. |
| Legenda & marca em imagem | 1 imagem, 25 MiB; maior lado até 2160 px; legenda 80 e marca 40 unidades UTF-16. |
| Clean | Imagem/áudio até 50 MiB; vídeo segue 33 MiB/180 s; saída PNG/JPEG, WAV ou MP4/WebM. |
| Mixagem de áudio | Trilha sobreposta até 20 MiB; vídeo segue limite comum. |
| Marca em vídeo e texto do lote | 40 unidades UTF-16 (emoji pode contar 2). |
| Cobertura de cloaker/lote | Imagem opcional sem teto de bytes declarado; memória do navegador ainda limita. |
| Fontes & Cloaker de Texto | Sem cap de tamanho declarado. |

Limites e exportações: [.obs/RESUMO-PROVAS.md](.obs/RESUMO-PROVAS.md). Arquitetura: [ARCHITECTURE.md](ARCHITECTURE.md). Pendências externas: [PENDENCIAS-PAGO.md](PENDENCIAS-PAGO.md). [ROADMAP.md](ROADMAP.md) é backlog, não lista de recursos entregues.

Hosting documentado: Vercel principal e GitHub Pages backup. Push pode disparar publicação; esta onda não fez commit, push ou deploy.
