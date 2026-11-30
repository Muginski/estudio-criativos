// ============================================================
// Núcleo do app v2: home em grade de ferramentas (padrão
// rateiohot.com/ferramentas), navegação por ferramenta,
// portão PRO na suíte de vídeo e estado de plano.
// ============================================================
import './styles.css';
import * as plan from './lib/plan.js';
import { initResizer } from './tools/resizer.js';
import { initWatermark } from './tools/watermark.js';
import { initOcr } from './tools/ocr.js';
import { initFonts } from './tools/fonts.js';
import { initPro } from './tools/pro.js';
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
  if (plan.isStudio()) {
    el.textContent = 'ESTÚDIO · ilimitado';
    el.classList.add('pro');
  } else if (plan.isPro()) {
    el.textContent = `PRO · ${plan.proTimeLeft()} restantes`;
    el.classList.add('pro');
  } else {
    el.textContent = `Grátis · ${usage.left}/5 prints hoje`;
    el.classList.remove('pro');
  }
  el.title = plan.isStudio() ? 'Acesso de estúdio sem vencimento'
    : plan.isPro() ? `Válido até ${new Date(plan.proUntil()).toLocaleString('pt-BR')}. Renovação manual.`
    : 'Plano gratuito';
  const status = document.getElementById('pr-status');
  if (status) {
    status.hidden = !plan.isPro() && !plan.proUntil();
    status.classList.toggle('expired', !plan.isPro());
    status.textContent = plan.isStudio() ? 'Acesso de estúdio · ilimitado, sem vencimento'
      : plan.isPro() ? `Tempo restante: ${plan.proTimeLeft()}. Válido até ${new Date(plan.proUntil()).toLocaleString('pt-BR')}.`
      : 'Seu Pro expirou. Ative um novo código para renovar por 30 dias. Sem cobrança automática.';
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
  { id: 'cloaker', ico: '🕶️', t: 'Cloaker de criativo', d: 'Hash 100% único + imagem por cima com fade + extensão só com a imagem.', tag: 'pro', tn: 'PRO', init: initCloaker },
  { id: 'clean', ico: '🧼', t: 'Limpar metadados', d: 'Tira localização, data e aparelho de imagem, vídeo e áudio.', tag: 'pro', tn: 'PRO', init: initClean },
  { id: 'captions', ico: '💬', t: 'Legendas', d: 'Cola um SRT (ou transcreve com Whisper) e queima letra grande no vídeo.', tag: 'pro', tn: 'PRO', init: initCaptions },
  { id: 'compress', ico: '🗜️', t: 'Comprimir vídeo', d: 'Menos MB com a mesma cara — comparativo antes/depois na hora.', tag: 'pro', tn: 'PRO', init: initCompress },
  { id: 'audio', ico: '🎧', t: 'Áudio', d: 'Extrai a trilha do vídeo ou sobrepõe a sua por cima com mixagem.', tag: 'pro', tn: 'PRO', init: initAudio },
  { id: 'vresize', ico: '⤢', t: 'Redimensionar vídeo', d: 'Um vídeo gravado num formato, pronto pra todas as redes.', tag: 'pro', tn: 'PRO', init: initVresize },
  { id: 'trim', ico: '✂️', t: 'Cortar vídeo', d: 'Corta início e fim sem perder qualidade percebida.', tag: 'pro', tn: 'PRO', init: initTrim },
  { id: 'vm', ico: '🔥', t: 'Marca em vídeo', d: 'Legenda ou tilé queimados no frame, com prévia ao vivo.', tag: 'pro', tn: 'PRO', init: initVM },
  { id: 'preview', ico: '👀', t: 'Gerador de preview', d: 'Borrão ou pixelado na parte quente — no todo ou só até X segundos.', tag: 'pro', tn: 'PRO', init: initPreview },
  { id: 'batch', ico: '📦', t: 'Lote', d: 'Mesmo tratamento em até 5 vídeos → um único ZIP pra subir.', tag: 'pro', tn: 'PRO', init: initBatch },
  { id: 'pro', ico: '⭐', t: 'Plano Pro', d: 'R$ 29,99 / 30 dias via Pix. Renovação manual, nunca recorrência automática.', tag: 'plan', tn: 'R$ 29,99', init: initPro },
];
const BY_ID = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

// ---------- estado de navegação ----------
const api = { toast, plan, renderChip };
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
      g.innerHTML = `<div class="gatebox"><span>🔒</span><div><b>Desbloqueada com o Pro</b><div class="gd">Esta é uma das ferramentas da suíte de vídeo — todas elas, ${fmtPrice()}, com renovação manual. Nada aqui sai do seu aparelho.</div></div><a class="btn acc sm" href="#pro">Ver plano</a></div>`;
      sec.prepend(g);
    }
    sec.dataset.ready = '1';
  }
  return sec;
}
function fmtPrice() { return 'R$ 29,99 / 30 dias'; }

// ---------- navegação: cada view é uma entrada REAL do histórico ----------
// (antes era replaceState, que trocava a URL sem criar entrada nova —
// por isso os botões voltar/avançar do navegador não faziam nada)
function paint(id) { // só renderiza o estado atual do hash, não mexe na pilha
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
  mount(t); // cria a seção ANTES do loop (seção nova nasce hidden=true)
  view.querySelectorAll('.tool').forEach((s) => { s.hidden = s.id !== 'sec-' + id; });
  applyGates();
  document.getElementById('nav-back').hidden = false;
}
const curId = () => (location.hash || '').slice(1);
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
      <img class="landing-coin" src="/assets/moeda-neon.webp" alt="Moeda cromada ANATA DO HOT com coroa e detalhes verdes" width="1254" height="1254" fetchpriority="high">
      <figcaption class="landing-art-caption"><span class="landing-caption-icon" aria-hidden="true">↗</span><span>IMAGEM + VÍDEO<strong>Um só lugar. Mais possibilidades.</strong></span></figcaption>
      <span class="landing-art-corner" aria-hidden="true">FEITO PARA CRIAR</span>
    </figure>
  </section>
  <div class="landing-facts" aria-label="Sobre o Estúdio">
    <span><i aria-hidden="true">↗</i> Direto no navegador</span>
    <span><i aria-hidden="true">◈</i> Seus arquivos ficam com você</span>
    <span><i aria-hidden="true">⊕</i> Ferramentas grátis para começar</span>
  </div>
  <section class="grid-wrap" id="ferramentas" aria-labelledby="tools-title">
    <div class="grid-head">
      <div><p class="landing-section-label">01 / SUA CAIXA DE FERRAMENTAS</p><h2 id="tools-title">Menos etapas.<br>Mais possibilidades.</h2></div>
      <p>Da primeira imagem ao vídeo final.<br>Escolha uma ferramenta e comece a criar.</p>
    </div>
    <div class="tgrid">
      ${TOOLS.map((t, index) => `
        <button class="tcard" data-t="${t.id}">
          <span class="tcard-top"><span class="tico" aria-hidden="true">${t.ico}</span><i class="ttag ${t.tag === 'free' ? 'free' : t.tag}">${t.tn}</i></span>
          <span class="tt">${t.t}</span>
          <span class="td">${t.d}</span>
          <span class="tcard-bottom"><span>${String(index + 1).padStart(2, '0')} / ${t.tag === 'plan' ? 'CONHECER PLANO' : 'ABRIR FERRAMENTA'}</span><span aria-hidden="true">↗</span></span>
        </button>`).join('')}
    </div>
  </section>
  <section class="landing-how" id="como-funciona" aria-labelledby="how-title">
    <div><p class="landing-section-label">02 / SEM COMPLICAÇÃO</p><h2 id="how-title">Abriu. Editou.<br><em>Baixou.</em></h2><p>O processo é simples.<br>O controle continua com você.</p></div>
    <ol class="landing-steps">
      <li><span>01</span><div><h3>Escolha sua ferramenta</h3><p>Imagem, vídeo ou texto: vá direto ao que precisa.</p></div></li>
      <li><span>02</span><div><h3>Deixe com a sua cara</h3><p>Carregue seu arquivo e ajuste o formato, o texto ou o corte.</p></div></li>
      <li><span>03</span><div><h3>Baixe e use</h3><p>Salve o resultado no seu aparelho e siga criando.</p></div></li>
    </ol>
  </section>
  <section class="landing-pro" aria-labelledby="landing-pro-title">
    <div><p class="landing-section-label">03 / O ESTÚDIO COMPLETO</p><h2 id="landing-pro-title">Seu próximo passo?<br><em>Estúdio Pro.</em></h2><p>Toda a suíte de vídeo e prints ilimitados.<br>Um pagamento. Trinta dias para criar.</p></div>
    <div class="landing-price"><span class="landing-price-label">ACESSO POR 30 DIAS</span><p><span>R$</span>29<small>,99</small></p><span class="landing-price-note">Pix · renovação manual · sem recorrência</span><a class="landing-button" href="#pro">Conhecer o Pro <span aria-hidden="true">↗</span></a></div>
  </section>
  <footer class="landing-footer"><a href="#" class="landing-footer-brand">ANATA DO <span>HOT</span></a><span>Seu arquivo. Sua criação. Seu controle.</span><a href="#ferramentas">Voltar às ferramentas <span aria-hidden="true">↗</span></a></footer>
`;
view.prepend(home);

document.getElementById('nav-back').onclick = () => go('');
home.querySelectorAll('.tcard').forEach((c) => { c.onclick = () => go(c.dataset.t); });

// ---------- deep link por hash (#cloaker, #pro, …) + voltar/avançar do navegador ----------
// back/forward disparam popstate (+hashchange quando só o fragmento muda); o paint é
// idempotente (guarda por `current`), então os dois eventos renderizando é seguro.
window.addEventListener('hashchange', onNav);
window.addEventListener('popstate', onNav);
window.addEventListener('load', onNav);
window.__ecGo = go; // navegação pra tools que precisam levar o usuário a outra tela (ex.: portão → Pro)
paint(curId()); // entrada inicial: respeita o hash já presente na URL

renderChip();
// Revalida o prazo também ao voltar de uma aba suspensa ou ativar em outra aba.
setInterval(() => { if (!document.hidden) renderChip(); }, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderChip(); });
window.addEventListener('storage', (event) => { if (event.key === 'ec_state_v1' || event.key === null) renderChip(); });
