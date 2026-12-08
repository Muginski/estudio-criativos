import { defineConfig } from 'vite';
import { getPrecoPro, fmtPreco } from './src/lib/offer.js';

let price;

// base './' → o bundle estático abre em qualquer subpath (GitHub Pages, Netlify, CF Pages)
export default defineConfig({
  base: './',
  plugins: [{
    name: 'pro-offer-html',
    configResolved(config) {
      const defined = config.define?.['import.meta.env.VITE_PRECO_PRO'];
      price = getPrecoPro(defined === undefined ? config.env.VITE_PRECO_PRO : JSON.parse(defined));
    },
    // SEO já sai com a oferta correta no HTML estático, antes do JavaScript do app.
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replaceAll('%EC_PRECO_PRO%', fmtPreco(price)).replaceAll('%EC_PRECO_NUM%', price),
    },
  }],
  // Regra absoluta (Muginski): o trabalho nunca poppa o navegador dele — open:false em dev/preview;
  // harnesses usam createServer open:false / Chromium headless, sempre em segundo plano.
  server: { port: 5199, open: false },
  preview: { port: 5199, open: false },
});
