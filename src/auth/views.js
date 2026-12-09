import { authConfigured, sendCode, verifyCode, getSession, signOut, localOrders, orderStatus, orderLabel } from './session.js';

const identity = s => s.mode === 'demo' ? 'Demo local · identidade não verificada' : 'Sessão remota';
export function initLogin(root, { toast }) {
  root.classList.add('auth-page');
  root.innerHTML = `<div class="auth-layout"><aside class="auth-intro"><p class="landing-section-label">SEU ESPAÇO DE CRIAÇÃO</p><h1>Entre.<br> Crie.<br> <em>Continue.</em></h1><p>Seus pedidos e seu próximo criativo, no mesmo lugar.</p><a href="#ferramentas">Explorar ferramentas grátis ↗</a><p class="auth-privacy">Sem senha. O acesso usa um código de seis dígitos. A edição de mídia continua no seu aparelho.</p></aside><section class="auth-card" aria-labelledby="auth-title"><p class="auth-step" id="auth-step">01 / ACESSO</p><h2 id="auth-title">Entre no estúdio</h2><p id="auth-description">Informe seu e-mail para continuar.</p><div class="auth-mode" id="auth-mode" role="status">${authConfigured() ? 'Serviço remoto configurado · o código será solicitado por e-mail.' : 'Demo local · sem envio de e-mail e sem criação de conta real.'}</div><form id="auth-email-form" novalidate><label for="auth-email">Seu e-mail</label><input id="auth-email" type="email" autocomplete="email" inputmode="email" placeholder="voce@exemplo.com" maxlength="254" required aria-describedby="auth-error"><button class="btn acc" type="submit" id="auth-continue">Continuar <span aria-hidden="true">→</span></button><button class="auth-link" type="button" id="auth-signup">Primeira vez? Criar acesso</button></form><form id="auth-code-form" hidden novalidate><fieldset><legend>Código de seis dígitos</legend><div class="otp-inputs">${Array.from({ length: 6 }, (_, i) => `<input type="text" id="auth-digit-${i}" inputmode="numeric" pattern="[0-9]" maxlength="1" autocomplete="${i === 0 ? 'one-time-code' : 'off'}" aria-label="Dígito ${i + 1} de 6" aria-describedby="auth-error">`).join('')}</div></fieldset><button class="btn acc" type="submit" id="auth-verify">Verificar código →</button><div class="auth-code-actions"><button type="button" class="auth-link" id="auth-resend" disabled>Reenviar</button><button type="button" class="auth-link" id="auth-change">Trocar e-mail</button></div></form><p id="auth-error" class="auth-error" role="alert"></p><div id="auth-success" hidden><p id="auth-identity"></p><p>Você pode continuar no estúdio. Acesso por sessão neste navegador é um gate client-side; não confirma compra ou assinatura.</p><a class="btn acc" href="#conta">Ir para minha conta →</a><button class="btn" id="auth-return" hidden>Voltar ao pagamento →</button><button class="auth-link" id="auth-logout">Sair deste acesso</button></div><p class="auth-fineprint">${authConfigured() ? 'Se o serviço falhar, oferecemos uma demo local identificada.' : 'O código da demo aparece aqui e vale por 10 minutos.'} Nunca informe códigos de outros serviços.</p></section></div>`;
  const $ = s => root.querySelector(s);
  const inputs = [...root.querySelectorAll('.otp-inputs input')];
  let ticket, busy = false, signup = false;
  const error = message => {
    $('#auth-error').textContent = message;
    const fields = $('#auth-code-form').hidden ? [$('#auth-email')] : inputs;
    fields.forEach(input => input.setAttribute('aria-invalid', String(!!message)));
  };
  function showTicket(result) {
    ticket = result;
    $('#auth-email-form').hidden = true;
    $('#auth-code-form').hidden = false;
    $('#auth-title').textContent = 'Confira seu código';
    $('#auth-step').textContent = '02 / VERIFICAÇÃO';
    $('#auth-description').textContent = result.mode === 'demo' ? `Código para ${result.email}, válido só nesta demo.` : `Enviamos um código para ${result.email}.`;
    $('#auth-mode').textContent = result.mode === 'demo' ? `${result.reason || 'Demo local.'} Código demo local: ${result.code}` : 'Código solicitado ao serviço remoto. Confira sua caixa de entrada e spam.';
    if (result.mode === 'demo') toast(`Demo local · código ${result.code}`);
    inputs.forEach(input => { input.value = ''; });
    inputs[0].focus();
    tick();
  }
  function tick() {
    if (!ticket) return;
    const seconds = Math.max(0, Math.ceil((ticket.resendAt - Date.now()) / 1000));
    $('#auth-resend').disabled = busy || seconds > 0;
    $('#auth-resend').textContent = seconds ? `Reenviar em ${seconds}s` : 'Reenviar código';
  }
  setInterval(tick, 1000); // A seção é montada uma vez pelo hash router.
  async function send() {
    if (busy) return;
    busy = true;
    root.setAttribute('aria-busy', 'true');
    $('#auth-continue').disabled = $('#auth-resend').disabled = true;
    error('');
    try {
      const result = await sendCode($('#auth-email').value);
      if (result.ok) showTicket(result);
      else { error(result.error); $('#auth-email').focus(); }
    } catch { error('Não foi possível solicitar o código. Tente novamente.'); }
    finally { busy = false; root.setAttribute('aria-busy', 'false'); $('#auth-continue').disabled = false; tick(); }
  }
  $('#auth-email-form').onsubmit = event => { event.preventDefault(); send(); };
  $('#auth-resend').onclick = send;
  $('#auth-signup').onclick = () => {
    signup = !signup;
    $('#auth-title').textContent = signup ? 'Crie seu acesso' : 'Entre no estúdio';
    $('#auth-signup').textContent = signup ? 'Já tenho acesso. Entrar' : 'Primeira vez? Criar acesso';
    $('#auth-description').textContent = signup ? 'Use seu e-mail. A verificação usa o mesmo fluxo de código, sem senha.' : 'Informe seu e-mail para continuar.';
    $('#auth-email').focus();
  };
  $('#auth-change').onclick = () => {
    $('#auth-email-form').hidden = false;
    $('#auth-code-form').hidden = true;
    $('#auth-title').textContent = signup ? 'Crie seu acesso' : 'Entre no estúdio';
    $('#auth-step').textContent = '01 / ACESSO';
    $('#auth-description').textContent = 'Informe seu e-mail para continuar.';
    $('#auth-mode').textContent = authConfigured() ? 'Serviço remoto configurado.' : 'Demo local · sem envio de e-mail e sem criação de conta real.';
    error(''); $('#auth-email').focus();
  };
  function distribute(text, start = 0) {
    error('');
    const digits = text.replace(/\D/g, '').slice(0, 6 - start);
    [...digits].forEach((digit, i) => { inputs[start + i].value = digit; });
    inputs[Math.min(5, start + digits.length)].focus();
  }
  inputs.forEach((input, i) => {
    input.oninput = () => { error(''); const value = input.value; input.value = value.replace(/\D/g, '').slice(-1); if (value.length > 1) distribute(value, i); else if (input.value && i < 5) inputs[i + 1].focus(); };
    input.onpaste = event => { event.preventDefault(); distribute(event.clipboardData.getData('text'), i); };
    input.onkeydown = event => {
      if (event.key === 'Backspace' && !input.value && i > 0) { event.preventDefault(); inputs[i - 1].value = ''; inputs[i - 1].focus(); }
      if (event.key === 'ArrowLeft' && i > 0) { event.preventDefault(); inputs[i - 1].focus(); }
      if (event.key === 'ArrowRight' && i < 5) { event.preventDefault(); inputs[i + 1].focus(); }
    };
    input.onfocus = () => input.select();
  });
  $('#auth-code-form').onsubmit = async event => {
    event.preventDefault(); if (busy) return;
    busy = true; $('#auth-verify').disabled = true; $('#auth-change').disabled = true; error('');
    try {
      const result = await verifyCode(inputs.map(input => input.value).join(''));
      if (result.ok) { root.refresh(); toast(result.session.mode === 'demo' ? 'Entrou na demo local. Nenhuma conta real criada.' : 'Sessão remota iniciada.', 'ok'); }
      else { if (result.fallback) showTicket(result.fallback); error(result.error); inputs[0].focus(); }
    } catch { error('Não foi possível entrar. Tente novamente.'); }
    finally { busy = false; $('#auth-verify').disabled = false; $('#auth-change').disabled = false; tick(); }
  };
  $('#auth-logout').onclick = () => { signOut(); root.refresh(); $('#auth-email').focus(); toast('Você saiu deste acesso.'); };
  $('#auth-return').onclick = () => { sessionStorage.removeItem('ec_auth_return'); window.__ecGo('pro'); document.getElementById('pr-checkout')?.focus(); };
  root.refresh = () => {
    const s = getSession();
    $('#auth-success').hidden = !s;
    if (s) {
      $('#auth-code-form').hidden = $('#auth-email-form').hidden = true;
      $('#auth-title').textContent = 'Tudo pronto para criar';
      $('#auth-step').textContent = '03 / ACESSO INICIADO';
      $('#auth-description').textContent = s.email;
      $('#auth-mode').textContent = identity(s);
      $('#auth-identity').textContent = s.mode === 'demo' ? 'Seu acesso foi simulado neste aparelho. Nenhum e-mail foi confirmado.' : 'O serviço remoto confirmou este acesso. A sessão fica neste navegador.';
      $('#auth-return').hidden = sessionStorage.getItem('ec_auth_return') !== 'pro';
    } else {
      $('#auth-email-form').hidden = false; $('#auth-code-form').hidden = true;
      $('#auth-title').textContent = 'Entre no estúdio'; $('#auth-step').textContent = '01 / ACESSO';
      $('#auth-description').textContent = 'Informe seu e-mail para continuar.';
      $('#auth-mode').textContent = authConfigured() ? 'Serviço remoto configurado.' : 'Demo local · sem envio de e-mail e sem criação de conta real.';
    }
    error('');
  };
  root.refresh();
}

export function initAccount(root, { toast }) {
  root.classList.add('account-page');
  root.innerHTML = `<div class="account-heading"><p class="landing-section-label">SEU ESTÚDIO</p><h1>Minha conta<span>.</span></h1><p id="account-identity"></p><div class="row"><a class="btn acc" href="#login" id="account-login">Entrar / criar acesso →</a><button class="btn" id="account-logout" hidden>Sair</button><a class="btn" href="#pro">Plano e pagamento</a></div></div><div class="account-grid"><section class="auth-card"><h2>Meus pedidos</h2><p>Consulte um pedido pelo ID. Com sessão, a consulta fica salva neste e-mail, neste aparelho; sem sessão, não é salva. Login não comprova pagamento.</p><form id="account-order-form" novalidate><label for="account-order-id">ID do pedido</label><input id="account-order-id" required maxlength="80" placeholder="Cole o ID recebido na compra" autocomplete="off"><button class="btn acc" type="submit">Consultar pedido →</button></form><p id="account-order-result" role="status" aria-live="polite"></p><p class="auth-fineprint">O serviço de pedidos depende da configuração da sua loja. O checkout Shark tem consulta própria no atendimento da compra. Pedidos demo existem só neste aparelho.</p></section><section class="auth-card"><h2>Neste aparelho</h2><p id="account-local-note"></p><ul id="account-orders"></ul><p class="auth-fineprint">Consultas salvas por e-mail neste aparelho; não há sincronização de compras. O histórico local não é recibo e nunca confirma pagamento.</p><a href="#pro">Continuar para o Pro ↗</a></section></div>`;
  const $ = s => root.querySelector(s);
  let revision = 0;
  root.refresh = () => {
    revision++;
    $('#account-order-result').textContent = '';
    $('#account-order-id').value = '';
    const s = getSession();
    $('#account-identity').textContent = s ? `${s.email} · ${identity(s)}` : 'Você está sem sessão. Entre para continuar no pagamento; consultas por ID continuam disponíveis.';
    $('#account-login').hidden = !!s; $('#account-logout').hidden = !s;
    $('#account-local-note').textContent = !s ? 'Entre para ver os pedidos e consultas deste e-mail.' : 'Pedidos e consultas salvos por este e-mail:';
    $('#account-orders').replaceChildren();
    localOrders().forEach(order => {
      const li = document.createElement('li'); const button = document.createElement('button'); button.className = 'auth-link'; button.textContent = `${order.id} · ${orderLabel(order.status)} · ${order.mode === 'demo' ? 'demo local' : 'consulta webstore salva'}`;
      button.onclick = () => { $('#account-order-id').value = order.id; $('#account-order-form').requestSubmit(); };
      li.append(button); $('#account-orders').append(li);
    });
    if (s && !localOrders().length) $('#account-local-note').textContent = 'Nenhum pedido ou consulta salvo para este e-mail neste aparelho.';
  };
  $('#account-logout').onclick = () => { signOut(); root.refresh(); $('#account-login').focus(); toast('Você saiu deste acesso.'); };
  $('#account-order-form').onsubmit = async event => {
    event.preventDefault(); const button = event.submitter || $('#account-order-form button'); button.disabled = true;
    const started = revision;
    $('#account-order-result').textContent = 'Consultando pedido…';
    try {
      const result = await orderStatus($('#account-order-id').value);
      if (started !== revision) return;
      root.refresh();
      $('#account-order-result').textContent = result.ok ? `${result.order.id} · ${orderLabel(result.order.status)} · ${result.source}. ${result.source === 'demo local' ? 'Simulação, nenhum pagamento realizado.' : 'Status informado pela API; não ativa licença automaticamente.'}` : result.error;
    } finally { button.disabled = false; }
  };
  root.refresh();
}
