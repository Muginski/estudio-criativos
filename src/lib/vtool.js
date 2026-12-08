// ============================================================
// Peças de UI compartilhadas pelas tools de vídeo
// ============================================================
import { VIDEO_LIMITS } from './video.js';

/** Detecta tipo por MIME primeiro, extensão como fallback */
export const isVideoFile = (f) => /^video\//.test(f.type || '') || ((!f.type || f.type === 'application/octet-stream') && /\.(mp4|mov|webm|m4v|mkv|avi)$/i.test(f.name || ''));
export const isImageFile = (f) => /^image\//.test(f.type || '') || ((!f.type || f.type === 'application/octet-stream') && /\.(jpe?g|png|webp|gif|avif)$/i.test(f.name || ''));
export const isAudioFile = (f) => /^audio\//.test(f.type || '') || ((!f.type || f.type === 'application/octet-stream') && /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(f.name || ''));

export const fileLimit = (bytes) => `${bytes / 1048576} MiB (${bytes.toLocaleString('pt-BR')} B)`;
export const VIDEO_INPUT_HINT = `1 vídeo · ${fileLimit(VIDEO_LIMITS.bytes)} · até ${VIDEO_LIMITS.sec} s · codec compatível com o navegador`;

/** Mesmos bytes na validação e no rótulo do input. */
export function checkMedia(file, kind, maxBytes) {
  const valid = kind === 'video' ? isVideoFile(file) : kind === 'image' ? isImageFile(file) : isAudioFile(file);
  if (!valid) return `Escolha ${kind === 'image' ? 'uma imagem' : kind === 'audio' ? 'um áudio' : 'um vídeo'} compatível com o navegador`;
  if (file.size > maxBytes) return `Máximo ${fileLimit(maxBytes)} por arquivo`;
  return null;
}

/** Valida um arquivo de vídeo contra os limites (null = ok, string = erro) */
export function checkVideo(file) {
  return checkMedia(file, 'video', VIDEO_LIMITS.bytes);
}

/** Mantém clique, toque e teclado no mesmo seletor de arquivos. */
export function bindFileButton(dropEl, inputEl) {
  dropEl.setAttribute('role', 'button');
  dropEl.tabIndex = 0;
  dropEl.setAttribute('aria-label', `Selecionar arquivo: ${dropEl.textContent.trim().replace(/\s+/g, ' ')}`);
  inputEl.onclick = (e) => e.stopPropagation();
  dropEl.onclick = () => inputEl.click();
  dropEl.onkeydown = (e) => {
    if (e.target === dropEl && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      if (!e.repeat) dropEl.click();
    }
  };
}

/** Liga dropzone + input file → onFiles(File[]) */
export function bindDrop(root, dropEl, inputEl, onFiles) {
  bindFileButton(dropEl, inputEl);
  dropEl.ondragover = (e) => { e.preventDefault(); dropEl.classList.add('over'); };
  dropEl.ondragleave = () => dropEl.classList.remove('over');
  dropEl.ondrop = (e) => { e.preventDefault(); dropEl.classList.remove('over'); if (e.dataTransfer.files.length) onFiles([...e.dataTransfer.files]); };
  inputEl.onchange = () => { if (inputEl.files.length) onFiles([...inputEl.files]); inputEl.value = ''; };
}

/** Linha de status do arquivo carregado */
export function fileLine(name, detail) {
  return `<div class="fileline">📎 <b></b><span class="fdet"></span></div>`
    .replace('<b>', `<b>${name}</b>`)
    .replace('<span class="fdet">', `<span class="fdet">${detail || ''}</span>`);
}

/** Nome de saída: base do arquivo sem extensão + sufixo */
export function outName(file, suffix) {
  const base = (file.name || 'video').replace(/\.[^.]+$/, '');
  return `${base}${suffix}`;
}
