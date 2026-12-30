// As partidas vivem só nesta tela. Não há placar, persistência ou chamadas de rede.
const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const figuras = ['folha', 'sol', 'flor', 'lua', 'gota', 'borboleta', 'estrela', 'broto'];
const sorteio = n => Math.floor(Math.random() * n);
function misturar(lista) {
  const copia = lista.slice();
  for (let i = copia.length - 1; i > 0; i--) {
    const j = sorteio(i + 1);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}
const svg = (corpo, caixa = '0 0 48 48') => `<svg viewBox="${caixa}" aria-hidden="true" focusable="false">${corpo}</svg>`;
const flor = serie(10, i => `<ellipse rx="8" ry="13" cy="-9" transform="rotate(${i * 36})" fill="#d0ecab" stroke="#fef8c3" stroke-width=".35" fill-opacity=".25"/>`).join('');
const desenhos = [
  '<path fill="#cceba0" d="M9 36Q0 9 39 5Q45 47 9 36"/><path d="M5 43 33 13M15 32l-1-10m8 3 9 1" stroke="#2d6747" fill="none" stroke-width="2.5"/>',
  `<circle cx="24" cy="24" r="11" fill="#ffd787"/><path stroke="#ffce71" stroke-width="3.5" stroke-linecap="round" d="${serie(8, i => `M${24+16*Math.cos(i*Math.PI/4)} ${24+16*Math.sin(i*Math.PI/4)}l${5*Math.cos(i*Math.PI/4)} ${5*Math.sin(i*Math.PI/4)}`).join('')}"/>`,
  `<g transform="translate(24 24)">${serie(6, i => `<ellipse rx="7" ry="12" cy="-10" fill="#ffa18a" transform="rotate(${60*i})"/>`).join('')}<circle r="7" fill="#ffe8a9"/></g>`,
  '<path fill="#fff0cb" d="M27 4a20 20 0 1 0 17 25A18 18 0 0 1 27 4"/><path fill="#ffe4a8" d="M35 7l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  '<path fill="#90d8ff" d="M24 3Q-5 42 24 44Q53 42 24 3"/><path d="M14 29q0 6 6 8" stroke="#e3f7fa" stroke-width="3" fill="none"/>',
  '<path fill="#ebc3fa" d="M24 23C-1-10-2 24 11 27C0 42 18 46 24 32C30 46 48 42 37 27C50 24 49-10 24 23"/><path d="M24 34V19L18 10M24 19L30 10" stroke="#734479" stroke-width="2" fill="none"/>',
  '<path fill="#f5d8a7" d="M24 2Q27 21 46 24Q27 27 24 46Q21 27 2 24Q21 21 24 2"/>',
  '<path fill="#79ddc4" d="M23 25Q3 26 4 10Q20 9 23 25M24 30Q21 5 44 5Q46 26 24 30"/><path d="M24 42V24" stroke="#79ddc4" stroke-width="3"/>'
];
const figura = i => svg(desenhos[i]);
const glifo = (n, x, y, tam = 30, giro = 0) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${tam/48}) translate(-24 -24)">${desenhos[n]}</g>`;
const rosa = `<g transform="translate(24 24)">${flor}<circle r="4.5" fill="#fff4bf"/></g>`;

// A paisagem inteira serve de referência. As peças recortam a mesma arte pelo viewBox.
const paletas = [
  ['#eb997b','#ffda9c','#c46758','#884954','#372e42','#eee29c'],
  ['#486888','#f5cbab','#50758a','#34526d','#172e44','#fbedd2'],
  ['#80b7ad','#fff4be','#679778','#336961','#183c3c','#f9cb79']
];
function serra(n) {
  const [ceu, luz, longe, meio, perto, agua] = paletas[n];
  const pinheiro = (x,y,t) => `<path transform="translate(${x} ${y}) scale(${t})" d="M-2 0v-7h-11l8-12h-6l8-13h-5l8-17 8 17H3l8 13H5l8 12H2v7Z"/>`;
  return `<rect width="180" height="180" fill="${ceu}"/><circle cx="133" cy="47" r="38" opacity=".22" fill="${luz}"/><circle cx="133" cy="47" r="25" fill="${luz}"/>
  <path stroke="${luz}" opacity=".62" fill="none" stroke-width="3" stroke-linecap="round" d="M11 20h34M22 26h38m74 40h40"/>
  <path d="M47 42q4-5 9 1 3-5 9-4M70 30q4-4 8 1 5-5 10-3M76 49q4-5 8 0 3-6 9-5" fill="none" stroke="${perto}" stroke-width="2"/>
  <path fill="${longe}" d="M0 61 26 40 66 75 101 54 150 94 180 71V180H0Z"/>
  <path fill="${meio}" d="M0 94 43 66 102 102 158 78 180 85V180H0Z"/>
  <path fill="${agua}" d="M0 117H180V180H0Z"/>
  <path stroke="${luz}" stroke-width="3" d="M82 124h47m-46 9h23m-43 10h36m-45 17h73m-59 9h21"/>
  <g fill="${perto}"><path d="M0 86Q54 89 85 119L15 132 83 151 22 180H0ZM180 100 116 118 168 129 101 150 153 180H180Z"/>
  ${pinheiro(15,113,1.25)}${pinheiro(39,108,.65)}${pinheiro(153,147,.85)}${pinheiro(175,149,1.45)}${pinheiro(19,178,1.3)}${pinheiro(45,164,.64)}</g>`;
}
function previa(k) {
  const linha = '<path d="M81 10v80m38-80v80M40 36h120M40 64h120" fill="none" stroke="#ededd1" stroke-opacity=".53" stroke-width="1.6"/>';
  const carta = (x, r, i) => `<g transform="translate(${x} 50) rotate(${r})"><rect x="-24" y="-33" width="48" height="66" rx="7" fill="#214e42" stroke="#b2cc9e" stroke-width="1.4"/>${glifo(i,0,0,34)}</g>`;
  const corpo = {
    sopro: `<g transform="translate(52 2) scale(2)">${rosa}</g>`,
    pares: carta(64,-16,2)+carta(102,3,0)+carta(137,17,2),
    serra: `<g transform="translate(40 -10) scale(.67)">${serra(0)}</g>${linha}`,
    trilha: `<path d="M0 95Q28 67 66 76T129 51Q148 29 200 35" stroke="#b3e8db" stroke-width="2" stroke-dasharray="3 6" fill="none"/>${glifo(0,44,73,33)}${glifo(5,101,46,55,-16)}${glifo(2,157,30,28)}`,
    velha: linha+glifo(1,60,22,25)+glifo(3,100,22,23)+glifo(1,100,50,25)+glifo(3,60,78,23)+glifo(1,140,78,25),
    jardim: serie(12, i => glifo([7,0,5,7,2,5,2,0,7,0,7,5][i],46+i%4*36,20+Math.floor(i/4)*30,25,i%2?-12:10)).join('')
  }[k];
  return svg(corpo,'0 0 200 100');
}

const jogos = {
  sopro: ['Flor de ar', 'Respire com a flor.', 'Acalmar', respirar],
  pares: ['Pares da mata', 'Ache os pares.', 'Distrair', memoria],
  serra: ['Serra em peças', 'Monte a vista.', 'Focar', mosaico],
  trilha: ['Aqui e agora', 'Use os sentidos.', 'Acalmar', sentidos],
  velha: ['Sol e lua', 'Jogo da velha.', 'Distrair', velha],
  jardim: ['No jardim', 'Ache as figuras.', 'Focar', jardim]
};
const fonte = (url, t) => `<a href="${url}" rel="noopener noreferrer" target="_blank">${t}</a>`;
export function jogosHTML() {
  return `<header class="ceu j-ceu"><h1 tabindex="-1">Jogos para uma pausa</h1><p>Escolha o que precisa agora. Jogue sem pressa e pare quando quiser.</p></header>
  <section class="chao folha j-sala" aria-label="Jogos">
    <div class="j-menu">
      <div class="j-filtros" role="group" aria-label="O que você quer fazer?">${['Todos','Acalmar','Distrair','Focar'].map((f,i) => `<button data-filtro="${f}" aria-pressed="${i===0}">${f}</button>`).join('')}</div>
      <div class="j-galeria">${Object.entries(jogos).map(([k,[titulo,desc,grupo]]) => `<button class="j-capa" data-jogo="${k}" data-grupo="${grupo}"><span class="j-arte">${previa(k)}</span><b>${titulo}</b><small>${desc}</small></button>`).join('')}</div>
      <p class="mini">Jogue em um lugar seguro. Nunca ao dirigir.</p>
      <h2>Outras práticas</h2>
      <ul class="lista"><li><a class="vai" href="#/pratica/galhos">Ligar os galhos</a></li><li><a class="vai" href="#/pratica/rajada">Atravessar a rajada</a></li></ul>
      <details><summary class="liga">O que as pesquisas dizem?</summary>
        <p>${fonte('https://www.canada.ca/en/health-canada/services/smoking-tobacco/quit-smoking/preparing-quit.html','Health Canada')} sugere atividades que exigem atenção, como jogar, para se distrair quando bate a vontade de fumar. A ${fonte('https://doi.org/10.2196/28150','revisão de Pallavicini e colegas (2021)')} analisou jogos comerciais e estresse.</p>
        <p>Para conhecer outras maneiras de voltar a atenção ao presente, consulte o ${fonte('https://www.paho.org/pt/documentos/faca-que-importa-em-tempos-estresse-guia-ilustrado-versao-adaptada-para-brasil','guia da OPAS e da OMS adaptado para o Brasil')}.</p>
        <p>${fonte('https://pubmed.ncbi.nlm.nih.gov/36871835/', 'Birdee e colegas (2023)')} estudaram respiração lenta e estresse. Não encontraram vantagem clara em prolongar a saída do ar. ${fonte('https://doi.org/10.1016/j.xcrm.2022.100895','Balban e colegas (2023)')} estudaram outros exercícios de respiração por cinco minutos diários durante um mês e observaram melhora no humor.</p>
        <p>Um ${fonte('https://pubmed.ncbi.nlm.nih.gov/35822447/','estudo sobre 4-7-8')} avaliou adultos jovens saudáveis. Uma ${fonte('https://pubmed.ncbi.nlm.nih.gov/39864026/','comparação de três ritmos')} não encontrou mudanças relevantes no humor durante o teste.</p>
        <p>Essas fontes não testaram os jogos do Fôlego nem demonstram que estes ritmos de respiração reduzam a vontade de fumar. O ${fonte('https://health.clevelandclinic.org/4-7-8-breathing','ritmo 4-7-8')} é opcional. Os jogos não substituem o <a href="#/tratamento">tratamento</a>.</p>
        <p class="mini">As fontes externas abrem em outra aba e precisam de internet.</p>
      </details>
    </div>
    <div class="j-partida" hidden>
      <div class="j-linha"><button class="liga" data-j="voltar">‹ Voltar aos jogos</button><a class="liga" href="#/hoje">Sair</a></div>
      <h2 tabindex="-1"></h2>
      <div class="j-palco"></div>
      <p class="j-status" role="status" aria-atomic="true"></p>
      <div class="j-final" hidden><a class="acao" href="#/hoje">Seguir meu dia</a><button class="segunda" data-j="repetir">Jogar de novo</button></div>
    </div>
    <a class="liga" href="#/socorro">Preciso de ajuda com a vontade</a>
  </section>`;
}

const botao = (k, t, classe = 'segunda') => `<button class="${classe}" data-j="${k}">${t}</button>`;
const posicao = (i, n) => `Linha ${Math.floor(i/n)+1}, coluna ${i%n+1}`;
function tabuleiro(qtd, col, titulo) {
  return `<div role="group" aria-label="${titulo}" class="j-grade" data-col="${col}" style="--col:${col}">${serie(qtd, i => `<button data-casa="${i}"></button>`).join('')}</div>`;
}
function casa(b, nome, conteudo, estado = '') {
  b.setAttribute('aria-label', nome);
  b.dataset.estado = estado;
  if (estado === 'ok') b.setAttribute('aria-disabled', 'true');
  else b.removeAttribute('aria-disabled');
  b.innerHTML = conteudo;
}

function memoria({palco, diz, concluir}) {
  const caras = misturar(figuras).slice(0,6);
  const cartas = misturar([...caras, ...caras]);
  const certas = new Set();
  let abertas = [];
  palco.innerHTML = '<p>Vire duas cartas. Se forem diferentes, escolha outra para continuar.</p>'+tabuleiro(12,4,'Cartas');
  const botoes = palco.querySelectorAll('[data-casa]');
  function mostrar() {
    botoes.forEach((b,i) => {
      const acertou = certas.has(i), aberta = acertou || abertas.includes(i);
      casa(b, `Carta ${i+1}, ${aberta ? cartas[i] : 'fechada'}${acertou ? ', par encontrado' : ''}`,
        aberta ? figura(figuras.indexOf(cartas[i])) : svg(rosa), acertou ? 'ok' : aberta ? 'aberta' : 'verso');
    });
  }
  mostrar();
  diz('Encontre os 6 pares.');
  return { jogar(i) {
    if (certas.has(i)) return;
    if (abertas.length === 2) abertas = [];
    if (abertas.includes(i)) return;
    abertas.push(i);
    let aviso = cartas[i]+'.';
    if (abertas.length === 2) {
      if (cartas[abertas[0]] === cartas[i]) {
        abertas.forEach(x => certas.add(x));
        abertas = [];
        aviso = `Par de ${cartas[i]}!`;
      } else aviso = `${cartas[abertas[0]]} e ${cartas[i]}. Escolha outra carta.`;
    }
    mostrar();
    if (certas.size === 12) concluir('Você encontrou os seis pares.');
    else diz(`${aviso} ${certas.size/2} de 6 pares.`);
  }};
}

function mosaico({palco,diz,concluir}) {
  const arte = serra(sorteio(3));
  const pecas = misturar(serie(9,i => i));
  if (pecas.every((x,i) => x === i)) [pecas[0],pecas[8]] = [8,0];
  let primeira = null;
  palco.innerHTML = `<div class="j-modelo">${svg(arte,'0 0 180 180')}<p>Escolha duas peças para trocar de lugar e formar esta imagem.</p></div>${tabuleiro(9,3,'Paisagem')}<div class="j-linha">${botao('numeros','Ver números','liga')}${botao('dica','Encaixar uma peça','liga')}</div>`;
  const botoes = palco.querySelectorAll('[data-casa]');
  function mostrar() {
    botoes.forEach((b,i) => {
      const x = pecas[i];
      casa(b,`${posicao(i,3)}. Peça ${x+1}, destino ${posicao(x,3)}`,svg(arte,`${x%3*60} ${Math.floor(x/3)*60} 60 60`)+`<span>${x+1}</span>`);
      b.setAttribute('aria-pressed', i === primeira);
    });
    const certas = pecas.filter((x,i) => x===i).length;
    if (certas === 9) {
      palco.querySelector('.j-linha').hidden = true;
      palco.classList.remove('j-numerada');
      concluir('A paisagem ficou inteira.');
    } else diz(primeira == null ? `${certas} de 9 no lugar.` : 'Escolha a outra peça ou toque de novo para desmarcar.');
  }
  mostrar();
  return { jogar(i,acao,b) {
    if (acao === 'numeros') {
      b.textContent = palco.classList.toggle('j-numerada') ? 'Ocultar números' : 'Ver números';
      return;
    }
    if (acao === 'dica') {
      primeira = pecas.findIndex((x,j) => x!==j);
      i = pecas.indexOf(primeira);
    }
    if (primeira == null) primeira = i;
    else {
      [pecas[i],pecas[primeira]] = [pecas[primeira],pecas[i]];
      primeira = null;
    }
    mostrar();
  }};
}

const trincas = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function velha({palco, diz, concluir}) {
  palco.innerHTML = '<p>Você é o sol. Alinhe três sóis na horizontal, vertical ou diagonal. A lua joga depois de você.</p>'+tabuleiro(9,3,'Jogo da velha');
  const botoes = palco.querySelectorAll('[data-casa]'), jogo = Array(9).fill(null);
  const trio = n => trincas.find(t => t.every(i => jogo[i] === n));
  function mostrar(linha = []) {
    botoes.forEach((b,i) => {
      const x = jogo[i];
      casa(b, posicao(i,3)+', '+(figuras[x] ?? 'livre'), x ? figura(x) : '', linha.includes(i) ? 'ok' : '');
      if (x) b.setAttribute('aria-disabled','true');
    });
  }
  function terminou(n) {
    const linha = trio(n);
    if (!linha && jogo.includes(null)) return false;
    mostrar(linha);
    concluir(linha ? n === 1 ? 'Três sóis em linha. Você ganhou!' : 'A lua fez uma linha desta vez.' : 'Deu empate. O céu ficou cheio.');
    return true;
  }
  mostrar();
  diz('Escolha onde colocar o sol.');
  return { jogar(i) {
    if (jogo[i]) return;
    jogo[i] = 1;
    if (terminou(1)) return;
    const livres = misturar(jogo.map((_,k) => k).filter(k => !jogo[k]));
    const fechar = n => livres.find(k => {
      jogo[k] = n;
      const ganha = !!trio(n);
      jogo[k] = null;
      return ganha;
    });
    const lua = fechar(3) ?? fechar(1) ?? livres[0];
    jogo[lua] = 3;
    if (terminou(3)) return;
    mostrar();
    diz(`Lua na linha ${Math.floor(lua/3)+1}, coluna ${lua%3+1}. Sua vez.`);
  }};
}

function jardim({palco, diz, concluir}) {
  const alvos = misturar(serie(figuras.length,i=>i)).slice(0,3);
  let etapa = 0, campo;
  palco.innerHTML = '<div class="j-alvo"></div>'+tabuleiro(16,4,'Jardim');
  const botoes = palco.querySelectorAll('[data-casa]');
  const encontrados = new Set();
  function abrir() {
    encontrados.clear();
    const alvo = alvos[etapa], outros = serie(figuras.length,i=>i).filter(i=>i!==alvo);
    campo = misturar([alvo,alvo,alvo,alvo,...serie(12,()=>outros[sorteio(outros.length)])]);
    palco.querySelector('.j-alvo').innerHTML = figura(alvo)+`<p>Encontre 4 figuras iguais a esta.<br><b>${figuras[alvo]}</b> · etapa ${etapa+1} de 3</p>`;
    botoes.forEach((b,i) => casa(b,`${posicao(i,4)}, ${figuras[campo[i]]}`,figura(campo[i])));
    diz(`Procure a figura “${figuras[alvo]}”. 0 de 4.`);
  }
  abrir();
  return { jogar(i) {
    if (encontrados.has(i)) return;
    if (campo[i] !== alvos[etapa]) return diz(`Essa figura é ${figuras[campo[i]]}. Procure “${figuras[alvos[etapa]]}”.`);
    encontrados.add(i);
    casa(botoes[i],posicao(i,4)+', encontrada',figura(campo[i]),'ok');
    if (encontrados.size < 4) return diz(`${encontrados.size} de 4 encontradas.`);
    if (++etapa === 3) return concluir('Você encontrou todas as figuras do jardim.');
    abrir();
  }};
}

function sentidos({palco, diz, concluir}) {
  const pistas = [
    ['Ache algo com uma curva.', 'Procure uma cor que lembra a natureza.', 'Perceba a luz em uma superfície.'],
    ['Perceba o apoio dos pés ou das costas.', 'Note a textura de um tecido.', 'Sinta a temperatura do ar na pele.'],
    ['Perceba o som mais distante.', 'Escute um som que se repete.', 'Note um som que vem de perto.']
  ].map(misturar);
  const ordem = serie(9,i => pistas[i%3][Math.floor(i/3)]);
  let etapa = 0, indice = 0;

  palco.innerHTML = `<p>Olhe ao redor. A cada descoberta, veja o jardim mudar.</p><div class="j-canteiro" aria-hidden="true"></div>
  <p class="j-pista" role="status"></p>${botao('achei','Percebi','acao')}${botao('trocar','Outra pista')}`;
  function mostrar() {
    palco.querySelector('.j-canteiro').innerHTML = svg(serie(3,i => `<path d="M${40+80*i} 91q-8-20 0-50" stroke="#89bc82" stroke-width="3" fill="none"/>${glifo(i<etapa ? [2,1,5][i] : 7,40+80*i,35,i<etapa?55:28)}`).join(''),'0 0 240 90');
    palco.querySelector('.j-pista').textContent = etapa === 3 ? 'Leve uma dessas descobertas com você.' : ordem[indice];
  }
  mostrar();
  diz('Você pode trocar a pista a qualquer momento.');
  return { jogar(i,acao) {
    if (acao === 'trocar') indice = (indice+1)%ordem.length;
    else { ordem.splice(indice,1); etapa++; indice %= ordem.length; }
    mostrar();
    if (etapa === 3) {
      palco.querySelectorAll('button').forEach(b => b.hidden = true);
      concluir('Você fez três descobertas.');
    } else diz(`${etapa} de 3 descobertas.`);
  }};
}

function respirar({palco, diz, concluir}) {
  palco.innerHTML = `<div class="j-ritmos" role="group" aria-label="Ritmo">
    <button aria-pressed="true" data-j="simples">4–6</button>
    <button aria-pressed="false" data-j="longo">4–7–8</button></div>
    <p class="j-guia"></p>
    <div class="j-flor">${svg(rosa)}<div><strong role="status"></strong><span aria-hidden="true"></span></div></div>
    <p class="mini">Respire sem forçar. Se sentir tontura ou desconforto, pare e volte a respirar naturalmente.</p>
    <div class="j-comandos">${botao('alternar','Começar','acao')}${botao('parar','Parar')}${botao('pular','Pular retenção')}</div>`;
  const q = s => palco.querySelector(s);
  const flor = q('.j-flor svg'), texto = q('strong'), conta = q('.j-flor span');
  const iniciar = q('[data-j=alternar]'), parar = q('[data-j=parar]'), pular = q('[data-j=pular]');
  let longo = false, fase = 0, ciclo = 0, desde, timer;
  const duracao = () => [4,7,longo ? 8 : 6][fase];
  const total = () => longo ? 3 : 6;
  function limpar() {
    clearInterval(timer);
    timer = undefined;
  }
  function repousar(pausa) {
    limpar();
    fase = 0;
    texto.textContent = pausa ? 'Pausa' : 'No seu ritmo';
    conta.textContent = '';
    flor.style.removeProperty('transform');
    iniciar.textContent = pausa ? 'Retomar' : 'Começar';
    parar.hidden = !pausa;
    pular.hidden = true;
    q('.j-ritmos').hidden = q('.j-guia').hidden = false;
    q('.j-guia').textContent = longo ? 'Puxe por 4 s, segure por até 7 s só se for confortável e solte por 8 s. Pode pular a retenção.' : 'Puxe o ar por 4 segundos e solte por 6, sem prender.';
    diz(pausa ? 'Respire naturalmente. Retome quando quiser do começo deste ciclo.' : `${total()} ciclos · cerca de 1 minuto.`);
  }
  function avancar() {
    if (fase === 2) {
      fase = 0;
      if (++ciclo === total()) {
        limpar();
        texto.textContent = 'Pronto';
        conta.textContent = '';
        q('.j-comandos').hidden = q('.j-ritmos').hidden = q('.j-guia').hidden = true;
        concluir('Volte ao seu ritmo natural.');
        return;
      }
    } else fase = fase === 0 && longo ? 1 : 2;
    comecarFase();
  }
  function atualizar() {
    const t = (performance.now()-desde)/1000;
    if (t >= duracao()) return avancar();
    const fracao = t/duracao();
    flor.style.transform = `scale(${.62+.38*(fase===0 ? fracao : fase===1 ? 1 : 1-fracao)})`;
    const valor = Math.ceil(duracao()-t)+' s';
    if (conta.textContent !== valor) conta.textContent = valor;
  }
  function comecarFase() {
    desde = performance.now();
    if (fase === 0) diz(`Ciclo ${ciclo+1} de ${total()}.`);
    texto.textContent = ['Puxe o ar','Se quiser, segure','Solte o ar'][fase];
    if (fase !== 1 && document.activeElement === pular) iniciar.focus({preventScroll:true});
    pular.hidden = !longo;
    pular.disabled = fase !== 1;
    atualizar();
  }
  repousar(false);
  return {
    jogar(i,acao) {
      if (acao === 'simples' || acao === 'longo') {
        longo = acao === 'longo';
        q('[data-j=simples]').setAttribute('aria-pressed', !longo);
        q('[data-j=longo]').setAttribute('aria-pressed', longo);
        ciclo = 0;
        repousar(false);
      } else if (acao === 'parar') {
        ciclo = 0;
        repousar(false);
        diz('Exercício encerrado. Respire naturalmente.');
        iniciar.focus({preventScroll:true});
      } else if (acao === 'pular' && fase === 1) avancar();
      else if (acao === 'alternar') {
        if (timer != null) return repousar(true);
        q('.j-ritmos').hidden = q('.j-guia').hidden = true;
        iniciar.textContent = 'Pausar';
        parar.hidden = false;
        comecarFase();
        timer = setInterval(atualizar, 50);
        const topo = palco.getBoundingClientRect().top;
        if (topo < 0 || q('.j-comandos').getBoundingClientRect().bottom > window.innerHeight - 90)
          window.scrollBy(0,topo-10);
      }
    },
    pausar() { if (timer != null) repousar(true); },
    limpar
  };
}

export function montarJogos(root) {
  const sala = root.querySelector('.j-sala');
  if (!sala) return () => {};
  const menu = sala.querySelector('.j-menu'), jogo = sala.querySelector('.j-partida');
  const palco = jogo.querySelector('.j-palco'), status = jogo.querySelector('.j-status'), final = jogo.querySelector('.j-final');
  const titulo = jogo.querySelector('h2');
  let atual, origem, rolagem;
  const diz = t => { status.textContent = t; };
  function concluir(t) {
    diz(t);
    final.hidden = false;
    palco.querySelectorAll('[data-casa]').forEach(b => b.disabled = true);
    final.querySelector('a').focus();
  }
  function abrir(b) {
    atual?.limpar?.();
    sala.classList.add('j-ativa');
    if (jogo.hidden) rolagem = window.scrollY;
    origem = b;
    const [nome,,,criar] = jogos[b.dataset.jogo];
    menu.hidden = final.hidden = true;
    jogo.hidden = false;
    titulo.textContent = nome;
    palco.className = 'j-palco j-'+b.dataset.jogo;
    palco.replaceChildren();
    atual = criar({palco, diz, concluir});
    titulo.focus({preventScroll:true});
    window.scrollTo(0,Math.max(0,window.scrollY+sala.getBoundingClientRect().top));
  }
  function voltar() {
    atual?.limpar?.();
    atual = null;
    sala.classList.remove('j-ativa');
    jogo.hidden = true;
    menu.hidden = false;
    palco.replaceChildren();
    origem.focus({preventScroll:true});
    window.scrollTo(0,rolagem);
  }
  function clicar(e) {
    const b = e.target.closest('button');
    if (!b || !sala.contains(b)) return;
    const {jogo:k, filtro, casa, j} = b.dataset;
    if (filtro) {
      menu.querySelectorAll('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', x === b));
      menu.querySelectorAll('[data-grupo]').forEach(x => x.hidden = filtro !== 'Todos' && filtro !== x.dataset.grupo);
    } else if (k) abrir(b);
    else if (j === 'voltar') voltar();
    else if (j === 'repetir') abrir(origem);
    else if (final.hidden && (j || casa != null)) atual?.jogar(Number(casa), j, b);
  }
  function tecla(e) {
    if (e.key === 'Escape' && atual) { voltar(); return; }
    const b = e.target.closest('[data-casa]');
    if (!b || e.altKey || e.ctrlKey || e.metaKey) return;
    const n = Number(b.parentNode.dataset.col), i = Number(b.dataset.casa);
    const passo = {ArrowUp:-n,ArrowDown:n,ArrowLeft:-1,ArrowRight:1}[e.key];
    if (!passo) return;
    e.preventDefault();
    if (Math.abs(passo) === 1 && Math.floor((i+passo)/n) !== Math.floor(i/n)) return;
    b.parentNode.children[i+passo]?.focus();
  }
  const ocultar = () => { if (document.hidden) atual?.pausar?.(); };
  sala.addEventListener('click',clicar);
  sala.addEventListener('keydown',tecla);
  document.addEventListener('visibilitychange',ocultar);
  return () => {
    atual?.limpar?.();
    sala.removeEventListener('click',clicar);
    sala.removeEventListener('keydown',tecla);
    document.removeEventListener('visibilitychange',ocultar);
  };
}
