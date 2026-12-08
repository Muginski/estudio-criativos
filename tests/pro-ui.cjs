// Prova local isolada: usa o Playwright já instalado para a suíte QA do Estúdio.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium, launch, url } = require('./browser.cjs');
const out = path.join(__dirname, '..', '.obs');
const now = Date.now();
const until = now + 93784000;
const errors = [];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(launch);
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    await context.addInitScript(({ now }) => { window.__qaNow = now; Date.now = () => window.__qaNow; }, { now });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    let release;
    const responseReady = new Promise(resolve => { release = resolve; });
    await context.route('**/rest/v1/rpc/activate', async route => {
      await responseReady;
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(new Date(until).toISOString()) });
    });
    await page.goto(url + '#pro');
    await page.waitForFunction(() => document.querySelector('#plan-chip')?.textContent.includes('Grátis'));
    assert.equal(await page.locator('#pr-status').isVisible(), false);
    await page.locator('#pr-code').fill('EC-QA-COUNTDOWN');
    await page.locator('#pr-activate').click();
    await page.waitForTimeout(1200);
    assert.equal(await page.locator('#pr-activate').isDisabled(), true, 'tick não libera ativação pendente');
    release();
    await page.waitForFunction(() => document.querySelector('#plan-chip')?.textContent.includes('1d 02h 03min 04s'));
    assert.equal(await page.locator('#pr-code').isDisabled(), true);
    await page.evaluate(() => { window.__qaNow += 1000; });
    await page.waitForFunction(() => document.querySelector('#pr-status')?.textContent.includes('1d 02h 03min 03s'));
    await page.waitForFunction(() => !document.querySelector('#toast').classList.contains('show'));
    await page.screenshot({ path: path.join(out, 'EV-qa-pro-countdown-1440.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'mobile sem overflow');
    await page.screenshot({ path: path.join(out, 'EV-qa-pro-countdown-390.png'), fullPage: true });
    await page.evaluate(until => { window.__qaNow = until; }, until);
    await page.waitForFunction(() => document.querySelector('#pr-status')?.textContent.includes('Seu Pro expirou'));
    assert.equal(await page.locator('#pr-activate').isEnabled(), true);
    assert.equal(await page.locator('#pr-code').isEnabled(), true);
    assert.equal(await page.locator('#pr-code').inputValue(), '');
    assert.equal(await page.locator('#pr-note').isVisible(), false);
    const other = await context.newPage();
    other.on('pageerror', error => errors.push(error.message));
    other.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await other.goto(url + '#captions');
    await other.evaluate(until => { window.__qaNow = until; window.__ecRenderChip(); }, until);
    assert.equal(await other.locator('#sec-captions').evaluate(el => el.classList.contains('locked')), true);
    await page.evaluate(until => {
      localStorage.setItem('ec_state_v1', JSON.stringify({ pro: { active: true, until }, usage: { date: new Date().toISOString().slice(0, 10), prints: 0 } }));
    }, until + 60000);
    await other.waitForFunction(() => !document.querySelector('#sec-captions').classList.contains('locked'));
    await page.evaluate(() => { localStorage.removeItem('ec_state_v1'); });
    await other.waitForFunction(() => document.querySelector('#sec-captions').classList.contains('locked'));
    await page.evaluate(() => {
      localStorage.setItem('ec_state_v1', JSON.stringify({ pro: { active: true, until: 1 }, usage: { date: '', prints: 0 }, admin: { email: 'studio@example.test' } }));
    });
    await other.waitForFunction(() => document.querySelector('#plan-chip')?.textContent === 'ESTÚDIO · ilimitado');
    assert.equal(await other.locator('#sec-captions').evaluate(el => el.classList.contains('locked')), false);
    assert.deepEqual(errors, []);
    console.log('Pro UI OK: grátis, ativação pendente, contagem, vencimento/renovação, sincronização entre abas, estúdio e mobile sem overflow.');
    console.log('Capturas em .obs/EV-qa-pro-countdown-{1440,390}.png');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
