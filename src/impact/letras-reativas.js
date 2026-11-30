// Letras gigantes que reagem ao cursor: cada caractere vira um span; perto do cursor a letra sobe, acende
// e (com fonte variável) alarga. Sem cursor ou no toque, uma onda percorre as letras sozinha.
// HTML: <h1 class="react"><span class="ln">Primeira linha</span><span class="ln">segunda</span></h1>
// Acessibilidade: o texto real fica no aria-label do título; os spans de letra são aria-hidden.
// Uso: const letras = iniciarLetras('.react'); no laço: letras.atualizar(estado). Eixos de fonte: veja letras-reativas.css.
const lim = (v, a, b) => Math.min(b, Math.max(a, v));

export function iniciarLetras(seletor = '.react', { larguraBase = 78, larguraMax = 150, raio = 1.5 } = {}) {
  const grupos = [...document.querySelectorAll(seletor)].map((el) => {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    el.querySelectorAll('.ln').forEach((ln) => {
      const palavras = ln.textContent.trim().split(' ');
      ln.textContent = '';
      ln.setAttribute('aria-hidden', 'true');
      palavras.forEach((p, i) => {
        const w = document.createElement('span'); w.className = 'w';
        [...p].forEach((c) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.append(s); });
        ln.append(w); if (i < palavras.length - 1) ln.append(' ');
      });
    });
    return { el, chs: [...el.querySelectorAll('.ch')], visivel: false, fs: 0 };
  });
  const io = new IntersectionObserver((es) => es.forEach((e) => { grupos.find((g) => g.el === e.target).visivel = e.isIntersecting; }), { rootMargin: '120px' });
  grupos.forEach((g) => io.observe(g.el));
  const medir = () => grupos.forEach((g) => { g.fs = parseFloat(getComputedStyle(g.el).fontSize); });
  medir(); addEventListener('resize', medir);
  const largMax = () => (innerWidth < 760 ? Math.min(larguraMax, 80) : larguraMax); // no celular a linha não pode passar da tela

  return {
    // estado: { px, py (ponteiro em px), ativo (cursor mexeu há pouco), t (s) }
    atualizar(estado) {
      for (const g of grupos) {
        if (!g.visivel) continue; // fora da tela não gasta
        const rects = g.chs.map((c) => c.getBoundingClientRect()); // leituras juntas, escritas depois
        g.chs.forEach((c, i) => {
          const r = rects[i];
          const d = Math.hypot(estado.px - (r.left + r.width / 2), estado.py - (r.top + r.height / 2));
          const alvo = estado.ativo ? Math.exp(-((d / (g.fs * raio)) ** 2)) : 0;
          c._k = (c._k || 0) + (alvo - (c._k || 0)) * 0.2;
          const onda = (estado.ativo ? Math.sin(estado.t * 1.2 - i * 0.45) : 0) * (c._k || 0);
          c.style.fontVariationSettings = `"wdth" ${lim(larguraBase + onda * 6 + c._k * (largMax() - larguraBase), 50, larguraMax).toFixed(1)},"wght" ${lim(790 + onda * 30 + c._k * 110, 100, 900).toFixed(0)}`;
          c.style.transform = `translateY(${(-c._k * 0.07 + onda * 0.012).toFixed(3)}em)`;
          c.style.setProperty('--t', c._k.toFixed(2)); // 0..1: o CSS acende a letra com isso
        });
      }
    },
  };
}
