// ANATA DO HOT — herói mobile-first, minimalista (pedido de 30/11: tirar as animações 3D).
// Um único elemento em cena: a MOEDA ANATA (o selo circular do favicon).
// Ela entra com um flip, flipa de novo conforme o scroll e vira o background
// da seção de ferramentas. Restante: letras reativas, botão brilho e uma luz
// suave que segue o ponteiro (no toque, passeia sozinha). Zero WebGL.
import './movimento-base.css';
import { laco, carregarDepois, estado } from './movimento-base.js';
import { iniciarLetras } from './letras-reativas.js';
import { iniciarBotoes } from './botao-brilho.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (u) => 1 - Math.pow(1 - u, 3);

function iniciar() {
  const letras = iniciarLetras('.react');
  iniciarBotoes('.brilho');
  const coinA = document.getElementById('coin-hero');
  const hero = document.getElementById('hero-zona');
  const wrapB = document.getElementById('coin-bg-w');
  const sec = document.getElementById('ferramentas');
  const inicio = performance.now();

  laco((est) => {
    // luz suave segue o ponteiro (desktop); parado, passeia sozinha (estado do laço)
    document.documentElement.style.setProperty('--gx', `${est.px}px`);
    document.documentElement.style.setProperty('--gy', `${est.py}px`);

    if (coinA && sec) {
      const t = (performance.now() - inicio) / 1000;
      const entrada = ease(clamp(t / 0.9, 0, 1));            // flip de entrada 90° → 0°
      const vw = innerWidth, vh = innerHeight, mob = vw < 760;
      const feeR = sec.getBoundingClientRect();

      // Chave A: hero — à direita da tela (ref. gema do IntelX: cx .74 / cy .5, sem WebGL)
      const A = mob
        ? { x: vw * 0.50, y: vh * 0.16, s: 1.1, o: 0 }       // mobile: o título gigante ocupa a largura; a moeda só aparece ao descer
        : { x: vw * 0.72, y: vh * 0.48, s: 1.7, o: 1 };

      // Chave B: pousa no fundo das ferramentas, colada à direita da moeda nata
      const nataW = (document.querySelector('.coin-bg') || {}).clientWidth || 380;
      const gap = Math.max(12, vw * 0.03);
      const w = coinA.clientWidth || 260;
      const B = {
        x: feeR.left + feeR.width / 2 + (nataW + gap) / 2,
        y: feeR.top + feeR.height * 0.30 + w * 0.10,
        s: 1, o: mob ? 0.32 : 0.16,                           // no mobile o fundo é menor: presença um pouco maior
      };

      // progresso 0→1: seção entrando por baixo → seção preenchendo (mesma rampa do fundo)
      const p = ease(clamp((vh - feeR.top) / (vh * 0.85), 0, 1));
      const x = A.x + (B.x - A.x) * p;
      const y = A.y + (B.y - A.y) * p;
      const s = A.s + (B.s - A.s) * p;
      coinA.style.transform =
        `perspective(1100px) translate3d(${x - w / 2}px, ${y}px, 0)` +
        ` rotateY(${90 * (1 - entrada) + t * 24}deg) scale(${s})`;
      coinA.style.opacity = ((A.o + (B.o - A.o) * p) * entrada).toFixed(3);
    }
    if (wrapB && sec) {
      const r = sec.getBoundingClientRect();
      const q = clamp((innerHeight - r.top) / (innerHeight * 0.85), 0, 1); // seção entrando
      wrapB.style.opacity = (0.16 * ease(q)).toFixed(3);
      wrapB.style.transform = `translate(-50%, -50%) scale(${1.9 - 0.9 * ease(q)})`;
    }
    letras.atualizar(est);
  });
  return true;
}

// O efeito entra depois do conteúdo (load + idle), mesmo padrão da skill
carregarDepois(iniciar);
