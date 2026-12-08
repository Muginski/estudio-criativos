import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { build, preview } from 'vite';
const { chromium, launch } = createRequire(import.meta.url)('./browser.cjs');
const browser = await chromium.launch(launch);
const results = [];
try {
  for (const [state, price, port] of [['default', '', 5214], ['override', '37.50', 5215]]) {
    const expected = price || '29.99', formatted = expected.replace('.', ',');
    const outDir = `.obs/fix-${state}-dist`;
    await build({ envFile: false, define: { 'import.meta.env.VITE_PRECO_PRO': JSON.stringify(price) }, build: { outDir }, logLevel: 'error' });
    const html = fs.readFileSync(`${outDir}/index.html`, 'utf8');
    assert.ok(!html.includes('%EC_PRECO_'));
    assert.ok(html.includes(`"price":"${expected}"`));
    const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port, open: false, strictPort: true } });
    try {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      await page.goto(`http://127.0.0.1:${port}/`);
      assert.ok((await page.locator('.landing-price').textContent()).includes(formatted));
      assert.ok((await page.locator('.tcard[data-t="pro"]').textContent()).includes(formatted));
      assert.ok((await page.locator('#plan-chip').getAttribute('title')).includes(formatted));
      const meta = await page.locator('meta[name="description"],meta[property="og:description"]').evaluateAll(es => es.map(e => e.content));
      assert.ok(meta.every(text => text.includes(formatted)));
      assert.ok((await page.locator('.landing-footer').textContent()).includes(formatted));
      await page.locator('.landing-price').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `.obs/EV-fix-QA-04-build-${state}-home-after-1440.png` });
      await page.evaluate(() => window.__ecGo('cloaker'));
      assert.ok((await page.locator('#sec-cloaker .gate').textContent()).includes(formatted));
      await page.evaluate(() => window.__ecGo('ocr'));
      assert.ok((await page.locator('#oc-unlock').textContent()).includes(formatted));
      await page.evaluate(() => window.__ecGo('pro'));
      assert.ok((await page.locator('#sec-pro .badge-pro').textContent()).includes(formatted));
      assert.ok((await page.locator('#pr-checkout').textContent()).includes(formatted));
      await page.screenshot({ path: `.obs/EV-fix-QA-04-build-${state}-pro-after-1440.png` });
      results.push({ state, price: expected, staticSEO: true, ui: true });
      console.log(`PASS production build ${state}: static SEO, home, card, chip, footer, gate, OCR, Pro`);
      await page.close();
    } finally { await new Promise(resolve => server.httpServer.close(resolve)); }
  }
} finally {
  await browser.close();
  fs.writeFileSync('.obs/fix-offer-build-results.json', JSON.stringify(results, null, 2));
}
