// Prova da home: âncoras e rotas de ferramenta; capturas locais nos dois tamanhos.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('C:/Users/Administrador/AppData/Local/Temp/opencode/pwlogin/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:5199/');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('.home .tcard').count(), 15);
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('.landing-coin').evaluate(img => img.complete && img.naturalWidth > 0), true);
    const out = path.join(__dirname, '..', '.obs');
    await page.screenshot({ path: path.join(out, 'landing-desktop.png') });
    await page.screenshot({ path: path.join(out, 'landing-desktop-full.png'), fullPage: true });
    await page.locator('.landing-actions a[href="#ferramentas"]').click();
    await page.waitForFunction(() => location.hash === '#ferramentas' && document.getElementById('ferramentas').getBoundingClientRect().top < 150);
    assert.equal(await page.locator('.home').isVisible(), true);
    await page.locator('.tcard[data-t="resizer"]').click();
    assert.equal(await page.locator('#sec-resizer').isVisible(), true);
    assert.equal(await page.locator('.home').isVisible(), false);
    assert.equal(await page.locator('#coin-hero').count(), 0);
    await page.locator('.top-nav a[href="#ferramentas"]').click();
    await page.waitForFunction(() => !document.querySelector('.home').hidden && document.getElementById('ferramentas').getBoundingClientRect().top < 150);
    await page.locator('.top-nav a[href="#como-funciona"]').click();
    await page.waitForFunction(() => document.getElementById('como-funciona').getBoundingClientRect().top < 160);
    await page.locator('.top-pro').click();
    assert.equal(await page.locator('#sec-pro').isVisible(), true);
    await page.locator('.brand').click();
    await page.waitForFunction(() => !document.querySelector('.home').hidden && scrollY < 5);
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      const layout = await page.evaluate(() => ({ width: innerWidth, content: document.documentElement.scrollWidth }));
      assert.ok(layout.content <= layout.width, 'sem overflow em ' + width + ': ' + JSON.stringify(layout));
      console.log('Layout ' + width + 'px OK');
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: path.join(out, 'landing-mobile.png') });
    await page.screenshot({ path: path.join(out, 'landing-mobile-full.png'), fullPage: true });
    assert.deepEqual(errors, []);
    console.log('Home OK: catálogo, âncoras, ida/volta das ferramentas e Pro, marca e zero pageerror.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
