// Sessão do build estático. Demo local não comprova identidade nem pagamento.
const KEY = 'ec_session_v1';
const ORDERS = 'ec_orders_v1';
const env = import.meta.env || {};
let challenge = null;
export const COOLDOWN = 30;
export const authConfigured = () => !!(env.VITE_AUTH_OTP_URL && env.VITE_AUTH_VERIFY_URL);
const changed = () => globalThis.dispatchEvent?.(new Event('ec-session'));
const validEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;

export function getSession() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s && validEmail(s.email) && ['demo', 'remote'].includes(s.mode) && Number.isFinite(s.expiresAt) && s.expiresAt > Date.now() ? s : null;
  } catch { return null; }
}
export function signOut() {
  localStorage.removeItem(KEY);
  challenge = null;
  changed();
}
async function request(url, body) {
  const r = await fetch(url, {
    method: body ? 'POST' : 'GET', credentials: body ? 'include' : 'omit',
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(env.VITE_WEBSTORE_DOMAIN ? { 'x-store-domain': env.VITE_WEBSTORE_DOMAIN } : {}) },
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(8000),
  });
  const data = await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error('Serviço indisponível.'), { status: r.status });
  return data;
}
function localChallenge(email, reason) {
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
  challenge = { email, mode: 'demo', code, expiresAt: Date.now() + 600000, resendAt: Date.now() + COOLDOWN * 1000 };
  return { ...challenge, reason };
}
export async function sendCode(value) {
  const email = String(value || '').trim().toLowerCase();
  if (!validEmail(email)) return { ok: false, error: 'Informe um e-mail válido.' };
  if (challenge?.email === email && challenge.resendAt > Date.now()) return { ok: false, error: 'Aguarde o prazo para reenviar.' };
  if (authConfigured()) {
    try {
      const data = await request(env.VITE_AUTH_OTP_URL, { email });
      if (data?.sent !== true) throw new Error('Envio não confirmado.');
      challenge = { email, mode: 'remote', expiresAt: Date.now() + 600000, resendAt: Date.now() + COOLDOWN * 1000 };
      return { ok: true, ...challenge };
    } catch {
      return { ok: true, ...localChallenge(email, 'O serviço de acesso não respondeu. Continuando em demo local; nenhum e-mail enviado por este modo.') };
    }
  }
  return { ok: true, ...localChallenge(email, 'Autenticação remota não configurada. O código abaixo funciona apenas nesta demo local.') };
}
export async function verifyCode(value) {
  if (!challenge || challenge.expiresAt <= Date.now()) return { ok: false, error: 'Código expirado. Solicite outro código.' };
  const code = String(value || '');
  if (!/^\d{6}$/.test(code)) return { ok: false, error: 'Preencha os seis dígitos do código.' };
  if (challenge.mode === 'demo' && code !== challenge.code) return { ok: false, error: 'Código incorreto. Confira o código da demo local.' };
  let expiresAt = Date.now() + 86400000;
  if (challenge.mode === 'remote') {
    try {
      const data = await request(env.VITE_AUTH_VERIFY_URL, { email: challenge.email, code });
      if (data?.verified === false || data?.success === false || !(data?.verified === true || data?.success === true || data?.token || data?.access_token || data?.user?.email === challenge.email)) throw Object.assign(new Error('Resposta de verificação não reconhecida.'), { status: 422 });
      if (data.expires_at) {
        const expiry = typeof data.expires_at === 'number' ? data.expires_at * 1000 : Date.parse(data.expires_at);
        if (!Number.isFinite(expiry) || expiry <= Date.now()) return { ok: false, error: 'A sessão retornada já expirou. Solicite outro código.' };
        expiresAt = expiry;
      }
    } catch (error) {
      if (error.status && error.status < 500) return { ok: false, error: 'Código recusado pelo serviço. Confira ou solicite outro.' };
      const demo = localChallenge(challenge.email, 'A verificação remota falhou. Para entrar na demo local, use o novo código exibido abaixo.');
      return { ok: false, fallback: demo, error: demo.reason };
    }
  }
  const session = { email: challenge.email, mode: challenge.mode, expiresAt };
  try { localStorage.setItem(KEY, JSON.stringify(session)); }
  catch { return { ok: false, error: 'Armazenamento indisponível. Permita salvar dados neste navegador e tente novamente.' }; }
  challenge = null;
  changed();
  return { ok: true, session };
}
export function localOrders() {
  const email = getSession()?.email;
  return email ? readOrders().filter(o => o.email === email) : [];
}
function readOrders() {
  try {
    const rows = JSON.parse(localStorage.getItem(ORDERS) || '[]');
    if (!Array.isArray(rows)) throw new Error('Histórico inválido.');
    return rows.filter(o => o && typeof o.email === 'string' && typeof o.id === 'string');
  } catch { return []; }
}
function saveOrder(order) {
  // Não sobrescreve um histórico ilegível nem apaga pedidos de outro e-mail.
  const rows = JSON.parse(localStorage.getItem(ORDERS) || '[]');
  if (!Array.isArray(rows)) throw new Error('Histórico inválido.');
  localStorage.setItem(ORDERS, JSON.stringify([order, ...rows.filter(o => o?.id !== order.id || o?.email !== order.email)]));
}
const restricted = () => ({ ok: false, error: 'Acesso restrito.' });
const statusLabels = { PENDING: 'Aguardando pagamento', APPROVED: 'Pagamento aprovado', PAID: 'Pago', CANCELLED: 'Cancelado', EXPIRED: 'Expirado' };
export const orderLabel = status => statusLabels[status] || 'Status desconhecido';
export function createDemoOrder() {
  const s = getSession();
  if (!s) return null;
  const order = { id: 'demo-' + crypto.randomUUID().slice(0, 8), email: s.email, status: 'PENDING', mode: 'demo', createdAt: Date.now() };
  // Pedidos locais são comprovantes de simulação, nunca liberam compra paga.
  saveOrder(order);
  return order;
}
export async function orderStatus(value) {
  const id = String(value || '').trim();
  if (!/^[a-zA-Z0-9_-]{4,80}$/.test(id)) return { ok: false, error: 'Informe um ID de pedido válido (4 a 80 letras, números, _ ou -).' };
  const session = getSession();
  const denied = () => readOrders().some(o => o.id === id && o.email !== session?.email);
  if (denied()) return restricted();
  const local = localOrders().find(o => o.id === id);
  const base = env.VITE_WEBSTORE_URL?.trim();
  if (local && (local.mode === 'demo' || !base)) return { ok: true, order: local, source: local.mode === 'demo' ? 'demo local' : 'API webstore · salvo neste aparelho' };
  if (!base) return { ok: false, configured: false, error: 'Serviço de pedidos não configurado. Os pedidos demo deste aparelho continuam disponíveis.' };
  try {
    const data = await request(base.replace(/\/$/, '') + '/order_status/' + encodeURIComponent(id));
    if (!Object.hasOwn(statusLabels, data?.status)) throw new Error('Status não reconhecido.');
    const current = getSession();
    if (current?.email !== session?.email || current?.expiresAt !== session?.expiresAt || current?.mode !== session?.mode || denied()) return restricted();
    // shortcut: consulta pública não prova titularidade, exigir contrato autenticado para sincronizar compras.
    const order = { id, status: data.status, ...(session ? { email: session.email, mode: 'remote', createdAt: local?.createdAt || Date.now() } : {}) };
    if (session) {
      try { saveOrder(order); }
      catch { return { ok: false, error: 'Não foi possível salvar o pedido nesta conta. Permita o armazenamento e tente novamente.' }; }
    }
    return { ok: true, order, source: session ? 'API webstore · consulta salva neste e-mail' : 'API webstore · consulta anônima' };
  } catch { return { ok: false, error: 'Não foi possível consultar este pedido. Confira o ID e a conexão. Nenhum pagamento foi confirmado.' }; }
}
