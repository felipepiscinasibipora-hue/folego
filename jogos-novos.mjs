import { serie, figuras, sorteio, misturar, svg, figura, glifo, botao, posicao, tabuleiro, casa, animar, faiscas, percorrer } from './jogos-base.mjs';

import { orla } from "./mata.mjs";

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
const folha = '<ellipse rx="23" ry="14" cy="3" fill="#052a3e" opacity=".38"/><path d="M-21 0a21 14 0 1 0 4-8L0 0Z" fill="#58ac81" stroke="#98d9a5"/><path d="M0 0L-17-8Q-8-17 9-12L18-6Z" fill="#9bd48e"/><path d="M-17 6 0 0l17 4M0 0l13-9M0 0l-5 11M-2-9 0 0l11 10M-6 2l-9 7M7-5l8-1" fill="none" stroke="#2b775e" stroke-width=".85"/><circle cx="10" cy="6" r="1.3" fill="#d4f5bb"/>';
function lotus(cor='#ffab9e') {
  return `<ellipse rx="19" ry="4" fill="#143c45" opacity=".4"/><g stroke="#fff4c5" stroke-width=".55">${unir(9,i=>`<g transform="rotate(${[0,-22,22,-42,42,-61,61,-79,79][i]}) scale(${1-i*.032})"><path fill="${i%3?'#ffe9c5':cor}" d="M0 2Q-13-8 0-25Q13-8 0 2Z"/><path fill="${cor}" stroke="none" d="M0-2Q-7-10 0-22Q2-17 0-2Z"/></g>`)}<ellipse rx="8" ry="3.5" fill="#ffba51"/><path fill="${cor}" d="M0 4Q-12 4-15-6Q-2-5 0 4Q2-5 15-6Q12 4 0 4"/></g>`;
}
const barquinho = '<path d="M-23-11H23L12 1H-11Z" fill="#fff6d9"/><path d="M-13-10 1-26 14-10Z" fill="#ffffea"/><path d="M1-26 1-10H14Z" fill="#f6c480"/><path d="M-23-11H23L0-5Z" fill="#934443"/><path d="M-23-11 12 1H-11Z" fill="#ec8057"/><path d="M-22-11 0-5 22-11 11 1H-10Z" fill="#ffc698"/><path d="M0-5 11 1H-10L-22-11Z" fill="#ee795c"/><path stroke="#fff5de" stroke-width="1" fill="none" d="M-22-11 0-5 21-11M-14-4L-10-.5H3"/><path d="M-9 4h24l-13 5-9-2" fill="#ffbb7b" opacity=".5"/>';
const brilho = (x,y,r) => `<g transform="translate(${x} ${y})"><circle r="${r*2.5}" fill="#ffe581" opacity=".11"/><circle r="${r*1.45}" fill="#fff5a2" opacity=".23"/><circle r="${r}" fill="#fff9b9"/></g>`;
const pontos = unir(27,i=>brilho((i*73)%200,(i*47)%100, .5+i%3*.45));
const bolha = `<circle r="21" fill="#96ecfa" fill-opacity=".13" stroke="#ccfff3" stroke-width=".85"/>
  <path d="M-18 5A18 18 0 0 1 15-10Q-7-14-18 5" fill="#e7f9ff" opacity=".28"/>
  <path d="M-14 8Q3 19 17-1Q12 16-5 17Z" fill="#ddb9fc" opacity=".3"/>
  <path d="M-9 12Q4 18 10 11M-8-18Q-4-20 2-19" stroke="#fff6ce" stroke-width="1.3" fill="none"/>
  <circle r="18.8" fill="none" stroke="white" opacity=".17" stroke-width="3"/>
  <g fill="none" stroke-linecap="round"><path d="M-16-5Q-14-14-5-16" stroke="white" stroke-width="3.2"/>
  <path d="M-14 13Q2 27 17 8" stroke="#ffb5e1" stroke-width="2.6"/><path d="M17 9Q23-7 12-14" stroke="#ffeaaa" stroke-width="1.6"/>
  <path d="M-19 5Q-16 17 0 19" stroke="#86c0ff" stroke-width="2"/></g><circle cx="9" cy="-12" r="2" fill="#fff"/>`;
function peixe(x,y,r,t) {
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${t})">
    <path d="M-18 0Q-24-10-33-9L-30 0-35 10Q-25 9-18 0" fill="#ffb974"/>
    <path d="M-15-5Q-9-16 6-13L4-6M-8 6L3 13V5" fill="#ff8666"/>
    <path d="M-21 0Q3-21 19 0Q3 19-21 0" fill="#ff9752"/>
    <path d="M6-8Q0-3 6 8M-6-7Q-11-1-6 6" stroke-width="4" stroke="#fff3be" fill="none"/>
    <circle cx="11" cy="-1" r="2" fill="#103243"/></g>`;
}
function agua(viva) {
  const cardume=viva ? peixe(59,71,-12,.94)+peixe(115,110,-5,.69)+peixe(48,140,15,.63):peixe(112,51,156,.8)+peixe(75,132,-19,1.1);
  return svg(`<path fill="#e2ffff" opacity=".065" d="M0 0h37L0 131ZM60 0h16L0 190v-14ZM93 0h77L48 200H9ZM185 0h15v24L82 200H68Z"/>
    ${unir(34,i=>`<circle cx="${i*79%200}" cy="${i*37%200}" r="${.5+i%4*.46}" fill="none" stroke="#a4eeef" opacity=".39" stroke-width=".65"/>`)}
    <g class="j-cardume">${cardume}</g>${orla(200,200,1)}`,'0 0 200 200');
}
const frutas = ['amora','laranja','pera','cereja'];
const fruto = i => [
  unir(6,k=>`<g transform="translate(${[16,24,32,20,28,24][k]} ${[18,16,18,27,27,35][k]})"><circle r="7.6" fill="#865298" stroke="#603673"/><circle cy="-1.5" r="6" fill="${k%2?'#ba91d6':'#d8b2ee'}"/><circle cx="-2" cy="-4" r="1.5" fill="#ffdfa6"/></g>`),
  '<circle cx="24" cy="26" r="17" fill="#e57931"/><circle cx="23" cy="24" r="15.6" fill="#ffb13a"/><path d="M11 26Q14 17 20 16" stroke="#ffedac" stroke-linecap="round" stroke-width="3" fill="none"/><path d="M20 10q2 7 9 2" fill="#bd6c2a"/><path d="M30 30l2-3m-4 7 2-2m-5-1 1-2" stroke-width="2" stroke="#f99235"/>',
  '<path d="M17 16C19 5 29 5 31 16S42 27 38 36S9 46 10 32Q10 26 17 16" fill="#a6c352"/><path d="M17 16C20 5 28 8 29 17S38 27 34 34S11 42 10 32Q10 26 17 16" fill="#e3e778"/><path d="M15 29 21 17" stroke="#fffab8" stroke-width="3" stroke-linecap="round"/>',
  '<path d="M14 30Q19 22 24 8Q33 20 34 31" stroke="#bcda86" stroke-width="2" fill="none"/>'+unir(2,j=>`<g transform="translate(${14+18*j} ${30+3*j})"><circle r="11" fill="#ba3445"/><circle cy="-2" r="9" fill="${j?'#f45157':'#ff7565'}"/><path d="M-7-1Q-6-6-3-6" stroke="#ffe7b7" stroke-linecap="round" stroke-width="3" fill="none"/></g>`)
][i]+'<path d="M24 11Q24 0 39 3Q34 12 24 11" fill="#78cd92"/><path d="M24 11 36 5" stroke="#2c8856" stroke-width="1.5"/>';

function paisagem(x=155) {
  const pinhos = (n,base,cor) => `<g fill="${cor}">${unir(n,i=>{
    const h=11+(i*13)%17, a=i*310/n;
    return `<path transform="translate(${a} ${base+5*Math.sin(i*.35)}) scale(${h/24})" d="M0-24 5-12H3L8-4H5L10 4H-10L-5-4H-8L-3-12H-5Z"/>`;
  })}</g>`;
  return `<circle cx="217" cy="48" r="46" fill="#ffd085" opacity=".25"/><circle cx="217" cy="48" r="31" fill="#ffecad"/>
  <path d="M0 37Q53 15 91 51T173 40Q202 33 216 57T255 53L310 32V98H0" fill="#ab657e"/>
  <path d="M0 53Q55 30 95 55T181 58T243 62Q259 69 310 35V99H0" fill="#5f5477"/>
  <path fill="#ffcd89" opacity=".25" d="M0 59Q62 40 119 74L194 16L143 74L225 31L196 79H0Z"/>
  <path d="M0 50Q60 79 138 78T264 65L310 44V99H0" fill="#3e5071"/>
  ${pinhos(44,94,'#284463')}<path fill="#284463" d="M0 87Q146 93 310 84V110H0Z"/>
  <path fill="#24506a" d="M0 92H310V190H0Z"/>
  <path fill="#84c6cb" opacity=".29" d="M0 92H310V104Q144 94 0 133Z"/>
  <path fill="#ffc583" opacity=".23" d="M209 92h18l-5 8 7 1-16 4 10 2-17 9 31 3-15 3-23 2 14-4-12-1 14-5-10-4 5-3-8-3 10-5Z"/>
  ${unir(24,i=>`<path d="M${(i*73)%309} ${98+i*3}h${4+(i%7)*3}" stroke="#bff1ec" opacity=".28" stroke-width=".8"/>`)}
  <g class="j-reflexos">${unir(28,i=>`<path stroke="${i%2?'#98d4c4':'#ffdba3'}" opacity=".5" stroke-linecap="round" stroke-width="${i%3+1}" d="M${i%2?i*73%310:194+i*7%28} ${96+i*3}h${i%2?19:43-i}"/>`)}
  </g><path d="M248 133h62v7h-62zM253 138v12h3v-12m30 0v12h4v-12" fill="#593c44"/>
  <path fill="#152f42" d="M0 70 42 89 97 100 19 112 59 117 0 124ZM310 70 257 94 279 100 250 107 310 115Z"/>
  <path d="M292 132v-37" stroke="#fff1b6" stroke-width="2"/><path d="M291 95l-20 7 20 8Z" fill="#ff755b" stroke="#ffdf85"/>
  <path fill="none" stroke="#422f4b" stroke-width="1.6" d="M112 25q5-2 9 4 4-7 10-6m9 16q4-3 7 2 4-6 8-5"/>
  <g class="j-barquinho" style="transform:translate(${x}px,140px)"><g class="j-vela"><ellipse rx="23" ry="3" opacity=".44" fill="#92d6d6"/><path d="M-45 2h18m-5 5h24m-48 1h12" stroke="#b3f6fd" stroke-width="1.8" opacity=".6"/>${barquinho}</g></g>
  <g transform="translate(0 13)">${orla(310,190,1)}</g>`;
}

const rosacea = (n=8) => unir(n,i=>`<path transform="rotate(${i*360/n})" d="M0 0Q-26-19 0-45Q26-19 0 0M0-7Q-12-19 0-32Q12-19 0-7" stroke="${i%2?'#ffe29c':'#ffaca5'}" fill="none" stroke-width="1.6"/>`);
export function capaNova(k) {
  const capas = {
    lago:()=>unir(3,i=>`<g transform="translate(${44+i*55} ${[70,59,46][i]}) scale(${i===1?1.5:.87})"><ellipse rx="34" ry="18" stroke="#aadcc8" fill="none" opacity=".4"/>${folha}${lotus(i===1?'#ff92ac':'#fac575')}</g>`),
    barco:()=>`<g transform="translate(0 -12) scale(.65)">${paisagem()}</g>`,
    mandala:()=>`<g transform="translate(100 50)">${rosacea(12)}</g>`,
    bolhas:()=>unir(9,i=>`<g transform="translate(${[12,41,63,95,141,166,130,192,39][i]} ${[91,36,82,49,22,65,91,17,6][i]}) scale(${[.6,.9,.43,1.44,.56,.9,.45,.35,.3][i]})">${bolha}</g>`),
    palavras:()=>unir(3,i=>`<g transform="translate(${57+i*43} ${[55,41,55][i]}) rotate(${i*12-12})"><rect x="-19" y="-22" width="38" height="44" rx="7" fill="#ffedbf"/><text y="9" text-anchor="middle" fill="#6b3741" font-size="26" font-weight="800">${'SOL'[i]}</text></g>`),
    luzes:()=>pontos+unir(5,i=>`<g transform="translate(${35+i*32} ${40+18*Math.cos(i*2)}) rotate(${i%2?25:-18})"><path d="M0-3Q-20-21-16-7Q-13-3 0-3Q20-21 16-7Q13-3 0-3" fill="#b4e3be" opacity=".7"/><ellipse cy="-5" rx="4" ry="7" fill="#122b39"/>${brilho(0,2,5)}</g>`),
    estrelas:()=>pontos+'<path d="M24 70 62 33 96 51 139 24 168 65 96 51" stroke="#f6dba9" stroke-width="1.6" fill="none"/>'+[[24,70],[62,33],[96,51],[139,24],[168,65]].map(([x,y])=>glifo(6,x,y,23)).join(''),
    colheita:()=>unir(4,i=>`<g transform="translate(${12+i*43} ${i%2?14:34})">${fruto(i)}</g>`),
    caminho:()=>'<path d="M20 74h26V24h102v22H75v30h47" fill="none" stroke="#a4d7a5" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>'+glifo(1,132,76,31)+glifo(5,25,70,33)
  };
  const moldura=['luzes','colheita','caminho','lago','palavras','bolhas','mandala'].includes(k)?orla(200,110,['bolhas','lago'].includes(k)?1:['mandala','palavras'].includes(k)?2:0):'';
  return svg(moldura+capas[k](),'0 0 200 100');
}

function barco({palco,diz,concluir,progresso}) {
  let passo=0;
  palco.innerHTML = `<p>Leve o barco até a bandeira. A cada vez que soltar o ar, dê um toque.</p>
    <div class="j-rio">${svg(paisagem(35),'0 0 310 176')}</div>
    ${botao('soprar','Soltei o ar','acao')}<p class="mini">Respire sem prender nem forçar. Se sentir tontura ou desconforto, pare e respire naturalmente.</p>`;
  const barco=palco.querySelector('.j-barquinho');
  progresso(0,5);
  diz('Cinco sopros, no seu ritmo.');
  return {jogar() {
    passo++;
    progresso(passo,5);
    barco.style.transform=`translate(${35+passo*43}px, ${145+Math.sin(passo*1.3)*10}px)`;
    if(animar()) palco.querySelector('.j-reflexos').animate([{transform:'translateX(-6px)',opacity:.55},{transform:'translateX(0)',opacity:1}],{duration:1100});
    if(passo===5) {
      palco.querySelector('button').hidden=true;
      concluir('O barco chegou. Continue respirando no seu ritmo.');
    } else diz(`${passo} de 5. Respire à vontade antes de continuar.`);
  }};
}

function bolhas({palco,diz,concluir,progresso,nivel}) {
  const n=nivel+3, total=n*n;
  let faltam=total;
  palco.innerHTML='<p>Toque ou deslize o dedo para estourar as bolhas e revelar o fundo do mar.</p><div class="j-oceano">'+agua(true)+tabuleiro(total,n,'Bolhas de sabão')+'</div>';
  const grade=palco.querySelector('.j-grade');
  percorrer(grade,b=>{if(b.dataset.estado!=='ok') b.click();});
  [...grade.children].forEach((b,i)=>{
    casa(b,posicao(i,n)+', bolha',svg(`<g transform="translate(24 24) scale(${.72+Math.random()*.32})">${bolha}</g>`));
    b.style.setProperty('--tom',sorteio(110)+'deg');
    b.style.setProperty('--ritmo',(-sorteio(40)/10)+'s');
  });
  progresso(0,total);
  diz(`${total} bolhas. Comece por onde quiser.`);
  return {jogar(i,a,b) {
    if(b.dataset.estado==='ok') return;
    faiscas(b,'#9cfaff',6);
    casa(b,posicao(i,n)+', estourada',svg('<g transform="translate(24 24)">'+unir(10,n=>`<circle r="1.6" cy="18" fill="#dff" transform="rotate(${36*n})"/>`)+'</g>'),'ok');
    faltam--;
    progresso(total-faltam,total);
    palco.querySelector('.j-cardume').style.opacity=.25+.75*(1-faltam/total);
    if(faltam) diz(faltam===1?'Só mais uma bolha.':`Faltam ${faltam} bolhas.`);
    else concluir('Caminho livre para os peixes!');
  }};
}
function lago({palco,diz,concluir,progresso}) {
  const locais = misturar(serie(9,i=>i)), cores=misturar(['#ff92ac','#efbc52','#eba6de']);
  let n=0;
  palco.innerHTML='<p>Toque no botão rosa para abrir uma flor. Onde vai nascer a próxima?</p><div class="j-oceano">'+agua(false)+tabuleiro(9,3,'Lago')+'</div>';
  progresso(0,9);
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
    progresso(n+1,9);
    faiscas(b,'#ffb1cb');
    if(++n===9) return concluir('Nove flores se abriram no lago.');
    brotar();
    diz(`${n} de 9 flores abertas.`);
  }};
}

// Pontos em porcentagens. A figura se fecha quando a última estrela acende.
const desenhos = [
  ['uma casa',[[12,42],[30,26],[50,11],[70,26],[88,42],[88,65],[88,87],[50,87],[12,87],[12,65]]],
  ['um peixe',[[10,50],[29,30],[50,27],[69,41],[88,23],[88,50],[88,77],[69,59],[50,73],[29,70]]],
  ['um coração',[[50,32],[32,14],[12,23],[11,48],[30,68],[50,87],[70,68],[89,48],[88,23],[68,14]]],
  ['um barco',[[11,63],[36,63],[36,12],[56,28],[78,47],[57,47],[57,63],[89,63],[71,85],[29,85]]],
  ['uma folha',[[10,88],[12,65],[22,43],[39,26],[63,14],[89,11],[86,37],[74,61],[57,78],[35,88]]],
  ['uma estrela',[[50,10],[62,37],[90,39],[69,58],[75,87],[50,72],[25,87],[31,58],[10,39],[38,37]]]
];
function estrelas({palco,diz,concluir,progresso}) {
  const [nome,modelo]=desenhos[sorteio(desenhos.length)], espelho=sorteio(2);
  const pontosDoCeu=modelo.map(([x,y])=>[espelho?100-x:x,y]);
  const ordem=misturar(serie(10,i=>i));
  let n=0;
  palco.innerHTML='<p>Toque ou passe o dedo pelos números de 1 a 10. Que desenho vai aparecer?</p><div class="j-noite">'+
    svg(pontos+'<polyline stroke="#ffe79b" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.2"/>','0 0 100 100')+
    tabuleiro(10,5,'Céu estrelado')+'</div>'+botao('dica','Mostrar a próxima','liga');
  const casas=palco.querySelectorAll('[data-casa]');
  casas.forEach((b,i)=>{
    const x=ordem.indexOf(i);
    const [px,py]=pontosDoCeu[x];
    b.style.left=px+'%';
    b.style.top=py+'%';
    casa(b,`Estrela ${x+1}`,`<span>${x+1}</span>`);
  });
  percorrer(palco.querySelector('.j-grade'),b=>{if(+b.dataset.casa===ordem[n]) b.click();});
  progresso(0,10);
  diz('Comece pelo número 1.');
  return {jogar(i,a,b) {
    if(a==='dica') {
      casas[ordem[n]].focus();
      casas[ordem[n]].classList.add('j-dica');
      return;
    }
    if(i!==ordem[n]) return diz(`Agora procure o número ${n+1}.`);
    b.classList.remove('j-dica');
    faiscas(b);
    casa(b,`Estrela ${++n}, ligada`,figura(6),'ok');
    progresso(n,10);
    const rota=pontosDoCeu.slice(0,n);
    if(n===10) rota.push(pontosDoCeu[0]);
    palco.querySelector('polyline').setAttribute('points',rota.map(p=>p.join(',')).join(' '));
    if(n===10) {
      palco.querySelector('[data-j=dica]').hidden=true;
      concluir(`Você desenhou ${nome} no céu.`);
    } else diz(`Procure o número ${n+1}.`);
  }};
}

function luzes({palco,diz,concluir,progresso}) {
  const sinais=misturar([0,1,2,3,4,5,6,7]).slice(0,4);
  const seq=[sorteio(4)];
  while(seq.length<5) seq.push((seq.at(-1)+1+sorteio(3))%4);
  let fase=2, passo=0, vendo=true;
  palco.innerHTML='<p>Memorize a fila da esquerda para a direita. Esconda as figuras e repita a sequência.</p><div class="j-fila"></div>'+
    botao('ver','Já memorizei','acao')+tabuleiro(4,2,'Figuras');
  const casas=palco.querySelectorAll('[data-casa]'), fila=palco.querySelector('.j-fila'), ver=palco.querySelector('[data-j=ver]');
  function mostrar() {
    progresso(fase-2+passo/fase,4);
    fila.innerHTML=seq.slice(0,fase).map((v,i)=>vendo||i<passo?`<span aria-label="${figuras[sinais[v]]}" role="img">${figura(sinais[v])}</span>`:'<span>·</span>').join('');
    if(vendo && animar()) [...fila.children].forEach((x,i)=>x.animate([{transform:'scale(1)'},{transform:'scale(1.13)',background:'#4d8063'},{transform:'scale(1)'}],{duration:520,delay:i*420+180}));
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
    faiscas(casas[i],'#ffef93');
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
function palavras({palco,diz,concluir,progresso}) {
  const desafios=misturar(banco);
  let rodada=0, alvo, letras, n;
  palco.innerHTML='<p>Descubra a palavra tocando nas letras.</p><p class="j-pista"></p><div class="j-letras"></div>'+tabuleiro(8,4,'Letras')+'<div class="j-linha">'+botao('misturar','Misturar','liga')+botao('dica','Dar uma letra','liga')+'</div>';
  function montarLetras(){
    casas.forEach((b,i)=>{
      b.hidden=i>=letras.length;
      if(!b.hidden) casa(b,letras[i]??'Letra usada',letras[i]??'',letras[i]?'':'ok');
    });
  }
  const casas=palco.querySelectorAll('[data-casa]');
  function mostrar() {
    progresso(rodada+n/alvo.length,3);
    palco.querySelector('.j-letras').innerHTML=[...alvo].map((c,i)=>`<span class="${i===n?'atual':''}">${i<n?c:''}</span>`).join('');
  }
  function abrir() {
    const [palavra,pista]=desafios[rodada];
    alvo=palavra; n=0;
    letras=misturar([...alvo]);
    if(letras.join('')===alvo) letras.push(letras.shift());
    palco.querySelector('.j-pista').textContent=pista;
    montarLetras();
    mostrar();
    diz(`Palavra ${rodada+1} de 3 · ${alvo.length} letras.`);
  }
  abrir();
  return {jogar(i,a) {
    if(a==='misturar') {
      letras=misturar(letras.filter(Boolean)).concat(letras.filter(x=>!x));
      montarLetras();
      return;
    }
    if(a==='dica') i=letras.indexOf(alvo[n]);
    if(!letras[i]) return;
    if(letras[i]!==alvo[n]) return diz('Experimente outra letra ou peça uma pista.');
    faiscas(casas[i]);
    casa(casas[i],letras[i]+', usada','','ok');
    letras[i]=null;
    ++n;
    mostrar();
    if(n<alvo.length) return diz(alvo.slice(0,n).split('').join(', '));
    const pronta=alvo;
    if(++rodada===3) {
      palco.querySelector('.j-linha').hidden=true;
      return concluir('Você montou '+desafios.slice(0,3).map(([p])=>p).join(' · ')+'.');
    }
    abrir();
    diz(`${pronta}! Agora a palavra ${rodada+1} de 3.`);
  }};
}

const vizinhos=(i,n)=>[i-n,i+n,...(i%n?[i-1]:[]),...(i%n<n-1?[i+1]:[])].filter(x=>x>=0&&x<n*n);
function colheita({palco,diz,concluir,progresso,nivel}) {
  const n=nivel+3,total=n*n;
  let campo=misturar(serie(total,i=>i%4)), cesto=0;
  palco.innerHTML='<p>Toque em grupos de frutas iguais, ligadas pelos lados. As de cima caem no lugar.</p>'+tabuleiro(total,n,'Pomar')+botao('dica','Destacar um grupo','liga');
  const casas=palco.querySelectorAll('[data-casa]');
  function grupo(i) {
    const juntos=new Set([i]);
    for(const k of juntos) for(const j of vizinhos(k,n)) if(campo[j]===campo[i]) juntos.add(j);
    return juntos;
  }
  const temPar=()=>campo.some((x,i)=>x!=null && vizinhos(i,n).some(j=>campo[j]===x));
  const soltos=()=>new Set(campo.filter(x=>x!=null)).size===total-cesto;
  function mostrar() {
    let aviso='';
    if(!temPar() && !soltos()) {
      const restos=misturar(campo.filter(x=>x!=null));
      const par=restos.find(x=>restos.indexOf(x)!==restos.lastIndexOf(x));
      restos.splice(restos.indexOf(par),1);
      restos.splice(restos.indexOf(par),1);
      campo=[...Array(cesto).fill(null),...restos,par,par];
      aviso='As frutas mudaram de lugar para formar um par. ';
    }
    casas.forEach((b,i)=>{
      const x=campo[i];
      b.classList.remove('j-dica');
      if(x==null) casa(b,posicao(i,n)+', vazio','','vazio');
      else casa(b,posicao(i,n)+', '+frutas[x],svg(fruto(x)));
    });
    progresso(cesto,total);
    diz(aviso+`${cesto} de ${total} no cesto. `+(soltos()?'Colha as últimas, uma de cada vez.':'Escolha um grupo.'));
  }
  mostrar();
  return {jogar(i,a) {
    if(a==='dica') {
      const melhor=campo.reduce((g,v,k)=>v!=null && grupo(k).size>g.size?grupo(k):g,new Set());
      melhor.forEach(k=>casas[k].classList.add('j-dica'));
      casas[melhor.values().next().value].focus({preventScroll:true});
      return;
    }
    if(campo[i]==null) return;
    const g=grupo(i);
    if(g.size===1 && !soltos()) return diz('Procure duas ou mais frutas iguais lado a lado ou uma sobre a outra.');
    g.forEach(k=>{campo[k]=null;faiscas(casas[k],'#fcbd6c',4);});
    cesto+=g.size;
    const quedas=[];
    for(let x=0;x<n;x++){
      let fim=n-1;
      for(let y=n-1;y>=0;y--) {
        const k=y*n+x;
        if(campo[k]==null) continue;
        if(fim>y) {
          campo[fim*n+x]=campo[k];campo[k]=null;
          quedas.push([fim*n+x,fim-y]);
        }
        fim--;
      }
    }
    mostrar();
    if(animar()) for(const [k,d] of quedas) casas[k].querySelector('svg')?.animate([{transform:`translateY(-${d*140}%)`},{transform:'translateY(0)'}],{duration:280,easing:'ease-out'});
    if(cesto===total) {
      palco.querySelector('[data-j=dica]').hidden=true;
      concluir('Cesto cheio! Você colheu todas as frutas.');
    }
  }};
}

// O caminho é único. A busca a partir da saída calcula o próximo passo em qualquer casa.
function caminho({palco,diz,concluir,progresso,nivel}) {
  const n=nivel+3,total=n*n, fim=total-1;
  const mapa=serie(total,()=>new Set()), pilha=[0], vistos=new Set([0]);
  while(pilha.length) {
    const a=pilha.at(-1), b=misturar(vizinhos(a,n)).find(x=>!vistos.has(x));
    if(b==null) {pilha.pop(); continue;}
    mapa[a].add(b); mapa[b].add(a); pilha.push(b); vistos.add(b);
  }
  const prox={[fim]:null}, fila=[fim], distancia={[fim]:0};
  for(const i of fila) for(const x of mapa[i]) if(!(x in prox)) {
    prox[x]=i; distancia[x]=distancia[i]+1; fila.push(x);
  }
  let onde=0, recorde=0;
  const passos=[0];
  palco.innerHTML='<p>Guie a borboleta até a flor. Deslize, toque nas passagens ou use as setas.</p>'+tabuleiro(total,n,'Clareira')+botao('dica','Dar um passo','liga');
  const casas=palco.querySelectorAll('[data-casa]');
  const nomes={1:'direita','-1':'esquerda',[n]:'baixo',[-n]:'cima'};
  function mostrar() {
    casas.forEach((b,i)=>{
      b.style.borderWidth=[-n,1,n,-1].map(d=>mapa[i].has(i+d)?'0':'2px').join(' ');
      const livre=mapa[onde].has(i);
      casa(b,posicao(i,n)+(onde===i?', borboleta':i===fim?', flor':'')+(livre?', acessível daqui':''),
        onde===i?figura(5):i===fim?figura(2):livre?'•':passos.includes(i)?'·':'',passos.includes(i)?'rastro':livre?'livre':'');
    });
    recorde=Math.max(recorde,distancia[0]-distancia[onde]);
    progresso(recorde,distancia[0]);
    diz('Saídas para '+[...mapa[onde]].map(x=>nomes[x-onde]).join(' e ')+'.');
  }
  percorrer(palco.querySelector('.j-grade'),b=>{if(mapa[onde].has(+b.dataset.casa)) b.click();});
  mostrar();
  function jogar(i,a) {
    if(onde===fim) return;
    if(a==='dica') i=prox[onde];
    if(!mapa[onde].has(i)) return diz('Procure um ponto claro ao lado da borboleta.');
    const de=onde;
    onde=i;
    if(passos.includes(i)) passos.pop(); else passos.push(i);
    mostrar();
    if(animar()) casas[i].querySelector('svg').animate([{translate:`${(de%n-i%n)*140}% ${(Math.floor(de/n)-Math.floor(i/n))*140}%`},{translate:'0 0'}],{duration:140});
    if(onde===fim) {
      palco.querySelector('[data-j=dica]').hidden=true;
      concluir('A borboleta chegou à clareira.');
    }
  }
  return {jogar,tecla(e) {
    const d={ArrowUp:-n,ArrowDown:n,ArrowLeft:-1,ArrowRight:1}[e.key];
    if(!d || e.altKey || e.ctrlKey || e.metaKey || onde===fim || !palco.contains(e.target)) return false;
    e.preventDefault();
    jogar(onde+d);
    if(onde!==fim) casas[onde].focus({preventScroll:true});
    return true;
  }};
}

function mandala({palco,diz,concluir}) {
  const cores=[['Pêssego','#ffac8c'],['Ouro','#ffdf85'],['Água','#83e8cf'],['Lilás','#ddbcff'],['Creme','#fff5cf']];
  const n=[6,8,10][sorteio(3)], desfeitos=[];
  let grossura=1.2;
  palco.innerHTML=`<p>Deslize para desenhar em espelho ou crie pétalas com um toque.</p>
    <div class="j-tinta" role="group" aria-label="Cor do traço">${cores.map(([nome,cor],i)=>`<button aria-label="${nome}" data-j="cor" style="--cor:${cor}" aria-pressed="${i===0}"></button>`).join('')}</div>
    <div class="j-papel">${svg('<g opacity=".14">'+rosacea(n)+'</g><g class="j-tinta-svg" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke-width="1.5"></g>','-50 -50 100 100')}</div>
    <div class="j-ferramentas">${botao('petala','+ Pétala','liga')}${botao('traco','Traço fino','liga')}${botao('desfazer','Desfazer','liga')}${botao('refazer','Refazer','liga')}</div>
    ${botao('pronta','Concluir desenho','acao')}<a class="segunda" download="mandala-folego.svg" hidden>Salvar mandala em SVG</a>`;
  const tela=palco.querySelector('svg'), tinta=palco.querySelector('.j-tinta-svg'), pinceis=[...palco.querySelectorAll('[data-j=cor]')];
  let dedo, linha, cor=0, ultimo;
  function contar() {
    const qtd=tinta.childElementCount;
    palco.querySelector('[data-j=desfazer]').disabled=palco.querySelector('[data-j=pronta]').disabled=!qtd;
    palco.querySelector('[data-j=refazer]').disabled=!desfeitos.length;
    palco.querySelector('[data-j=petala]').disabled=qtd>=32;
    diz(qtd?`${qtd} de 32 traços. Termine quando quiser.`:'Escolha uma cor e comece.');
  }
  function iniciar(d) {
    if(tinta.childElementCount>=32) return false;
    desfeitos.length=0;
    tinta.insertAdjacentHTML('beforeend',`<g stroke-width="${grossura}" stroke="${cores[cor][1]}">${unir(n,i=>`<g transform="rotate(${360*i/n})"><path d="${d}"/><path transform="scale(-1 1)" d="${d}"/></g>`)}</g>`);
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
  let arquivo;
  return {limpar(){ if(arquivo) URL.revokeObjectURL(arquivo); },jogar(i,a,b) {
    if(a==='traco') {
      grossura=grossura===1.2?2.6:grossura===2.6 ? .55 : 1.2;
      b.textContent=grossura===1.2?'Traço fino':grossura===2.6?'Grosso':'Delicado';
    } else if(a==='cor') {
      cor=pinceis.indexOf(b);
      pinceis.forEach(p=>p.setAttribute('aria-pressed',p===b));
    } else if(a==='pronta') {
      tela.onpointerdown=tela.onpointermove=null;
      palco.querySelectorAll('.j-ferramentas,.j-tinta,button').forEach(x=>x.hidden=true);
      const link=palco.querySelector('a');
      const arte=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="-50 -50 100 100"><defs><radialGradient id="fundo"><stop stop-color="#523e68"/><stop offset="1" stop-color="#25213d"/></radialGradient><clipPath id="c"><circle r="50"/></clipPath></defs><circle fill="url(#fundo)" r="50"/><g clip-path="url(#c)">${tela.innerHTML}</g></svg>`;
      arquivo=URL.createObjectURL(new Blob([arte],{type:'image/svg+xml'}));
      link.href=arquivo;
      link.hidden=false;
      concluir('Sua mandala ficou pronta.');
    } else if(dedo==null && a==='desfazer') {
      if(tinta.lastChild) desfeitos.push(tinta.removeChild(tinta.lastChild));
      contar();
    } else if(dedo==null && a==='refazer') {
      if(desfeitos.length) tinta.append(desfeitos.pop());
      contar();
    } else if(dedo==null && a==='petala') {
      const r=14+sorteio(32),x=3+sorteio(13);
      iniciar(`M0 -${sorteio(12)} Q${x} -${r/2} 0 -${r}`);
    }
  }};
}

export { banco, bolha, barquinho, folha, lotus };
