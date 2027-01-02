// As partidas vivem só nesta tela. Não há persistência ou chamadas de rede.
import { serie, figuras, sorteio, misturar, svg, figura, glifo, rosa, botao, posicao, tabuleiro, casa, animar, faiscas } from "./jogos-base.mjs";
import { desafios } from "./desafios.mjs";
import { montarDesafio, capaDesafio } from "./tabuleiros.mjs";
import { novos, capaNova, banco } from "./jogos-novos.mjs";

import { beijaFlor, orla } from './mata.mjs';

// A paisagem inteira serve de referência. As peças recortam a mesma arte pelo viewBox.
const paletas = [
  ['#eb997b','#ffda9c','#c46758','#884954','#372e42','#eee29c'],
  ['#486888','#f5cbab','#50758a','#34526d','#172e44','#fbedd2'],
  ['#80b7ad','#fff4be','#679778','#336961','#183c3c','#f9cb79']
];
function serra(n) {
  const [ceu, luz, longe, meio, perto, agua] = paletas[n];
  // Araucárias, curso d’água e desníveis também orientam os encaixes.
  const pinheiro = (x,y,t) => `<g transform="translate(${x} ${y}) scale(${t})">
    <path d="M-1.5 0L-.6-43H.6L1.5 0M0-31Q-12-31-13-42Q-10-38 1-35Q12-37 13-41Q10-32 0-31M-9-26Q-6-23 0-23L8-29Q7-22 0-20Q-7-20-9-26"/>
    <path d="M-15-38q-3-5 4-5q3-5 7 1q-5-9 5-8q8 0 4 8q4-5 8-2q4 2 2 5Q0-37-15-38M-11-25q-4-6 4-5q6 1 1 4M4-28q2-6 8-3l-2 4"/>
  </g>`;
  return `<rect width="180" height="180" fill="${ceu}"/><circle cx="133" cy="47" r="38" opacity=".22" fill="${luz}"/><circle cx="133" cy="47" r="25" fill="${luz}"/>
  <path stroke="${luz}" opacity=".62" fill="none" stroke-width="3" stroke-linecap="round" d="M11 20h34M22 26h38m74 40h40"/>
  <path d="M47 42q4-5 9 1 3-5 9-4M70 30q4-4 8 1 5-5 10-3M76 49q4-5 8 0 3-6 9-5" fill="none" stroke="${perto}" stroke-width="2"/>
  <path fill="${longe}" d="M0 61Q22 22 37 47T64 67Q105 36 127 77T180 71V180H0Z"/>
  <path fill="${luz}" opacity=".29" d="M13 56Q28 28 35 46L35 63L29 52L27 73M78 59Q106 35 129 81Q99 59 75 80"/>
  <path fill="${meio}" d="M0 94Q32 42 69 83T139 87Q165 64 180 85V180H0Z"/>
  <path fill="${agua}" d="M0 113H180V180H0Z"/>
  <path fill="${ceu}" opacity=".45" d="M0 114H180L180 123Q113 115 89 139L102 127L54 124L79 120H0Z"/>
  <path stroke="${luz}" stroke-linecap="round" stroke-width="2" d="M82 118h47m-30 4h13m-23 7h29m-17 5h20m-58 6h36m-36 17h63m-59 9h21m8-21h16m-33 6h9"/>
  <g fill="${perto}"><path d="M0 86Q60 83 85 118Q77 125 37 127Q47 142 88 149Q55 158 31 180H0ZM180 91Q171 111 112 116Q119 125 158 129Q118 138 105 150Q125 160 137 180H180Z"/>
  ${pinheiro(14,179,1.12)}${pinheiro(129,148,.51)}${pinheiro(58,111,.32)}
  ${pinheiro(15,113,1.25)}${pinheiro(39,108,.65)}${pinheiro(153,147,.85)}${pinheiro(175,149,1.45)}${pinheiro(19,178,1.3)}${pinheiro(45,164,.64)}</g>`;
}
function previa(k) {
  if(novos[k]) return capaNova(k);
  const linha = '<path d="M81 10v80m38-80v80M40 36h120M40 64h120" fill="none" stroke="#ededd1" stroke-opacity=".53" stroke-width="1.6"/>';
  const carta = (x, r, i) => `<g transform="translate(${x} 50) rotate(${r})"><rect x="-24" y="-33" width="48" height="66" rx="7" fill="#214e42" stroke="#b2cc9e" stroke-width="1.4"/>${glifo(i,0,0,34)}</g>`;
  const corpo = {
    sopro: `<g transform="translate(52 2) scale(2)">${rosa}</g>`,
    pares: carta(64,-16,2)+carta(102,3,0)+carta(137,17,2),
    serra: `<g transform="translate(40 -10) scale(.67)">${serra(0)}</g>${linha}`,
    trilha: `<path d="M0 95Q28 67 66 76T129 51Q148 29 200 35" stroke="#b3e8db" stroke-width="2" stroke-dasharray="3 6" fill="none"/>${glifo(0,44,73,33)}${glifo(5,101,46,55,-16)}${glifo(2,157,30,28)}`,
    velha: linha+glifo(1,60,22,25)+glifo(3,100,22,23)+glifo(1,100,50,25)+glifo(3,60,78,23)+glifo(1,140,78,25),
    jardim: orla(200,118)+serie(12, i => glifo([7,0,5,7,2,5,2,0,7,0,7,5][i],46+i%4*36,20+Math.floor(i/4)*30,25,i%2?-12:10)).join('')
  }[k];
  return svg((['sopro','trilha','pares'].includes(k)?orla(200,108):'')+corpo,'0 0 200 100');
}

const jogos = {
  ...novos,
  sopro: ['Flor de ar', 'Respire com a flor.', 'Acalmar', respirar],
  pares: ['Pares da mata', 'Vire as cartas.', 'Distrair', memoria],
  serra: ['Serra em peças', 'Monte a vista.', 'Focar', mosaico],
  trilha: ['Aqui e agora', 'Explore seus sentidos.', 'Acalmar', sentidos],
  velha: ['Sol e lua', 'Jogo da velha.', 'Distrair', velha],
  jardim: ['No jardim', 'Ache as figuras.', 'Focar', jardim]
};
const praticas={respiracao:'sopro',sentidos:'trilha',desenhar:'mandala'};
function capas(classico=false){
  const lista=classico?Object.keys(jogos):Object.keys(desafios);
  if(!classico){
    lista.splice(3,0,'respiracao');
    lista.splice(9,0,'sentidos');
    lista.splice(14,0,'desenhar');
  }
  return lista.map(k=>{
    const id=praticas[k]||k, guiada=classico||praticas[k];
    const [titulo,desc]=guiada?jogos[id]:desafios[id];
    const arte=(!guiada&&capaDesafio(k)) || previa(id);
    const grupo=praticas[k]?'Acalmar':classico?jogos[id][2]:
      ['lago','mandala'].includes(id)?'Acalmar':['setas','caminho','estrelas','trilha','serra','luzes'].includes(id)?'Focar':'Distrair';
    return `<button class="j-capa" data-jogo="${k}" data-grupo="${grupo}"><span class="j-arte">${arte}<span class="j-play" aria-hidden="true"></span></span><b>${titulo}</b><small>${praticas[k]?'Prática · ':''}${desc}</small></button>`;
  }).join('');
}
const fonte = (url, t) => `<a href="${url}" rel="noopener noreferrer" target="_blank">${t}</a>`;
export function jogosHTML() {
  const total=Object.keys(desafios).length;
  return `<header class="ceu j-ceu"><h1 tabindex="-1">Uma pausa pra jogar</h1><p>${total} jogos e 3 práticas no seu ritmo.</p></header>
  <section class="chao folha j-sala" aria-label="Jogos">
    <div class="j-menu">
      <button class="j-sorte" data-j="sortear">
        <span><small>PAUSA RÁPIDA</small><b>Escolha por mim</b><span class="j-iniciar">Jogar agora <span aria-hidden="true">→</span></span></span>
        <span class="j-rio">${beijaFlor()}</span>
      </button>
      <div class="j-modos j-ritmos" role="group" aria-label="Coleção">
        <button data-j="desafios" aria-pressed="true">Jogos e práticas</button>
        <button data-j="classicos" aria-pressed="false">Coleção original</button>
      </div>
      <div class="j-filtros" role="group" aria-label="O que você quer fazer?">${['Todos','Acalmar','Distrair','Focar'].map((f,i) => `<button data-filtro="${f}" aria-pressed="${i===0}">${f}</button>`).join('')}</div>
      <div class="j-galeria">${capas()}</div>
      <p class="mini">Jogue em um lugar seguro. Nunca ao dirigir.</p>
      <h2>Outras práticas</h2>
      <ul class="lista"><li><a class="vai" href="#/pratica/galhos">Ligar os galhos</a></li><li><a class="vai" href="#/pratica/rajada">Atravessar a rajada</a></li></ul>
      <details><summary class="liga">O que as pesquisas dizem?</summary>
        <p>${fonte('https://www.canada.ca/en/health-canada/services/smoking-tobacco/quit-smoking/preparing-quit.html','Health Canada')} sugere atividades que exigem atenção, como jogar, para se distrair quando bate a vontade de fumar. A ${fonte('https://doi.org/10.2196/28150','revisão de Pallavicini e colegas (2021)')} analisou jogos comerciais e estresse.</p>
        <p>Para conhecer outras maneiras de voltar a atenção ao presente, consulte o ${fonte('https://www.paho.org/pt/documentos/faca-que-importa-em-tempos-estresse-guia-ilustrado-versao-adaptada-para-brasil','guia da OPAS e da OMS adaptado para o Brasil')}.</p>
        <p>${fonte('https://pubmed.ncbi.nlm.nih.gov/36871835/', 'Birdee e colegas (2023)')} estudaram respiração lenta e estresse. Não encontraram vantagem clara em prolongar a saída do ar. ${fonte('https://doi.org/10.1016/j.xcrm.2022.100895','Balban e colegas (2023)')} estudaram outros exercícios de respiração por cinco minutos diários durante um mês e observaram melhora no humor.</p>
        <p>Um ${fonte('https://pubmed.ncbi.nlm.nih.gov/35822447/','estudo sobre 4-7-8')} avaliou adultos jovens saudáveis. Uma ${fonte('https://pubmed.ncbi.nlm.nih.gov/39864026/','comparação de três ritmos')} não encontrou mudanças relevantes no humor durante o teste.</p>
        <p>O ${fonte("https://smokefree.gov/challenges-when-quitting/cravings-triggers/how-manage-cravings","Smokefree")} sugere jogos para desviar a atenção durante a vontade. Siga a orientação do ${fonte("https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/","NHS")} de respirar sem forçar.</p>
        <p>Essas fontes não testaram os jogos do Fôlego nem demonstram que estes ritmos de respiração reduzam a vontade de fumar. O ${fonte('https://health.clevelandclinic.org/4-7-8-breathing','ritmo 4-7-8')} é opcional. Não sabemos se jogar aqui reduz o cortisol. Os jogos não substituem o <a href="#/tratamento">tratamento</a>.</p>
        <p class="mini">As fontes externas abrem em outra aba e precisam de internet.</p>
      </details>
    </div>
    <div class="j-partida" hidden>
      <div class="j-linha j-cabeca"><button class="liga" data-j="voltar" aria-label="Voltar aos jogos"><span aria-hidden="true">‹</span> Jogos</button><button type="button" data-j="efeitos" class="j-efeitos" aria-pressed="false" aria-label="Efeitos sonoros"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9h4l6-5v16l-6-5H2z"/><path class="j-mudo" d="m16 9 6 6m0-6-6 6"/><path class="j-ouvindo" d="M16 8q4 4 0 8m3-11q7 7 0 14"/></svg> Som</button><a class="liga" href="#/hoje">Sair</a></div>
      <h2 tabindex="-1"></h2>
      <div class="j-marca" aria-hidden="true" hidden><i></i></div>
      <div class="j-niveis j-ritmos" role="group" aria-label="Tamanho do jogo" hidden></div>
      <div class="j-palco"></div>
      <p class="j-status" role="status" aria-atomic="true"></p>
      <div class="j-final" hidden><button class="acao" data-j="repetir">Jogar de novo</button><button class="segunda" data-j="outro">Experimentar outro</button><a class="liga centro" href="#/hoje">Seguir meu dia</a></div>
    </div>
    <a class="liga" href="#/socorro">Preciso de ajuda com a vontade</a>
  </section>`;
}

function memoria({palco, diz, concluir, nivel,progresso}) {
  const pares = [4,6,8][nivel];
  const caras = misturar(figuras).slice(0,pares);
  const cartas = misturar([...caras, ...caras]);
  const certas = new Set();
  let abertas = [], espiando=false;
  palco.innerHTML = '<p>Vire duas cartas para encontrar um par.</p>'+tabuleiro(pares*2,4,'Cartas')+botao('espiar','Espiar as cartas','liga');
  const botoes = palco.querySelectorAll('[data-casa]');
  function mostrar() {
    progresso(certas.size,pares*2);
    botoes.forEach((b,i) => {
      const acertou = certas.has(i), aberta = espiando || acertou || abertas.includes(i);
      b.disabled=espiando;
      casa(b, `Carta ${i+1}, ${aberta ? cartas[i] : 'fechada'}${acertou ? ', par encontrado' : ''}`,
        aberta ? figura(figuras.indexOf(cartas[i])) : svg(rosa), acertou ? 'ok' : aberta ? 'aberta' : 'verso');
    });
  }
  mostrar();
  diz(`Encontre os ${pares} pares.`);
  return { jogar(i,a,b) {
    if(a==='espiar'){
      espiando=!espiando;
      mostrar();
      b.textContent=espiando?'Voltar a jogar':'Espiar as cartas';
      return diz(espiando?'Observe as figuras. Volte a jogar quando quiser.':`${certas.size/2} de ${pares} pares.`);
    }
    if (certas.has(i) || espiando) return;
    if (abertas.length === 2) abertas = [];
    if (abertas.includes(i)) return;
    abertas.push(i);
    let aviso = cartas[i]+'.';
    if (abertas.length === 2) {
      if (cartas[abertas[0]] === cartas[i]) {
        abertas.forEach(x => {certas.add(x); faiscas(botoes[x]);});
        abertas = [];
        aviso = `Par de ${cartas[i]}!`;
      } else aviso = `${cartas[abertas[0]]} e ${cartas[i]}. Escolha outra carta.`;
    }
    mostrar();
    if (certas.size === pares*2) {
      palco.querySelector('[data-j=espiar]').hidden=true;
      concluir(`Você encontrou os ${pares} pares.`);
    }
    else diz(`${aviso} ${certas.size/2} de ${pares} pares.`);
  }};
}

function mosaico({palco,diz,concluir,nivel,progresso}) {
  const n=nivel+2, qtd=n*n, lado=180/n;
  const arte = serra(sorteio(3));
  const pecas = misturar(serie(qtd,i => i));
  if (pecas.every((x,i) => x === i)) [pecas[0],pecas[1]] = [1,0];
  let primeira = null;
  palco.innerHTML = `<div class="j-modelo">${svg(arte,'0 0 180 180')}<p>Arraste uma peça sobre outra ou toque em duas para trocar.</p></div>${tabuleiro(qtd,n,'Paisagem')}<div class="j-linha">${botao('numeros','Ver números','liga')}${botao('dica','Encaixar uma peça','liga')}</div>`;
  const botoes = palco.querySelectorAll('[data-casa]');
  function mostrar() {
    botoes.forEach((b,i) => {
      const x = pecas[i];
      casa(b,`${posicao(i,n)}. Peça ${x+1}, destino ${posicao(x,n)}`,svg(arte,`${x%n*lado} ${Math.floor(x/n)*lado} ${lado} ${lado}`)+`<span>${x+1}</span>`);
      b.setAttribute('aria-pressed', i === primeira);
      b.classList.toggle('encaixada',i===x);
    });
    const certas = pecas.filter((x,i) => x===i).length;
    progresso(certas,qtd);
    if (certas === qtd) {
      palco.querySelector('.j-linha').hidden = true;
      palco.classList.remove('j-numerada');
      concluir('A paisagem ficou inteira.');
    } else diz(primeira == null ? `${certas} de ${qtd} no lugar.` : 'Escolha a outra peça ou toque de novo para desmarcar.');
  }
  mostrar();
  const grade=palco.querySelector('.j-grade');
  let inicio, alvo;
  grade.onpointerdown=e=>{
    const b=e.target.closest('button');
    if(!e.isPrimary || e.button!==0 || !b || b.disabled) return;
    inicio=b;
    grade.setPointerCapture(e.pointerId);
  };
  grade.onpointermove=e=>{
    if(!inicio || !e.isPrimary) return;
    alvo?.classList.remove('j-destino');
    alvo=document.elementFromPoint(e.clientX,e.clientY)?.closest('button');
    if(alvo && grade.contains(alvo) && alvo!==inicio) alvo.classList.add('j-destino');
  };
  const soltar=()=>{
    alvo?.classList.remove('j-destino');
    inicio=alvo=null;
  };
  grade.onlostpointercapture=soltar;
  grade.onpointerup=e=>{
    if(!inicio || !e.isPrimary) return;
    const fim=document.elementFromPoint(e.clientX,e.clientY)?.closest('button');
    if(fim && grade.contains(fim)) {
      if(inicio!==fim) primeira=Number(inicio.dataset.casa);
      fim.click();
    }
    soltar();
  };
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
      const de=primeira;
      if(animar() && i!==de) {
        for(const [x,y] of [[i,de],[de,i]]) {
          botoes[x].animate([{transform:`translate(${(y%n-x%n)*103}%,${(Math.floor(y/n)-Math.floor(x/n))*103}%) scale(.9)`,zIndex:2},{transform:'none',zIndex:1}],{duration:250,easing:'ease-out'});
        }
      }
      [pecas[i],pecas[primeira]] = [pecas[primeira],pecas[i]];
      if(i!==de) for(const x of [i,de]) if(pecas[x]===x) faiscas(botoes[x]);
      primeira = null;
    }
    mostrar();
  }};
}

const trincas = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function velha({palco, diz, concluir,nivel}) {
  const dupla=nivel===2;
  let turno=1;
  palco.innerHTML='<p>'+(dupla?'Revezem no mesmo aparelho. O sol começa.':'Você é o sol. A lua joga depois.')+' Alinhe três na horizontal, vertical ou diagonal.</p>'+tabuleiro(9,3,'Jogo da velha');
  const botoes=palco.querySelectorAll('[data-casa]'), jogo=Array(9).fill(null);
  const trio=n=>trincas.find(t=>t.every(i=>jogo[i]===n));
  function mostrar(linha=[]) {
    botoes.forEach((b,i)=>{
      const x=jogo[i];
      casa(b,posicao(i,3)+', '+(figuras[x]??'livre'),x?figura(x):'',linha.includes(i)?'ok':'');
      if(x) b.setAttribute('aria-disabled','true');
    });
  }
  function terminou(n) {
    const linha=trio(n);
    if(!linha && jogo.includes(null)) return false;
    mostrar(linha);
    linha?.forEach(i=>faiscas(botoes[i]));
    concluir(!linha?'Deu empate. O céu ficou cheio.':n===1?'O sol fez uma linha!':'A lua fez uma linha!');
    return true;
  }
  const livres=()=>serie(9,i=>i).filter(i=>!jogo[i]);
  // No modo estratégico, a lua antecipa ambas as jogadas até vitória ou empate.
  function avaliar(n,profundidade) {
    if(trio(3)) return 10-profundidade;
    if(trio(1)) return profundidade-10;
    const opcoes=livres();
    if(!opcoes.length) return 0;
    const notas=opcoes.map(i=>{
      jogo[i]=n;
      const valor=avaliar(4-n,profundidade+1);
      jogo[i]=null;
      return valor;
    });
    return n===3?Math.max(...notas):Math.min(...notas);
  }
  function resposta() {
    const casas=misturar(livres());
    if(nivel===0) {
      const ganha=casas.find(i=>{jogo[i]=3;const ok=trio(3);jogo[i]=null;return ok;});
      return ganha??casas[0];
    }
    const notas=casas.map(i=>{
      jogo[i]=3;
      const nota=avaliar(1,1);
      jogo[i]=null;
      return nota;
    });
    return casas[notas.indexOf(Math.max(...notas))];
  }
  mostrar();
  diz('Vez do sol.');
  return {jogar(i){
    if(jogo[i]) return;
    jogo[i]=turno;
    if(terminou(turno)) return;
    if(dupla) {
      turno=4-turno;
      mostrar();
      return diz(turno===1?'Vez do sol.':'Vez da lua.');
    }
    const lua=resposta();
    jogo[lua]=3;
    if(terminou(3)) return;
    mostrar();
    diz(`Lua na linha ${Math.floor(lua/3)+1}, coluna ${lua%3+1}. Sua vez.`);
  }};
}

function jardim({palco, diz, concluir, nivel,progresso}) {
  const etapas=[2,3,5][nivel];
  const alvos = misturar(serie(figuras.length,i=>i)).slice(0,etapas);
  let etapa = 0, campo;
  palco.innerHTML = '<div class="j-alvo"></div>'+tabuleiro(16,4,'Jardim');
  const botoes = palco.querySelectorAll('[data-casa]');
  const encontrados = new Set();
  function abrir() {
    encontrados.clear();
    progresso(etapa,etapas);
    const alvo = alvos[etapa], outros = serie(figuras.length,i=>i).filter(i=>i!==alvo);
    campo = misturar([alvo,alvo,alvo,alvo,...serie(12,()=>outros[sorteio(outros.length)])]);
    palco.querySelector('.j-alvo').innerHTML = figura(alvo)+`<p>Encontre 4 figuras iguais a esta.<br><b>${figuras[alvo]}</b> · etapa ${etapa+1} de ${etapas}</p>`;
    botoes.forEach((b,i) => casa(b,`${posicao(i,4)}, ${figuras[campo[i]]}`,figura(campo[i])));
    diz(`Procure a figura “${figuras[alvo]}”. 0 de 4.`);
  }
  abrir();
  return { jogar(i) {
    if (encontrados.has(i)) return;
    if (campo[i] !== alvos[etapa]) return diz(`Essa figura é ${figuras[campo[i]]}. Procure “${figuras[alvos[etapa]]}”.`);
    encontrados.add(i);
    progresso(etapa+encontrados.size/4,etapas);
    faiscas(botoes[i],'#d4f691');
    casa(botoes[i],posicao(i,4)+', encontrada',figura(campo[i]),'ok');
    if (encontrados.size < 4) return diz(`${encontrados.size} de 4 encontradas.`);
    if (++etapa === etapas) return concluir('Você encontrou todas as figuras do jardim.');
    abrir();
  }};
}

function sentidos({palco, diz, concluir,progresso}) {
  const pistas = [
    ['Ache algo com uma curva.', 'Procure uma cor que lembra a natureza.', 'Perceba a luz em uma superfície.', 'Encontre duas coisas da mesma cor.', 'Procure algo bem pequeno.', 'Ache uma linha reta.'],
    ['Perceba o apoio dos pés ou das costas.', 'Note a textura de um tecido.', 'Sinta a temperatura do ar na pele.', 'Note onde suas mãos se apoiam.', 'Perceba o contato da roupa com os ombros.'],
    ['Perceba o som mais distante.', 'Escute um som que se repete.', 'Note um som que vem de perto.', 'Escute o silêncio entre dois sons.', 'Perceba um som bem baixo.']
  ].map(misturar);
  const ordem = serie(5,j => pistas.map(p=>p[j])).flat();
  let etapa = 0, indice = 0;

  palco.innerHTML = `<p>Olhe ao redor. A cada descoberta, veja o jardim mudar.</p><div class="j-canteiro" aria-hidden="true"></div>
  <p class="j-pista" role="status"></p>${botao('achei','Percebi','acao')}${botao('trocar','Outra pista')}`;
  function mostrar() {
    progresso(etapa,3);
    const jardim=serie(3,i => {
      const x=44+i*76,y=[65,44,60][i];
      return `<g class="j-caule"><path d="M${x} 138q-8-22 0 ${y-138}" stroke="#89bc82" stroke-width="3" fill="none"/>${glifo(7,x-2,y+38,32)}${glifo(i<etapa?[2,1,5][i]:7,x,y,i<etapa?52:28)}</g>`;
    }).join('');
    palco.querySelector('.j-canteiro').innerHTML=svg('<circle cx="180" cy="45" r="39" fill="#ffe691" opacity=".3"/><circle cx="180" cy="45" r="24" fill="#ffefad"/><path fill="#b46a61" d="M0 66Q36 26 99 69T201 66L240 41V132H0"/><path fill="#426d6a" d="M0 44Q50 58 98 82Q145 64 154 82T240 48V132H0"/><path d="M81 15q6-1 9 4q3-7 8-6m-5 16q3-1 6 2q2-4 7-4" fill="none" stroke="#74384c" stroke-width="1.5"/><path d="M0 89Q40 27 116 86T240 58V140H0Z" fill="#2b6257"/>'+jardim+orla(240,133),'0 0 240 132');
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

function respirar({palco, diz, concluir,progresso}) {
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
    progresso(ciclo,total());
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
    if (fase === 0) {progresso(ciclo,total()); diz(`Ciclo ${ciclo+1} de ${total()}.`);}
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
  const niveis=jogo.querySelector('.j-niveis');
  const opcoes={
    bolhas:['9 bolhas','16 bolhas','25 bolhas'],caminho:['3 × 3','4 × 4','5 × 5'],
    colheita:['3 × 3','4 × 4','5 × 5'],velha:['Leve','Estratégico','Em dupla'],
    pares:['4 pares','6 pares','8 pares'],serra:['2 × 2','3 × 3','4 × 4'],jardim:['2 etapas','3 etapas','5 etapas']};
  let atual, origem, retorno, rolagem, nivel, fila=[], classico=false;
  const avancar=document.createElement('button');
  avancar.className='acao viva'; avancar.dataset.j='avancar'; avancar.textContent='Próximo nível';
  final.prepend(avancar);
  let fase=1, guiada=false;
  const etapas=new Map();
  function sortear() {
    const disponiveis=[...menu.querySelectorAll('.j-capa:not([hidden])')];
    if (!fila.length) {
      fila=misturar(disponiveis);
      if(fila.at(-1)===origem) fila.unshift(fila.pop());
    }
    abrir(fila.pop());
  }
  const diz = t => { status.textContent = t; };
  // Efeitos breves de toque, independentes da voz e do vento do fluxo de ajuda.
  let audio,ultimo=-1;
  const efeitos=jogo.querySelector('.j-efeitos');
  function silenciar(){
    audio?.close().catch(()=>{});
    audio=null;
    ultimo=-1;
    efeitos.setAttribute('aria-pressed','false');
  }
  function toque(fim=false) {
    if(!audio || document.hidden) return;
    const t=audio.currentTime;
    if(!fim && t-ultimo<.055) return;
    ultimo=t;
    const gota=['bolhas','lago','barco'].includes(jogo.dataset.atividade);
    const pulso=audio.createOscillator(), ganho=audio.createGain();
    const duracao=fim ? .31 : gota ? .14 : .09;
    pulso.frequency.setValueAtTime(fim?420:gota?310:245,t);
    pulso.frequency.exponentialRampToValueAtTime(fim?710:gota?640+Math.random()*70:150,t+duracao*.62);
    ganho.gain.setValueAtTime(.0001,t);
    ganho.gain.exponentialRampToValueAtTime(.055,t+.007);
    ganho.gain.exponentialRampToValueAtTime(.0001,t+duracao);
    pulso.connect(ganho).connect(audio.destination);
    pulso.start(t);pulso.stop(t+duracao);
  }
  function alternarSom() {
    if(audio) return silenciar();
    try {
      audio=new (window.AudioContext??window.webkitAudioContext)();
      const atual=audio;
      audio.resume().catch(()=>{if(audio===atual) silenciar();});
      efeitos.setAttribute('aria-pressed','true');
      toque();
    } catch {
      silenciar();
      diz('Som indisponível neste navegador.');
    }
  }
  const marca=jogo.querySelector('.j-marca');
  function progresso(n,total) {
    marca.hidden=false;
    marca.firstChild.style.width=Math.min(100,100*n/total)+'%';
  }
  function concluir(t,ok=true) {
    avancar.hidden=guiada || !ok || origem.dataset.jogo==='velha';
    avancar.textContent='Jogar fase '+(fase+1);
    if(!avancar.hidden) etapas.set(origem.dataset.jogo,{fase:fase+1,nivel:fase%3===0?Math.min(nivel+1,2):nivel});
    if(ok&&!marca.hidden) progresso(1,1);
    jogo.classList.add('j-completo');
    toque(true);
    diz(t);
    final.hidden = false;
    palco.querySelectorAll('[data-casa]').forEach(b => b.disabled = true);
    final.querySelector('button:not([hidden])').focus({preventScroll:true});
    final.scrollIntoView({block:'nearest'});
    if(ok) faiscas(status,'#ffb954',16);
  }
  function abrir(b, tamanho, etapa) {
    const anterior=!classico && tamanho==null && etapas.get(b.dataset.jogo);
    fase=etapa??(anterior?anterior.fase:1);
    tamanho??=anterior?anterior.nivel:classico && b.dataset.jogo!=='velha'?1:0;
    atual?.limpar?.();
    sala.classList.add('j-ativa');
    if (jogo.hidden) {
      rolagem = window.scrollY;
      retorno = document.activeElement?.dataset.j==='sortear' ? document.activeElement : b;
    }
    origem = b;
    fila=fila.filter(x=>x!==b);
    nivel=tamanho;
    const id=praticas[b.dataset.jogo]||b.dataset.jogo;
    guiada=!!(classico||praticas[b.dataset.jogo]);
    const tamanhos=guiada||id==='velha'?opcoes[id]:['Leve','Médio','Avançado'];
    niveis.hidden=!tamanhos;
    niveis.innerHTML=tamanhos?.map((t,i)=>`<button data-nivel="${i}" aria-pressed="${i===nivel}">${t}</button>`).join('') ?? '';
    const [nome,,,criar] = guiada ? jogos[id] : desafios[id];
    menu.hidden = final.hidden = true;
    jogo.hidden = false;
    jogo.dataset.atividade=b.dataset.jogo;
    jogo.classList.remove('j-completo');
    marca.hidden=true;
    titulo.textContent = guiada?nome:desafios[id][0];
    if(!guiada && id!=='velha'){
      const numero=document.createElement('small');numero.textContent='Fase '+fase;titulo.append(numero);
    }
    niveis.setAttribute('aria-label',b.dataset.jogo==='velha'?'Modo de jogo':guiada?'Tamanho do jogo':'Dificuldade');
    palco.className = 'j-palco '+(classico?'j-':'d-jogo d-')+id;
    palco.replaceChildren();
    diz('');
    const contexto={palco,diz,concluir,nivel,progresso};
    atual = guiada ? criar(contexto) : montarDesafio({...contexto,id,serra,banco,toque,fase});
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
    retorno.focus({preventScroll:true});
    window.scrollTo(0,rolagem);
  }
  function clicar(e) {
    const b = e.target.closest('button');
    if (!b || !sala.contains(b)) return;
    const {jogo:k, filtro, casa, j} = b.dataset;
    if(j==='desafios'||j==='classicos'){
      classico=j==='classicos';fila=[];
      menu.querySelectorAll('.j-modos button').forEach(x=>x.setAttribute('aria-pressed',x===b));
      menu.querySelector('.j-galeria').innerHTML=capas(classico);
      menu.querySelector('[data-filtro][aria-pressed=true]').click();
      return;
    }
    if(j==='avancar') return abrir(origem, fase%3===0?Math.min(nivel+1,2):nivel, fase+1);
    if (j==='efeitos') return alternarSom();
    if (b.dataset.nivel!=null) {
      if(Number(b.dataset.nivel)!==nivel) abrir(origem,Number(b.dataset.nivel));
    } else if (filtro) {
      fila=[];
      menu.querySelector('.j-sorte small').textContent=filtro==='Todos'?'PAUSA RÁPIDA':'PARA '+filtro.toUpperCase();
      menu.querySelectorAll('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', x === b));
      menu.querySelectorAll('[data-grupo]').forEach(x => x.hidden = filtro !== 'Todos' && filtro !== x.dataset.grupo);
    } else if (k) abrir(b);
    else if (j === 'voltar') voltar();
    else if (j === 'repetir') abrir(origem,nivel,fase);
    else if (j === 'sortear' || j === 'outro') sortear();
    else if (final.hidden && (j || casa != null)) {
      const estava=marca.firstChild.style.width;
      atual?.jogar(Number(casa), j, b);
      if(classico && final.hidden && (marca.firstChild.style.width!==estava || (casa!=null && ['velha','pares','serra'].includes(jogo.dataset.atividade)) || j==='petala')) toque();
    }
  }
  function tecla(e) {
    if (e.key === 'Escape' && atual) { voltar(); return; }
    if(atual?.tecla?.(e)) return;
    const b = e.target.closest('[data-casa]');
    if (!b || e.altKey || e.ctrlKey || e.metaKey) return;
    if(classico && jogo.dataset.atividade==='estrelas' && e.key.startsWith('Arrow')) {
      const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
      const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
      let melhor=Infinity, proxima;
      for(const x of b.parentNode.children) {
        const a=x.offsetLeft-b.offsetLeft, c=x.offsetTop-b.offsetTop;
        if(a*dx+c*dy<=0) continue;
        const custo=Math.hypot(a,c)+Math.abs(a*dy-c*dx);
        if(custo<melhor){melhor=custo;proxima=x;}
      }
      e.preventDefault();
      proxima?.focus();
      return;
    }
    const n = Number(b.parentNode.dataset.col), i = Number(b.dataset.casa);
    const passo = {ArrowUp:-n,ArrowDown:n,ArrowLeft:-1,ArrowRight:1}[e.key];
    if (!passo) return;
    e.preventDefault();
    const casas = b.parentNode.children;
    for(let alvo=i+passo;casas[alvo];alvo+=passo) {
      if(Math.abs(passo)===1 && Math.floor(alvo/n)!==Math.floor(i/n)) break;
      if(!casas[alvo].disabled && !casas[alvo].hidden) { casas[alvo].focus(); break; }
    }
  }
  const ocultar = () => { if (document.hidden) atual?.pausar?.(); };
  sala.addEventListener('click',clicar);
  sala.addEventListener('keydown',tecla);
  document.addEventListener('visibilitychange',ocultar);
  return () => {
    atual?.limpar?.();
    silenciar();
    sala.removeEventListener('click',clicar);
    sala.removeEventListener('keydown',tecla);
    document.removeEventListener('visibilitychange',ocultar);
  };
}
