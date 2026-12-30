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
    <p class="apoio-selo">Universo Muriqui · Contribuição voluntária</p>
    <h1 tabindex="-1">Um fôlego para quem precisa.<br> Sempre gratuito.</h1>
    <p>Você pode ajudar a manter esse cuidado ao alcance de todos.</p>
  </section>
  <section class="chao folha apoio-area">
    <div class="apoio-intro"><span class="apoio-ramo" aria-hidden="true">✳</span><div><h2>Acesso livre. Ciência como compromisso.</h2><p>O Fôlego é apoio gratuito para deixar o cigarro e o vape. Sua contribuição ajuda a manter esse trabalho, orientado pela ciência, e a financiar sua validação independente.</p></div></div>
    <section class="apoio-pagamento" aria-labelledby="apoio-pix-titulo">
      <div class="apoio-pag-top"><div><span class="apoio-caption">APOIE COM PIX</span><h2 id="apoio-pix-titulo">Escolha quanto quiser</h2></div><span class="apoio-pix-marca">InfinitePay</span></div>
      <p>R$ 5 já é uma forma de participar. Todos os valores são bem-vindos; contribuir nunca é obrigação.</p>
      <div class="apoio-valores" role="group" aria-label="Sugestões de valor">
        ${moedas.map(v=>`<button type="button" data-apoio-valor="${v}" aria-pressed="false">R$ ${v}</button>`).join('')}
        <button type="button" data-apoio-valor="livre" aria-pressed="true">Outro valor</button>
      </div>
      <label class="campo apoio-custom">Valor que gostaria de doar (opcional)
        <input type="text" inputmode="decimal" autocomplete="off" id="apoio-valor" placeholder="Ex.: 15,00" maxlength="18">
      </label>
      <div class="apoio-qr-bloco">
        <div class="apoio-qr"><img src="${PIX.imagem}" width="730" height="730" alt="QR Code Pix sem valor fixo, para o titular informado abaixo"></div>
        <div class="apoio-qr-text"><b>Pix sem valor fixo</b><p id="apoio-instrucao" aria-live="polite">Abra o app do seu banco, escaneie o QR ou use o código Pix Copia e Cola e informe o valor que desejar.</p><p class="mini">Confira o destinatário: <strong>${PIX.recebedor}</strong> (InfinitePay).</p></div>
      </div>
      <button class="acao apoio-copiar" type="button" data-apoio-copiar="codigo">Copiar Pix Copia e Cola</button>
      <div class="apoio-chave"><div><span class="apoio-caption">CHAVE PIX</span><strong>${PIX.chave}</strong></div><button type="button" class="segunda" data-apoio-copiar="chave">Copiar chave</button></div>
      <p class="mini" id="apoio-status" role="status">O pagamento é feito no seu banco, sem cadastro no Fôlego. Não recebemos dados bancários nem confirmamos transferências automaticamente.</p>
      <details class="apoio-manual"><summary>Não conseguiu copiar?</summary><label class="campo">Pix Copia e Cola<textarea readonly rows="4" id="apoio-codigo">${PIX.codigo}</textarea></label><p class="mini">Selecione e copie o código acima, ou use a chave Pix.</p></details>
    </section>
    <section class="apoio-destinos"><h2>Para onde o apoio vai</h2><p class="apoio">Estas são as prioridades de aplicação dos recursos. Os valores dependerão do que conseguirmos arrecadar.</p>
      ${destinos.map(([titulo,desc,tipo])=>`<div class="apoio-destino"><span class="apoio-destino-icone ${tipo}" aria-hidden="true">${{infra:'⌘',ciencia:'✳',alcance:'◈'}[tipo]}</span><div><h3>${titulo}</h3><p>${desc}</p></div></div>`).join('')}
    </section>
    <section class="apoio-futuro"><h2>Não termina no Fôlego.</h2><p>Queremos criar outras ferramentas gratuitas e de interesse público. Já estamos desenvolvendo uma experiência para casais, pensada para fortalecer o diálogo e o cuidado individual e mútuo. Também queremos apoiar novas causas e projetos sociais.</p><p>Estamos construindo essa iniciativa com recursos limitados. Todo apoio ajuda a transformar nossa intenção em trabalho sustentável.</p></section>
    <section class="apoio-compromisso"><h2>Nosso compromisso</h2><p>O Fôlego seguirá gratuito por princípio: sem pagamento para liberar exercícios, sem privilégios clínicos para quem contribui, sem cobrança para acessar a ajuda. Ele é uma ferramenta de apoio, não substitui tratamento profissional e ainda precisa de avaliação independente.</p><p>Se agora você não puder doar, continue usando, compartilhe com alguém que possa precisar e cuide de você. Isso também importa.</p><a class="segunda" href="#/hoje">Voltar ao Fôlego</a><a class="liga" href="#/sobre">Conhecer os fundamentos e a privacidade</a></section>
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
    instrucao.textContent = valido
      ? `No app do seu banco, escaneie o QR ou cole o código e informe ${moeda.format(n)}. O QR e o código não incluem o valor escolhido.`
      : 'Abra o app do seu banco, escaneie o QR ou use o código Pix Copia e Cola e informe o valor que desejar.';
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
      return;
    }
    const details=root.querySelector('.apoio-manual'), campo=root.querySelector('#apoio-codigo');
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
