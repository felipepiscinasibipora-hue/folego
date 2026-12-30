import { serie, figuras, sorteio, misturar, svg, figura, glifo, botao, posicao, tabuleiro, casa } from './jogos-base.mjs';

export const novos = {
  barco: ['Barco de papel', 'Solte o ar e navegue.', 'Acalmar', barco],
  bolhas: ['Bolhas de sabão', 'Estoure com o dedo.', 'Distrair', bolhas],
  estrelas: ['Constelações', 'Ligue os pontos.', 'Focar', estrelas],
  lago: ['Lago de lótus', 'Abra as flores.', 'Acalmar', lago],
  palavras: ['Letras ao vento', 'Desembaralhe a palavra.', 'Distrair', palavras],
  luzes: ['Vaga-lumes', 'Repita a sequência.', 'Focar', luzes],
  mandala: ['Mandala', 'Desenhe em espelho.', 'Acalmar', mandala],
  colheita: ['Colheita', 'Junte os frutos.', 'Distrair', colheita],
  caminho: ['Clareira', 'Saia do labirinto.', 'Focar', caminho]
};

const unir = (n,f) => serie(n,f).join('');
const folha = '<path d="M-21 0a21 14 0 1 0 4-8L0 0Z" fill="#62b995" stroke="#98d9a5"/><path d="M-14 6 0 0l15 4M0 0l9-9M0 0l-3 10" fill="none" stroke="#327a66"/>';
function lotus(cor='#ffab9e') {
  return `<g stroke="#fff4c5" stroke-width=".6">${unir(7,i=>`<path transform="rotate(${i*26-78})" fill="${i%2?'#ffe9c5':cor}" d="M0 2Q-12-8 0-24Q12-8 0 2Z"/>`)}<ellipse rx="7" ry="3.5" fill="#ffd266"/></g>`;
}
const barquinho = '<path d="M-22-10H22L12 1H-11Z" fill="#fff4ce"/><path d="M-13-10 1-25 14-10Z" fill="#ffffea"/><path d="M1-25 1-10H14Z" fill="#f1bc87"/><path d="M-22-10 12 1H-11Z" fill="#e48166"/>';
const brilho = (x,y,r) => `<g transform="translate(${x} ${y})"><circle r="${r*2.5}" fill="#ffe581" opacity=".11"/><circle r="${r*1.45}" fill="#fff5a2" opacity=".23"/><circle r="${r}" fill="#fff9b9"/></g>`;
const pontos = unir(27,i=>brilho((i*73)%200,(i*47)%100, .5+i%3*.45));
const bolha = `<circle r="21" fill="#99f5f6" fill-opacity=".13" stroke="#9bebf1" stroke-width="1.2"/><path d="M-16-5Q-14-14-5-16" stroke="white" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M-9 16Q8 24 17 6" stroke="#ffc2df" stroke-width="2.8" fill="none" opacity=".8"/><circle cx="9" cy="-12" r="2.5" fill="#fff"/> `;
const frutas = ['amora','laranja','pera','cereja'];
const fruto = i => [
  unir(6,k=>`<circle cx="${[16,24,32,20,28,24][k]}" cy="${[18,16,18,27,27,35][k]}" r="7" fill="${k%2?'#ba91d6':'#d8b2ee'}" stroke="#795796"/>`),
  '<circle cx="24" cy="26" r="16" fill="#ffb656"/><path d="M12 26Q14 18 20 17" stroke="#ffe5a8" stroke-width="3" fill="none"/>',
  '<path d="M17 16C19 5 29 5 31 16S42 27 38 36S9 46 10 32Q10 26 17 16" fill="#cce98a"/>',
  '<path d="M14 30 24 8 34 31" stroke="#bcda86" stroke-width="2" fill="none"/><circle cx="15" cy="30" r="10" fill="#ff7879"/><circle cx="33" cy="33" r="10" fill="#ed5263"/>'
][i]+'<path d="M24 11Q24 0 38 3Q34 12 24 11" fill="#78cd92"/>';

function paisagem(x=155) {
  const pinhos = (n,base,cor) => `<g fill="${cor}">${unir(n,i=>{
    const h=11+(i*13)%17, a=i*310/n;
    return `<path transform="translate(${a} ${base+5*Math.sin(i*.35)}) scale(${h/24})" d="M0-24 5-12H3L8-4H5L10 4H-10L-5-4H-8L-3-12H-5Z"/>`;
  })}</g>`;
  return `<circle cx="217" cy="48" r="46" fill="#ffd085" opacity=".25"/><circle cx="217" cy="48" r="31" fill="#ffecad"/>
  <path d="M0 37 45 27 106 66 168 40 224 76 275 47 310 38V98H0" fill="#946786"/>
  <path d="M0 53 77 42 142 75 206 54 254 69 310 35V99H0" fill="#495577"/>
  ${pinhos(44,94,'#284463')}<path fill="#284463" d="M0 87Q146 93 310 84V110H0Z"/>
  <path fill="#345c78" d="M0 92H310V190H0Z"/>
  ${unir(28,i=>`<path stroke="${i%2?'#98d4c4':'#ffdba3'}" opacity=".5" stroke-linecap="round" stroke-width="${i%3+1}" d="M${i%2?i*73%310:194+i*7%28} ${96+i*3}h${i%2?19:43-i}"/>`)}
  <path fill="#152f42" d="M0 70 42 89 97 100 19 112 59 117 0 124ZM310 70 257 94 279 100 250 107 310 115Z"/>
  <path fill="none" stroke="#422f4b" stroke-width="1.6" d="M112 25q5-2 9 4 4-7 10-6m9 16q4-3 7 2 4-6 8-5"/>
  <g class="j-barquinho" style="transform:translate(${x}px,140px)"><ellipse rx="23" ry="3" opacity=".44" fill="#92d6d6"/>${barquinho}</g>`;
}

const rosacea = (n=8) => unir(n,i=>`<path transform="rotate(${i*360/n})" d="M0 0Q-26-19 0-45Q26-19 0 0M0-7Q-12-19 0-32Q12-19 0-7" stroke="${i%2?'#ffe29c':'#ffaca5'}" fill="none" stroke-width="1.6"/>`);
export function bosque() {
  const ramos=unir(11,i=>`<g transform="translate(${114+i*20} 180) rotate(${i*17%61-30}) scale(${.44+(i*3%8)/9})">
    <path d="M0 0Q-19-44 4-85Q22-37 0 0" fill="${i%2?'#184942':'#307062'}"/>
    <path d="M0 0Q-5-47 3-75" fill="none" stroke="#6fb583" opacity=".6"/></g>`);
  return svg(`<rect width="310" height="176" fill="#172e40"/>
    <circle cx="219" cy="58" r="81" fill="#397576" opacity=".26"/><circle cx="219" cy="58" r="56" fill="#52958a" opacity=".25"/>
    <circle cx="219" cy="58" r="39" fill="#78b494" opacity=".2"/>${pontos}
    <path d="M0 87Q145 15 221 92L310 53V176H0" fill="#23515b"/>
    <path d="M0 94Q95 54 173 100T310 67V176H0" fill="#173d45"/>
    <path d="M120 150Q225 128 310 85V176H120Z" fill="#0c3036"/>
    ${ramos}
    <path d="M104 132Q194 130 212 64" stroke="#ffed96" stroke-width="1.5" stroke-dasharray="2 6" fill="none"/>
    <g class="j-voa">${glifo(5,218,63,60,23)}</g>
    ${[[134,76],[180,89],[264,58],[279,102],[202,134],[228,106],[168,40],[270,128]].map(([x,y],i)=>brilho(x,y,i%3+1.4)).join('')}`, '0 0 310 176');
}

export function capaNova(k) {
  const capas = {
    lago:()=>unir(3,i=>`<g transform="translate(${44+i*55} ${[70,59,46][i]}) scale(${i===1?1.5:.87})"><ellipse rx="34" ry="18" stroke="#aadcc8" fill="none" opacity=".4"/>${folha}${lotus(i===1?'#ff92ac':'#fac575')}</g>`),
    barco:()=>`<g transform="translate(0 -12) scale(.65)">${paisagem()}</g>`,
    mandala:()=>`<g transform="translate(100 50)">${rosacea(12)}</g>`,
    bolhas:()=>unir(9,i=>`<g transform="translate(${[12,41,63,95,141,166,130,192,39][i]} ${[91,36,82,49,22,65,91,17,6][i]}) scale(${[.6,.9,.43,1.44,.56,.9,.45,.35,.3][i]})">${bolha}</g>`),
    palavras:()=>unir(3,i=>`<g transform="translate(${57+i*43} ${[55,41,55][i]}) rotate(${i*12-12})"><rect x="-19" y="-22" width="38" height="44" rx="7" fill="#ffedbf"/><text y="9" text-anchor="middle" fill="#6b3741" font-size="26" font-weight="800">${'SOL'[i]}</text></g>`),
    luzes:()=>pontos+unir(6,i=>brilho(41+i*24,47+22*Math.cos(i*2),i%2?4:6)),
    estrelas:()=>pontos+'<path d="M24 70 62 33 96 51 139 24 168 65 96 51" stroke="#f6dba9" stroke-width="1.6" fill="none"/>'+[[24,70],[62,33],[96,51],[139,24],[168,65]].map(([x,y])=>glifo(6,x,y,23)).join(''),
    colheita:()=>unir(4,i=>`<g transform="translate(${12+i*43} ${i%2?14:34})">${fruto(i)}</g>`),
    caminho:()=>'<path d="M20 74h26V24h102v22H75v30h47" fill="none" stroke="#a4d7a5" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>'+glifo(1,132,76,31)+glifo(5,25,70,33)
  };
  return svg(capas[k](),'0 0 200 100');
}

function barco({palco,diz,concluir}) {
  let passo=0;
  palco.innerHTML = `<p>Respire como for confortável. Toque quando terminar de soltar o ar para levar o barco à outra margem.</p>
    <div class="j-rio">${svg(paisagem(35),'0 0 310 176')}</div>
    ${botao('soprar','Soltei o ar','acao')}<p class="mini">Sem prender nem forçar. Se sentir tontura ou desconforto, pare e respire naturalmente.</p>`;
  diz('No seu ritmo, uma travessia em 5 sopros.');
  return {jogar() {
    passo++;
    palco.querySelector('.j-barquinho').style.transform = `translate(${35+passo*48}px, ${140+Math.sin(passo*2)*9}px)`;
    if(passo===5) {
      palco.querySelector('button').hidden=true;
      concluir('O barco chegou. Continue respirando no seu ritmo.');
    } else diz(`${passo} de 5. Respire à vontade antes de continuar.`);
  }};
}

// Um toque por casa, inclusive quando o dedo passa por várias sem levantar.
function varrer(grade) {
  let dedo;
  grade.onpointerdown = e => {
    if(!e.isPrimary || e.button!==0) return;
    dedo=e.pointerId;
    grade.setPointerCapture(dedo);
    e.target.closest('button')?.click();
  };
  grade.onpointermove = e => {
    if(e.pointerId!==dedo) return;
    const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('button');
    if(b && grade.contains(b) && b.dataset.estado!=='ok') b.click();
  };
  grade.onlostpointercapture = () => { dedo=undefined; };
}
function bolhas({palco,diz,concluir}) {
  let faltam=16;
  palco.innerHTML='<p>Toque nas bolhas ou deslize o dedo sobre elas para estourar todas.</p>'+tabuleiro(16,4,'Bolhas de sabão');
  const grade=palco.querySelector('.j-grade');
  varrer(grade);
  [...grade.children].forEach((b,i)=>{
    casa(b,posicao(i,4)+', bolha',svg(`<g transform="translate(24 24) scale(${.71+Math.random()*.34})">${bolha}</g>`));
    b.style.setProperty('--tom',sorteio(110)+'deg');
  });
  diz('16 bolhas. Comece por onde quiser.');
  return {jogar(i,a,b) {
    if(b.dataset.estado==='ok') return;
    casa(b,posicao(i,4)+', estourada',svg('<g transform="translate(24 24)">'+unir(10,n=>`<circle r="1.6" cy="18" fill="#dff" transform="rotate(${36*n})"/>`)+'</g>'),'ok');
    if(--faltam) diz(faltam===1?'Só mais uma bolha.':`Faltam ${faltam} bolhas.`);
    else concluir('Todas as bolhas se foram.');
  }};
}
function lago({palco,diz,concluir}) {
  const locais = misturar(serie(9,i=>i)), cores=misturar(['#ff92ac','#efbc52','#eba6de']);
  let n=0;
  palco.innerHTML='<p>Toque no botão de flor que aparecer sobre a água. Veja o lago florescer.</p>'+tabuleiro(9,3,'Lago');
  const casas=palco.querySelectorAll('button');
  function brotar() {
    casas.forEach((b,i)=>{
      if(b.dataset.estado==='ok') return;
      const ativo=i===locais[n];
      casa(b,posicao(i,3)+(ativo?', botão de flor':', folha'),svg(`<g transform="translate(30 35)"><g transform="rotate(${i*73})">${folha}</g>${ativo?'<path fill="#ffb1b5" stroke="#fff4ce" stroke-width="2" d="M0 2Q-16-7 0-27Q16-7 0 2Z"/>':''}</g>`,'0 0 60 60'),ativo?'broto':'');
    });
  }
  brotar();
  diz('Procure o botão cor-de-rosa.');
  return {jogar(i,a,b) {
    if(i!==locais[n]) return diz('Procure a folha com um botão cor-de-rosa.');
    casa(b,posicao(i,3)+', flor aberta',svg(`<g transform="translate(30 36)">${folha}${lotus(cores[n%3])}</g>`,'0 0 60 60'),'ok');
    if(++n===9) return concluir('Nove flores se abriram no lago.');
    brotar();
    diz(`${n} de 9 flores abertas.`);
  }};
}

function estrelas({palco,diz,concluir}) {
  const ordem=misturar(serie(16,i=>i)).slice(0,10);
  let n=0;
  palco.innerHTML='<p>Ligue as estrelas de 1 a 10, na ordem. Se quiser, peça uma pista.</p><div class="j-noite">'+
    svg(pontos+'<polyline stroke="#ffe79b" fill="none" stroke-width="1.1"/>','0 0 100 100')+
    tabuleiro(16,4,'Céu estrelado')+'</div>'+botao('dica','Mostrar a próxima','liga');
  const casas=palco.querySelectorAll('[data-casa]');
  casas.forEach((b,i)=>{
    const x=ordem.indexOf(i);
    if(x<0) { b.disabled=true; b.setAttribute('aria-label','Céu'); return; }
    casa(b,`Estrela ${x+1}`,`<span>${x+1}</span>`);
  });
  diz('Comece pelo número 1.');
  return {jogar(i,a,b) {
    if(a==='dica') {
      casas[ordem[n]].focus();
      casas[ordem[n]].classList.add('j-dica');
      return;
    }
    if(i!==ordem[n]) return diz(`Agora procure o número ${n+1}.`);
    b.classList.remove('j-dica');
    casa(b,`Estrela ${++n}, ligada`,figura(6),'ok');
    palco.querySelector('polyline').setAttribute('points',ordem.slice(0,n).map(x=>`${x%4*25+12.5},${Math.floor(x/4)*25+12.5}`).join(' '));
    if(n===10) {
      palco.querySelector('[data-j=dica]').hidden=true;
      concluir('Uma constelação só sua.');
    } else diz(`Procure o número ${n+1}.`);
  }};
}

function luzes({palco,diz,concluir}) {
  const sinais=misturar([0,1,2,3,4,5,6,7]).slice(0,4);
  const seq=[...misturar([0,1,2,3]),sorteio(4)];
  let fase=2, passo=0, vendo=true;
  palco.innerHTML='<p>Guarde a ordem das figuras. Quando quiser, esconda a fila e repita a sequência.</p><div class="j-fila"></div>'+
    botao('ver','Já memorizei','acao')+tabuleiro(4,2,'Figuras');
  const casas=palco.querySelectorAll('[data-casa]'), fila=palco.querySelector('.j-fila'), ver=palco.querySelector('[data-j=ver]');
  function mostrar() {
    fila.innerHTML=seq.slice(0,fase).map((v,i)=>vendo||i<passo?`<span aria-label="${figuras[sinais[v]]}" role="img">${figura(sinais[v])}</span>`:'<span>·</span>').join('');
    ver.textContent=vendo?'Já memorizei':'Espiar de novo';
    ver.className=vendo?'acao':'segunda';
    casas.forEach((b,i)=>{
      casa(b,figuras[sinais[i]],figura(sinais[i]));
      b.disabled=vendo;
    });
    diz(`Rodada ${fase-1} de 4. `+(vendo?'Observe da esquerda para a direita.':`Escolha a figura ${passo+1} de ${fase}.`));
  }
  mostrar();
  return {jogar(i,a) {
    if(a==='ver') { vendo=!vendo; mostrar(); return; }
    if(i!==seq[passo]) return diz('Experimente outra figura ou espie a fila.');
    if(++passo===fase) {
      if(fase===5) {
        mostrar();
        ver.hidden=true;
        return concluir('Você lembrou a sequência inteira!');
      }
      ++fase; passo=0; vendo=true;
      ver.focus({preventScroll:true});
    }
    mostrar();
  }};
}

const banco = [
  ['BRISA','Um vento leve'],['NUVEM','Às vezes traz chuva'],['FOLHA','Nasce no galho'],['CHUVA','Cai do céu em gotas'],
  ['PRAIA','Onde a onda encontra a areia'],['TRILHA','Caminho na mata'],['PEDRA','A correnteza a deixa lisa'],
  ['JARDIM','Lugar de cultivar flores'],['CONCHA','Uma casinha que o mar deixa na areia'],['SOMBRA','Refúgio do sol debaixo da árvore'],
  ['ORVALHO','Gotinhas nas plantas pela manhã'],['SEMENTE','Dela nasce uma planta'],['LAGOA','Um espelho de água'],
  ['CANTO','A música do sabiá'],['PINHEIRO','Árvore que dá pinhas'],['NINHO','Casa de passarinho'],
  ['ABELHA','Faz mel'],['AREIA','Forma as dunas'],['SERRA','Uma cadeia de montanhas'],['MARÉ','Sobe e desce com a Lua']
];
function palavras({palco,diz,concluir}) {
  const desafios=misturar(banco);
  let rodada=0, alvo, letras, n;
  palco.innerHTML='<p>Use a pista e toque nas letras na ordem da palavra.</p><p class="j-pista"></p><div class="j-letras"></div>'+tabuleiro(8,4,'Letras')+botao('dica','Completar uma letra','liga');
  const casas=palco.querySelectorAll('[data-casa]');
  function mostrar() {
    palco.querySelector('.j-letras').textContent=alvo.slice(0,n)+'_'.repeat(alvo.length-n);
  }
  function abrir() {
    const [palavra,pista]=desafios[rodada];
    alvo=palavra; n=0;
    letras=misturar([...alvo]);
    if(letras.join('')===alvo) letras.push(letras.shift());
    palco.querySelector('.j-pista').textContent=pista;
    casas.forEach((b,i)=>{
      b.hidden=i>=letras.length;
      if(!b.hidden) casa(b,letras[i],letras[i]);
      else b.setAttribute('aria-label','Vazio');
    });
    mostrar();
    diz(`Palavra ${rodada+1} de 3 · ${alvo.length} letras.`);
  }
  abrir();
  return {jogar(i,a) {
    if(a==='dica') i=letras.indexOf(alvo[n]);
    if(!letras[i]) return;
    if(letras[i]!==alvo[n]) return diz('Experimente outra letra ou peça uma pista.');
    casa(casas[i],letras[i]+', usada',letras[i],'ok');
    letras[i]=null;
    ++n;
    mostrar();
    if(n<alvo.length) return diz(alvo.slice(0,n).split('').join(', '));
    const pronta=alvo;
    if(++rodada===3) {
      palco.querySelector('[data-j=dica]').hidden=true;
      return concluir('Você montou '+desafios.slice(0,3).map(([p])=>p).join(' · ')+'.');
    }
    abrir();
    diz(`${pronta}! Agora a palavra ${rodada+1} de 3.`);
  }};
}

const vizinhos=(i,n)=>[i-n,i+n,...(i%n?[i-1]:[]),...(i%n<n-1?[i+1]:[])].filter(x=>x>=0&&x<n*n);
function colheita({palco,diz,concluir}) {
  let campo=misturar(serie(16,i=>i%4)), cesto=0;
  palco.innerHTML='<p>Toque em frutos iguais que se encostam pelos lados. Colha o grupo e veja os outros caírem.</p>'+tabuleiro(16,4,'Pomar');
  const casas=palco.querySelectorAll('[data-casa]');
  function grupo(i) {
    const juntos=new Set([i]);
    for(const k of juntos) for(const j of vizinhos(k,4)) if(campo[j]===campo[i]) juntos.add(j);
    return juntos;
  }
  function mostrar() {
    // Se os frutos ficaram isolados, reúna um par antes do próximo toque.
    if(!campo.some((x,i)=>x!=null && grupo(i).size>1)) {
      const restos=campo.filter(x=>x!=null).sort();
      campo=[...Array(16-restos.length).fill(null),...restos];
      for(let i=1;i<restos.length;i++) if(restos[i]===restos[i-1]) {
        const par=restos.splice(i-1,2);
        campo=[...Array(14-restos.length).fill(null),...restos,...par];
        break;
      }
    }
    casas.forEach((b,i)=>{
      const x=campo[i];
      if(x==null) casa(b,posicao(i,4)+', vazio','','vazio');
      else casa(b,posicao(i,4)+', '+frutas[x],svg(fruto(x)));
    });
    diz(`${cesto} de 16 no cesto. `+(new Set(campo.filter(x=>x!=null)).size===16-cesto?'Toque nos últimos frutos, um por vez.':'Escolha um grupo.'));
  }
  mostrar();
  return {jogar(i) {
    if(campo[i]==null) return;
    const g=grupo(i);
    if(g.size===1 && new Set(campo.filter(x=>x!=null)).size<16-cesto) return diz('Procure dois ou mais frutos iguais lado a lado ou um sobre o outro.');
    g.forEach(k=>campo[k]=null);
    cesto+=g.size;
    for(let x=0;x<4;x++){
      const coluna=campo.filter((v,k)=>k%4===x && v!=null);
      for(let y=3;y>=0;y--) campo[x+4*y]=coluna.pop()??null;
    }
    mostrar();
    if(cesto===16) concluir('Cesto cheio! Você colheu todos os frutos.');
  }};
}

// Uma árvore geradora mantém todas as casas acessíveis. A dica segue o menor caminho.
function caminho({palco,diz,concluir}) {
  const mapa=serie(16,()=>new Set()), pilha=[0], vistos=new Set([0]);
  while(pilha.length) {
    const a=pilha.at(-1), b=misturar(vizinhos(a,4)).find(x=>!vistos.has(x));
    if(b==null) {pilha.pop(); continue;}
    mapa[a].add(b); mapa[b].add(a); pilha.push(b); vistos.add(b);
  }
  const prox={15:null}, fila=[15];
  for(const i of fila) for(const x of mapa[i]) if(!(x in prox)) {prox[x]=i;fila.push(x);}
  let onde=0;
  const passos=[0];
  palco.innerHTML='<p>Leve a borboleta até a flor. Toque numa casa vizinha, sem atravessar as cercas.</p>'+tabuleiro(16,4,'Clareira')+botao('dica','Dar um passo','liga');
  const casas=palco.querySelectorAll('[data-casa]');
  function mostrar() {
    casas.forEach((b,i)=>{
      b.style.borderWidth=[-4,1,4,-1].map(d=>mapa[i].has(i+d)?'0':'2px').join(' ');
      const livre=mapa[onde].has(i);
      casa(b,posicao(i,4)+(onde===i?', borboleta':i===15?', flor':'')+(livre?', acessível daqui':''),
        onde===i?figura(5):i===15?figura(2):livre?'•':'',passos.includes(i)?'rastro':livre?'livre':'');
    });
    diz('Saídas para '+[...mapa[onde]].map(x=>({'1':'direita','-1':'esquerda','4':'baixo','-4':'cima'})[x-onde]).join(' e ')+'.');
  }
  mostrar();
  return {jogar(i,a) {
    if(a==='dica') i=prox[onde];
    if(!mapa[onde].has(i)) return diz('Tente uma casa vizinha com passagem livre.');
    onde=i;
    if(passos.includes(i)) passos.pop(); else passos.push(i);
    mostrar();
    if(onde===15) {
      palco.querySelector('[data-j=dica]').hidden=true;
      concluir('A borboleta chegou à clareira.');
    }
  }};
}

function mandala({palco,diz,concluir}) {
  const cores=[['Pêssego','#ffac8c'],['Ouro','#ffdf85'],['Água','#83e8cf'],['Lilás','#ddbcff'],['Creme','#fff5cf']];
  const n=[6,8,10][sorteio(3)];
  palco.innerHTML=`<p>Deslize ou toque para desenhar em espelho. Também dá para criar com o botão de pétala.</p>
    <div class="j-tinta" role="group" aria-label="Cor do traço">${cores.map(([nome,cor],i)=>`<button aria-label="${nome}" data-j="cor" style="--cor:${cor}" aria-pressed="${i===0}"></button>`).join('')}</div>
    <div class="j-papel">${svg('<g opacity=".14">'+rosacea(n)+'</g><g class="j-tinta-svg" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="1.5"></g>','-50 -50 100 100')}</div>
    <div class="j-linha">${botao('petala','Criar pétala','liga')}${botao('desfazer','Desfazer','liga')}</div>${botao('pronta','Concluir desenho','acao')}`;
  const tela=palco.querySelector('svg'), tinta=palco.querySelector('.j-tinta-svg'), pinceis=[...palco.querySelectorAll('[data-j=cor]')];
  let dedo, linha, cor=0, ultimo;
  function contar() {
    const qtd=tinta.childElementCount;
    palco.querySelector('[data-j=desfazer]').disabled=palco.querySelector('[data-j=pronta]').disabled=!qtd;
    diz(qtd?`${qtd} de 32 traços. Termine quando quiser.`:'Escolha uma cor e comece.');
  }
  function iniciar(d) {
    if(tinta.childElementCount>=32) return false;
    tinta.insertAdjacentHTML('beforeend',`<g stroke="${cores[cor][1]}">${unir(n,i=>`<g transform="rotate(${360*i/n})"><path d="${d}"/><path transform="scale(-1 1)" d="${d}"/></g>`)}</g>`);
    contar();
    return true;
  }
  const ponto=e=>{
    const r=tela.getBoundingClientRect();
    return [e.clientX-r.left,e.clientY-r.top].map(x=>Math.round((x/r.width*100-50)*10)/10);
  };
  tela.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0) return;
    ultimo=ponto(e);
    linha='M'+ultimo+'l0 0';
    if(!iniciar(linha)) return;
    dedo=e.pointerId;
    tela.setPointerCapture(dedo);
  };
  tela.onpointermove=e=>{
    if(e.pointerId!==dedo) return;
    const p=ponto(e);
    if(Math.hypot(p[0]-ultimo[0],p[1]-ultimo[1])<.85 || linha.length>4000) return;
    ultimo=p;
    linha+='L'+p;
    for(const path of tinta.lastChild.children) for(const copia of path.children) copia.setAttribute('d',linha);
  };
  tela.onlostpointercapture=()=>{dedo=undefined;};
  contar();
  return {jogar(i,a,b) {
    if(a==='cor') {
      cor=pinceis.indexOf(b);
      pinceis.forEach(p=>p.setAttribute('aria-pressed',p===b));
    } else if(a==='pronta') {
      tela.onpointerdown=tela.onpointermove=null;
      palco.querySelectorAll('.j-linha,.j-tinta,button').forEach(x=>x.hidden=true);
      concluir('Sua mandala ficou pronta.');
    } else if(dedo==null && a==='desfazer') {
      tinta.lastChild?.remove();
      contar();
    } else if(dedo==null && a==='petala') {
      const r=14+sorteio(32),x=3+sorteio(13);
      iniciar(`M0 -${sorteio(12)} Q${x} -${r/2} 0 -${r}`);
    }
  }};
}
