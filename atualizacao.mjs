// Gerado junto com o pacote offline. O número também identifica o código realmente carregado.
const VERSAO = '3ff0ababf44846f3';
const adiada = 'folego.pwa.adiada', recibo = 'folego.pwa.recibo';
function sessao(chave, valor) {
  try {
    if (valor === undefined) return sessionStorage.getItem(chave);
    if (valor === null) sessionStorage.removeItem(chave);
    else sessionStorage.setItem(chave, valor);
  } catch { /* Adiar e atualizar também funcionam sem armazenamento de sessão. */ }
}

function perguntar(worker, dados, prazo = 4500) {
  return new Promise((resolve, reject) => {
    const canal = new MessageChannel();
    const fim = resposta => {
      clearTimeout(limite);
      canal.port1.close();
      if (resposta) resolve(resposta); else reject(Error('Sem resposta'));
    };
    const limite = setTimeout(() => fim(null), prazo);
    canal.port1.onmessage = e => fim(e.data);
    try { worker.postMessage(dados, [canal.port2]); } catch { fim(null); }
  });
}
const identificar = worker => perguntar(worker, { tipo: 'folego-versao' }).then(r => r.versao);
const erro = 'Não foi possível atualizar. Você pode continuar usando o Fôlego e tentar de novo.';
const offline = 'Sem conexão. Quando a internet voltar, vamos verificar de novo.';
const ocupado = 'Termine a atividade e confira de novo em Mais.';

export function iniciarAtualizacoes(segura, avisar) {
  const sw = navigator.serviceWorker;
  const painel = document.createElement('aside');
  painel.className = 'nova-versao';
  painel.setAttribute('aria-label', 'Atualização do Fôlego');
  painel.innerHTML = `<p role="status"></p><div>
    <button type="button" class="acao">Atualizar agora</button>
    <button type="button" class="liga">Mais tarde</button></div>`;
  const [agora, depois] = painel.querySelectorAll('button');
  const texto = painel.querySelector('p');
  let registro, candidata, pedido, verificacao, mensagem = '', adiamento = sessao(adiada);
  let manual = false, recarregando = false;

  function pintar() {
    const mais = document.querySelector('#verificar-versao');
    const local = mais?.parentElement || document.querySelector('#tela .chao, #tela .chegada .pe');
    const mostrar = candidata && segura() && (manual || adiamento !== candidata.versao);
    if (mais) {
      mais.disabled = !!(verificacao || pedido);
      const estado = mais.nextElementSibling;
      const t = mostrar ? '' : candidata && !segura() ? ocupado : mensagem;
      if (estado.textContent !== t) estado.textContent = t;
    }
    if (!mostrar || !local) { painel.remove(); return; }
    const t = pedido ? 'Conferindo os arquivos…' : mensagem || 'Uma nova versão do Fôlego está pronta.';
    if (texto.textContent !== t) texto.textContent = t;
    agora.disabled = depois.disabled = !!pedido;
    if (local === painel.parentElement) return;
    const escala = local.querySelector(':scope > .nota-vontade');
    if (escala && !local.classList.contains('pe')) escala.after(painel);
    else if (local.classList.contains('chao')) local.prepend(painel);
    else local.append(painel);
  }
  depois.onclick = () => {
    adiamento = candidata.versao;
    sessao(adiada, adiamento);
    manual = false;
    mensagem = 'Você pode atualizar depois, em Mais.';
    pintar();
    if (!document.querySelector('#verificar-versao')) avisar(mensagem);
  };

  // Cada pedido vale apenas para este documento e esta interação. Nunca repetir uma recarga.
  function terminar(t) {
    clearTimeout(pedido?.limite);
    pedido = null;
    mensagem = t;
    pintar();
  }
  function livre() {
    return !document.hidden && segura() && pedido && pedido.rota === location.href;
  }
  async function controlou() {
    const atual = sw.controller, alvo = pedido;
    if (!alvo || atual !== alvo.worker || recarregando) return;
    if (atual.state !== 'activated') {
      if (atual.state === 'activating') atual.addEventListener('statechange', controlou, { once: true });
      return;
    }
    try {
      const id = await identificar(atual);
      if (pedido !== alvo || atual !== sw.controller || recarregando) return;
      if (id !== alvo.versao || !livre()) return terminar(ocupado);
      recarregando = true;
      sessao(recibo, id);
      clearTimeout(alvo.limite);
      location.reload();
    } catch { if (pedido === alvo) terminar(erro); }
  }
  agora.onclick = async () => {
    if (!candidata || pedido || document.hidden) return;
    if (!segura()) { pintar(); avisar(ocupado); return; }
    const { worker, versao } = candidata;
    const alvo = pedido = { worker, versao, rota: location.href,
      token: crypto.getRandomValues(new Uint32Array(4)).join('-'),
      limite: setTimeout(() => terminar(erro), 20000) };
    pintar();
    if (worker === sw.controller) return controlou();
    if (worker !== registro.waiting) return terminar(erro);
    try {
      const r = await perguntar(worker, { tipo: 'folego-ativar', versao, pedido: alvo.token }, 18000);
      if (pedido !== alvo || recarregando) return;
      if (r.estado === 'solicitada') return controlou();
      terminar(r.estado === 'abas' ? 'Há outra janela do Fôlego aberta. Quando terminar, feche as outras e tente de novo.'
        : r.estado === 'ocupado' ? ocupado : erro);
    } catch { if (pedido === alvo && !recarregando) terminar(erro); }
  };

  async function descobrir(worker) {
    try {
      const versao = await identificar(worker);
      if (!versao || (worker !== registro.waiting && worker !== sw.controller)) return;
      if (worker === sw.controller && versao === VERSAO) {
        if (!registro.installing && !registro.waiting && !candidata && !verificacao) {
          mensagem = 'Nenhuma atualização disponível.';
          pintar();
        }
        if (sessao(recibo) === versao) {
          sessao(recibo, null);
          if (segura()) avisar('Fôlego atualizado.');
        }
        return;
      }
      if (worker !== registro.waiting && registro.waiting) return;
      if (worker !== candidata?.worker) {
        candidata = { worker, versao };
        mensagem = '';
        worker.addEventListener('statechange', () => {
          if (worker.state === 'redundant' && candidata?.worker === worker) {
            candidata = null; terminar(erro);
          }
        });
      }
      pintar();
    } catch { if (worker === registro.waiting) { mensagem = erro; pintar(); } }
  }
  const acompanhados = new WeakSet();
  function acompanhar() {
    const worker = registro.installing;
    if (!worker || acompanhados.has(worker)) return;
    acompanhados.add(worker);
    const mudou = () => {
      if (worker.state === 'installed') descobrir(worker);
      else if (worker.state === 'redundant' && !registro.waiting) {
        mensagem = navigator.onLine ? erro : offline; pintar();
      }
    };
    worker.addEventListener('statechange', mudou);
    mudou();
  }
  async function verificar(peloBotao = false) {
    if (pedido) return;
    if (peloBotao) { manual = true; mensagem = ''; pintar(); }
    if (verificacao) return;
    if (!sw || location.protocol === 'file:') return terminar('Este navegador não permite verificar atualizações.');
    if (!navigator.onLine) return terminar(offline);
    verificacao = true;
    mensagem = candidata ? '' : 'Verificando atualizações…';
    pintar();
    try {
      if (!registro) {
        registro = await sw.register('sw.js', { updateViaCache: 'none' });
        registro.addEventListener('updatefound', acompanhar);
        acompanhar();
        if (sw.controller && sessao(recibo)) await descobrir(sw.controller);
      }
      if (!registro.installing && registro.active) await registro.update();
      acompanhar();
      if (registro.waiting) await descobrir(registro.waiting);
      else if (sw.controller && !registro.installing && !candidata) {
        mensagem = 'Nenhuma atualização disponível.';
        await descobrir(sw.controller);
      }
      else if (registro.installing) mensagem = 'Preparando os arquivos para uso offline…';
      else if (!candidata) mensagem = 'Nenhuma atualização disponível.';
    } catch { mensagem = navigator.onLine ? erro : offline; }
    finally { verificacao = false; pintar(); }
  }

  sw?.addEventListener('message', e => {
    if (e.data?.tipo !== 'folego-confirmar' || !e.ports[0]) return;
    const sim = livre() && e.source === pedido.worker && e.source === registro.waiting &&
      e.data.versao === pedido.versao && e.data.pedido === pedido.token;
    e.ports[0].postMessage(sim ? pedido.token : null);
  });
  sw?.addEventListener('controllerchange', () => {
    if (pedido) controlou();
    else if (sw.controller && registro) descobrir(sw.controller);
  });
  for (const evento of ['pointerdown', 'keydown', 'input', 'hashchange', 'pagehide']) {
    addEventListener(evento, () => { if (pedido && !recarregando) terminar(ocupado); }, true);
  }
  document.addEventListener('click', e => {
    if (e.target.closest('#verificar-versao')) verificar(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (pedido && !recarregando) terminar(ocupado); }
    else verificar();
  });
  addEventListener('pageshow', e => { if (e.persisted) verificar(); });
  addEventListener('online', () => verificar());
  verificar();
  return pintar;
}
