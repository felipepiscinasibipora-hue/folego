import { PIX } from './apoio-pix.mjs';
import { encontro } from './mata.mjs';

const moedas = [5, 10, 25, 50, 100];
const moeda = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'});
const desenhos = {
  copiar:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V4Q15 2 13 2H5Q2 2 2 5V13Q2 16 5 16"/>',
  qr:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4v4m-7-1v1m7-7h-1"/>',
  certo:'<path d="m4 12 5 5L20 6"/>',
  link:'<path d="M10 13 14 9m-3-3 2-2a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l2-2"/>',
  folha:'<path d="M5 17Q-1 4 21 3Q21 24 5 17ZM3 21 15 9"/>',
  lupa:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10l2 2 4-4"/>',
  sol:'<circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>'
};
const icone = k=>`<svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${desenhos[k]}</svg>`;
const destinos = [
  ['folha','Infraestrutura e continuidade','Manter o Fôlego no ar, cuidar dos áudios e garantir acesso gratuito às práticas, inclusive offline.'],
  ['lupa','Revisão científica independente','Financiar uma avaliação externa das práticas, das evidências e das orientações de segurança.'],
  ['sol','Divulgação gratuita','Produzir materiais para apresentar o Fôlego a mais pessoas que querem parar de fumar.'],
  ['link','Outros projetos sociais','Apoiar os próximos projetos do Universo Muriqui para ampliar o acesso a ferramentas gratuitas.']
];
const livre = 'Você escolhe o valor no banco. Qualquer quantia é bem-vinda.';

export function apoioHTML() {
  return `<section class="ceu apoio-capa">
    <p class="apoio-selo">UNIVERSO MURIQUI</p>
    <h1 tabindex="-1">O Fôlego é de todos.</h1>
    <p>Gratuito hoje e sempre.</p>
  </section>
  <section class="chao folha apoio-area">
    <div class="apoio-cena">${encontro()}</div>
    <div class="apoio-intro">
      <h2>Ajude a manter o Fôlego no ar</h2>
      <p>Para quem está tentando parar de fumar, às vezes o mais difícil são os próximos minutos. Sua contribuição mantém os jogos e as práticas à mão, até sem internet.</p>
    </div>
    <section class="apoio-pagamento" aria-labelledby="apoio-pix-titulo">
      <div class="apoio-titulo"><h2 id="apoio-pix-titulo">Apoie por Pix</h2><span>Voluntário</span></div>
      <p id="apoio-instrucao" aria-live="polite">${livre}</p>
      <div class="apoio-dados"><span>Confira quem recebe</span><strong>${PIX.recebedor}</strong><span>InfinitePay</span></div>
      <div class="apoio-acoes">
        <button class="acao apoio-copiar" type="button" data-apoio-copiar="codigo">${icone('copiar')}<span>Copiar Pix</span></button>
        <button class="apoio-ver" aria-controls="painel-qr" aria-expanded="false" type="button">${icone('qr')}<span>Ver QR</span></button>
      </div>
      <p class="mini" id="apoio-status" role="status">Cole em “Pix Copia e Cola” no app do banco.</p>
      <div class="apoio-qr-bloco" id="painel-qr" hidden>
        <div class="apoio-qr"><img src="${PIX.imagem}" width="730" height="730" alt="QR Code Pix sem valor fixo para ${PIX.recebedor}"></div>
        <p>Leia o QR com o app do banco e informe o valor.</p>
      </div>
      <details class="apoio-manual apoio-sugestoes"><summary>Sugestões de valor</summary>
        <div class="apoio-valores" role="group" aria-label="Sugestões de valor">
          ${moedas.map(v=>`<button type="button" data-apoio-valor="${v}" aria-pressed="false">R$ ${v}</button>`).join('')}
          <button type="button" data-apoio-valor="livre" aria-pressed="true">Outro valor</button>
        </div>
        <label class="campo apoio-custom">Valor de referência (opcional)
          <input type="text" inputmode="decimal" autocomplete="off" id="apoio-valor" placeholder="Ex. 15,00" maxlength="12" aria-describedby="apoio-erro">
        </label>
        <p class="mini" id="apoio-erro" hidden>Use um valor maior que zero, como 10,50.</p>
        <p class="mini">O QR e o código continuam sem valor fixo.</p>
      </details>
      <details class="apoio-manual"><summary>Usar a chave ou copiar à mão</summary>
        <div class="apoio-chave"><strong>${PIX.chave}</strong><button type="button" class="segunda" data-apoio-copiar="chave">Copiar chave</button></div>
        <label class="campo">Pix Copia e Cola<textarea readonly rows="4" id="apoio-codigo">${PIX.codigo}</textarea></label>
        <p class="mini">O Fôlego não acessa seus dados bancários nem confirma transferências.</p>
      </details>
    </section>
    <section class="apoio-destinos"><h2>O que seu apoio torna possível</h2>
      ${destinos.map(([tipo,titulo,desc])=>`<div class="apoio-destino"><span aria-hidden="true">${icone(tipo)}</span><div><h3>${titulo}</h3><p>${desc}</p></div></div>`).join('')}
    </section>
    <section class="apoio-convite">
      <h2>Uma indicação também ajuda</h2>
      <p>Se alguém veio à sua cabeça, você pode enviar o link do Fôlego. Ele abre o início do app, sem seus dados.</p>
      <button type="button" class="segunda" data-apoio-copiar="link">${icone('link')}<span>Copiar link do Fôlego</span></button>
      <p class="mini" role="status" id="apoio-link-status"></p>
    </section>
    <details class="apoio-manual"><summary>Sobre o Universo Muriqui</summary>
      <p>O Fôlego é um projeto para quem quer deixar o cigarro ou o vape. As contribuições voluntárias sustentam esse trabalho. Todo mundo tem acesso às mesmas atividades.</p>
      <p>Também estamos criando uma experiência gratuita para casais, voltada ao diálogo e ao cuidado mútuo.</p>
      <p>O Fôlego oferece apoio prático e gratuito e não substitui tratamento profissional. As contribuições vão ajudar a financiar a revisão independente. A eficácia do aplicativo ainda não foi demonstrada.</p><a class="liga" href="#/sobre">Fundamentos e privacidade</a>
    </details>
    <a class="liga centro" href="#/hoje">Voltar ao Fôlego</a>
  </section>`;
}

export function montarApoio(root) {
  const input = root.querySelector('#apoio-valor'), instrucao = root.querySelector('#apoio-instrucao');
  const status = root.querySelector('#apoio-status');
  if (!input || !instrucao || !status) return () => {};
  const botoes = [...root.querySelectorAll('[data-apoio-valor]')];
  const qr=root.querySelector('.apoio-ver'), painel=root.querySelector('#painel-qr');
  const linkStatus=root.querySelector('#apoio-link-status');
  let encerrado=false;
  const atualizar = () => {
    const raw = input.value.trim();
    const n = /^\d+(?:[,.]\d{1,2})?$/.test(raw) ? Number(raw.replace(',','.')) : NaN;
    const valido = Number.isFinite(n) && n > 0;
    input.setAttribute('aria-invalid',String(raw!==''&&!valido));
    root.querySelector('#apoio-erro').hidden=raw==='' || valido;
    instrucao.textContent = valido
      ? `Para doar ${moeda.format(n)}, informe esse valor no banco. O QR e o código não incluem o valor escolhido.`
      : livre;
  };
  const copiar = async (qual) => {
    const conteudo = qual === 'link' ? 'https://universomuriqui.github.io/folego/' : qual === 'chave' ? PIX.chave : PIX.codigo;
    let copiou = false;
    // Alguns navegadores, inclusive webviews, não oferecem Clipboard API.
    try {
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(conteudo); copiou=true; }
    } catch { /* tenta o caminho alternativo */ }
    if (encerrado) return;
    if (!copiou) {
      const temp=document.createElement('textarea'), anterior=document.activeElement;
      temp.value=conteudo; temp.readOnly=true; temp.style.cssText='position:fixed;top:0;left:0;opacity:0;width:1px;height:1px';
      document.body.append(temp);temp.focus({preventScroll:true});temp.select();temp.setSelectionRange(0,conteudo.length);
      try { copiou=document.execCommand('copy'); } catch { /* seleção manual */ }
      temp.remove();anterior?.focus?.({preventScroll:true});
    }
    if (qual==='link') {
      linkStatus.textContent=copiou?'Link copiado. Envie a quem você quiser.':conteudo;
      return;
    }
    if (copiou) {
      for(const anterior of root.querySelectorAll('[data-apoio-copiar].copiado')) {
        anterior.classList.remove('copiado');
        anterior.innerHTML=anterior.dataset.apoioCopiar==='chave'?'Copiar chave':icone('copiar')+'Copiar Pix';
      }
      const botao=root.querySelector('[data-apoio-copiar="'+qual+'"]');
      botao.classList.add('copiado');
      botao.innerHTML=icone('certo')+(qual==='chave'?'Chave copiada':'Pix copiado');
      status.textContent = qual === 'chave' ? 'Chave Pix copiada. Abra seu banco e confira o destinatário.' : 'Código Pix copiado. Cole no app do seu banco e confirme o destinatário e o valor.';
      status.scrollIntoView({block:'nearest'});
      return;
    }
    const campo=root.querySelector('#apoio-codigo'), details=campo.closest('details');
    if(qual==='codigo') { details.open=true;campo.focus();campo.select();status.textContent='Selecione o código e copie manualmente.'; }
    else { const chave=root.querySelector('.apoio-chave strong'), sel=window.getSelection(); if(sel){const r=document.createRange();r.selectNodeContents(chave);sel.removeAllRanges();sel.addRange(r);}status.textContent='Não foi possível copiar automaticamente. Selecione a chave Pix exibida acima.'; }
  };
  const clique = event => {
    if(qr.contains(event.target)) {
      painel.hidden=!painel.hidden;
      qr.setAttribute('aria-expanded',!painel.hidden);
      qr.querySelector('span').textContent=painel.hidden?'Ver QR':'Fechar';
      if(!painel.hidden) painel.scrollIntoView({block:'nearest'});
      return;
    }
    const b = event.target.closest('[data-apoio-valor],[data-apoio-copiar]');
    if (!b || !root.contains(b)) return;
    if (b.hasAttribute('data-apoio-copiar')) { copiar(b.dataset.apoioCopiar); return; }
    botoes.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    if (b.dataset.apoioValor === 'livre') { input.value=''; input.focus(); }
    else input.value=Number(b.dataset.apoioValor).toFixed(2).replace('.',',');
    atualizar();
  };
  const digitou=()=>{botoes.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.apoioValor==='livre')));atualizar();};
  root.addEventListener('click',clique);input.addEventListener('input',digitou);
  return ()=>{encerrado=true;root.removeEventListener('click',clique);input.removeEventListener('input',digitou);};
}
