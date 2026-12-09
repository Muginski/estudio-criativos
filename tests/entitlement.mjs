// Contratos simulados em .test; nenhum Supabase real ou pagamento é acionado.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const storage = new Map();
const originalStorage = globalThis.localStorage, originalFetch = globalThis.fetch, originalNow = Date.now;
globalThis.localStorage = { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)), removeItem: k => storage.delete(k) };
let now = Date.UTC(2026, 11, 9, 12), sequence = 0, passed = 0;
Date.now = () => now;
const future = now + 60000, iso = time => new Date(time).toISOString();
const env = { VITE_SUPABASE_URL: 'https://supabase.example.test', VITE_SUPABASE_ANON_KEY: 'anon-test-public' };
const dataUrl = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
const entitlementSource = fs.readFileSync(new URL('../src/lib/entitlement.js', import.meta.url), 'utf8');
const planSource = fs.readFileSync(new URL('../src/lib/plan.js', import.meta.url), 'utf8');
async function load(config = env) {
  const remoteUrl = dataUrl(entitlementSource.replace('import.meta.env?.VITE_SUPABASE_URL', JSON.stringify(config.VITE_SUPABASE_URL)).replace('import.meta.env?.VITE_SUPABASE_ANON_KEY', JSON.stringify(config.VITE_SUPABASE_ANON_KEY)) + `\n// teste ${sequence++}`);
  const source = planSource.replaceAll("'./entitlement.js'", JSON.stringify(remoteUrl))
    .replace("'../auth/session.js'", JSON.stringify(new URL('../src/auth/session.js', import.meta.url).href))
    .replace('import.meta.env?.VITE_SUPABASE_URL', JSON.stringify(config.VITE_SUPABASE_URL)).replace('import.meta.env?.VITE_SUPABASE_ANON_KEY', JSON.stringify(config.VITE_SUPABASE_ANON_KEY));
  return import(dataUrl(source));
}
const localPro = () => storage.set('ec_state_v1', JSON.stringify({ pro: { active: true, until: future }, usage: { date: new Date().toISOString().slice(0, 10), prints: 0 }, admin: { email: 'studio@example.test' } }));
const session = () => storage.set('ec_session_v1', JSON.stringify({ email: 'demo@example.test', mode: 'demo', expiresAt: future }));
const respond = value => { globalThis.fetch = async () => ({ ok: true, json: async () => value }); };
const offline = () => { globalThis.fetch = async () => { throw new TypeError('offline'); }; };
async function test(name, fn) {
  storage.clear(); now = future - 60000;
  await fn(); passed++; console.log(`OK ${name}`);
}
try {
  await test('ativação válida libera e consulta só o aparelho com chave anon', async () => {
    let call;
    globalThis.fetch = async (url, options) => { call = { url, ...options }; return { ok: true, json: async () => iso(future) }; };
    const plan = await load();
    assert.equal(plan.isPro(), false); assert.equal(plan.getEntitlement().source, 'checking');
    await plan.refreshEntitlement();
    assert.equal(plan.isPro(), true); assert.equal(plan.proUntil(), future); assert.equal(plan.getEntitlement().source, 'remote');
    assert.equal(call.url, env.VITE_SUPABASE_URL + '/rest/v1/rpc/entitlement');
    assert.deepEqual(JSON.parse(call.body), { p_device: storage.get('ec_device_v1') });
    assert.equal(call.method, 'POST'); assert.equal(call.headers.apikey, env.VITE_SUPABASE_ANON_KEY); assert.ok(call.signal instanceof AbortSignal);
  });
  await test('prazo expirado prevalece sobre Pro local, OTP e estúdio', async () => {
    localPro(); session(); respond(iso(now - 1));
    const plan = await load(); await plan.refreshEntitlement();
    assert.equal(plan.isStudio(), true); assert.equal(plan.isPro(), false); assert.equal(plan.proUntil(), now - 1);
    assert.equal(plan.activatePro('EC-LOCAL').ok, false);
    for (let n = 0; n < 5; n++) assert.equal(plan.bumpPrint(), true);
    assert.equal(plan.bumpPrint(), false);
  });
  await test('reset de ec_state não cria nem estende licença remota válida', async () => {
    localPro(); respond(iso(future));
    let plan = await load(); await plan.refreshEntitlement();
    const device = storage.get('ec_device_v1');
    storage.delete('ec_state_v1'); plan.refreshState();
    assert.equal(plan.isPro(), true); assert.equal(plan.proUntil(), future);
    plan = await load(); await plan.refreshEntitlement();
    assert.equal(storage.get('ec_device_v1'), device); assert.equal(plan.isPro(), true); assert.equal(plan.proUntil(), future);
  });
  await test('sem ativação no servidor bloqueia mesmo após reset/edição local', async () => {
    localPro(); session(); respond(null);
    const plan = await load(); await plan.refreshEntitlement();
    assert.equal(plan.isPro(), false); assert.equal(plan.proUntil(), 0);
    storage.delete('ec_state_v1'); plan.refreshState(); await plan.refreshEntitlement();
    assert.equal(plan.isPro(), false);
  });
  await test('Supabase ausente preserva limites, código, sessão e estúdio locais', async () => {
    let calls = 0; globalThis.fetch = async () => { calls++; throw Error('não deve consultar'); };
    const plan = await load({}); await plan.refreshEntitlement();
    assert.equal(plan.isPro(), false); assert.equal(plan.getEntitlement().mode, 'local/demo');
    for (let n = 0; n < 5; n++) assert.equal(plan.bumpPrint(), true);
    assert.equal(plan.bumpPrint(), false); assert.equal(plan.activatePro('short').ok, false);
    assert.equal(plan.activatePro('EC-DEMO').ok, true); assert.equal(plan.isPro(), true);
    assert.equal(plan.proUntil(), now + 30 * 86400000);
    storage.delete('ec_state_v1'); plan.refreshState(); session(); assert.equal(plan.isPro(), true);
    storage.delete('ec_session_v1'); localPro(); plan.refreshState(); now = future;
    assert.equal(plan.isPro(), true, 'estúdio mantém o comportamento local'); assert.equal(calls, 0);
  });
  await test('configuração parcial também preserva modo local', async () => {
    localPro(); const plan = await load({ VITE_SUPABASE_URL: env.VITE_SUPABASE_URL });
    await plan.refreshEntitlement(); assert.equal(plan.isPro(), true); assert.equal(plan.getEntitlement().source, 'local');
  });
  await test('offline com cache persiste prazo e rotula local/demo após recarregar', async () => {
    respond(iso(future)); let plan = await load(); await plan.refreshEntitlement();
    offline(); plan = await load(); await plan.refreshEntitlement();
    assert.equal(plan.isPro(), true); assert.equal(plan.proUntil(), future);
    assert.equal(plan.getEntitlement().source, 'cache'); assert.equal(plan.getEntitlement().mode, 'local/demo');
    now = future; assert.equal(plan.isPro(), false); assert.equal(plan.proTimeLeft(now), '0d 00h 00min 00s');
  });
  await test('cache expirado bloqueia mesmo com sessão e Pro local adulterado', async () => {
    respond(iso(now - 1)); let plan = await load(); await plan.refreshEntitlement();
    localPro(); session(); offline(); plan = await load(); await plan.refreshEntitlement();
    assert.equal(plan.isPro(), false); assert.equal(plan.getEntitlement().source, 'cache');
  });
  await test('offline sem cache degrada para o comportamento local rotulado', async () => {
    localPro(); offline(); const plan = await load();
    assert.equal(plan.isPro(), false, 'aguarda a primeira consulta'); await plan.refreshEntitlement();
    assert.equal(plan.isPro(), true); assert.equal(plan.getEntitlement().source, 'local'); assert.equal(plan.getEntitlement().mode, 'local/demo');
  });
  await test('HTTP e respostas malformadas usam fallback sem inventar prazo', async () => {
    for (const response of [{ ok: false, status: 503 }, { ok: true, json: async () => ({ until: iso(future) }) }, { ok: true, json: async () => { throw Error('JSON inválido'); } }]) {
      globalThis.fetch = async () => response; const plan = await load(); await plan.refreshEntitlement();
      assert.equal(plan.isPro(), false); assert.equal(plan.getEntitlement().mode, 'local/demo'); assert.equal(storage.has('ec_entitlement_v1'), false);
    }
  });
  await test('cache de outro aparelho é ignorado e reset total não cria licença', async () => {
    respond(iso(future)); let plan = await load(); await plan.refreshEntitlement();
    const device = storage.get('ec_device_v1'); storage.delete('ec_device_v1'); offline();
    plan = await load(); await plan.refreshEntitlement();
    assert.notEqual(storage.get('ec_device_v1'), device); assert.equal(plan.isPro(), false);
    storage.clear(); respond(null); plan = await load(); await plan.refreshEntitlement(); assert.equal(plan.isPro(), false);
  });
  await test('ativação válida alimenta gate/cache; expirada é recusada sem renovar', async () => {
    respond(iso(future)); const plan = await load();
    assert.equal((await plan.activateRemote('EC-VALIDO')).ok, true); assert.equal(plan.isPro(), true);
    respond(iso(now - 1)); const expired = await plan.activateRemote('EC-EXPIRADO');
    assert.equal(expired.ok, false); assert.match(expired.err, /expirado/); assert.equal(plan.isPro(), false);
    respond(null); assert.equal((await plan.activateRemote('EC-INVALIDO')).ok, false); assert.equal(plan.isPro(), false);
  });
  await test('consulta antiga não sobrescreve ativação concluída durante a espera', async () => {
    let release;
    globalThis.fetch = async url => url.endsWith('/entitlement') ? new Promise(resolve => { release = resolve; }) : { ok: true, json: async () => iso(future) };
    const plan = await load(); const waiting = plan.refreshEntitlement();
    assert.equal(plan.refreshEntitlement(), waiting, 'consulta concorrente reutiliza a promessa');
    assert.equal((await plan.activateRemote('EC-NOVO')).ok, true);
    release({ ok: true, json: async () => null }); await waiting;
    assert.equal(plan.isPro(), true); assert.equal(plan.proUntil(), future);
  });
  console.log(`Entitlement: ${passed}/${passed} cenários OK · servidor, expiração, reset, fallback, cache e concorrência.`);
} finally {
  globalThis.fetch = originalFetch; Date.now = originalNow;
  if (originalStorage === undefined) delete globalThis.localStorage; else globalThis.localStorage = originalStorage;
}
