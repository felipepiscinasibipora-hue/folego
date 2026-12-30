import { PIX } from './apoio-pix.mjs';

const moedas = [5, 10, 25, 50, 100];
const moeda = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'});
const destinos = [
  ['Infraestrutura e desenvolvimento','Manter o Fôlego gratuito, seguro, rápido e acessível, inclusive sem internet.','infra'],
  ['Validação científica independente','Buscar especialistas em saúde e dependência, revisar os exercícios e avaliar os resultados de forma responsável.','ciencia'],
  ['Divulgação e acesso','Fazer o Fôlego chegar a quem precisa dele, produzir materiais educativos e ampliar o alcance.','alcance']
];

export function apoioHTML() {
  return `<section class="ceu apoio-capa">
    <p class="apoio-selo">UNIVERSO MURIQUI</p>
    <h1 tabindex="-1">Fôlego gratuito, para sempre.</h1>
    <p>O projeto se mantém com contribuições voluntárias.</p>
  </section>
  <section class="chao folha apoio-area">
    <div class="apoio-intro"><span class="apoio-ramo" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C9 18 2 14 2 8a5.4 5.4 0 0 1 10-3 5.4 5.4 0 0 1 10 3c0 6-7 10-10 13Z"/></svg></span><div><h2>Por que apoiar?</h2><p>O Fôlego ajuda quem quer deixar o cigarro ou o vape. Seu apoio mantém o app funcionando e ajuda a criar novos exercícios. Todos têm acesso a tudo, mesmo sem contribuir.</p></div></div>
    <section class="apoio-pagamento" aria-labelledby="apoio-pix-titulo">
      <h2 id="apoio-pix-titulo">Apoie por Pix</h2>
      <details class="apoio-manual apoio-sugestoes"><summary>Sugestões de valor</summary>
      <p>Use como referência. O valor final é você quem informa no seu banco.</p>
      <div class="apoio-valores" role="group" aria-label="Sugestões de valor">
        ${moedas.map(v=>`<button type="button" data-apoio-valor="${v}" aria-pressed="false">R$ ${v}</button>`).join('')}
        <button type="button" data-apoio-valor="livre" aria-pressed="true">Outro valor</button>
      </div>
      <label class="campo apoio-custom">Valor de referência (opcional)
        <input type="text" inputmode="decimal" autocomplete="off" id="apoio-valor" placeholder="Ex.: 15,00" maxlength="12" aria-describedby="apoio-erro">
      </label>
      <p class="mini" id="apoio-erro" hidden>Use um valor maior que zero, como 10,50.</p></details>
      <div class="apoio-qr-text"><p>Confira o destinatário no banco<br><strong>${PIX.recebedor}</strong> (InfinitePay)</p><p id="apoio-instrucao" aria-live="polite">Qualquer valor é bem-vindo. Você informa quanto quer doar no banco.</p></div>
      <button class="acao apoio-copiar" type="button" data-apoio-copiar="codigo">Copiar código Pix</button>
      <p class="mini" id="apoio-status" role="status">Cole no Pix Copia e Cola do seu banco e confira os dados antes de confirmar.</p>
      <details class="apoio-manual apoio-qr-bloco"><summary>Ver QR Code Pix</summary><div class="apoio-qr"><img src="${PIX.imagem}" width="730" height="730" alt="QR Code Pix sem valor fixo"></div></details>
      <div class="apoio-chave"><div><span class="apoio-caption">CHAVE PIX</span><strong>${PIX.chave}</strong></div><button type="button" class="segunda" data-apoio-copiar="chave">Copiar chave</button></div>
      <p class="mini">O pagamento é feito no seu banco, sem cadastro no Fôlego. Não recebemos dados bancários nem confirmamos transferências automaticamente.</p>
      <details class="apoio-manual"><summary>Não conseguiu copiar?</summary><label class="campo">Pix Copia e Cola<textarea readonly rows="4" id="apoio-codigo">${PIX.codigo}</textarea></label><p class="mini">Selecione e copie o código acima, ou use a chave Pix.</p></details>
    </section>
    <section class="apoio-destinos"><h2>Para onde o apoio vai</h2><p class="apoio">Estas são as prioridades de aplicação dos recursos. Os valores dependerão do que conseguirmos arrecadar.</p>
      ${destinos.map(([titulo,desc,tipo])=>`<div class="apoio-destino"><span class="apoio-destino-icone ${tipo}" aria-hidden="true">${{infra:'⌘',ciencia:'✳',alcance:'◈'}[tipo]}</span><div><h3>${titulo}</h3><p>${desc}</p></div></div>`).join('')}
    </section>
    <section class="apoio-futuro"><h2>Não termina no Fôlego.</h2><p>Queremos criar outras ferramentas gratuitas e de interesse público. Já estamos desenvolvendo uma experiência para casais, pensada para fortalecer o diálogo e o cuidado individual e mútuo. Também queremos apoiar novas causas e projetos sociais.</p><p>Estamos construindo essa iniciativa com recursos limitados. Todo apoio ajuda a transformar nossa intenção em trabalho sustentável.</p></section>
    <section class="apoio-compromisso"><h2>Nosso compromisso</h2><p>O Fôlego seguirá gratuito para sempre. A contribuição não muda o acesso aos exercícios ou à ajuda. O Fôlego não substitui tratamento profissional e ainda precisa de avaliação independente.</p><p>Se agora você não puder doar, continue usando, compartilhe com alguém que possa precisar e cuide de você. Isso também importa.</p><a class="segunda" href="#/hoje">Voltar ao Fôlego</a><a class="liga" href="#/sobre">Conhecer os fundamentos e a privacidade</a></section>
  </section>`;
}

export function montarApoio(root) {
  const input = root.querySelector('#apoio-valor'), instrucao = root.querySelector('#apoio-instrucao');
  const status = root.querySelector('#apoio-status');
  if (!input || !instrucao || !status) return () => {};
  const botoes = [...root.querySelectorAll('[data-apoio-valor]')];
  let encerrado=false;
  const atualizar = () => {
    const raw = input.value.trim();
    const n = /^\d+(?:[,.]\d{1,2})?$/.test(raw) ? Number(raw.replace(',','.')) : NaN;
    const valido = Number.isFinite(n) && n > 0;
    input.setAttribute('aria-invalid',String(raw!==''&&!valido));
    root.querySelector('#apoio-erro').hidden=raw==='' || valido;
    instrucao.textContent = valido
      ? `Para doar ${moeda.format(n)}, informe esse valor no banco. O QR e o código não incluem o valor escolhido.`
      : 'O código e o QR não têm valor fixo. Informe o valor no banco.';
  };
  const copiar = async (qual) => {
    const conteudo = qual === 'chave' ? PIX.chave : PIX.codigo;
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
    if (copiou) {
      status.textContent = qual === 'chave' ? 'Chave Pix copiada. Abra seu banco e confira o destinatário.' : 'Código Pix copiado. Cole no app do seu banco e confirme o destinatário e o valor.';
      status.scrollIntoView({block:'nearest'});
      return;
    }
    const campo=root.querySelector('#apoio-codigo'), details=campo.closest('details');
    if(qual==='codigo') { details.open=true;campo.focus();campo.select();status.textContent='Selecione o código e copie manualmente.'; }
    else { const chave=root.querySelector('.apoio-chave strong'), sel=window.getSelection(); if(sel){const r=document.createRange();r.selectNodeContents(chave);sel.removeAllRanges();sel.addRange(r);}status.textContent='Não foi possível copiar automaticamente. Selecione a chave Pix exibida acima.'; }
  };
  const clique = event => {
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
