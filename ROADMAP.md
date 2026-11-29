# Roadmap — ANATA DO HOT · Estúdio de Criativos

Features que o Rateio NÃO tem (ele é loja/plataforma; aqui o diferencial é a suíte de criativos on-device).
Priorização: P0 = próxima; P1 = a seguir; P2 = depois.

## P0 — multiplicar resultado por conta
1. **Variador batch p/ ad account** — 1 criativo → N variações diferentes por dia por conta (hash, overlay, crop sutil), prontas pra rodar sem penalizar similaridade entre anúncios da mesma conta.
2. **Radar de hash / duplicidade** — colar lista de hashes (ou export das contas) → aponta quais criativos já se repetem entre contas/anúncios e quais variáveis trocar primeiro.
3. **Kit de campanha em 1 clique** — gera 9:16 + 4:5 + 1:1 + 16:9 de um vídeo num único ZIP com nomes prontos pra upload (substitui o Lote atual: formato múltiplo por vez).
4. **Whisper on-device** — transcrição PT no aparelho (hoje `VITE_WHISPER_URL` vazio e legenda automática depende de SRT). Fecha o loop "gravação fofa → legenda sem digitar".

## P1 — alavancar o processo do anunciante
5. **Extensão Chrome "cloaker"** — botão direto na página do anúncio FB/IG: baixa o criativo, passa na suíte, devolve variação renomeada. Menos arrastar-arquivo, mais volume.
6. **Gerador de copy A/B** — 3 selling points → 5 legendas no tom do nicho (curta/média/chamada), cada uma com CTA diferente, prontas pro conjunto de anúncios.
7. **Templates de criativo hot** — presets de layout (faixa de legenda, tile, fonte, posição) salvos como "receita"; o usuário só troca mídia e texto.

## P2 — virar ferramenta de agência
8. **Plano Equipe** — 1 compra, N códigos/assentos; cada analista com limite próprio no admin (estende a tabela `usage`).
9. **API pública + webhook** — integra a automação da agência (n8n/Make): manda mídia, recebe kit ZIP. É o que permite cobrar por serviço usando a gente por dentro.
10. **Galeria local de criativos** — histórico do que saiu (thumb + hash + data) no aparelho, pra refazer a variação vencedora depois.

## Fora de escopo agora
- Recorrência/assinatura (manter Pix avulso 30d até passar volume; gateway decide).
- Editor timeline completo (corte/keyframe) — o nicho roda variação, não edição fina.
