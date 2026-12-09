# Pendências externas — Estúdio de Criativos

Estado documental em 08/12/2026. Vídeo local já existe; transcrição hospedada, entitlement forte e liberação automática exigem trabalho/configuração próprios. Não pressupor que todo o backlog esteja publicado ou validado.

| Item | Estado / ação necessária | Comportamento atual |
|---|---|---|
| Hosting | Vercel principal e GitHub Pages backup documentados. Push pode disparar deploy; nenhuma publicação nesta onda. | App estático; publicação não hospeda os arquivos `server/`. |
| Checkout | Direto vigente: **https://pay.sharkautomacoes.com/03a3b37c**; override `VITE_SHARK_CHECKOUT`. Conferir a oferta no provedor antes de cobrar. | Preço padrão **R$ 29,99 / 30 dias**, renovação manual, sem recorrência; código pelo atendimento da compra após confirmação. |
| Número oficial de suporte | Muginski informa o número com DDI para `VITE_SUPORTE_WHATS`; novo build habilita `wa.me` em Pro/footer. | Sem canal configurado: suporte pelo atendimento da compra/FAQ; nenhum link WhatsApp sem destino. |
| Pix copia-e-cola | Opcional: configurar `VITE_PIX_CHAVE`/nome/cidade se o responsável quiser o fallback. | Ausente: checkout direto continua disponível. Chave não é necessária para as ferramentas. |
| Supabase / entitlement | R1: módulo único consulta `until` por aparelho via RPC `entitlement`; aplicar `0002_entitlement.sql` após `0001` e provar RPC/RLS no ambiente real. Webhook e autorização de recursos em backend seguem pendentes. | Servidor respondendo: prazo remoto prevalece sobre plano local, OTP e estúdio; expiração bloqueia. Offline: último prazo em cache sem extensão, ou fallback anterior sem cache, rotulado local/demo. Sem Supabase mantém comportamento anterior. Reset de `ec_state_v1` não perde a licença enquanto `ec_device_v1` existir; apagar tudo perde o ID. Gate/fallback no navegador continuam alteráveis; não equivalem a identidade autenticada ou proteção de backend. |
| Webhook / código automático | Integração, idempotência e jornada pagamento aprovado→liberação→expiração ainda precisam ser validadas. | Não prometer código automático validado; usar atendimento da compra. |
| Transcrição automática hospedada | Escolher provedor/hospedagem/modelo e custo; configurar `VITE_WHISPER_URL` apenas com serviço pronto. Código de servidor/fila existe, mas hosting estático não o executa. | SRT local disponível. Automático só aparece configurado e pede confirmação antes de enviar áudio; stub local não valida Whisper real. |
| Domínio próprio | Opcional; depende de registro/DNS e configuração do hosting escolhido. | Vercel principal e Pages backup documentados. |

Vídeo **local já existente**: corte com recodificação, legendas SRT, compressão, marca, preview, áudio, resize, clean, cloaker e lote. Limites comuns **33 MiB (34.603.008 B), 180 s por arquivo, até 5 vídeos no lote**; limites específicos em [README.md](README.md#limites-atuais) e [.obs/RESUMO-PROVAS.md](.obs/RESUMO-PROVAS.md). Sem garantia de codec em todo aparelho ou qualidade inalterada.

`VITE_PRECO_PRO` usa o getter único `src/lib/offer.js` em app/SEO/Pix. Override muda a oferta local, não a configuração de cobrança externa. Nenhum segredo deve entrar em variável `VITE_` pública. Demais propostas continuam em [ROADMAP.md](ROADMAP.md), sem alteração de status nesta onda.
