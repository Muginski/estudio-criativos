// ============================================================
// Tool 5 — Plano Pro (R$ 29,99 / 30 dias, PIX via checkout Shark, sem recorrência)
// Fluxo: botão abre o checkout Shark → Pix confirmado → código EC-XXXXXX liberado
// (webhook automático quando a integração fechar; até lá, o código sai pelo suporte).
// CHECKOUT DIRETO 2026-11-30: pay.sharkautomacoes.com/03a3b37c abre a tela de pagamento na hora
// (dados pessoais + PIX/cartão/boleto, sem página intermediária de "Comprar agora").
// Domínio custom clubedosegredo.com segue com CF 1014 (ver GUIA-SHARK §10) — o link acima independe dele.
// Fallback antigo: Pix copia-e-cola EMV no cliente, só se VITE_PIX_CHAVE existir.
// ============================================================
import { activateRemote } from '../lib/plan.js';
import { getPrecoPro, fmtPreco, SUPPORT_WA } from '../lib/offer.js';
import { getSession, createDemoOrder } from '../auth/session.js';

const PRECO_NUM = getPrecoPro();
const PRECO = fmtPreco();
// default = checkout direto da plataforma (paga na hora, sem tela de vendas)
const CHECKOUT = import.meta.env.VITE_SHARK_CHECKOUT || 'https://pay.sharkautomacoes.com/03a3b37c';
const CHAVE = import.meta.env.VITE_PIX_CHAVE || '';
const NOME = import.meta.env.VITE_PIX_NOME || 'Estudio de Criativos';
const CIDADE = import.meta.env.VITE_PIX_CIDADE || 'SAO PAULO';

/** CRC16/CCITT-FALSE — obrigatório no payload Pix */
function crc16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) crc = (crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0);
    crc &= 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Monta o payload Pix estático (copia-e-cola) */
function emvPix({ chave, nome, cidade, valor }) {
  const f = (id, v) => `${id}${String(v).length.toString().padStart(2, '0')}${v}`;
  const ma = f('00', 'br.gov.bcb.pix') + f('01', chave); // merchant account info
  let p =
    f('00', '01') + f('01', '12') +
    f('26', ma) +
    f('52', '0000') + f('53', '986') +
    f('54', valor) +
    f('58', 'BR') + f('59', nome.slice(0, 25)) + f('60', cidade.slice(0, 15).toUpperCase()) +
    f('62', f('05', '***'));
  return p + '6304' + crc16(p + '6304');
}

export function initPro(root, { toast, renderChip, requireCheckout }) {
  const payload = CHAVE ? emvPix({ chave: CHAVE, nome: NOME, cidade: CIDADE, valor: PRECO_NUM }) : '';

  root.innerHTML = `
  <div class="pro-grid">
    <section class="card">
      <h2>Estúdio Pro <span class="badge-pro">${PRECO} / 30 dias</span></h2>
      <p class="sub">Pagamento único via Pix. Sem mensalidade escondida, sem recorrência automática — renova só se quiser, na mão.</p>
      <ul class="ticks">
        <li>Edição de mídia no aparelho; OCR usa rede para carregar modelos. Ativação e uso podem sincronizar quando configurados.</li>
        <li>Print → Texto <b>sem cota diária no Pro</b> (grátis: 5 leituras com texto/dia; até 20 MiB por imagem)</li>
        <li>Lote: até 5 vídeos por receita → um ZIP; imagens e formatos têm ZIP no redimensionador grátis.</li>
        <li>Corte com recodificação e legendas SRT locais. Transcrição automática exige Whisper configurado e confirmação antes de enviar áudio.</li>
        <li>${SUPPORT_WA ? 'Suporte pelo WhatsApp para dúvidas de criativo' : 'Suporte pelo atendimento da compra/FAQ'}</li>
      </ul>
      ${SUPPORT_WA ? `<a class="btn" href="${SUPPORT_WA}" target="_blank" rel="noopener noreferrer">Falar com suporte pelo WhatsApp ↗</a>` : '<a href="#faq">Consultar FAQ e atendimento da compra →</a>'}
      <div id="pr-status" class="plan-status" hidden></div>
      <div class="row" style="margin-top:18px">
        <label class="fld grow" style="margin-left:auto">Código de ativação
          <input type="text" id="pr-code" placeholder="EC-XXXXXX" autocomplete="off">
        </label>
        <button class="btn acc" id="pr-activate">Ativar</button>
      </div>
      <div id="pr-note" hidden style="margin-top:10px;color:var(--ok);font-size:13px;font-weight:600">Pro ativado por 30 dias. Bom trabalho! 🚀</div>
    </section>

    <section class="card">
      <h2>Pagar via Pix</h2>
      <p class="sub">Entre antes de continuar ao pagamento. Pagamento único, sem recorrência. O acesso por sessão não comprova pagamento; a ativação por código continua disponível.</p>
      ${payload ? `
        <ol class="steps">
          <li>Toque em <b>Pagar agora</b> abaixo e finalize o Pix no app do seu banco (${PRECO})</li>
          <li>Após a confirmação, obtenha o código <b>EC-XXXXXX</b> pelo atendimento da compra${SUPPORT_WA ? ' (apoio: WhatsApp do suporte)' : '/FAQ'}</li>
          <li>Cole o código no campo ao lado → Pro ativo por 30 dias</li>
        </ol>
        <div class="row" style="margin-top:14px">
          <a class="btn acc" id="pr-checkout" href="${CHECKOUT}" target="_blank" rel="noopener">Pagar ${PRECO} agora →</a>
        </div>
        <details style="margin-top:14px">
          <summary style="cursor:pointer;color:var(--mut);font-size:13px">Checkout fora do ar? Pague direto no Pix copia-e-cola</summary>
          <div class="copybox" id="pr-payload" style="margin-top:10px">${payload}</div>
          <div class="row" style="margin-top:10px"><button class="btn" id="pr-copy">⧉ Copiar Pix</button></div>
        </details>`
      : `
        <ol class="steps">
          <li>Toque em <b>Pagar agora</b> abaixo e finalize o Pix no app do seu banco (${PRECO})</li>
          <li>Após a confirmação, obtenha o código <b>EC-XXXXXX</b> pelo atendimento da compra${SUPPORT_WA ? ' (apoio: WhatsApp do suporte)' : '/FAQ'}</li>
          <li>Cole o código no campo ao lado → Pro ativo por 30 dias</li>
        </ol>
        <div class="row" style="margin-top:14px">
          <a class="btn acc" id="pr-checkout" href="${CHECKOUT}" target="_blank" rel="noopener">Pagar ${PRECO} agora →</a>
        </div>`}
    </section>

    
  </div>`;

  const $ = (s) => root.querySelector(s);
  const actBtn = $('#pr-activate');
  $('#pr-checkout').addEventListener('click', requireCheckout);
  const demo = document.createElement('button');
  demo.className = 'auth-link'; demo.id = 'pr-demo-order';
  demo.textContent = 'Simular pedido local · sem cobrança';
  $('#pr-checkout').parentElement.after(demo);
  const demoResult = document.createElement('p');
  demoResult.id = 'pr-demo-result'; demoResult.setAttribute('role', 'status');
  demo.after(demoResult);
  demo.onclick = event => {
    if (!getSession()) { requireCheckout(event); return; }
    try {
      const order = createDemoOrder();
      demoResult.replaceChildren(document.createTextNode(`Demo local · pedido ${order.id} aguardando pagamento simulado. Nenhuma cobrança foi criada. `));
      const link = document.createElement('a'); link.href = '#conta'; link.textContent = 'Ver em meus pedidos →'; demoResult.append(link);
      toast('Pedido demo local criado. Nenhum pagamento realizado.');
    } catch { toast('Não foi possível salvar o pedido local neste navegador.', 'err'); }
  };
  // ativação remota: o código precisa existir na tabela `activations` (RPC vincula ao aparelho).
  // fallback local só se o Supabase não estiver configurado no build.
  if (actBtn) actBtn.onclick = async () => {
    actBtn.disabled = true;
    const r = await activateRemote($('#pr-code').value);
    renderChip();
    if (!r.ok) { actBtn.disabled = false; return toast(r.err, 'err'); }
    actBtn.disabled = true;
    $('#pr-code').disabled = true;
    actBtn.dataset.activated = '1';
    $('#pr-note').hidden = false;
    toast('Pro ativado!', 'ok');
  };
  const cp = $('#pr-copy');
  if (cp) cp.onclick = async () => {
    if (!getSession()) { requireCheckout(); return; }
    try { await navigator.clipboard.writeText(payload); toast('Pix copiado — cola no banco', 'ok'); }
    catch { toast('Não deu pra copiar — selecione manualmente', 'err'); }
  };

  renderChip();
  return {};
}
