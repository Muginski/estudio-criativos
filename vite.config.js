import { defineConfig } from 'vite';

// base './' → o bundle estático abre em qualquer subpath (GitHub Pages, Netlify, CF Pages)
export default defineConfig({
  base: './',
  // open: true → ao rodar dev/preview, abre no navegador padrão do Windows (Start-Process da URL)
  server: { port: 5199, open: true },
  preview: { port: 5199, open: true },
});
