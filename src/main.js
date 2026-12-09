// ============================================================
// Núcleo do app v2: home em grade de ferramentas (padrão
// rateiohot.com/ferramentas), navegação por ferramenta,
// portão PRO na suíte de vídeo e estado de plano.
// ============================================================
import './styles.css';
import * as plan from './lib/plan.js';
import { getPrecoPro, fmtPreco, SUPPORT_WA } from './lib/offer.js';
import { initResizer } from './tools/resizer.js';
import { initWatermark } from './tools/watermark.js';
import { initOcr } from './tools/ocr.js';
import { initFonts } from './tools/fonts.js';
import { initPro } from './tools/pro.js';
import { getSession, signOut } from './auth/session.js';
import { initLogin, initAccount } from './auth/views.js';
// --- suíte de vídeo (paridade com o Rateio Hot; toda a engine vive em lib/video.js) ---
import { initCloaker } from './tools/cloaker.js';
import { initClean } from './tools/clean.js';
import { initCaptions } from './tools/captions.js';
import { initCompress } from './tools/compress.js';
import { initAudio } from './tools/vaudio.js';
import { initVresize } from './tools/vresize.js';
import { initTrim } from './tools/vtrim.js';
import { initVM } from './tools/vm.js';
import { initPreview } from './tools/vpreview.js';
import { initBatch } from './tools/batch.js';

// ---------- toast ----------
let toastTimer = null;
let lastSessionIdentity = '';
export function toast(msg, kind = '') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = `toast show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = 'toast'; }, 2600);
}

// ---------- plano (selo fixo + portões PRO) ----------
function renderChip() {
  plan.refreshState(); // re Lê do localStorage (ativou em outra aba/tool?)
  const el = document.getElementById('plan-chip');
  const usage = plan.todayUsage();
  const session = getSession();
  const access = plan.getEntitlement();
  const studioAccess = access.source === 'local' && plan.isStudio();
  const sessionAccess = access.source === 'local' && session;
  const fallback = plan.entitlementConfigured && access.mode === 'local/demo' ? ' · local/demo' : '';
  const sessionIdentity = session ? `${session.mode}:${session.email}:${session.expiresAt}` : '';
  const sessionChanged = sessionIdentity !== lastSessionIdentity;
  lastSessionIdentity = sessionIdentity;
  if (studioAccess) {
    el.textContent = 'ESTÚDIO · ilimitado';
    el.classList.add('pro');
  } else if (sessionAccess) {
    el.textContent = session.mode === 'demo' ? 'DEMO LOCAL · acesso simulado' : 'SESSÃO · acesso neste navegador';
    el.classList.add('pro');
  } else if (plan.isPro()) {
    el.textContent = `PRO · ${plan.proTimeLeft()} restantes`;
    el.classList.add('pro');
  } else {
    el.textContent = `Grátis · ${usage.left}/5 prints hoje`;
    el.classList.remove('pro');
  }
  el.title = studioAccess ? 'Acesso de estúdio sem vencimento'
    : sessionAccess ? 'Gate client-side por sessão. Não comprova compra ou assinatura.'
    : plan.isPro() ? `Válido até ${new Date(plan.proUntil()).toLocaleString('pt-BR')}. Renovação manual.`
    : `Plano gratuito · Pro ${fmtPreco()} / 30 dias`;
  el.textContent += fallback;
  el.title += fallback ? ' · local/demo (servidor indisponível)' : access.source === 'checking' ? ' · Consultando ativação no servidor.' : '';
  const status = document.getElementById('pr-status');
  if (status) {
    status.hidden = !plan.isPro() && !plan.proUntil();
    status.classList.toggle('expired', !plan.isPro());
    status.textContent = studioAccess ? 'Acesso de estúdio · ilimitado, sem vencimento'
      : sessionAccess ? 'Acesso por sessão neste navegador. Não comprova pagamento. ' + (session.mode === 'demo' ? 'Demo local: nenhuma conta real criada.' : 'Sessão confirmada pelo serviço remoto.')
      : plan.isPro() ? `Tempo restante: ${plan.proTimeLeft()}. Válido até ${new Date(plan.proUntil()).toLocaleString('pt-BR')}.`
      : 'Seu Pro expirou. Ative um novo código para renovar por 30 dias. Sem cobrança automática.';
    status.textContent += fallback;
  }
  // Uma ativação concluída bloqueia o código usado; o vencimento libera a renovação.
  const activate = document.getElementById('pr-activate');
  if (!plan.isPro() && activate?.dataset.activated) {
    delete activate.dataset.activated;
    activate.disabled = false;
    const code = document.getElementById('pr-code');
    code.disabled = false;
    code.value = '';
    document.getElementById('pr-note').hidden = true;
  }
  applyGates();
  document.getElementById('sec-ocr')?.refresh?.();
  const account = document.getElementById('account-chip');
  if (account) {
    account.dataset.session = session?.mode || 'guest';
    document.getElementById('account-chip-label').textContent = session ? (session.mode === 'demo' ? 'Demo local' : 'Minha conta') : 'Entrar';
    document.getElementById('profile-login').hidden = !!session;
    document.getElementById('profile-logout').hidden = !session;
  }
  if (sessionChanged && ['login', 'conta'].includes(current)) document.getElementById('sec-' + current)?.refresh?.();
}
window.__ecRenderChip = renderChip; // usado pelos tools após mudar estado

// ---------- catálogo de ferramentas ----------
// Ordem espelha a do Rateio Hot (print, fontes, texto, variacoes,
// limpar, legendas, comprimir, extrair, redimensionar, lote,
// cortar, marca, previa, audio). tag: free | pro | plan
const TOOLS = [
  { id: 'ocr', ico: '🧾', t: 'Print → Texto', d: 'Transforma screenshot de copy em texto editável. OCR PT+EN no aparelho.', tag: 'free', tn: 'Grátis · 5/dia', init: initOcr },
  { id: 'fonts', ico: 'Ａ', t: 'Fontes & Cloaker de Texto', d: '18 estilos Unicode + marca invisível. O visual segue igual, os bytes não.', tag: 'free', tn: 'Grátis · ilimitado', init: initFonts },
  { id: 'resizer', ico: '🖼️', t: 'Redimensionar imagem', d: '9:16 · 4:5 · 1:1 · 16:9 nos tamanhos exatos de anúncio.', tag: 'free', tn: 'Grátis', init: initResizer },
  { id: 'watermark', ico: '✍️', t: 'Legenda & marca (imagem)', d: 'Texto em 6 posições com faixa · marca em tilé diagonal.', tag: 'free', tn: 'Grátis', init: initWatermark },
  { id: 'cloaker', ico: '🕶️', t: 'Cloaker de criativo', d: 'Reexporte vídeo com sobreposição de imagem, fade e extensão final.', tag: 'pro', tn: 'PRO', init: initCloaker },
  { id: 'clean', ico: '🧼', t: 'Limpar metadados', d: 'Tira localização, data e aparelho de imagem, vídeo e áudio.', tag: 'pro', tn: 'PRO', init: initClean },
  { id: 'captions', ico: '💬', t: 'Legendas com SRT', d: 'Importe ou cole um SRT e grave as legendas no vídeo. Transcrição depende de serviço configurado.', tag: 'pro', tn: 'PRO', init: initCaptions },
  { id: 'compress', ico: '🗜️', t: 'Comprimir vídeo', d: 'Menos MB com a mesma cara — comparativo antes/depois na hora.', tag: 'pro', tn: 'PRO', init: initCompress },
  { id: 'audio', ico: '🎧', t: 'Áudio', d: 'Extrai a trilha do vídeo ou sobrepõe a sua por cima com mixagem.', tag: 'pro', tn: 'PRO', init: initAudio },
  { id: 'vresize', ico: '⤢', t: 'Redimensionar vídeo', d: 'Um vídeo gravado num formato, pronto pra todas as redes.', tag: 'pro', tn: 'PRO', init: initVresize },
  { id: 'trim', ico: '✂️', t: 'Cortar vídeo', d: 'Corta início e fim sem perder qualidade percebida.', tag: 'pro', tn: 'PRO', init: initTrim },
  { id: 'vm', ico: '🔥', t: 'Marca em vídeo', d: 'Legenda ou tilé queimados no frame, com prévia ao vivo.', tag: 'pro', tn: 'PRO', init: initVM },
  { id: 'preview', ico: '👀', t: 'Gerador de preview', d: 'Borrão ou pixelado na parte quente — no todo ou só até X segundos.', tag: 'pro', tn: 'PRO', init: initPreview },
  { id: 'batch', ico: '📦', t: 'Lote', d: 'Mesmo tratamento em até 5 vídeos → um único ZIP pra subir.', tag: 'pro', tn: 'PRO', init: initBatch },
  { id: 'pro', ico: '⭐', t: 'Plano Pro', d: `${fmtPreco()} / 30 dias via Pix. Renovação manual, nunca recorrência automática.`, tag: 'plan', tn: fmtPreco(), init: initPro },
];
const BY_ID = Object.fromEntries([...TOOLS, { id: 'login', init: initLogin }, { id: 'conta', init: initAccount }].map((t) => [t.id, t]));
const GROUPS = [
  { id: 'texto', title: 'Texto', description: 'Da captura à copy editável.', ids: ['ocr', 'fonts'] },
  { id: 'imagem', title: 'Imagem', description: 'Formato, identidade e arquivos limpos.', ids: ['resizer', 'watermark', 'clean'] },
  { id: 'video', title: 'Vídeo', description: 'Do primeiro corte ao arquivo final.', ids: ['cloaker', 'captions', 'compress', 'audio', 'vresize', 'trim', 'vm', 'preview'] },
  { id: 'lote', title: 'Lote', description: 'Menos repetição. Mais criativos prontos.', ids: ['batch'] },
];
const CHECKOUT = import.meta.env.VITE_SHARK_CHECKOUT || 'https://pay.sharkautomacoes.com/03a3b37c';
const FAQS = [
  ['O que posso usar grátis?', 'Print → Texto permite 5 extrações com texto por dia. Fontes & Cloaker de Texto, Redimensionar imagem e Legenda & marca em imagem são gratuitos. O Pro libera as dez ferramentas Pro e OCR ilimitado durante a validade.'],
  ['Quanto custa o Pro? A renovação é automática?', `O Pro custa ${fmtPreco()} por 30 dias. A renovação é manual: não há cobrança recorrente automática. O pagamento é feito no checkout Shark, fora do estúdio.`],
  ['Como ativo meu acesso?', 'Após a confirmação do pagamento, obtenha seu código pelo atendimento indicado na compra. Abra Plano Pro e cole o código no campo de ativação. A liberação automática por webhook não é uma garantia deste estúdio.'],
  ['Quais são os limites dos arquivos?', 'Cada ferramenta informa seus limites de tipo, tamanho e quantidade na tela. Lote aceita até 5 vídeos. O tempo de processamento depende do arquivo, do navegador e da memória disponível no aparelho.'],
  ['Quais formatos posso baixar?', 'As ferramentas de imagem oferecem saídas conforme a operação, como PNG e JPEG; o lote pode gerar ZIP. Vídeo usa MP4 quando o navegador suporta o codec necessário e WebM como alternativa. Confira o formato indicado antes de baixar.'],
  ['Meus arquivos são enviados para um servidor?', 'A edição de imagem e vídeo processa no aparelho. OCR baixa biblioteca e modelos pela rede. Uso e ativação podem consultar um serviço configurado; pagamento ocorre na Shark. Se a transcrição remota estiver habilitada e você a solicitar, o áudio será enviado ao serviço de transcrição.'],
  ['Legendas SRT são o mesmo que transcrição automática?', 'Não. Importar ou colar um SRT está disponível na ferramenta de legendas do Pro. Gerar legendas a partir da fala exige um serviço de transcrição configurado no estúdio (VITE_WHISPER_URL); sem ele, use um SRT pronto.'],
  ['O plano e o uso ficam salvos?', 'Este navegador guarda o estado de uso e do plano no aparelho. Limpar dados do site ou trocar de navegador pode afetar esse estado. A validação remota de códigos e o espelho de uso dependem da configuração do serviço.'],
  ['Onde encontro suporte e contato?', 'Para pagamento e código, use o canal de atendimento indicado na sua compra no checkout Shark. Os canais sociais oficiais do estúdio ainda não foram informados; nenhum perfil de terceiros é apresentado como suporte.'],
];
const ICONS = {
  ocr: '<path d="M6 3H3v5m15-5h3v5M3 16v5h5m13-5v5h-5M7 8h10M7 12h10M7 16h6"/>',
  fonts: '<path d="m4 20 7-16 7 16M7 14h8m1-6h6m-3 0v12"/>',
  resizer: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m4 16 5-5 4 4 3-3 5 5M8 7h.01"/>',
  watermark: '<path d="m4 20 4-1L20 7l-4-4L4 15v5Zm9-14 4 4M3 22h18"/>',
  clean: '<path d="m12 3 2 6 7 2-7 2-2 7-2-7-7-2 7-2 2-6Zm7 13 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z"/>',
  video: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 8 6 4-6 4V8Z"/>',
  batch: '<rect x="7" y="7" width="14" height="14" rx="2"/><path d="M17 7V3H3v14h4m5-6 5 3-5 3v-6Z"/>',
  pro: '<path d="m3 6 4 4 5-7 5 7 4-4-2 13H5L3 6Zm3 9h12"/>',
};
const icon = (id) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id] || ICONS.video}</svg>`;
function toolCard(t) {
  return `<button class="tcard" data-t="${t.id}"><span class="tcard-top"><span class="tico">${icon(t.id)}</span><i class="ttag ${t.tag}">${t.tn}</i></span><span class="tt">${t.t}</span><span class="td">${t.d}</span><span class="tcard-bottom"><span>${t.tag === 'plan' ? 'CONHECER PLANO' : 'ABRIR FERRAMENTA'}</span><span aria-hidden="true">↗</span></span></button>`;
}

// ---------- estado de navegação ----------
const api = { toast, plan, renderChip, requireCheckout };
const view = document.getElementById('view');
let current = null;

function applyGates() {
  for (const t of TOOLS) {
    if (t.tag !== 'pro') continue;
    const sec = document.getElementById('sec-' + t.id);
    if (sec) sec.classList.toggle('locked', !plan.isPro());
  }
  // cards da home mostram cadeado no estado atual
  view.querySelectorAll('.tcard[data-t]').forEach((c) => c.classList.toggle('islocked', BY_ID[c.dataset.t]?.tag === 'pro' && !plan.isPro()));
}

function mount(t) {
  let sec = document.getElementById('sec-' + t.id);
  if (!sec) {
    sec = document.createElement('section');
    sec.className = 'tool';
    sec.id = 'sec-' + t.id;
    sec.hidden = true;
    view.appendChild(sec);
  }
  if (!sec.dataset.ready) {
    t.init(sec, api);
    if (t.tag === 'pro') {
      const g = document.createElement('div');
      g.className = 'gate';
      g.innerHTML = `<div class="gatebox"><span aria-hidden="true">🔒</span><div><b>Desbloqueada com o Pro</b><div class="gd">Dez ferramentas Pro + OCR ilimitado por ${fmtPrice()}, com renovação manual. Edição de mídia no aparelho; veja os serviços de rede em <a href="#privacidade">Privacidade</a>.</div></div><a class="btn acc sm" href="#pro">Ver plano</a></div>`;
      sec.prepend(g);
    }
    sec.dataset.ready = '1';
  }
  return sec;
}
function fmtPrice() { return `${fmtPreco()} / 30 dias`; }

// ---------- navegação: cada view é uma entrada REAL do histórico ----------
// (antes era replaceState, que trocava a URL sem criar entrada nova —
// por isso os botões voltar/avançar do navegador não faziam nada)
function paint(id) { // só renderiza o estado atual do hash, não mexe na pilha
  document.querySelectorAll('.top-nav a[href^="#"]').forEach((link) => {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (!id || !BY_ID[id]) {
    if (current !== null) {
      current = null;
      view.querySelectorAll('.tool').forEach((s) => { s.hidden = true; });
      home.hidden = false;
      document.getElementById('nav-back').hidden = true;
    }
    return;
  }
  const t = BY_ID[id];
  if (current === id) return;
  current = id;
  home.hidden = true;
  const section = mount(t); // cria a seção ANTES do loop (seção nova nasce hidden=true)
  section.refresh?.();
  view.querySelectorAll('.tool').forEach((s) => { s.hidden = s.id !== 'sec-' + id; });
  applyGates();
  document.getElementById('nav-back').hidden = false;
}
const curId = () => (location.hash || '').slice(1);
function requireCheckout(event) {
  if (getSession()) return true;
  event?.preventDefault();
  sessionStorage.setItem('ec_auth_return', 'pro');
  go('login');
  toast('Entre para continuar no pagamento. Seu estado foi preservado.');
  return false;
}
function go(id) { // ação do usuário (card, voltar interno) → entrada NOVA no histórico
  paint(id);
  const frag = id ? '#' + id : '';
  if (location.hash !== frag) {
    try { history.pushState(null, '', location.pathname + location.search + frag); } catch { /* file:// */ }
  }
  window.scrollTo({ top: 0 });
}
function onNav() { // voltar/avançar do navegador ou edição de endereço → renderiza sem criar entrada
  const id = curId();
  paint(id);
  const section = !BY_ID[id] && document.getElementById(id);
  if (section) section.scrollIntoView({ block: 'start' });
  else window.scrollTo({ top: 0 });
}

// ---------- home (grade) ----------
const home = document.createElement('div');
home.className = 'home';
home.innerHTML = `
  <section class="landing-hero" aria-labelledby="landing-title">
    <div class="landing-copy">
      <p class="landing-eyebrow"><span></span> O SEU ESTÚDIO, EM UMA ABA</p>
      <h1 id="landing-title" class="landing-title"><span>DA IDEIA</span><span>AO <em>CRIATIVO.</em></span></h1>
      <p class="landing-lede">Imagem e vídeo. Do seu jeito.</p>
      <p class="landing-description">Redimensione, legende, corte e prepare seus arquivos em um só lugar. Seu próximo criativo começa aqui.</p>
      <div class="landing-actions">
        <a class="landing-button" href="#ferramentas">Explorar ferramentas <span aria-hidden="true">↗</span></a>
        <a class="landing-text-link" href="#pro">Conhecer o Pro <span aria-hidden="true">↗</span></a>
      </div>
      <p class="landing-free"><span aria-hidden="true">✓</span> Comece grátis. Sem cadastro.</p>
    </div>
    <figure class="landing-art">
      <div class="landing-art-label"><span>ANATA / CREATIVE TOOLKIT</span><span>01 — 15</span></div>
      <div class="landing-orbit" aria-hidden="true"></div>
      <img class="landing-coin" src="${import.meta.env.BASE_URL}assets/moeda-neon.webp" alt="Moeda cromada ANATA DO HOT com coroa e detalhes verdes" width="1254" height="1254" fetchpriority="high">
      <figcaption class="landing-art-caption"><span class="landing-caption-icon" aria-hidden="true">↗</span><span>IMAGEM + VÍDEO<strong>Um só lugar. Mais possibilidades.</strong></span></figcaption>
      <span class="landing-art-corner" aria-hidden="true">FEITO PARA CRIAR</span>
    </figure>
  </section>
  <div class="landing-facts" aria-label="Sobre o Estúdio">
    <span><i aria-hidden="true">↗</i> Direto no navegador</span>
    <span><i aria-hidden="true">◈</i> Edição de mídia no aparelho</span>
    <span><i aria-hidden="true">⊕</i> 4 ferramentas grátis · 10 Pro</span>
  </div>
  <section class="grid-wrap" id="ferramentas" aria-labelledby="tools-title">
    <div class="grid-head">
      <div><p class="landing-section-label">01 / SUA CAIXA DE FERRAMENTAS</p><h2 id="tools-title">Menos etapas.<br>Mais possibilidades.</h2></div>
      <p>Da primeira imagem ao vídeo final.<br>Escolha uma ferramenta e comece a criar.</p>
    </div>
    <div class="catalog-index" aria-label="Escolha pelo resultado">${GROUPS.map((g) => `<a href="#resultado-${g.id}">${g.title} <span>${g.ids.length.toString().padStart(2, '0')}</span></a>`).join('')}</div>
    ${GROUPS.map((g) => `<section class="tool-group" id="resultado-${g.id}" aria-labelledby="group-${g.id}"><div class="group-head"><h3 id="group-${g.id}">${g.title}<span>${g.ids.length.toString().padStart(2, '0')}</span></h3><p>${g.description}</p></div><div class="tgrid">${g.ids.map((id) => toolCard(BY_ID[id])).join('')}</div></section>`).join('')}
    <div class="catalog-plan">${toolCard(BY_ID.pro)}<p>14 ferramentas. Um fluxo mais simples.<br>Comece com as gratuitas ou abra o estúdio completo com o Pro.</p></div>
  </section>
  <section class="landing-how" id="como-funciona" aria-labelledby="how-title">
    <div><p class="landing-section-label">02 / SEM COMPLICAÇÃO</p><h2 id="how-title">Abriu. Editou.<br><em>Baixou.</em></h2><p>O processo é simples.<br>O controle continua com você.</p></div>
    <ol class="landing-steps">
      <li><span>01</span><div><h3>Escolha sua ferramenta</h3><p>Imagem, vídeo ou texto: vá direto ao que precisa.</p></div></li>
      <li><span>02</span><div><h3>Deixe com a sua cara</h3><p>Carregue seu arquivo e ajuste o formato, o texto ou o corte.</p></div></li>
      <li><span>03</span><div><h3>Baixe e use</h3><p>Salve o resultado no seu aparelho e siga criando.</p></div></li>
    </ol>
  </section>
  <section class="landing-pro" id="plano" aria-labelledby="landing-pro-title">
    <div><p class="landing-section-label">03 / O ESTÚDIO COMPLETO</p><h2 id="landing-pro-title">Seu próximo passo?<br><em>Estúdio Pro.</em></h2><p>Toda a suíte de vídeo e prints ilimitados.<br>Um pagamento. Trinta dias para criar.</p></div>
    <div class="landing-price"><span class="landing-price-label">ACESSO POR 30 DIAS</span><p><span>R$ </span>${getPrecoPro().split(".")[0]}<small>,${getPrecoPro().split(".")[1]}</small></p><span class="landing-price-note">Renovação manual · sem recorrência</span><a class="landing-button" data-checkout target="_blank" rel="noopener noreferrer">Pagar ${fmtPreco()} <span aria-hidden="true">↗</span></a><a class="landing-text-link" href="#pro">Já tem código? Ative seu Pro →</a></div>
  </section>
  <section class="landing-faq" id="faq" aria-labelledby="faq-title"><div class="section-intro"><p class="landing-section-label">04 / ANTES DE COMEÇAR</p><h2 id="faq-title">Sem dúvidas.<br>Mais criação.</h2><p>O que está incluído, como ativar e o que acontece com seus arquivos.</p></div><div class="faq-list">${FAQS.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
  <section class="institutional" id="sobre" aria-labelledby="about-title"><div><p class="landing-section-label">FEITO PARA O SEU FLUXO</p><h2 id="about-title">Seu arquivo. Sua criação.<br>Seu controle.</h2><p>ANATA DO HOT é um estúdio de ferramentas para preparar criativos de texto, imagem e vídeo. Uma ferramenta por vez, direto no navegador.</p></div><div id="privacidade"><h3>Discrição e privacidade</h3><p>A edição de mídia processa no aparelho. A conexão pode ser usada para baixar OCR e modelos, registrar uso e validar códigos quando configurado, acessar pagamento e, se solicitada, transcrição remota. O login remoto envia seu e-mail ao provedor configurado; sessão e pedidos demo ficam neste navegador, com identificação de demo local.</p><p>Use arquivos próprios ou autorizados. O resultado e os formatos disponíveis dependem do navegador. <a href="#faq">Consulte formatos e limites →</a></p></div></section>
  <footer class="landing-footer"><div class="footer-columns"><div class="footer-identity"><a href="#" class="landing-footer-brand">ANATA DO <span>HOT</span></a><p>Texto, imagem e vídeo.<br>Um estúdio no seu navegador.</p><a href="#sobre">Conheça o estúdio ↗</a></div><div><h3>Produto</h3><a href="#ferramentas">Todas as ferramentas</a><a href="#resultado-texto">Texto</a><a href="#resultado-imagem">Imagem</a><a href="#resultado-video">Vídeo</a><a href="#resultado-lote">Lote</a></div><div><h3>Estúdio Pro</h3><a href="#pro">Plano e ativação</a><a href="#conta">Minha conta e pedidos</a><a href="#login">Entrar / criar acesso</a><a data-checkout target="_blank" rel="noopener noreferrer">Pagar ${fmtPreco()} / 30 dias ↗</a><p>Renovação manual.<br>Sem recorrência automática.</p><a href="#como-funciona">Como funciona</a></div><div id="suporte"><h3>Suporte e contato</h3><a href="#faq">Dúvidas frequentes</a>${SUPPORT_WA ? `<a class="btn" href="${SUPPORT_WA}" target="_blank" rel="noopener noreferrer">Suporte pelo WhatsApp &#8599;</a>` : `<a data-checkout target="_blank" rel="noopener noreferrer">Atendimento da compra &#8599;</a>`}<a href="#privacidade">Privacidade e uso</a><p>Use o canal indicado na compra para pagamento e código. Canais sociais oficiais ainda não informados.</p></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} ANATA DO HOT</span><p>Ferramentas para criadores adultos. Discrição no seu fluxo; use mídia própria ou autorizada.</p><a href="#landing-title">Voltar ao início ↑</a></div></footer>
`;
view.prepend(home);
home.querySelectorAll('[data-checkout]').forEach((link) => { link.href = CHECKOUT; });
home.querySelectorAll('[data-checkout]').forEach((link) => link.addEventListener('click', requireCheckout));

document.getElementById('nav-back').onclick = () => go('');
home.querySelectorAll('.tcard').forEach((c) => { c.onclick = () => go(c.dataset.t); });

// One navigation tree serves desktop disclosure and the native modal drawer.
const nav = document.getElementById('site-nav');
const drawer = document.getElementById('mobile-menu');
const menuToggle = document.getElementById('menu-toggle');
const mobile = matchMedia('(max-width: 899px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
nav.innerHTML = `<div class="nav-disclosure"><button class="nav-trigger" id="tools-trigger" aria-expanded="false" aria-controls="tools-panel">Ferramentas <span aria-hidden="true">⌄</span></button><div class="tools-panel" id="tools-panel" hidden><div class="nav-groups">${GROUPS.map((g) => `<details class="nav-group" open><summary>${g.title}<span aria-hidden="true">+</span></summary><ul>${g.ids.map((id) => `<li><a href="#${id}"><span class="nav-icon">${icon(id)}</span><span>${BY_ID[id].t}<small>${BY_ID[id].tn}</small></span></a></li>`).join('')}</ul></details>`).join('')}</div><div class="panel-footer"><a href="#ferramentas">Todas as ferramentas ↗</a><a href="#pro">Conhecer o Pro ↗</a></div></div></div><a href="#como-funciona">Como funciona</a><a href="#faq">FAQ</a><a class="top-pro" href="#pro">Plano Pro <span aria-hidden="true">↗</span></a>`;
const disclosure = nav.querySelector('.nav-disclosure');
const toolsTrigger = document.getElementById('tools-trigger');
const toolsPanel = document.getElementById('tools-panel');
let hoverTimer;
let savedOverflow = '';
function setTools(open) {
  clearTimeout(hoverTimer);
  toolsTrigger.setAttribute('aria-expanded', String(open));
  toolsPanel.hidden = !open;
}
function closeDrawer() {
  if (drawer.open) drawer.close();
}
drawer.addEventListener('close', () => {
  document.body.style.overflow = savedOverflow;
  menuToggle.setAttribute('aria-expanded', 'false');
  setTools(false);
});
menuToggle.addEventListener('click', () => {
  savedOverflow = document.body.style.overflow;
  drawer.showModal();
  document.body.style.overflow = 'hidden';
  menuToggle.setAttribute('aria-expanded', 'true');
  document.getElementById('menu-close').focus();
});
document.getElementById('menu-close').addEventListener('click', closeDrawer);
drawer.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;
  const items = [...drawer.querySelectorAll('button, a[href], summary')].filter((el) => el.checkVisibility());
  const first = items[0];
  const last = items.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
drawer.addEventListener('click', (event) => {
  const box = drawer.getBoundingClientRect();
  if (event.target === drawer && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) closeDrawer();
});
function layoutNav() {
  closeDrawer();
  setTools(false);
  menuToggle.hidden = !mobile.matches;
  (mobile.matches ? drawer : document.querySelector('.top-inner')).append(nav);
  nav.querySelectorAll('.nav-group').forEach((group, index) => {
    group.removeAttribute('name');
    group.open = !mobile.matches || index === 0;
    group.querySelector('summary').tabIndex = mobile.matches ? 0 : -1;
    if (mobile.matches) group.name = 'tool-category';
  });
}
mobile.addEventListener('change', layoutNav);
layoutNav();
toolsTrigger.addEventListener('click', () => setTools(toolsPanel.hidden));
toolsTrigger.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    setTools(true);
    (mobile.matches ? toolsPanel.querySelector('summary') : toolsPanel.querySelector('a')).focus();
  }
});
disclosure.addEventListener('pointerenter', (event) => {
  if (mobile.matches || event.pointerType !== 'mouse') return;
  clearTimeout(hoverTimer);
  hoverTimer = setTimeout(() => setTools(true), 140);
});
disclosure.addEventListener('pointerleave', () => {
  if (mobile.matches || disclosure.contains(document.activeElement)) return;
  clearTimeout(hoverTimer);
  hoverTimer = setTimeout(() => setTools(false), 220);
});
disclosure.addEventListener('focusout', (event) => {
  if (!disclosure.contains(event.relatedTarget)) setTools(false);
});
document.addEventListener('click', (event) => { if (!disclosure.contains(event.target)) setTools(false); });
nav.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !toolsPanel.hidden) {
    event.preventDefault();
    event.stopPropagation();
    setTools(false);
    toolsTrigger.focus();
  }
});
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    setTools(false);
    closeDrawer();
  }
});

// Reveal only below the fold, keeping content visible without the API or JS.
const revealBlocks = home.querySelectorAll('.tool-group, .landing-how, .landing-pro, .landing-faq, .institutional');
let revealObserver;
function setupReveals() {
  revealObserver?.disconnect();
  revealBlocks.forEach((el) => el.classList.remove('reveal-pending'));
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        target.classList.remove('reveal-pending');
        revealObserver.unobserve(target);
      }
    });
  }, { threshold: 0.08 });
  revealBlocks.forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight) {
      revealObserver.observe(el);
      el.classList.add('reveal-pending');
    }
  });
}
home.addEventListener('focusin', (event) => event.target.closest('.reveal-pending')?.classList.remove('reveal-pending'));
reducedMotion.addEventListener('change', setupReveals);
setupReveals();
const header = document.querySelector('.top');
const accountChip = document.getElementById('account-chip');
document.getElementById('profile-logout').onclick = () => {
  signOut(); plan.signOutStudio(); renderChip();
  document.getElementById('profile-menu').open = false;
  document.getElementById('account-chip-label').focus();
  toast('Você saiu deste acesso. Ativações por código são preservadas.');
};
document.addEventListener('click', event => {
  if (!accountChip.contains(event.target) || event.target.closest('a')) document.getElementById('profile-menu').open = false;
});
accountChip.addEventListener('keydown', event => {
  if (event.key === 'Escape') { document.getElementById('profile-menu').open = false; document.getElementById('account-chip-label').focus(); }
});
window.addEventListener('ec-session', () => {
  renderChip();
  if (current === 'conta') document.getElementById('sec-conta')?.refresh?.();
});
window.addEventListener('scroll', () => {
  if (scrollY > 48) header.classList.add('compact');
  else if (scrollY < 16) header.classList.remove('compact');
}, { passive: true });

// ---------- deep link por hash (#cloaker, #pro, …) + voltar/avançar do navegador ----------
// back/forward disparam popstate (+hashchange quando só o fragmento muda); o paint é
// idempotente (guarda por `current`), então os dois eventos renderizando é seguro.
window.addEventListener('hashchange', onNav);
window.addEventListener('popstate', onNav);
window.addEventListener('load', onNav);
window.__ecGo = go; // navegação pra tools que precisam levar o usuário a outra tela (ex.: portão → Pro)
paint(curId()); // entrada inicial: respeita o hash já presente na URL

renderChip();
const refreshEntitlement = () => plan.refreshEntitlement().then(renderChip);
refreshEntitlement();
setInterval(() => { if (!document.hidden) refreshEntitlement(); }, 60000);
// Revalida o prazo também ao voltar de uma aba suspensa ou ativar em outra aba.
setInterval(() => { if (!document.hidden) renderChip(); }, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { renderChip(); refreshEntitlement(); } });
window.addEventListener('storage', (event) => {
  if (['ec_state_v1', 'ec_session_v1', 'ec_device_v1', 'ec_entitlement_v1', null].includes(event.key)) {
    renderChip();
    refreshEntitlement();
    if (['login', 'conta'].includes(current)) document.getElementById('sec-' + current)?.refresh?.();
  }
});
