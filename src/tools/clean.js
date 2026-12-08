// ============================================================
// Tool — Limpar Metadados (imagem, vídeo e áudio) · 100% no navegador
// Paridade com "limpar" do Rateio Hot: tira localização, data e
// app que gravou o arquivo. Imagem: re-draw no canvas (EXIF sai).
// Vídeo: re-encode via canvas+recorder (metadados não sobrevivem).
// Áudio: decode → WAV limpo.
// ============================================================
import { loadImage, slug } from '../lib/canvas.js';
import { processVideo, audioToWav, showVideoResult, probeVideo, fmtBytes } from '../lib/video.js';
import { bindDrop, isVideoFile, isImageFile, isAudioFile, checkVideo, checkMedia, fileLimit, VIDEO_INPUT_HINT, outName } from '../lib/vtool.js';

const MAX_BYTES = 50 * 1024 * 1024;

export function initClean(root, { toast }) {
  root.innerHTML = `
  <section class="card gated">
    <h2>Limpar metadados <span class="badge-pro">PRO</span></h2>
    <p class="sub">Imagem → redesenho em PNG/JPG sem copiar EXIF/GPS. Vídeo → recodificação em MP4/WebM conforme o navegador. Áudio → decodificação em WAV PCM. A nova exportação não copia os metadados originais; pode incluir metadados do encoder e mantém o conteúdo visível/audível.</p>
    <div class="drop" id="cn-drop">🧼 <b>Arraste imagem, vídeo ou áudio aqui</b> ou clique para escolher<input type="file" id="cn-input" accept="image/*,video/*,audio/*" hidden>
      <small>1 arquivo. Imagem/áudio: ${fileLimit(MAX_BYTES)}, sem teto de duração para áudio. Vídeo: ${VIDEO_INPUT_HINT}. Requer codec legível pelo navegador.</small></div>
    <div id="cn-info"></div>
    <div class="row" style="margin-top:14px" id="cn-extra">
      <label class="chk"><input type="radio" name="cn-fmt" value="jpg" checked> JPG (92%)</label>
      <label class="chk"><input type="radio" name="cn-fmt" value="png"> PNG sem perdas</label>
    </div>
    <div class="row" style="margin-top:14px"><button class="btn acc" id="cn-run" disabled>🧼 Limpar arquivo</button></div>
    <div class="prog" id="cn-prog" hidden><i></i></div>
    <div id="cn-res"></div>
  </section>`;

  const $ = (s) => root.querySelector(s);
  const drop = $('#cn-drop'), input = $('#cn-input'), runBtn = $('#cn-run'), prog = $('#cn-prog'), bar = prog.querySelector('i');
  let job = null, busy = false, releaseResult = () => {};
  const clearResult = () => { releaseResult(); releaseResult = () => {}; $('#cn-res').innerHTML = ''; };

  bindDrop(root, drop, input, ([f]) => {
    const kind = isVideoFile(f) ? 'video' : isImageFile(f) ? 'image' : isAudioFile(f) ? 'audio' : null;
    if (!kind) return toast('Formato não suportado aqui', 'err');
    if (kind === 'video') { const err = checkVideo(f); if (err) return toast(err, 'err'); }
    else { const err = checkMedia(f, kind, MAX_BYTES); if (err) return toast(err, 'err'); }
    job = { file: f, kind };
    drop.style.display = 'none';
    $('#cn-info').innerHTML = `<div class="fileline" style="margin-top:14px">📎 <b>${f.name}</b><span class="fdet">${kind === 'video' ? 'vídeo' : kind === 'image' ? 'imagem' : 'áudio'} · ${fmtBytes(f.size)}</span> <button class="btn sm ghost" id="cn-clear">trocar</button></div>`;
    $('#cn-extra').style.display = kind === 'image' ? 'flex' : 'none';
    runBtn.disabled = false;
  });
  const clearWatch = () => {
    const b = $('#cn-clear');
    if (b) b.onclick = () => { job = null; runBtn.disabled = true; drop.style.display = ''; $('#cn-info').innerHTML = ''; clearResult(); };
  };
  new MutationObserver(clearWatch).observe($('#cn-info'), { childList: true });

  runBtn.onclick = async () => {
    if (busy || !job) return; busy = true; runBtn.disabled = true; prog.hidden = false; bar.style.width = '2%'; clearResult();
    const res = $('#cn-res');
    try {
      const f = job.file;
      if (job.kind === 'image') {
        const L = await loadImage(f);
        releaseResult = () => URL.revokeObjectURL(L.url);
        const cv = document.createElement('canvas'); cv.width = L.w; cv.height = L.h;
        cv.getContext('2d').drawImage(L.img, 0, 0);
        const fmt = root.querySelector('input[name="cn-fmt"]:checked').value;
        const blob = await new Promise((r) => cv.toBlob(r, fmt === 'png' ? 'image/png' : 'image/jpeg', 0.92));
        if (!blob) throw new Error('Não foi possível exportar a imagem — tente PNG ou uma imagem menor');
        const dlUrl = URL.createObjectURL(blob);
        releaseResult = () => { URL.revokeObjectURL(L.url); URL.revokeObjectURL(dlUrl); };
        res.innerHTML = `<div class="vidres"><img src="${L.url}" alt="prévia" style="max-width:100%;max-height:340px;border-radius:8px">
          <a class="btn acc" href="${dlUrl}" download="${slug(outName(f, '-limpo'))}.${fmt}">⬇ Baixar limpo (${fmtBytes(blob.size)})</a>
          <div class="vidmeta">Imagem redesenhada sem copiar EXIF/GPS da fonte. ${blob.size < f.size ? `Também ficou menor: ${fmtBytes(f.size)} → ${fmtBytes(blob.size)}.` : ''}</div></div>`;
        toast('Imagem limpa!', 'ok');
      } else if (job.kind === 'video') {
        const meta = await probeVideo(f);
        const out = await processVideo(f, { w: meta.w & ~1, h: meta.h & ~1 }, (p) => { bar.style.width = Math.round(2 + p * 98) + '%'; });
        releaseResult = showVideoResult(res, { blob: out.blob, name: outName(f, '-limpo'), ext: out.ext, sizeNote: 'Vídeo recodificado sem copiar os metadados da fonte; o encoder pode gerar seus próprios metadados.' });
        toast('Vídeo limpo!', 'ok');
      } else {
        const { blob, dur } = await audioToWav(f);
        const url = URL.createObjectURL(blob);
        releaseResult = () => URL.revokeObjectURL(url);
        res.innerHTML = `<div class="vidres"><audio controls src="${url}" style="width:100%"></audio>
          <a class="btn acc" href="${url}" download="${slug(outName(f, '-limpo'))}.wav">⬇ Baixar WAV (${fmtBytes(blob.size)})</a>
          <div class="vidmeta">Áudio decodificado para WAV PCM · ${Math.round(dur)}s. Não copia tags da fonte nem recupera perdas anteriores.</div></div>`;
        toast('Áudio limpo!', 'ok');
      }
    } catch (e) { toast(e.message, 'err'); }
    finally { busy = false; runBtn.disabled = false; prog.hidden = true; }
  };
  return { destroy() { releaseResult(); } };
}
