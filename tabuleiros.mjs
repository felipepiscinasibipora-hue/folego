import {serie, svg, glifo, figura, figuras, rosa, posicao, casa, tabuleiro, animar, faiscas} from './jogos-base.mjs';
import {bolha, barquinho, folha, lotus} from './jogos-novos.mjs';
import {criarDesafio, desafios, encaixe} from './desafios.mjs';

const tons=['#79d898','#ffc561','#ff826f','#b9a0ff','#62ccf9','#f189cc'];
const simbolos=[0,1,2,5,4,3,6,7];
const nome=x=>figuras[simbolos[x]];
const emblema=x=>figura(simbolos[x]);
const esfera=x=>svg(`<circle cx="24" cy="24" r="21" fill="${tons[x]}" opacity=".52"/><g transform="translate(24 24)">${bolha}</g>${glifo(simbolos[x],24,24,27)}`);
const setaCor=['#89edcc','#ffc485','#acb7ff','#fc9db2','#95daf5'];
const direcoes=['cima','direita','baixo','esquerda'];
const ponta='<path d="M14 26 24 13 34 26M24 13V34"/>';
const capa=corpo=>svg(corpo,'0 0 200 100');
export function capaDesafio(id){
  if(id==='setas') return capa(`<g fill="none" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round">
    <path stroke="#94efcb" d="M36 84V49H95V17M84 28 95 17 106 28"/>
    <path stroke="#ffbc85" d="M64 66H117V42H168M156 30 168 42 156 54"/>
    <path stroke="#a6b5ff" d="M166 72H140V86H75M86 77 75 86 86 95"/>
    <path stroke="#ffacc1" d="M70 17H31M42 7 31 17 42 27"/></g>`);
  if(id==='bolhas') return capa(serie(10,i=>`<g transform="translate(${14+i%5*43} ${i<5?25:72}) scale(.94)"><circle r="21" fill="${tons[[2,3,4,0,1,4,0,0,0,3][i]]}" opacity=".62"/>${bolha}${glifo(simbolos[[2,3,4,0,1,4,0,0,0,3][i]],0,0,25)}</g>`).join(''));
  if(id==='colheita'||id==='sopro'){
    return capa(serie(24,i=>{
      const v=[0,0,0,-1,1,-1,2,0,3,-1,1,1,2,3,3,-1,4,4,2,2,3,-1,4,4][i];
      if(v<0)return '';
      const x=30+i%6*24,y=3+Math.floor(i/6)*24;
      return `<rect x="${x}" y="${y}" width="22" height="22" rx="5" fill="${tons[v]}"/>`+(id==='sopro'?`<text x="${x+11}" y="${y+15}" text-anchor="middle" fill="#123445" font-size="12" font-weight="800">${2**(v+1)}</text>`:glifo(simbolos[v],x+11,y+11,16));
    }).join(''));
  }
}
const vetor=(x,y)=>'M24 24L'+x+' '+y;
function astro(v,acesa,sol){
  return svg(`<path stroke="${acesa?'#ffe9a0':'#91aacf'}" fill="none" stroke-width="3" d="${[[24,0],[48,24],[24,48],[0,24]].map(([x,y],d)=>v&(1<<d)?vetor(x,y):'').join('')}"/>
  <circle cx="24" cy="24" r="9" fill="${acesa?'#97512f':'#273957'}"/>${sol?glifo(1,24,24,34):acesa?glifo(6,24,24,20):'<circle cx="24" cy="24" r="4" fill="#acbfda"/>'}`);
}
function seta(g,i,id){
  if(id==null)return '';
  const {caminho:c,d}=g.setas[id],k=c.indexOf(i);
  const ligar=j=>j==null?'':vetor(24+Math.sign(j%g.n-i%g.n)*25,24+Math.sign(Math.floor(j/g.n)-Math.floor(i/g.n))*25);
  return svg(`<g fill="none" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="${ligar(c[k-1])+ligar(c[k+1])}"/>${k===0?`<g transform="rotate(${90*d} 24 24)">${ponta}</g>`:''}</g>`);
}
const pedra=svg('<path fill="#84989e" stroke="#bee3d7" d="M5 33 10 15 27 8 40 19 44 35 23 40Z"/><path fill="#334963" d="M5 33 18 30 27 8 26 30 40 19 44 35 23 40Z"/><path fill="none" stroke="#a5dedf" d="M4 38Q19 46 44 39"/>');
const barco=svg('<g transform="translate(24 33)">'+barquinho+'</g>');
const flor=svg('<g transform="translate(24 31)">'+folha+lotus()+'</g>');
const folhaSo=svg('<g transform="translate(24 27)">'+folha+'</g>');
const verso=svg(rosa);
const controles={esquerda:'Remar para a esquerda',direita:'Remar para a direita',reto:'Remar em frente',
  oeste:'Mover à esquerda',leste:'Mover à direita',norte:'Mover para cima',sul:'Mover para baixo',
  'm-':'Girar meio à esquerda','m+':'Girar meio à direita','b-':'Girar borda à esquerda','b+':'Girar borda à direita'};

function direcional(k,t){
  const graus={esquerda:-45,reto:0,direita:45,norte:0,sul:180,oeste:-90,leste:90};
  if(k in graus) return svg(`<path transform="rotate(${graus[k]} 24 24)" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" d="M24 40V8M10 22 24 8 38 22"/>`);
  if(['m-','m+','b-','b+'].includes(k)) return t.split(' ')[0]+svg(`<path transform="${k.endsWith('+')?'translate(48 0) scale(-1 1)':''}" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" d="M10 20a15 15 0 1 1 3 15M9 8V21H22"/>`);
  return t;
}
function bandeja(g){
  return g.pecas.map((p,k)=>{
    if(!p) return '<span></span>';
    const largura=1+Math.max(...p.forma.map(([x])=>x)),altura=1+Math.max(...p.forma.map(([,y])=>y));
    const inicio=Math.min(...p.forma.filter(([,y])=>y===0).map(([x])=>x));
    const texto=p.forma.map(([x,y])=>'linha '+(y+1)+' coluna '+(x+1)).join(', ');
    const arte=p.forma.map(([x,y])=>`<rect x="${x*12}" y="${y*12}" width="11" height="11" rx="2.5" fill="${tons[p.cor]}"/>`).join('')+`<circle cx="${inicio*12+5.5}" cy="5.5" r="3" fill="white" stroke="#19383b"/>`;
    return `<button data-j="peca${k}" aria-label="Peça ${k+1}, ${texto}" aria-pressed="${k===g.escolha}">${svg(arte,[(largura*12-48)/2,(altura*12-48)/2,48,48].join(' '))}</button>`;
  }).join('');
}

export function montarDesafio({palco,id,nivel,banco,serra,diz,concluir,progresso,toque,fase}){
  const g=criarDesafio(id,nivel,banco,fase),n=g.n;
  const cena=id==='serra'?serra(g.cena):'';
  palco.innerHTML=`<div class="d-painel"></div><p class="d-regra">${g.regra}</p><div class="d-extra"></div>
    ${tabuleiro(n*(g.linhas||n),n,desafios[id][0])}
    <div class="d-bandeja"></div><div class="d-acoes"></div>`;
  const q=s=>palco.querySelector(s);
  const grade=q('.j-grade'),botoes=[...grade.children],painel=q('.d-painel'),extra=q('.d-extra'),acoes=q('.d-acoes'),pecas=q('.d-bandeja');
  let ocupado=false,timer,desmontado=false;
  if(cena) q('.d-regra').insertAdjacentHTML('afterbegin',svg(cena,'0 0 180 180'));
  function pintar(a=g.a,queda=[]){
    botoes.forEach((b,i)=>{
      const v=a[i],s=g.sel.includes(i),on=g.dica.includes(i);
      let img='',desc='',tom='',estado='';
      b.classList.toggle('d-sel',s);b.classList.toggle('d-dica',on);
      b.classList.toggle('d-erro',!!g.erro?.includes(i));
      b.hidden=i>=a.length;
      if(b.hidden)return;
      switch(id){
        case 'setas':
          img=seta(g,i,v);tom=setaCor[v%5];
          desc=v==null?'livre':'seta '+(v+1)+' para '+direcoes[g.setas[v].d];
          estado=v==null?'vazio':'seta';break;
        case 'bolhas':
          img=esfera(v);desc=nome(v)+(s?', selecionada':'');break;
        case 'jardim':case 'trilha':
          img=emblema(v);desc=nome(v)+(s?', conquistada':'');break;
        case 'colheita':
          img=v==null?'':emblema(v);tom=tons[v];desc=v==null?'livre':'bloco de '+nome(v);estado=v==null?'vazio':'bloco';break;
        case 'barco':
          img=['',figura(6),pedra,barco][v];desc=['água','estrela','pedra','barco'][v];
          estado=Math.floor(i/n)===3&&Math.abs(g.onde-i%n)<=1?'alcance':'';break;
        case 'lago':
          img=v?flor:folhaSo;desc=v?'lótus aberto':'folha';break;
        case 'estrelas':
          img=astro(v,s,i===g.sol);
          desc=(i===g.sol?'sol':s?'estrela acesa':'estrela apagada')+', raios para '+direcoes.filter((_,d)=>v&(1<<d)).join(', ');break;
        case 'sopro':
          tom=v?tons[(Math.log2(v)-1)%6]:'';desc=v||'vazio';img=v?'<b>'+v+'</b>':'';break;
        case 'caminho':
          b.style.borderWidth=[0,1,2,3].map(d=>v&(1<<d)?'0':'1.5px').join(' ');
          img=g.onde===i?figura(5):i===n*n-1?figura(2):g.chaves.has(i)?figura(1):g.visitados.has(i)?'·':'';
          desc=(g.onde===i?'borboleta':i===n*n-1?'flor':g.chaves.has(i)?'sol':'trilha')+', saídas para '+direcoes.filter((_,d)=>v&(1<<d)).join(', ');break;
        case 'mandala': {
          const r=[16,30,43][Math.floor(i/n)],angulo=i%6*Math.PI/3;
          b.style.left=(50+r*Math.sin(angulo))+'%';b.style.top=(50-r*Math.cos(angulo))+'%';
          img=emblema(v);desc=['centro','meio','borda'][Math.floor(i/n)]+', '+nome(v);break;
        }
        case 'pares':{
          const visivel=s||g.fixas.has(i)||g.fim;
          img=visivel?emblema(v):verso;desc=visivel?nome(v):'verso';
          estado=g.fixas.has(i)?'par':visivel?'aberta':'verso';break;
        }
        case 'luzes':
          img=emblema(v);desc=nome(v);break;
        case 'palavras':
          img=s?'':v;desc=s?'letra usada':v;break;
        case 'serra':{
          const t=180/n;
          img=i!==g.vazio||g.fim?svg(cena,[v%n*t,Math.floor(v/n)*t,t,t].join(' '))+(g.numeros&&!g.fim?'<span>'+(v+1)+'</span>':''):'';
          desc=i===g.vazio&&!g.fim?'vazio':'peça '+(v+1);break;
        }
        case 'velha':img=v?figura(v):'';desc=figuras[v]&&v?figuras[v]:'livre';break;
      }
      const anterior=b._arte;
      casa(b,posicao(i,n)+', '+desc+(on?', em destaque':''),img,estado);
      b.style.setProperty('--cor',tom||'transparent');
      if(animar() && anterior!==undefined){
        const alvo=b.querySelector('svg,b')||b;
        if(queda[i]) alvo.animate([{transform:'translateY(-'+(queda[i]*100)+'%)',opacity:.2},{transform:'none',opacity:1}],{duration:210,easing:'ease-out'});
        else if(g.erro?.includes(i)) alvo.animate([{translate:'-3px'},{translate:'3px'},{translate:'0'}],{duration:170});
        else if(anterior!==img && img && id!=='setas') alvo.animate([{transform:'scale(.82)'},{transform:'none'}],{duration:145});
      }
    });
  }
  function controlesHTML(){
    return g.acoes.map(([k,t])=>{
      const icon=typeof t==='number';
      return `<button data-j="${k}" aria-label="${icon?nome(t):controles[k]||t}">${icon?emblema(t):direcional(k,t)}</button>`;
    }).join('');
  }
  function mostrar(){
    if(desmontado)return;
    ocupado=false;
    pintar(g.a,g.queda);
    placar();
    if(id==='colheita'){botoes.forEach(b=>b.classList.remove('d-previa'));atualizar(pecas,bandeja(g));}
    if(id==='palavras'){
      extra.innerHTML=`<p>${g.pista}</p><div>${serie(g.a.length,j=>`<b class="${g.certas[j]?'d-certa':''}">${g.a[g.sel[j]]||g.certas[j]||'·'}</b>`).join('')}</div>`;
    }
    if(id==='luzes'){
      extra.innerHTML=g.seq.map((x,j)=>g.ver || (nivel===2?j>=g.seq.length-g.passo:j<g.passo)?
        `<span role="img" aria-label="${nome(g.a[x])}">${emblema(g.a[x])}</span>`:'<span>·</span>').join('');
    }
    atualizar(acoes,controlesHTML());
    if(g.fim){
      acoes.hidden=pecas.hidden=true;
      concluir(g.fim.texto,g.fim.ok);
    }else diz(g.aviso);
  }
  function placar(){
    painel.innerHTML=g.info().map(t=>'<b>'+t+'</b>').join('');
    if(id!=='velha') progresso(g.valor,g.meta);
  }
  function atualizar(el,html){
    if(el._html===html)return;
    const foco=el.contains(document.activeElement)?document.activeElement.dataset.j:null;
    el.innerHTML=el._html=html;
    if(foco) (el.querySelector('[data-j="'+foco+'"]')||botoes[0]).focus({preventScroll:true});
  }
  // O corpo segue as curvas até a ponta antes de sair pela borda.
  function deslizarSeta(f){
    const r=grade.getBoundingClientRect();
    const percurso=f.sair.slice().reverse().map(i=>{
      const b=botoes[i].getBoundingClientRect();
      return [b.left-r.left+b.width/2,b.top-r.top+b.height/2];
    });
    const [x,y]=percurso.at(-1),passo=botoes[0].getBoundingClientRect().width;
    const [dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][f.d];
    const distancia=[y,r.width-x,r.height-y,x][f.d]+passo*.4;
    const comprimento=Math.max(passo*.36,(percurso.length-1)*passo);
    if(percurso.length===1) percurso.unshift([x-dx*comprimento,y-dy*comprimento]);
    const cor=setaCor[f.a[f.sair[0]]%5], escala=passo/48;
    const curva='M'+percurso.map(p=>p.join(' ')).join('L')+'l'+dx*distancia+' '+dy*distancia;
    const camada=document.createElement('div');camada.className='d-saida';
    camada.innerHTML=svg(`<g fill="none" stroke="${cor}" stroke-width="${5.6*escala}" stroke-linejoin="round" stroke-linecap="round">
      <path d="${curva}" stroke-dasharray="${comprimento} ${comprimento+distancia+1}"/>
      <g><g transform="translate(${x} ${y}) rotate(${90*f.d}) scale(${escala}) translate(-24 -24)" stroke-width="5.6">${ponta}</g></g>
      </g>`,'0 0 '+r.width+' '+r.height);
    grade.append(camada);
    const duracao=210;
    camada.querySelector('path').animate([{strokeDashoffset:'0'},{strokeDashoffset:-distancia+'px'}],{duration:duracao,fill:'forwards'});
    camada.querySelector('g g').animate([{transform:'none'},{transform:'translate('+dx*distancia+'px,'+dy*distancia+'px)'}],{duration:duracao,fill:'forwards'});
    camada.animate([{opacity:1,offset:.66},{opacity:0}],duracao).onfinish=()=>camada.remove();
  }
  function jogar(i,k,b,de){
    if(ocupado||desmontado||g.fim)return;
    const antes=g.vez;
    g.jogar(i,k,de);
    if(antes!==g.vez) toque();
    if(!animar()||!g.quadros.length) return mostrar();
    ocupado=true;
    function quadro(){
      const f=g.quadros.shift();
      if(!f||g.quadros.length>6) return mostrar();
      pintar(f.a,f.queda);
      if(id==='setas'){deslizarSeta(f);return mostrar();}
      const duracao=205;
      for(const x of f.sair){
        const alvo=botoes[x].querySelector('svg')||botoes[x];
        const fim='scale(.15)';
        alvo.animate([{opacity:1},{opacity:0,transform:fim}],{duration:duracao,fill:'forwards'}).onfinish=e=>e.target.cancel();
      }
      faiscas(botoes[f.sair[0]],'#ffd897',6);
      timer=setTimeout(quadro,duracao);
    }
    quadro();
  }
  const indice=e=>Number(e.target.closest('[data-casa]')?.dataset.casa);
  if(g.gesto){
    // O ponteiro é resolvido no fim do gesto. Cliques de teclado têm detail zero.
    grade.addEventListener('click',e=>{if(e.detail>0)e.stopPropagation();});
    let p;
    grade.onpointerdown=e=>{
      if(!e.isPrimary||e.button||!Number.isInteger(indice(e)))return;
      p=[e.clientX,e.clientY,indice(e)];grade.setPointerCapture(e.pointerId);
    };
    grade.onlostpointercapture=()=>{p=null;};
    grade.onpointerup=e=>{
      if(!e.isPrimary||!p)return;
      const [x,y,i]=p;p=null;
      const dx=e.clientX-x,dy=e.clientY-y;
      if(Math.max(Math.abs(dx),Math.abs(dy))<12) return jogar(i);
      const d=Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0;
      if(g.gesto==='troca'){
        const j=i+[-n,1,n,-1][d];
        if(j>=0&&j<n*n&&Math.abs(i%n-j%n)<=1) jogar(j,null,null,i);
      }else mover(d);
    };
  }
  function mover(d){
    if(g.gesto==='vento') jogar(null,['norte','leste','sul','oeste'][d]);
    if(g.gesto==='remo') jogar(null,['reto','direita','reto','esquerda'][d]);
    if(g.gesto==='passo') jogar(g.onde+[-n,1,n,-1][d]);
  }
  if(id==='serra'){
    let de;
    grade.onpointerdown=e=>{
      if(!e.isPrimary||e.button||!Number.isInteger(indice(e)))return;
      de=indice(e);grade.setPointerCapture(e.pointerId);
    };
    grade.onlostpointercapture=()=>{de=null;};
    grade.onpointerup=e=>{
      if(de==null||!e.isPrimary)return;
      const fim=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-casa]');
      if(fim && grade.contains(fim) && (+fim.dataset.casa===g.vazio||de===+fim.dataset.casa)) jogar(de);
      de=null;
    };
    grade.addEventListener('click',e=>{if(e.detail>0)e.stopPropagation();});
  }
  if(id==='colheita'){
    const limpar=()=>botoes.forEach(b=>b.classList.remove('d-previa'));
    grade.onpointerleave=limpar;
    grade.onpointermove=e=>{
      limpar();
      if(!g.fim&&!ocupado&&Number.isInteger(indice(e)))
        encaixe(g.a,n,g.pecas[g.escolha].forma,indice(e)).forEach(x=>botoes[x].classList.add('d-previa'));
    };
    grade.onclick=limpar;
  }
  mostrar();
  return {jogar,limpar(){desmontado=true;clearTimeout(timer);},
    tecla(e){
      const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
      if(!g.gesto||g.gesto==='troca'||g.fim||d<0||e.altKey||e.metaKey||e.ctrlKey)return false;
      e.preventDefault();mover(d);return true;
    }};
}
