# Plano Rateio → App — o que estudar virou obra (09/12/2026)

Fonte: `F:/BrainSecondary/frentes/rateiohot/SITE-COMPLETO.md` (rodada 08/12, partes 1+2),
`wiki/analyses/rateiohot-analise-completa-2026-12-08.md`, `wiki/concepts/estudio-criativos.md`.
Regra da casa: cada linha abaixo vira ação com prova por comando; o que já está coberto fica marcado.

## Mapeamento: lição do Rateio → estado do app → ação

| # | Lição comprovada no Rateio (08/12) | Estado no app hoje | Ação | Fatia |
|---|---|---|---|---|
| 1 | Plano cobrado no SERVIDOR: sessão sem licença → `access_until=null`, creates Pro → 403; ativação tem expiração | Gate client-side `ec_state_v1` (resetável); migração 0001 já tem `activations(codigo, until)` + RPC `activate` | Entitlement de servidor: com Supabase configurado, gate consulta ativação (`until > now`); sem Supabase, fallback local honesto e rotulado; reset local não destrava | **R1** |
| 2 | APPROVED só via webhook interno (Transfeera/CentralPay); poll anônimo só lê PENDING | Checkout Shark direto; código por atendimento; webhook/entitlement "precisam ser validados" | Webhook/confirmação → ativação idempotente (código → activations, com until); prova com stub local | **R2** (gateway DECIDIDO 09/12: **manter Shark**; Yampi descartado por ora) |
| 3 | Pedido anônimo ↔ conta vinculados por MESMO e-mail (brecha de 28/11 não se reproduziu); biblioteca mostra a compra | `#conta` tem pedidos demo por e-mail (`ec_orders_v1`) + consulta remota `/order_status/:id`, sem vínculo automático | Vínculo pedido↔conta OTP quando `VITE_WEBSTORE_URL` configurado; biblioteca = pedidos reais do e-mail | **R3** |
| 4 | Isolamento entre contas comprovado (pedido de outra conta → "Acesso restrito") | Sem teste de isolamento | Teste de isolamento: sessão A não vê/edita pedido da sessão B | **R3** |
| 5 | Três portas grátis comprováveis (Fontes, Cloaker Texto, Print OCR) antes do plano | App tem 4+ grátis (Print→Texto, Fontes&Cloaker, resize imagem, legenda/marca imagem) | Já coberto — manter | ✓ |
| 6 | Limites 5 arquivos / 32 MiB / 180 s / TTL 24 h; ancoragem R$29,90 Pix one-shot renovação manual | App: 33 MiB / 180 s / lote 5; R$29,99 Shark Pix one-shot manual | Já alinhado — recalibrar só se a margem pedir | ✓ |
| 7 | Transcritor Pro do Rateio NUNCA comprovado (13 tools 403) | Whisper on-device no ROADMAP P0 #4 | Diferencial do app: transcrição PT no aparelho; não herdar limitação do Rateio | ROADMAP |
| 8 | Login OTP CentralCart (e-mail→código→cookie) | `#login` OTP já construído na onda 08/12 (remoto configurável ou demo local honesta) | Provar OTP remoto em produção quando houver endpoint | R1/R3 (contexto) |

## Fatias (execução sequencial — R3 e R2 mexem em arquivos próximos)

### R1 — Entitlement de servidor (ativação com expiração)
- Escopo: `src/lib/` (novo módulo entitlement), wires nos gates Pro, `supabase/migrations/0002_*.sql` se precisar de contrato novo (não editar 0001), `tests/entitlement.mjs` novo, README/PENDENCIAS (seção entitlement).
- NÃO tocar além do necessário: `src/auth/views.js` (R3 vem depois).
- Prova por comando: `npm run build` · `node tests/vlib.mjs` · `node tests/plan.mjs` · `node tests/entitlement.mjs` · `node tests/auth-session.mjs` · `node tests/qa-run.mjs`.
- Critério: Supabase configurado + ativação válida → Pro aberto; ativação expirada → bloqueia MESMO com `ec_state_v1` true; reset local não destrava; sem Supabase → comportamento de hoje idêntico (zero regressão).
- Executor: codex gpt-6.1-sol/high (entitlement toca RPC/RLS e é coração do produto). Revisão: maestro reexecuta as provas + lê o diff; codex não commita.

### R2 — Pagamento → liberação automática (webhook/idempotência)
- Gateway: **Shark confirmado pelo Muginski em 09/12** ("continua no shark mesmo"); Yampi (~0,99% Pix) fica na manga se a taxa do Shark doer. Sem decisão nova: implementar o fluxo de ativação idempotente com stub do contrato Shark (código → activations) e manter o checkout direto vigente.
- Prova: testes de idempotência (mesmo código 2× → 1 ativação), expiração `until = used_at + days`, erro não consome código.

### R3 — Pedido ↔ conta + isolamento
- Vínculo por e-mail da sessão OTP quando webstore configurado; biblioteca `#conta` mostra pedidos do e-mail; teste de isolamento entre duas sessões (padrão G do Rateio).
- Prova: `node tests/auth-session.mjs` + novo teste de isolamento + `qa-run` verde.

## Fora desta onda (decidido, não esquecer)
- Diferenciais ROADMAP P0 (variador batch, radar de hash, kit 1 clique) = o que o Rateio NÃO tem; vêm depois das fatias acima.
- Recorrência/assinatura e editor timeline: fora de escopo (ROADMAP).
- Afiliados/roleta/push/engajamento do Rateio = coisas de LOJA; não entram na suíte.

## Registro
- 09/12: plano escrito; R1 despachada (codex sol/high, headless). Maestro confere provas e commita.
- 09/12: gateway do R2 decidido pelo Muginski — **Shark continua**; Yampi sem onboarding por ora.
- 09/12: **R1 ENTREGUE e revisada** — entitlement.js + RPC 0002 + activateRemote com guarda de aparelho + tests/entitlement 13/13. Provas do maestro: build/vlib/plan/entitlement/auth-session/qa-run **1383/1383 exit 0**. Lacunas honestas: migração 0002 ainda não aplicada no Supabase remoto; RPC/RLS real sem prova remota; pagamento sem prova.
- 09/12: **R3 ENTREGUE e revisada** — biblioteca por e-mail da sessão, "Acesso restrito" entre contas (padrão G), whitelist de status, guarda de sessão em resposta tardia, histórico não sobrescreve pedidos de outro e-mail. Novos tests/order-link 27/27 + order-link-ui 14/14 (dentro do qa-run). Provas do maestro: 7/7 exit 0, qa-run **1383/1383**. Lacunas: isolamento é local (não autorização de servidor); API pública por ID não prova titularidade; sem webstore/OTP/pagamento reais.
- 09/12: **R2 ENTREGUE e revisada** — 0003_activation.sql (FOR UPDATE serializa corrida; repetir no mesmo aparelho devolve o prazo original; aparelho diferente → "codigo ja utilizado"; erro não consome código), plan.js com mensagens honestas de recuperação, tests/activation 12/12, docs/ATIVACAO.md (contrato Shark: compra → código → activateRemote → gate). Provas do maestro: 8/8 exit 0, qa-run **1383/1383** runtime errors 0.
- 09/12 — **PAUSA** (Muginski: "guarda isso ai e continua depois"). Ao retomar, na ordem: (1) Supabase REMOTO — VITE_SUPABASE_URL/ANON_KEY já existem no .env e CLI supabase 3.5.0 está disponível; descobrir se 0001 já está aplicada, aplicar 0002+0003 (falta DB password ou projeto linked) e provar os RPCs entitlement/activate via REST com uma ativação de teste; (2) atualizar PENDENCIAS-PAGO com o que a prova remota fechar; (3) Onda rateio→app fecha depois disso. Depende do Muginski: número de suporte (VITE_SUPORTE_WHATS) e, se quiser OTP/webstore reais, VITE_AUTH_OTP_URL/VITE_VERIFY_URL/VITE_WEBSTORE_URL (hoje ausentes do .env).