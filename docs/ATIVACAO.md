# Pagamento e ativação — Shark (R2)

Gateway confirmado pelo Muginski em 09/12/2026: Shark. Checkout direto vigente: https://pay.sharkautomacoes.com/03a3b37c. Renovação manual; sem recorrência.

1. Comprador abre o checkout pelo Pro após login e paga na Shark.
2. Atendimento confirma a compra no provedor e entrega um código previamente cadastrado em `public.activations`, com `days=30`, `used_at`, `device_id` e `until` nulos. Cadastro é operação administrativa de servidor; nunca via chave pública/browser. Não há emissão automática implementada nem prova de uma compra real nesta entrega.
3. Comprador informa o código no Pro. `activateRemote` normaliza espaços externos/caixa e chama POST `/rest/v1/rpc/activate` com `{codigo,p_device}`. A identidade é o `ec_device_v1` local, não o e-mail OTP.
4. A RPC na migração `0003_activation.sql` exige aparelho não vazio, busca pela PK e trava a linha (`FOR UPDATE`). Se ainda não usado, valida dias positivos e grava uma única vez `used_at=now()`, `device_id=p_device`, `until=now()+days*interval '24 hours'`. O padrão de `days` segue 30 na tabela de 0001; `now()` é o mesmo instante da transação em ambas as colunas. Duração em horas evita variação por horário de verão da sessão PostgreSQL.
5. Resposta é um timestamp JSON (contrato preservado de 0001). O cliente aceita prazo válido deste aparelho, alimenta o gate/cache de R1 e exibe validade/tempo restante pela UI existente. Somente prazo futuro abre Pro. Consulta `entitlement(p_device)` recupera a licença em novas aberturas.

## Repetição, erro e vencimento

Código usado no mesmo aparelho devolve exatamente o `until` persistido, mesmo em duas requisições paralelas. Não há INSERT na RPC: uma linha por código, garantida pela PK existente. Código usado em outro aparelho é recusado. Duas chamadas de aparelhos distintos disputam a mesma trava; só o primeiro consome. Sem nova constraint/trigger: a garantia existente já cobre duplicação. A mudança de 0003 fecha aparelho nulo/vazio e dias não positivos, restringe execução pública a `anon` e conserva o contrato de retorno. Não altera 0001/0002 nem corrige retroativamente registros antigos inconsistentes.

Repetir um código vencido neste aparelho retorna o prazo antigo, e o cliente informa expiração; não renova nem consome novamente. Para renovar, é necessário um novo código. Código inválido e exceção da transação não modificam a licença. Resposta inválida nunca abre o gate nem grava um prazo novo no cliente.

Uma falha de transporte/JSON não revela se a transação terminou. Antes do commit, o código permanece disponível. Depois do commit, ele está vinculado ao aparelho: nova tentativa no **mesmo aparelho** recupera o prazo original, sem consumo adicional. Não se promete que toda falha HTTP mantenha `used_at` nulo, nem se faz rollback pelo navegador. Não apagar os dados do aparelho durante recuperação. HTTP 5xx e respostas malformadas orientam repetir. A chave pública anon é suficiente para as RPCs; nenhum segredo é acrescentado ao bundle.

## Contrato ainda ausente de automação Shark

O fluxo vigente é **compra confirmada → atendimento → código → ativação de servidor**. O stub em `tests/activation.mjs` registra `webhook:null`; PENDING/APPROVED públicos não criam licença, e o cliente só envia a RPC Supabase. A consulta de pedidos da R3 não é confirmação de pagamento.

Automação futura depende de contrato real do provedor: comprovar origem/autenticidade da confirmação no servidor, produto/valor/pedido confirmados, identificador estável do evento/pedido para emissão única do código e tratamento de repetição/erro. Segredos ficam no servidor. Payload, assinatura, URL de webhook Shark, provisionamento de código e entrega automática **não estão comprovados nem implementados**. Nenhum endpoint Shark foi inventado. O stub não simula autenticação de webhook nem compra aprovada real.

## Provas e limites

`node tests/activation.mjs`: cliente real com env `.test`, servidor simulado com serialização, checks estáticos de 0003, repetição sequencial/paralela, corrida A/B, prazo, vencimento, erro antes/depois de commit, código já usado e troca de aparelho. O adaptador simula rollback; não prova locks, transações, grants ou RLS em PostgreSQL real. Migrações remotas não foram aplicadas. Provas completas e resultados em [ENTREGA-R2-20261209.md](ENTREGA-R2-20261209.md).

O ID do aparelho é uma credencial local alterável, não titularidade autenticada. Gates/cache/fallback permanecem no navegador conforme R1; isto não protege recursos de backend nem sincroniza licença por e-mail. Sem Supabase, continua o demo local anterior, sem promessa de idempotência de compra real.
