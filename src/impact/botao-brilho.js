// Botão com brilho: a luz segue o cursor (--mx/--my) e o clique solta um anel. Em toque a varredura CSS já anima sozinha.
export function iniciarBotoes(seletor = '.btn') {
  document.querySelectorAll(seletor).forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--mx', `${e.clientX - r.left}px`); b.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
    b.addEventListener('click', () => { b.classList.remove('burst'); void b.offsetWidth; b.classList.add('burst'); setTimeout(() => b.classList.remove('burst'), 650); });
  });
}
