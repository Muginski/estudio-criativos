// Cartão com hover rico: inclina em 3D e o brilho segue o cursor. Em toque (sem hover) segue a rolagem e uma oscilação lenta.
// CSS esperado: veja cartao-inclinavel.css. Valores do tilt: ±11° (22° de curso), suficiente para ler sem enjoar.
export function iniciarCartoes(seletor = '.cartao', estado = null) {
  const cartoes = [...document.querySelectorAll(seletor)];
  const toque = !matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!toque) {
    cartoes.forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', `${((x - 0.5) * 22).toFixed(1)}deg`); c.style.setProperty('--rx', `${((0.5 - y) * 22).toFixed(1)}deg`);
        c.style.setProperty('--gx', `${(x * 100).toFixed(0)}%`); c.style.setProperty('--gy', `${(y * 100).toFixed(0)}%`);
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
    return { atualizar() {} };
  }
  return { // toque: chamar no laço
    atualizar(est = estado) {
      cartoes.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const meio = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        c.style.setProperty('--rx', `${(-meio * 16).toFixed(1)}deg`);
        c.style.setProperty('--ry', `${(Math.sin((est ? est.t : 0) * 0.9 + i * 1.7) * 7).toFixed(1)}deg`);
        c.style.setProperty('--gx', `${(50 + Math.sin((est ? est.t : 0) + i) * 30).toFixed(0)}%`); c.style.setProperty('--gy', '30%');
        c.classList.add('lit');
      });
    },
  };
}
