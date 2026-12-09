const assert = require('node:assert/strict');
const { chromium, launch, url } = require('./browser.cjs');
(async () => {
  const browser = await chromium.launch(launch);
  let checks = 0;
  const equal = (a, b, why) => { assert.deepEqual(a, b, why); checks++; };
  try {
    const context = await browser.newContext();
    const errors = [];
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await context.route('**/rest/v1/rpc/entitlement', route => route.fulfill({ json: null }));
    await context.route('https://auth.example.test/**', route => route.fulfill({ json: route.request().url().endsWith('/otp') ? { sent: true } : { verified: true } }));
    let requests = 0, release;
    await context.route('https://store.example.test/order_status/**', async route => {
      requests++;
      if (route.request().url().endsWith('/demorado-123')) await new Promise(resolve => { release = resolve; });
      await route.fulfill({ json: { status: 'PENDING', email: 'b@example.test', name: 'Nome privado', address: 'Endereço privado' } });
    });
    await page.goto(url + '#login');
    async function login(email) {
      await page.evaluate(() => window.__ecGo('login'));
      await page.locator('#auth-email').fill(email);
      await page.locator('#auth-continue').click();
      await page.locator('#auth-code-form').waitFor({ state: 'visible' });
      for (let i = 0; i < 6; i++) await page.locator('#auth-digit-' + i).fill(String(i + 1));
      await page.locator('#auth-verify').click();
      await page.locator('#auth-success').waitFor({ state: 'visible' });
      await page.evaluate(() => window.__ecGo('conta'));
    }
    async function query(id, text) {
      await page.locator('#account-order-id').fill(id);
      await page.locator('#account-order-form button').click();
      await page.waitForFunction(text => document.querySelector('#account-order-result').textContent.includes(text), text);
    }
    await login('b@example.test');
    await query('pedido-b', 'consulta salva neste e-mail');
    equal((await page.locator('#account-orders').textContent()).includes('pedido-b'), true, 'consulta entra na biblioteca');
    equal((await page.locator('#sec-conta').textContent()).includes('Nome privado'), false, 'campos pessoais descartados');
    equal(JSON.parse(await page.evaluate(() => localStorage.getItem('ec_orders_v1')))[0].email, 'b@example.test', 'vínculo com B persistido');
    await page.reload();
    await page.locator('#account-orders button').waitFor();
    equal((await page.locator('#account-orders').textContent()).includes('pedido-b'), true, 'reload preserva biblioteca');
    await page.locator('#account-orders button').click();
    await page.waitForFunction(() => document.querySelector('#account-order-result').textContent.includes('Aguardando pagamento'));
    equal(await page.locator('#account-order-form button').isEnabled(), true, 'consulta pelo botão da biblioteca funciona');
    await page.locator('#account-logout').click();
    equal(await page.locator('#account-order-result').textContent(), '', 'logout limpa resultado');
    await login('a@example.test');
    equal(await page.locator('#account-orders li').count(), 0, 'biblioteca A não lista B');
    const before = requests;
    await query('pedido-b', 'Acesso restrito');
    equal(requests, before, 'bloqueio local antes da API');
    equal(await page.locator('#account-order-result').textContent(), 'Acesso restrito.', 'resposta sem campos de B');
    await page.locator('#account-order-id').fill('demorado-123');
    await page.locator('#account-order-form button').click();
    await page.waitForFunction(() => document.querySelector('#account-order-result').textContent.includes('Consultando'));
    const deadline = Date.now() + 10000;
    while (!release && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 10));
    assert.ok(release, 'a consulta pendente deve chegar à API em até 10 s');
    await page.locator('#account-logout').click();
    release();
    await page.waitForFunction(() => !document.querySelector('#account-order-form button').disabled);
    equal(await page.locator('#account-order-result').textContent(), '', 'resposta tardia não reaparece após logout');
    await query('publico-123', 'consulta anônima');
    equal(JSON.parse(await page.evaluate(() => localStorage.getItem('ec_orders_v1'))).length, 1, 'anônimo não persiste');
    await login('b@example.test');
    equal((await page.locator('#account-orders').textContent()).includes('pedido-b'), true, 'relogin OTP recupera B');
    equal((await page.locator('#account-orders').textContent()).includes('Aguardando pagamento'), true, 'status honesto na biblioteca');
    equal(errors, [], 'sem erros de página');
    console.log(`Pedidos UI R3: ${checks}/${checks} verificações OK · headless, sessões A/B, restrição por ID, reload/relogin e resposta tardia.`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
