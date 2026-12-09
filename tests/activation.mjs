// Adaptador .test: prova o cliente e o contrato simulado, não executa PostgreSQL/Shark.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const storage = new Map();
const originals = { fetch: globalThis.fetch, storage: globalThis.localStorage, now: Date.now };
globalThis.localStorage = { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)) };
const start = Date.UTC(2026, 11, 9, 12), DAY = 86400000;
let now = start, sequence = 0, passed = 0;
Date.now = () => now;
const env = { VITE_SUPABASE_URL: 'https://supabase.example.test', VITE_SUPABASE_ANON_KEY: 'anon-test-public' };
const dataUrl = source => 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
const planSource = fs.readFileSync(new URL('../src/lib/plan.js', import.meta.url), 'utf8');
const entitlementSource = fs.readFileSync(new URL('../src/lib/entitlement.js', import.meta.url), 'utf8');
function configure(source) {
  return source.replaceAll('import.meta.env?.VITE_SUPABASE_URL', JSON.stringify(env.VITE_SUPABASE_URL))
    .replaceAll('import.meta.env?.VITE_SUPABASE_ANON_KEY', JSON.stringify(env.VITE_SUPABASE_ANON_KEY));
}
async function load() {
  const remote = dataUrl(configure(entitlementSource) + `\n// teste ${sequence++}`);
  return import(dataUrl(configure(planSource).replaceAll("'./entitlement.js'", JSON.stringify(remote))
    .replace("'../auth/session.js'", JSON.stringify(new URL('../src/auth/session.js', import.meta.url).href))));
}

// Fixture de código entregue pelo atendimento APÓS compra confirmada, não webhook.
// A fila representa FOR UPDATE; cada chamada recebe seu próprio snapshot de aparelho.
function server() {
  const rows = new Map([['EC-COMPRA', { days: 30, used_at: null, until: null, device_id: null }]]);
  let queue = Promise.resolve(), writes = 0;
  function activate({ codigo, p_device }, fail = false) {
    const operation = queue.then(() => {
      if (!p_device?.trim()) throw Error('aparelho obrigatorio');
      const row = rows.get(codigo?.trim().toUpperCase());
      if (!row) throw Error('codigo invalido');
      if (row.used_at !== null) {
        if (row.device_id !== p_device) throw Error('codigo ja utilizado');
        return new Date(row.until).toISOString();
      }
      if (row.days <= 0) throw Error('prazo invalido');
      const updated = { ...row, used_at: now, until: now + row.days * DAY, device_id: p_device };
      if (fail) throw Error('falha na transação');
      Object.assign(row, updated); writes++;
      return new Date(row.until).toISOString();
    });
    queue = operation.catch(() => {});
    return operation;
  }
  return { rows, activate, get writes() { return writes; } };
}
function connect(db) {
  globalThis.fetch = async (url, options) => {
    assert.equal(url, env.VITE_SUPABASE_URL + '/rest/v1/rpc/activate');
    assert.equal(options.method, 'POST');
    assert.equal(options.headers.apikey, env.VITE_SUPABASE_ANON_KEY);
    assert.ok(options.signal instanceof AbortSignal);
    try { const value = await db.activate(JSON.parse(options.body)); return { ok: true, json: async () => value }; }
    catch { return { ok: false, status: 400 }; }
  };
}
async function test(name, fn) {
  storage.clear(); now = start;
  await fn(); passed++; console.log(`OK ${name}`);
}
try {
  await test('migração mantém PK, trava, retorno antes de escrita e permissões restritas', () => {
    const base = fs.readFileSync(new URL('../supabase/migrations/0001_state.sql', import.meta.url), 'utf8');
    const sql = fs.readFileSync(new URL('../supabase/migrations/0003_activation.sql', import.meta.url), 'utf8');
    assert.match(base, /codigo text primary key/);
    assert.match(sql, /for update;/i);
    assert.match(sql, /p_device is null or length\(trim\(p_device\)\) = 0/);
    assert.match(sql, /r.device_id is distinct from p_device/);
    assert.ok(sql.indexOf('return r.until;') < sql.indexOf('update public.activations'));
    assert.match(sql, /used_at = now\(\)/);
    assert.match(sql, /until = now\(\) \+ r.days \* interval '24 hours'/);
    assert.match(sql, /revoke all .* from public;/);
    assert.match(sql, /grant execute .* to anon;/);
    assert.doesNotMatch(sql, /insert into|delete from|create policy/i);
  });
  await test('repetição sequencial recupera prazo original e mantém uma ativação', async () => {
    const db = server(); connect(db); const plan = await load();
    assert.deepEqual(await plan.activateRemote('  ec-compra  '), { ok: true });
    const before = { ...db.rows.get('EC-COMPRA') };
    now += DAY;
    assert.deepEqual(await plan.activateRemote('EC-COMPRA'), { ok: true });
    assert.deepEqual(db.rows.get('EC-COMPRA'), before);
    assert.equal(db.writes, 1); assert.equal(db.rows.size, 1);
    assert.equal(plan.proUntil(), start + 30 * DAY); assert.equal(plan.isPro(), true);
    assert.equal(plan.getEntitlement().source, 'remote');
    assert.equal(plan.proTimeLeft(), '29d 00h 00min 00s');
  });
  await test('duas chamadas em paralelo no mesmo aparelho escrevem uma vez', async () => {
    const db = server(); connect(db); const plan = await load();
    const results = await Promise.all([plan.activateRemote('EC-COMPRA'), plan.activateRemote('EC-COMPRA')]);
    assert.ok(results.every(r => r.ok)); assert.equal(db.writes, 1); assert.equal(db.rows.size, 1);
    const row = db.rows.get('EC-COMPRA');
    assert.equal(row.until, row.used_at + row.days * DAY);
    assert.equal(plan.proUntil(), row.until);
  });
  await test('corrida entre aparelhos permite um único vencedor', async () => {
    const db = server();
    const results = await Promise.allSettled(['A', 'B'].map(p_device => db.activate({ codigo: 'EC-COMPRA', p_device })));
    assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
    assert.match(results.find(r => r.status === 'rejected').reason.message, /ja utilizado/);
    assert.equal(db.writes, 1); assert.equal(db.rows.size, 1);
  });
  await test('código usado em outro aparelho é recusado sem alterar a licença', async () => {
    const db = server(); await db.activate({ codigo: 'EC-COMPRA', p_device: 'outro-aparelho' });
    const before = { ...db.rows.get('EC-COMPRA') };
    connect(db); const plan = await load(); const result = await plan.activateRemote('EC-COMPRA');
    assert.equal(result.ok, false); assert.match(result.err, /inválido ou já usado/);
    assert.equal(plan.isPro(), false); assert.deepEqual(db.rows.get('EC-COMPRA'), before); assert.equal(db.writes, 1);
  });
  await test('no instante de expiração e depois, repetição não renova nem consome', async () => {
    const db = server(); connect(db); const plan = await load(); await plan.activateRemote('EC-COMPRA');
    const before = { ...db.rows.get('EC-COMPRA') };
    for (now of [before.until, before.until + DAY]) {
      const result = await plan.activateRemote('EC-COMPRA');
      assert.equal(result.ok, false); assert.match(result.err, /expirado/); assert.equal(plan.isPro(), false);
      assert.equal(plan.proUntil(), before.until); assert.deepEqual(db.rows.get('EC-COMPRA'), before);
    }
    assert.equal(db.writes, 1);
  });
  await test('falha transacional reverte consumo e permite nova tentativa', async () => {
    const db = server(), input = { codigo: 'EC-COMPRA', p_device: 'A' };
    await assert.rejects(db.activate(input, true), /falha na transação/);
    assert.equal(db.rows.get('EC-COMPRA').used_at, null); assert.equal(db.writes, 0);
    assert.equal(await db.activate(input), new Date(start + 30 * DAY).toISOString()); assert.equal(db.writes, 1);
  });
  await test('inválido, aparelho ausente e dias inválidos falham antes do consumo', async () => {
    const db = server(); connect(db); const plan = await load();
    assert.equal((await plan.activateRemote('EC-INVALIDO')).ok, false);
    for (const p_device of [null, '', '   ']) await assert.rejects(db.activate({ codigo: 'EC-COMPRA', p_device }), /aparelho/);
    for (const days of [0, -1]) {
      db.rows.get('EC-COMPRA').days = days;
      await assert.rejects(db.activate({ codigo: 'EC-COMPRA', p_device: 'A' }), /prazo/);
    }
    assert.equal(db.writes, 0); assert.equal(db.rows.get('EC-COMPRA').used_at, null);
    db.rows.get('EC-COMPRA').days = 30;
    assert.equal((await plan.activateRemote('EC-COMPRA')).ok, true);
  });
  await test('rede/HTTP/JSON/contrato falhos antes do commit não abrem gate nem consomem', async () => {
    const db = server(); const plan = await load();
    for (const response of [null, { ok: false, status: 503 }, { ok: true, json: async () => { throw Error('JSON inválido'); } },
      ...[null, {}, 123, 'sem prazo', { status: 'APPROVED' }].map(value => ({ ok: true, json: async () => value }))]) {
      globalThis.fetch = async () => { if (!response) throw Error('sem rede'); return response; };
      assert.equal((await plan.activateRemote('EC-COMPRA')).ok, false);
      assert.equal(plan.isPro(), false); assert.equal(storage.has('ec_entitlement_v1'), false);
      assert.equal(db.writes, 0); assert.equal(db.rows.get('EC-COMPRA').used_at, null);
    }
    connect(db); assert.equal((await plan.activateRemote('EC-COMPRA')).ok, true); assert.equal(db.writes, 1);
  });
  await test('resposta perdida/malformada após commit: nova tentativa recupera sem renovar', async () => {
    for (const malformed of [false, true]) {
      storage.clear(); now = start;
      const db = server(); const plan = await load();
      globalThis.fetch = async (_, options) => {
        await db.activate(JSON.parse(options.body));
        if (!malformed) throw Error('resposta perdida após commit');
        return { ok: true, json: async () => ({ resposta: 'truncada' }) };
      };
      const result = await plan.activateRemote('EC-COMPRA');
      assert.equal(result.ok, false); assert.match(result.err, /Tente novamente neste aparelho/);
      assert.equal(plan.isPro(), false); assert.equal(db.writes, 1);
      const before = { ...db.rows.get('EC-COMPRA') }; now += DAY;
      connect(db); assert.equal((await plan.activateRemote('EC-COMPRA')).ok, true);
      assert.deepEqual(db.rows.get('EC-COMPRA'), before); assert.equal(db.writes, 1);
    }
  });
  await test('troca de aparelho durante fetch não aceita licença da resposta antiga', async () => {
    const db = server(); const plan = await load();
    globalThis.fetch = async (_, options) => {
      const value = await db.activate(JSON.parse(options.body));
      storage.set('ec_device_v1', 'novo-aparelho'); return { ok: true, json: async () => value };
    };
    assert.equal((await plan.activateRemote('EC-COMPRA')).ok, false); assert.equal(plan.isPro(), false);
    connect(db); assert.equal((await plan.activateRemote('EC-COMPRA')).ok, false); assert.equal(db.writes, 1);
  });
  await test('contrato Shark pendente: status público não emite código nem libera Pro', async () => {
    // Stub de lacuna: não há URL/payload/assinatura de webhook Shark comprovados.
    const shark = { checkout: 'https://pay.sharkautomacoes.com/03a3b37c', webhook: null, status: 'PENDING', codigo: null };
    const db = server(); db.rows.clear(); connect(db); const plan = await load();
    assert.equal(shark.webhook, null); assert.equal(shark.codigo, null);
    assert.equal((await plan.activateRemote(shark.status)).ok, false);
    assert.equal(plan.isPro(), false); assert.equal(db.writes, 0);
    assert.equal((await plan.activateRemote('APPROVED')).ok, false);
    assert.equal(db.rows.size, 0);
  });
  console.log(`Ativação R2: ${passed}/${passed} cenários OK · cliente real, contrato simulado, idempotência, corrida, prazo e recuperação.`);
} finally {
  globalThis.fetch = originals.fetch; Date.now = originals.now;
  if (originals.storage === undefined) delete globalThis.localStorage; else globalThis.localStorage = originals.storage;
}
