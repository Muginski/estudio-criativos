const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium, launch } = require('./browser.cjs');
const errors = [], measures = [];
const orderNetwork = [];
let checks = 0;
function check(value, message) { assert.ok(value, message); checks++; }
async function go(page, id) { await page.evaluate(id => window.__ecGo(id), id); }
async function shot(page, state, width) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => !document.getElementById('toast').classList.contains('show') && getComputedStyle(document.getElementById('toast')).opacity === '0');
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: `.obs/EV-auth-${state}-${width}.png`, fullPage: true });
  const overflow = await page.evaluate(() => [...document.querySelectorAll('#sec-login *, #sec-conta *, #account-chip *')].filter(e => e.checkVisibility() && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).map(e => ({ id: e.id, className: e.className, right: e.getBoundingClientRect().right })).slice(-12));
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${state} ${width}: no overflow ${JSON.stringify(overflow)}`);
  check(overflow.length === 0, `${state} ${width}: controls within both viewport edges ${JSON.stringify(overflow)}`);
  measures.push({ state, width });
}
async function paste(page, code) {
  await page.locator('#auth-digit-0').evaluate((input, text) => {
    const data = new DataTransfer(); data.setData('text', text);
    input.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  }, code);
}
(async () => {
  const browser = await chromium.launch(launch);
  try {
    for (const width of [320, 390, 768, 1440]) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      const page = await context.newPage(); page.on('pageerror', error => errors.push(error.message));
      let orderRequests = 0;
      page.on('request', request => { if (request.url().includes('/order_status/')) orderRequests++; });
      await page.goto('http://127.0.0.1:5213/#pro');
      const state = await page.evaluate(() => { const state = JSON.stringify({ pro: { active: false, until: 0 }, usage: { date: new Date().toISOString().slice(0, 10), prints: 2 } }); localStorage.setItem('ec_state_v1', state); return state; });
      await page.locator('#pr-code').fill('KEEP-ME');
      await page.locator('#pr-checkout').click();
      check(await page.locator('#sec-login').isVisible(), 'checkout asks login');
      check(await page.locator('#account-chip').getAttribute('data-session') === 'guest', 'header guest');
      await shot(page, 'vazio', width);
      await page.locator('#auth-continue').click(); check(await page.locator('#auth-error').textContent() === 'Informe um e-mail válido.', 'empty validation');
      await page.locator('#auth-email').fill('invalid'); await page.locator('#auth-continue').click();
      await shot(page, 'erro-email', width);
      await page.locator('#auth-signup').click(); check(await page.locator('#auth-title').textContent() === 'Crie seu acesso', 'signup mode');
      await shot(page, 'cadastro', width);
      await page.locator('#auth-email').fill('demo@example.test'); await page.locator('#auth-email').press('Enter');
      await page.locator('#auth-code-form').waitFor({ state: 'visible' });
      const code = (await page.locator('#auth-mode').textContent()).match(/Código demo local: (\d{6})/)[1];
      check(await page.locator('#auth-resend').isDisabled(), 'cooldown');
      await page.locator('#auth-digit-0').fill('1'); check(await page.locator('#auth-digit-1').evaluate(e => e === document.activeElement), 'auto advance');
      await page.locator('#auth-digit-1').press('Backspace'); check(await page.locator('#auth-digit-0').evaluate(e => !e.value && e === document.activeElement), 'backspace');
      await paste(page, code === '000000' ? '111111' : '000000'); await page.locator('#auth-verify').click();
      check(/incorreto/.test(await page.locator('#auth-error').textContent()), 'wrong code validation'); await shot(page, 'erro-otp', width);
      await paste(page, code); check(await page.locator('#auth-digit-5').evaluate(e => e === document.activeElement), 'paste distributes');
      await shot(page, 'otp', width);
      await page.locator('#auth-digit-5').press('Enter'); await page.locator('#auth-success').waitFor({ state: 'visible' });
      check(await page.locator('#account-chip').getAttribute('data-session') === 'demo', 'header demo');
      check(await page.evaluate(() => localStorage.getItem('ec_state_v1')) === state, 'ec_state preserved'); await shot(page, 'sucesso', width);
      await page.locator('#auth-return').click(); check(await page.locator('#pr-code').inputValue() === 'KEEP-ME', 'checkout draft preserved');
      check(await page.locator('#pr-checkout').evaluate(e => e === document.activeElement), 'checkout focus restored');
      await page.locator('#pr-demo-order').click(); check(/Nenhuma cobrança/.test(await page.locator('#pr-demo-result').textContent()), 'demo order honest');
      const id = (await page.locator('#pr-demo-result').textContent()).match(/pedido (demo-[a-z0-9-]+)/)[1];
      await go(page, 'cloaker'); check(!await page.locator('#sec-cloaker').evaluate(e => e.classList.contains('locked')), 'session unlocks gate');
      await go(page, 'conta'); await page.locator('#account-order-id').fill(id); await page.locator('#account-order-form button').click();
      await page.waitForFunction(() => document.getElementById('account-order-result').textContent.includes('demo local'));
      await shot(page, 'conta-logado', width);
      await page.locator('#account-chip-label').click(); await shot(page, 'header-demo', width); await page.locator('#profile-logout').click();
      check(await page.locator('#account-chip').getAttribute('data-session') === 'guest', 'header logout');
      await shot(page, 'logout', width); await shot(page, 'conta-deslogado', width);
      await page.locator('#account-order-id').fill('unconfigured-order'); await page.locator('#account-order-form button').click();
      await page.waitForFunction(() => document.getElementById('account-order-result').textContent.includes('não configurado'));
      check(orderRequests === 0 && /não configurado/.test(await page.locator('#account-order-result').textContent()), 'without env: UI not configured and zero order requests');
      await shot(page, 'pedido-nao-configurado', width);
      await go(page, 'login'); await shot(page, 'login-logout', width);
      await go(page, 'cloaker'); check(await page.locator('#sec-cloaker').evaluate(e => e.classList.contains('locked')), 'logout relocks gate');
      await page.evaluate(() => { localStorage.setItem('ec_session_v1', JSON.stringify({ email: 'remote@example.test', mode: 'remote', expiresAt: Date.now() + 60000 })); dispatchEvent(new Event('ec-session')); });
      await page.locator('#account-chip-label').click(); await shot(page, 'header-remoto', width);
      await page.locator('#account-chip-label').press('Escape'); check(!await page.locator('#profile-menu').evaluate(e => e.open), 'escape closes profile');
      await page.evaluate(() => { localStorage.setItem('ec_session_v1', JSON.stringify({ email: 'remote@example.test', mode: 'remote', expiresAt: Date.now() - 1000 })); dispatchEvent(new Event('ec-session')); });
      await go(page, 'login'); await page.locator('#account-chip-label').click(); await shot(page, 'header-expirado', width);
      check(await page.locator('#account-chip').getAttribute('data-session') === 'guest', 'expired session denied');
      await context.close();
    }
    const remoteContext = await browser.newContext({ viewport: { width: 390, height: 900 } });
    const page = await remoteContext.newPage();
    page.on('requestfailed', request => { if (request.url().includes('/order_status/')) orderNetwork.push({ url: request.url(), failure: request.failure() }); });
    page.on('response', response => { if (response.url().includes('/order_status/')) orderNetwork.push({ url: response.url(), status: response.status() }); });
    await page.clock.install();
    page.on('pageerror', error => errors.push(error.message));
    let reject = false, offline = false, resend = 0;
    await page.route('https://auth.example.test/**', route => offline ? route.abort() : route.fulfill({ status: reject && route.request().url().endsWith('/verify') ? 422 : 200, contentType: 'application/json', body: JSON.stringify(route.request().url().endsWith('/otp') ? (resend++, { sent: true }) : { verified: true }) }));
    await page.goto('http://127.0.0.1:5214/#login'); await page.locator('#auth-email').fill('remote@example.test'); await page.locator('#auth-continue').click();
    await page.locator('#auth-code-form').waitFor({ state: 'visible' }); check(!/Código demo/.test(await page.locator('#auth-mode').textContent()), 'remote OTP never displayed');
    await page.clock.fastForward(31000); check(await page.locator('#auth-resend').isEnabled(), 'cooldown expires');
    await page.locator('#auth-resend').click();
    await page.waitForFunction(() => document.getElementById('sec-login').getAttribute('aria-busy') === 'false');
    check(resend === 2, 'resend calls service');
    reject = true; await paste(page, '123456'); await page.locator('#auth-verify').click();
    await page.waitForFunction(() => document.getElementById('auth-error').textContent.includes('recusado'));
    check(/recusado/.test(await page.locator('#auth-error').textContent()), 'remote invalid code denied');
    await shot(page, 'remoto-recusado', 390);
    reject = false; offline = true; await page.locator('#auth-verify').click();
    await page.waitForFunction(() => document.getElementById('auth-mode').textContent.includes('Código demo local'));
    check(/Código demo local/.test(await page.locator('#auth-mode').textContent()), 'verify outage downgrades explicitly'); await shot(page, 'degradacao', 390);
    const code = (await page.locator('#auth-mode').textContent()).match(/Código demo local: (\d{6})/)[1]; await paste(page, code); await page.locator('#auth-verify').click();
    check(await page.evaluate(() => JSON.parse(localStorage.getItem('ec_session_v1')).mode) === 'demo', 'fallback requires new demo code');
    await page.locator('#auth-logout').click(); offline = false;
    await page.locator('#auth-email').fill('success@example.test'); await page.locator('#auth-continue').click(); await paste(page, '123456'); await page.locator('#auth-verify').click();
    await page.locator('#auth-success').waitFor({ state: 'visible' });
    check(await page.locator('#auth-success').isVisible(), 'remote login succeeds'); await shot(page, 'remoto-sucesso', 390);
    const other = await page.context().newPage(); await other.goto('http://127.0.0.1:5214/#conta'); await other.locator('#account-logout').click();
    await page.waitForFunction(() => document.getElementById('auth-email-form').hidden === false); check(!await page.locator('#auth-success').isVisible(), 'cross-tab logout');
    await go(page, 'conta');
    await page.route('https://store.example.test/api/v1/webstore/order_status/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"PENDING"}' }));
    await page.locator('#account-order-id').fill('simulated-api-contract'); await page.locator('#account-order-form button').click();
    await page.waitForFunction(() => document.getElementById('account-order-result').textContent.includes('API webstore')); check(/anônima/.test(await page.locator('#account-order-result').textContent()), 'anonymous API UI');
    await shot(page, 'pedido-api-simulado', 390);
    await page.unroute('https://store.example.test/api/v1/webstore/order_status/**');
    await page.route('https://store.example.test/api/v1/webstore/order_status/**', route => route.abort());
    await page.locator('#account-order-id').fill('simulated-unavailable'); await page.locator('#account-order-form button').click();
    await page.waitForFunction(() => !document.getElementById('account-order-result').textContent.includes('Consultando'));
    const simulatedOrderFailure = await page.locator('#account-order-result').textContent();
    check(/Não foi possível/.test(simulatedOrderFailure), 'simulated API outage shows honest error');
    await shot(page, 'pedido-api-indisponivel-simulado', 390);
    check(errors.length === 0, 'zero runtime errors');
    fs.writeFileSync('.obs/auth-ui-results.json', JSON.stringify({ checks, errors, simulatedOrderFailure, orderNetwork, captures: measures.length, measures }, null, 2));
    console.log(`Auth UI: ${checks}/${checks}, ${measures.length} screenshots, ${errors.length} runtime errors.`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
