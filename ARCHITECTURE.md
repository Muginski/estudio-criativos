# Arquitetura — Estúdio de Criativos

Estado do produto local em 08/12/2026. Vite vanilla, sem framework. Hosting estático documentado: https://estudio-criativos.vercel.app/ e backup https://muginski.github.io/estudio-criativos/. Esta atualização não publica nem valida um deploy remoto.

## Camadas atuais

| Camada | Responsabilidade |
|---|---|
| `index.html` | Shell, SEO, canonical/OG e JSON-LD SoftwareApplication/FAQPage. |
| `vite.config.js` | Base relativa e transformação dos preços do HTML estático com o mesmo getter do app. |
| `src/main.js` | Home com 14 ferramentas + Plano Pro, navegação hash/histórico, menu, FAQ, gates e chip. |
| `src/lib/offer.js` | `getPrecoPro()` → decimal com ponto; `fmtPreco()` → R$ com vírgula; canal condicional `SUPPORT_WA`. |
| `src/lib/plan.js` | `ec_state_v1`: plano, prazo e uso local; RPC de ativação/espelho de uso quando Supabase configurado. |
| `src/lib/canvas.js`, `zip.js` | Primitivas de imagem, download e ZIP local. |
| `src/lib/video.js` | Pipeline local Canvas + captureStream + MediaRecorder + WebAudio, limites e probe de duração. |
| `src/lib/vtool.js` | Validação MIME/extensão/tamanho, dropzones e ativação acessível por clique/toque/Enter/Espaço. |
| `src/tools/*.js` | Mount único por ferramenta; IDs/seletores preservados conforme BUILD-CONTEXT §1.3. |
| `server/whisper.mjs`, `caption-queue.mjs` | Código de transcrição/fila; não é ativado pelo hosting estático. Hospedagem real pendente. |

Dependência de produto: Tesseract.js; Vite no desenvolvimento/build. Nenhuma biblioteca de UI ou engine de vídeo externa foi acrescentada.

## Processamento e rede

Imagem e vídeo **já são processados no aparelho**. Vídeo inclui cloaker, clean, SRT, compressão, áudio, resize, corte, marca, preview e lote; corte/efeitos recodificam. Saída MP4 se o codec necessário estiver disponível, WebM como alternativa; extração de áudio gera WAV. Qualidade, memória, velocidade e compatibilidade dependem do navegador. Resize de vídeo gera um formato por execução; lote aplica uma receita a até cinco vídeos e exporta ZIP.

OCR usa Tesseract/modelos baixados pela rede; imagem é processada localmente. Ativação e uso podem consultar Supabase, e pagamento abre a Shark. Transcrição automática é distinta do SRT local: só com `VITE_WHISPER_URL`, aviso e confirmação antes de enviar WAV ao serviço. Sem configuração, SRT manual permanece disponível. O stub local das provas não valida Whisper hospedado.

## Oferta e ativação

Padrão **R$ 29,99 / 30 dias**, renovação manual, sem recorrência automática. `VITE_PRECO_PRO` substitui a oferta global no próximo build: home/card/gate/OCR/Pro, chip, Pix e SEO estático usam `offer.js`. UI usa R$ 29,99; JSON-LD/Pix usam 29.99. Configuração inválida usa o padrão. Alterar a variável não altera o preço na plataforma de pagamento externa.

Checkout direto: **https://pay.sharkautomacoes.com/03a3b37c**; `VITE_SHARK_CHECKOUT` pode substituí-lo. Pix EMV é fallback opcional com `VITE_PIX_CHAVE`, não requisito do checkout. Após confirmar pagamento, o atendimento da compra fornece o código; **webhook automático não está validado**. `VITE_SUPORTE_WHATS` só habilita links se houver número configurado; sem ele, atendimento da compra/FAQ.

Quatro ferramentas grátis, dez Pro e página Plano Pro. OCR grátis cobra só resultados com texto (5/dia UTC); erro/vazio não cobra. Pro remove essa cota durante o prazo.

**Gate client-side**: `.locked`/`.gate` e estado local não são autoridade segura de entitlement. A RPC remota quando configurada valida códigos; o espelho de uso e a migração histórica não impedem edição/reset do armazenamento. Expiração, tick, retorno à aba e evento storage reavaliam gates/chip. Acesso de estúdio e `ec_state_v1` foram preservados. Entitlement no servidor e pagamento→liberação idempotente exigem frente posterior.

## Limites e prova

Vídeo: **33 MiB = 34.603.008 bytes, até 180 s**, um por operação, **até cinco no lote**. Demais limites por ferramenta: tabela do [README](README.md#limites-atuais) e [.obs/RESUMO-PROVAS.md](.obs/RESUMO-PROVAS.md), que distingue prova real de exportação, validação pura e simulação.

Build e bibliotecas: `npm run build`, `node tests/vlib.mjs`, `node tests/plan.mjs`, `node tests/offer.mjs`. Integração visual/teclado/planos: `node tests/qa-run.mjs`; contrato e reteste em [tests/QA.md](tests/QA.md). Chromium diagnóstico não atesta Safari/iOS, pagamento real ou licença remota. [ROADMAP.md](ROADMAP.md) continua backlog, sem promoção de propostas a entregues.
