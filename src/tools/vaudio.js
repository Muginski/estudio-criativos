// ============================================================
// Tool — Áudio: extrair trilha e/ou trocar/sobrepor · 100% no navegador
// Paridade com "extrair" + "audio" do Rateio Hot (WebAudio local).
// ============================================================
import { slug } from '../lib/canvas.js';
import { processVideo, probeVideo, showVideoResult, audioToWav, fmtBytes } from '../lib/video.js';
import { bindDrop, checkVideo, fileLine, outName, checkMedia, fileLimit, VIDEO_INPUT_HINT } from '../lib/vtool.js';

const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

export function initAudio(root, { toast }) {
  root.innerHTML = `
  <section class="card gated">
    <h2>Áudio <span class="badge-pro">PRO</span></h2>
    <p class="sub">Extrair: vídeo → áudio decodificado → WAV local. Mixar: vídeo + trilha de até 20 MiB → vídeo recodificado em MP4 ou WebM conforme o navegador, com volumes e repetição ajustáveis.</p>
    <div class="opts" id="au-mode" style="margin-bottom:14px">
      <button class="opt is-on" data-m="extract">Extrair áudio</button>
      <button class="opt" data-m="overlay">Trocar / sobrepor trilha</button>
    </div>
    <div class="row" style="gap:14px">
      <div style="flex:1;min-width:240px">
        <div class="drop" id="au-vdrop">🎬 <b>Vídeo base</b><input type="file" id="au-input" accept="video/*" hidden><small>${VIDEO_INPUT_HINT}</small></div>
      </div>
      <div style="flex:1;min-width:240px" id="au-adropwrap">
        <div class="drop" id="au-odrop">🎵 <b>Sua trilha</b> <small>1 áudio · ${fileLimit(MAX_AUDIO_BYTES)} · MP3/WAV/M4A ou outro codec legível</small><input type="file" id="au-oinput" accept="audio/*,.mp3,.m4a,.ogg" hidden></div>
      </div>
    </div>
    <div id="au-info"></div>
    <div class="row" id="au-mix" style="margin-top:14px" hidden>
      <label class="fld grow"><span>Volume do original <b id="au-vo-v">100%</b></span><input type="range" id="au-vo" min="0" max="100" value="100"></label>
      <label class="fld grow"><span>Volume da sua trilha <b id="au-vov-v">80%</b></span><input type="range" id="au-vov" min="0" max="100" value="80"></label>
      <label class="chk"><input type="checkbox" id="au-loop" checked> Repetir trilha até o fim</label>
    </div>
    <div class="row" style="margin-top:14px"><button class="btn acc" id="au-run" disabled>🎧 Processar</button></div>
    <div class="prog" id="au-prog" hidden><i></i></div>
    <div id="au-res"></div>
  </section>`;

  const $ = (s) => root.querySelector(s);
  let mode = 'extract', vFile = null, vMeta = null, oFile = null, busy = false, releaseResult = () => {};

  const setMode = (m) => {
    mode = m;
    $('#au-mode').querySelectorAll('.opt').forEach((o) => o.classList.toggle('is-on', o.dataset.m === m));
    $('#au-adropwrap').style.display = m === 'extract' ? 'none' : '';
    refreshRun();
  };
  $('#au-mode').querySelectorAll('.opt').forEach((o) => { o.onclick = () => setMode(o.dataset.m); });

  bindDrop(root, $('#au-vdrop'), $('#au-input'), async ([f]) => {
    const err = checkVideo(f); if (err) return toast(err, 'err');
    try { vMeta = await probeVideo(f); vFile = f; refreshRun(); info(); }
    catch (e) { toast(e.message || 'Não foi possível ler o vídeo — tente MP4 ou WebM compatível', 'err'); }
  });
  bindDrop(root, $('#au-odrop'), $('#au-oinput'), ([f]) => {
    const err = checkMedia(f, 'audio', MAX_AUDIO_BYTES);
    if (err) return toast(err, 'err');
    oFile = f; refreshRun(); info();
  });

  function info() {
    $('#au-info').innerHTML = [
      vFile ? fileLine(vFile.name, vMeta ? `${vMeta.w}×${vMeta.h} · ${fmtBytes(vFile.size)}` : '') : '',
      oFile && mode === 'overlay' ? fileLine(oFile.name, fmtBytes(oFile.size)) : '',
    ].filter(Boolean).join('<div style="height:6px"></div>');
  }
  function refreshRun() {
    $('#au-run').disabled = !vFile || (mode === 'overlay' && !oFile);
    $('#au-mix').hidden = mode !== 'overlay';
    $('#au-run').textContent = mode === 'extract' ? '🎵 Extrair áudio' : '🎧 Mixar e exportar';
  }
  for (const [id, vid] of [['au-vo', 'au-vo-v'], ['au-vov', 'au-vov-v']]) {
    $('#'+id).oninput = (e) => { $('#'+vid).textContent = e.target.value + '%'; };
  }

  $('#au-run').onclick = async () => {
    if (busy || !vFile) return; busy = true; $('#au-run').disabled = true;
    const prog = $('#au-prog'), bar = prog.querySelector('i');
    prog.hidden = false; bar.style.width = '5%'; releaseResult(); releaseResult = () => {}; $('#au-res').innerHTML = '';
    try {
      if (mode === 'extract') {
        bar.style.width = '40%';
        const { blob, dur } = await audioToWav(vFile);
        bar.style.width = '100%';
        const dl = URL.createObjectURL(blob);
        releaseResult = () => URL.revokeObjectURL(dl);
        $('#au-res').innerHTML = `<div class="vidres"><audio controls src="${dl}" style="width:100%"></audio>
          <a class="btn acc" href="${dl}" download="${slug(outName(vFile, '-audio'))}.wav">⬇ Baixar WAV (${fmtBytes(blob.size)} · ${Math.round(dur)}s)</a>
          <div class="vidmeta">Áudio decodificado para WAV PCM local; não recupera perdas da fonte. O vídeo original permanece intacto.</div></div>`;
        toast('Áudio extraído!', 'ok');
      } else {
        const out = await processVideo(vFile, {
          w: vMeta.w & ~1, h: vMeta.h & ~1, bitrate: 3_000_000,
          overlayAudioFile: oFile, volOriginal: +$('#au-vo').value / 100, volOverlay: +$('#au-vov').value / 100, loopOverlay: $('#au-loop').checked,
        }, (p) => { bar.style.width = Math.round(5 + p * 95) + '%'; });
        releaseResult = showVideoResult($('#au-res'), { blob: out.blob, name: outName(vFile, '-mix'), ext: out.ext, sizeNote: 'Vídeo com a trilha mixada (original + sua). Ouça antes de publicar.' });
        toast('Mix pronto — dá play pra conferir', 'ok');
      }
    } catch (e) { toast(e.message, 'err'); }
    finally { busy = false; $('#au-run').disabled = false; prog.hidden = true; }
  };
  return { destroy() { releaseResult(); } };
}
