// Estado de movimento compartilhado: ponteiro, passeio automático (sem cursor ou no toque) .
// Um único laço (rAF) alimenta fundo, objeto 3D, letras e cartões; ninguém cria rAF próprio.
// Regra da casa: o movimento pedido NÃO depende de prefers-reduced-motion. Botão de pausar movimento não entra na tela (pedido do Muginski, 05/11/2026); a pausa automática fora da tela é desempenho.
const raiz = document.documentElement;
export const toque = !matchMedia('(hover: hover) and (pointer: fine)').matches;

// px/py: ponteiro em pixels; mx/my: ponteiro suavizado em 0..1 (segue o passeio quando não há cursor)
export const estado = { px: innerWidth * 0.62, py: innerHeight * 0.4, mx: 0.62, my: 0.4, ativo: false, visto: -1e9, t: 0 };
const PARADO_MS = 3500; // depois disso sem mexer, a luz passeia sozinha

addEventListener('pointermove', (e) => {
  estado.px = e.clientX; estado.py = e.clientY; estado.visto = performance.now();
}, { passive: true });

function avancar(agora, dt) {
  estado.t += dt; // letras e cena leem estado.t
  estado.ativo = agora - estado.visto < PARADO_MS;
  const alvoX = estado.ativo ? estado.px / innerWidth : 0.5 + 0.32 * Math.sin(estado.t * 0.31 + 1);
  const alvoY = estado.ativo ? estado.py / innerHeight : 0.5 + 0.28 * Math.cos(estado.t * 0.27);
  const k = 1 - Math.pow(0.001, dt); // suavização independente do fps
  estado.mx += (alvoX - estado.mx) * k;
  estado.my += (alvoY - estado.my) * k;
}

// Registra os consumidores e roda o laço. Cada fn recebe (estado, dt, agora). Devolve a função que para.
export function laco(...fns) {
  let ultimo = performance.now(), vivo = true;
  const quadro = (agora) => {
    if (!vivo) return;
    const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    avancar(agora, dt);
    if (!document.hidden) fns.forEach((fn) => fn(estado, dt, agora));
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
  return () => { vivo = false; };
}

// Efeito pesado entra depois do conteúdo (load + ocioso). Falhou ou sem WebGL: html.sem-gl liga o fallback em CSS.
export function carregarDepois(iniciar) {
  const rodar = () => { try { if (!iniciar()) throw new Error('sem WebGL'); raiz.classList.add('gl-ok'); } catch { raiz.classList.add('sem-gl'); } };
  addEventListener('load', () => (window.requestIdleCallback || setTimeout)(rodar, { timeout: 1200 }));
}
