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

    if (coinA && hero) {
      const t = (performance.now() - inicio) / 1000;
      const entrada = ease(clamp(t / 0.9, 0, 1));            // flip de entrada 90° → 0°
      const hEnd = Math.max(220, hero.offsetHeight * 0.75);
      const p = clamp(scrollY / hEnd, 0, 1);                 // saída: gira e some
      coinA.style.transform = `rotateY(${90 * (1 - entrada) + p * 360}deg) scale(${1 + p * 0.25})`;
      coinA.style.opacity = (entrada * (1 - p)).toFixed(3);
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
