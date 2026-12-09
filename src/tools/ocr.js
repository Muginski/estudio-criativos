// ============================================================
// Tool 3 — Print → Texto (OCR tesseract.js WASM, roda no navegador)
// Gargalo grátis: 5 prints/dia (lib/plan.js) → funil pro Pro
// Obs: o "main" do tesseract carrega do mesmo CDN dos worker/modelos —
// embutido pelo Vite o recognize voltava texto vazio (QA 2026-11-29).
// ============================================================
import { bindDrop, checkMedia, fileLimit } from '../lib/vtool.js';
import { fmtPreco } from '../lib/offer.js';

const TESS_VER = 'v6.0.1';
let tessPromise = null;
function loadTesseract() {
  if (!tessPromise) {
    tessPromise = new Promise((resolve, reject) => {
      if (window.Tesseract) return resolve(window.Tesseract);
      const s = document.createElement('script');
      s.src = `https://cdn.jsdelivr.net/npm/tesseract.js@${TESS_VER}/dist/tesseract.min.js`;
      s.crossOrigin = 'anonymous';
      s.onload = () => resolve(window.Tesseract);
      s.onerror = () => { tessPromise = null; reject(new Error('falha ao carregar o OCR')); };
      document.head.appendChild(s);
    });
  }
  return tessPromise;
}

let worker = null;
async function getWorker(onProgress) {
  if (!worker) {
    const T = await loadTesseract();
    worker = await T.createWorker('por+eng', 1, {
      logger: (m) => { if (m.status === 'recognizing text') onProgress(m.progress || 0); },
    });
  }
  return worker;
}

const MAX_BYTES = 20 * 1024 * 1024;

export function initOcr(root, { toast, plan, renderChip }) {
  let busy = false, job = null; // {img,url,file}

  root.innerHTML = `
  <section class="card">
    <div class="row" style="justify-content:space-between">
      <div>
        <h2>Print → Texto <span class="badge-free" id="ocr-left"></span></h2>
        <p class="sub">Imagem → OCR PT/EN no aparelho → texto editável para copiar. Requer rede para carregar Tesseract e modelos; a imagem não é enviada ao OCR remoto. Grátis: 5 leituras com texto por dia; sem texto ou com erro não consome cota.</p>
      </div>
    </div>
    <div class="drop" id="oc-drop">📸 <b>Arraste o print aqui</b> ou clique para escolher<br><small>1 imagem · ${fileLimit(MAX_BYTES)} · formato legível pelo navegador · melhor com texto nítido</small>
      <input type="file" id="oc-input" accept="image/*" hidden>
    </div>
    <div class="row" style="margin-top:14px">
      <button class="btn acc" id="oc-run" disabled>✨ Extrair texto (PT + EN)</button>
      <span id="oc-status" style="color:var(--mut);font-size:12.5px"></span>
    </div>
    <div class="prog" id="oc-prog" hidden><i></i></div>
    <div id="oc-outwrap" hidden>
      <div class="row" style="margin-top:16px;justify-content:space-between">
        <strong style="font-size:13px;color:var(--mut)">TEXTO EXTRAÍDO</strong>
        <button class="btn sm" id="oc-copy">⧉ Copiar</button>
      </div>
      <textarea id="oc-out" style="min-height:180px;margin-top:8px;font-size:13.5px" spellcheck="false"></textarea>
    </div>
    <div id="oc-lock" hidden style="margin-top:14px">
      <div class="card" style="background:var(--bg-3)">
        <div class="row" style="justify-content:space-between">
          <div><b>Limite grátis esgotado</b><div style="color:var(--mut);font-size:13px;margin-top:4px">Você usou os 5 prints de hoje. Renova amanhã — ou desbloqueia tudo com o Pro.</div></div>
          <button class="btn acc" id="oc-unlock">Ver Pro · ${fmtPreco()}</button>
        </div>
      </div>
    </div>
  </section>`;

  const $ = (s) => root.querySelector(s);
  const drop = $('#oc-drop'), input = $('#oc-input'), runBtn = $('#oc-run');
  const status = $('#oc-status'), prog = $('#oc-prog'), progBar = prog.querySelector('i');
  const outWrap = $('#oc-outwrap'), outTa = $('#oc-out'), leftEl = $('#ocr-left'), lockEl = $('#oc-lock');

  function refreshLeft() {
    if (plan.isPro()) { leftEl.textContent = 'PRO · ilimitado'; leftEl.className = 'badge-pro'; lockEl.hidden = true; }
    else {
      const { used, left } = plan.todayUsage();
      leftEl.textContent = `${used}/5 hoje`;
      leftEl.className = 'badge-free';
      lockEl.hidden = left > 0;
    }
  }
  root.refresh = refreshLeft;
  refreshLeft();

  bindDrop(root, drop, input, async ([f]) => {
    if (!f || busy) return;
    const err = checkMedia(f, 'image', MAX_BYTES);
    if (err) return toast(err, 'err');
    if (job) URL.revokeObjectURL(job.url);
    try {
      const url = URL.createObjectURL(f);
      const img = new Image();
      await new Promise((ok, fail) => { img.onload = ok; img.onerror = () => fail(new Error('Falha ao ler imagem')); img.src = url; });
      job = { img, url, file: f };
      outWrap.hidden = true;
      runBtn.disabled = false;
    } catch (e) { toast(e.message, 'err'); }
  });
  drop.onclick = () => !busy && input.click();

  $('#oc-unlock').onclick = () => window.__ecGo ? window.__ecGo('pro') : (location.hash = 'pro'); // vai de verdade pra tela Pro

  runBtn.onclick = async () => {
    if (!job || busy) return;
    if (!plan.isPro()) {
      const { left } = plan.todayUsage();
      if (left <= 0) { refreshLeft(); return toast('Limite diário atingido — veja o Pro', 'err'); }
    }
    busy = true;
    runBtn.disabled = true;
    prog.hidden = false; progBar.style.width = '2%';
    status.textContent = 'Carregando modelo (1ª vez demora um pouco)…';
    try {
      const w = await getWorker((p) => { progBar.style.width = Math.round(4 + p * 96) + '%'; status.textContent = `Lendo texto… ${Math.round(p * 100)}%`; });
      const { data } = await w.recognize(job.img);
      const text = (data.text || '').trim();
      if (!text) return toast('Nenhum texto reconhecido — tente um print mais nítido', 'err'); // sem texto não consome print
      if (!plan.isPro() && !plan.bumpPrint()) { refreshLeft(); return toast('Limite diário atingido exatamente agora 😅', 'err'); }
      outTa.value = text;
      outWrap.hidden = false;
      refreshLeft();
      renderChip && renderChip();
      toast('Texto extraído!', 'ok');
    } catch (e) {
      toast('Falha no OCR: ' + (e.message || e), 'err');
    } finally {
      busy = false;
      runBtn.disabled = !job;
      prog.hidden = true;
      status.textContent = '';
    }
  };

  $('#oc-copy').onclick = async () => {
    outTa.select();
    try { await navigator.clipboard.writeText(outTa.value); toast('Copiado!', 'ok'); }
    catch { document.execCommand('copy'); toast('Copiado!', 'ok'); }
  };

  return { destroy() { if (job) URL.revokeObjectURL(job.url); } };
}
