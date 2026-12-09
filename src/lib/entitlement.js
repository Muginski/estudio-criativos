// A licença remota prevalece; fallback e cache são explicitamente local/demo.
const SB_URL = import.meta.env?.VITE_SUPABASE_URL;
const SB_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY;
export const entitlementConfigured = !!(SB_URL && SB_KEY);
export const sbHeaders = () => ({ apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' });
const CACHE = 'ec_entitlement_v1';
let remote = null, unavailable = false, pending = null, revision = 0;

export function deviceId() {
  let id = localStorage.getItem('ec_device_v1');
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('ec_device_v1', id); }
  return id;
}

function readCache(device) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE));
    return cache?.device === device && Number.isFinite(cache.until) && cache.until >= 0 ? cache : null;
  } catch { return null; }
}

export function entitlement(local) {
  if (!entitlementConfigured) return { ...local, source: 'local', mode: 'local/demo' };
  const device = deviceId();
  const snapshot = remote?.device === device ? remote : unavailable ? readCache(device) : null;
  if (snapshot) return { pro: snapshot.until > Date.now(), until: snapshot.until, source: unavailable ? 'cache' : 'remote', mode: unavailable ? 'local/demo' : 'server' };
  return unavailable ? { ...local, source: 'local', mode: 'local/demo' } : { pro: false, until: 0, source: 'checking', mode: 'server' };
}

export function acceptRemoteUntil(value, device = deviceId()) {
  const until = value === null ? 0 : typeof value === 'string' ? Date.parse(value) : NaN;
  if (!Number.isFinite(until) || until < 0) throw new Error('Prazo de ativação inválido.');
  remote = { device, until };
  unavailable = false;
  revision++;
  try { localStorage.setItem(CACHE, JSON.stringify(remote)); } catch { /* cache opcional */ }
  return until;
}

export function refreshEntitlement() {
  if (!entitlementConfigured) return Promise.resolve();
  if (pending) return pending;
  const device = deviceId(), started = revision;
  pending = (async () => {
    try {
      const r = await fetch(`${SB_URL}/rest/v1/rpc/entitlement`, {
        method: 'POST', headers: sbHeaders(), body: JSON.stringify({ p_device: device }), signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) throw new Error('Consulta indisponível.');
      const until = await r.json();
      if (started === revision && device === deviceId()) acceptRemoteUntil(until, device);
    } catch {
      if (started === revision && device === deviceId()) unavailable = true;
    } finally { pending = null; }
  })();
  return pending;
}
