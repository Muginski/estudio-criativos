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

Checkout direto vigente: **https://pay.sharkautomacoes.com/03a3b37c**. Obtenha o código de ativação pelo atendimento da compra após confirmação. Webhook automático e entitlement de servidor não estão validados; o gate atual é **client-side**, com estado `ec_state_v1` no navegador. Limpar/editar dados locais afeta plano/uso; o espelho de uso não garante proteção contra reset.

## Configuração opcional (requer novo build)

Valores `VITE_` entram no bundle público; nunca incluir segredos.

| Variável | Efeito |
|---|---|
| `VITE_PRECO_PRO` | Oferta global; padrão `29.99`, exemplo `37.50`. `src/lib/offer.js` exporta `getPrecoPro()` canônico e `fmtPreco()`; app, SEO estático e Pix usam a mesma fonte. Inválido volta ao padrão. O preço cobrado na Shark precisa ser alinhado pelo responsável no provedor. |
| `VITE_SHARK_CHECKOUT` | Substitui o checkout direto acima. |
| `VITE_SUPORTE_WHATS` | **Slot aguardando número oficial do Muginski**: DDI+número, 10–15 dígitos, sem `+`, espaços ou URL. `SUPPORT_WA` compartilhado habilita botões `wa.me` em Pro/footer; ausente ou inválido mantém atendimento da compra/FAQ, sem link WhatsApp. |
| `VITE_PIX_CHAVE`, `VITE_PIX_NOME`, `VITE_PIX_CIDADE` | Fallback Pix copia-e-cola opcional; sem chave o checkout continua disponível. |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Validação remota de códigos e espelho de uso quando configurados; não são prova de webhook/entitlement forte. |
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
