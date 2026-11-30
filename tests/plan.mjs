// Prazo do Pro: testa fronteiras sem depender do relógio ou de uma conta real.
import assert from 'node:assert/strict';

const now = Date.UTC(2026, 10, 30, 12);
const until = now + (86400 + 2 * 3600 + 3 * 60 + 4) * 1000;
let state = JSON.stringify({ pro: { active: true, until }, usage: { date: new Date().toISOString().slice(0, 10), prints: 0 } });
globalThis.localStorage = { getItem: () => state, setItem: (_, value) => { state = value; } };
const plan = await import('../src/lib/plan.js');

assert.equal(plan.proTimeLeft(now), '1d 02h 03min 04s');
assert.equal(plan.proTimeLeft(until - 1), '0d 00h 00min 01s');
assert.equal(plan.proTimeLeft(until), '0d 00h 00min 00s');
assert.equal(plan.proTimeLeft(until + 1000), '0d 00h 00min 00s');

const realNow = Date.now;
try {
  Date.now = () => until - 1;
  assert.equal(plan.isPro(), true);
  Date.now = () => until;
  assert.equal(plan.isPro(), false);
  state = JSON.stringify({ pro: { active: true, until }, usage: { date: '', prints: 0 }, admin: { email: 'studio@example.test' } });
  plan.refreshState();
  assert.equal(plan.isStudio(), true);
  assert.equal(plan.isPro(), true, 'o vencimento do Pro não encerra o acesso do estúdio');
} finally {
  Date.now = realNow;
  delete globalThis.localStorage;
}
console.log('Prazo do Pro: contagem, arredondamento, vencimento e acesso do estúdio OK.');
