// Regras sem DOM. As partidas ficam na memória e não alteram o diário.
import {serie, sorteio, misturar} from './jogos-base.mjs';

const ids=n=>serie(n,i=>i);
const escolher=a=>a[sorteio(a.length)];
const linha=(i,n)=>Math.floor(i/n);
function lados(i,n){
  return [i-n,i%n<n-1?i+1:-1,i+n,i%n?i-1:-1].map(x=>x>=0&&x<n*n?x:-1);
}
const perto=(i,n)=>lados(i,n).filter(x=>x>=0);
function trocar(a,i,j){[a[i],a[j]]=[a[j],a[i]];}
function grupo(a,i,n){
  const visitados=new Set([i]);
  for(const x of visitados) for(const y of perto(x,n)) if(a[x]===a[y]) visitados.add(y);
  return [...visitados];
}
function base(n,regra,meta){
  return {n,regra,meta,vez:0,valor:0,sel:[],dica:[],acoes:[],aviso:'',fim:null,
    encerrar(ok,texto){this.fim={ok,texto};},
    limite(unidade){
      if(this.valor>=this.meta) this.encerrar(true,'Meta alcançada em '+this.vez+' jogadas!');
      else if(this.vez>=this.max) this.encerrar(false,'Fim das jogadas. Você fez '+this.valor+' de '+this.meta+' '+unidade+'.');
    }
  };
}
function cair(a,n,removidos,cores){
  const queda=[];
  for(let x=0;x<n;x++){
    let destino=n*(n-1)+x;
    for(let i=destino;i>=0;i-=n) if(!removidos.has(i)){
      a[destino]=a[i];queda[destino]=(destino-i)/n;destino-=n;
    }
    const altura=linha(destino,n)+1;
    for(;destino>=0;destino-=n){a[destino]=sorteio(cores);queda[destino]=altura;}
  }
  return queda;
}
export function linhas(a,n){
  const removidos=new Set();
  for(let i=0;i<a.length;i++) for(const d of [1,n]){
    if(d===1 && i%n>=n-2 || i+2*d>=a.length) continue;
    if(a[i]===a[i+d] && a[i]===a[i+2*d]) for(let j=0;j<3;j++) removidos.add(i+j*d);
  }
  return removidos;
}
export function trocaValida(a,n){
  for(let i=0;i<a.length;i++) for(const j of perto(i,n)){
    if(i>=j||a[i]===a[j]) continue;
    trocar(a,i,j);const acerto=linhas(a,n).size;trocar(a,i,j);
    if(acerto) return [i,j];
  }
}
function bolhas(l){
  const n=6,cores=4+l;
  const g=base(n,'Troque duas vizinhas para alinhar 3 ou mais. Quatro dão bônus e as cascatas multiplicam os pontos.',[400,650,900][l]);
  g.max=[11,13,21][l];g.acoes=[['pista','Mostrar troca']];g.gesto='troca';
  g.info=()=>[g.valor+' / '+g.meta+' pts',g.max-g.vez+' trocas'];
  function abrir(){
    g.a=[];
    for(let i=0;i<n*n;i++){
      const a=g.a;
      a.push(escolher(ids(cores).filter(c=>!(i%n>=2&&c===a[i-1]&&c===a[i-2])&&!(c===a[i-n]&&c===a[i-2*n]))));
    }
    // Garante ao menos uma troca sem iniciar com uma trinca pronta.
    if(!trocaValida(g.a,n)){
      const cor=escolher(ids(cores).filter(c=>![g.a[3],g.a[13],g.a[8]].includes(c)));
      g.a[0]=g.a[2]=g.a[7]=cor;
      g.a[1]=(cor+1)%cores;
      if(linhas(g.a,n).size||!trocaValida(g.a,n)) g.a=ids(n*n).map(i=>(i%n+linha(i,n))%2);
    }
  }
  abrir();
  g.jogar=(i,k,de)=>{
    if(k==='pista'){g.dica=trocaValida(g.a,n);g.sel=[];return 'Troque as duas bolhas marcadas.';}
    const j=de??g.sel[0];g.sel=[];
    if(j===i) return;
    if(j==null||!perto(i,n).includes(j)){g.sel=[i];return 'Escolha uma vizinha na horizontal ou vertical.';}
    trocar(g.a,i,j);
    let acertos=linhas(g.a,n);
    if(!acertos.size){trocar(g.a,i,j);g.erro=[i,j];return 'Sem linha de três. Você manteve a jogada.';}
    g.vez++;let combo=0,ganho=0;
    while(acertos.size && combo<24){
      const bonus=acertos.size>=4?20:0;
      ganho+=(acertos.size*10+bonus)*++combo;
      g.quadros.push({a:g.a.slice(),sair:[...acertos],queda:g.queda});
      g.queda=cair(g.a,n,acertos,cores);
      acertos=linhas(g.a,n);
    }
    g.valor+=ganho;
    const misturou=acertos.size>0||!trocaValida(g.a,n);
    if(misturou) abrir();
    g.limite('pontos');
    return '+'+ganho+' pontos'+(combo>1?' · Cascata ×'+combo:'')+(misturou?' · Novo tabuleiro':'');
  };
  return g;
}

const formas=[[[0,0],[1,0]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[0,1],[1,1]],
  [[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[1,2]]];
function girar(p){
  const h=Math.max(...p.map(([,y])=>y));
  return p.map(([x,y])=>[h-y,x]);
}
export function encaixe(a,n,p,i){
  const area=[];
  const origem=Math.min(...p.filter(([,y])=>!y).map(([x])=>x));
  for(const [x,y] of p){
    const col=i%n+x-origem, j=i+x-origem+y*n;
    if(col<0||col>=n||j>=a.length||a[j]!=null) return [];
    area.push(j);
  }
  return area;
}
function blocos(l){
  const n=7,g=base(n,'Escolha uma peça e toque onde vai o ponto branco. Complete linhas ou colunas. Você pode girar antes de encaixar.',[4,8,12][l]);
  g.a=Array(n*n).fill(null);g.pecas=[];g.escolha=0;
  g.info=()=>[g.valor+' / '+g.meta+' linhas',g.vez+' peças'];
  const repor=()=>{
    g.pecas=serie(3,()=>({forma:escolher(formas.slice(0,5+l*2)),cor:sorteio(5)}));
    g.escolha=0;
  };
  repor();
  function possivel(){
    for(const p of g.pecas) if(p){
      let f=p.forma;
      for(let r=0;r<4;r++){
        if(ids(n*n).some(i=>encaixe(g.a,n,f,i).length)) return true;
        f=girar(f);
      }
    }
    return false;
  }
  g.acoes=[['girar','Girar peça']];
  g.jogar=(i,k)=>{
    if(k?.startsWith('peca')){g.escolha=+k.slice(4);return;}
    const p=g.pecas[g.escolha];
    if(k==='girar'){p.forma=girar(p.forma);return;}
    const area=encaixe(g.a,n,p.forma,i);
    if(!area.length){g.erro=[i];return 'Não cabe aqui. Gire a peça ou escolha outra.';}
    area.forEach(j=>g.a[j]=p.cor);g.vez++;
    const completas=[];
    for(let x=0;x<n;x++) for(const faixa of [ids(n).map(y=>x*n+y),ids(n).map(y=>y*n+x)])
      if(faixa.every(j=>g.a[j]!=null)) completas.push(faixa);
    const tirar=[...new Set(completas.flat())];
    if(tirar.length) g.quadros.push({a:g.a.slice(),sair:tirar});
    tirar.forEach(j=>g.a[j]=null);
    g.valor+=completas.length;
    g.pecas[g.escolha]=null;g.escolha=g.pecas.findIndex(Boolean);
    if(g.escolha===-1) repor();
    if(g.valor>=g.meta) g.encerrar(true,g.valor+' linhas em '+g.vez+' peças!');
    else if(!possivel()) g.encerrar(false,'Sem espaço para as peças. Você limpou '+g.valor+' linhas.');
    return completas.length>1?'Cruzamento! +'+completas.length+' linhas':tirar.length?'Linha completa!':'';
  };
  return g;
}

function jardim(l){
  const n=6,cores=l+3,g=base(n,'Toque em grupos de 2 ou mais figuras iguais que se encostam pelos lados. Grupos maiores valem muito mais.',[220,240,228][l]);
  g.a=serie(n*n,()=>sorteio(cores));g.max=[10,14,18][l];
  function garantir(){
    if(!g.a.some((_,i)=>grupo(g.a,i,n).length>=2)) g.a[1]=g.a[0];
  }
  garantir();
  g.info=()=>[g.valor+' / '+g.meta+' pts',g.max-g.vez+' cortes'];
  g.jogar=i=>{
    const area=grupo(g.a,i,n);
    if(area.length<2){g.erro=[i];return 'Essa figura está sozinha.';}
    g.quadros.push({a:g.a.slice(),sair:area});
    g.queda=cair(g.a,n,new Set(area),cores);
    const ganho=area.length**2;
    g.valor+=ganho;g.vez++;garantir();g.limite('pontos');
    return area.length+' figuras · +'+ganho+' pontos';
  };
  return g;
}

function trilha(l){
  const n=6+l,cores=4+l,g=base(n,'Comece no canto superior esquerdo. Escolha um símbolo vizinho para expandir a área clara até cobrir a mata.',n*n);
  g.max=[11,14,17][l];
  g.a=serie(n*n,()=>sorteio(cores));
  g.a[1]=(g.a[0]+1)%cores;
  g.sel=grupo(g.a,0,n);g.valor=g.sel.length;
  g.acoes=ids(cores).map(x=>['cor'+x,x]);
  g.info=()=>[g.valor+' / '+g.meta+' casas',g.max-g.vez+' expansões'];
  g.jogar=(i,k)=>{
    const cor=k?+k.slice(3):g.a[i], antiga=g.a[0];
    if(cor===antiga) return 'Escolha outro símbolo.';
    g.sel.forEach(x=>g.a[x]=cor);
    const novas=grupo(g.a,0,n);
    if(novas.length===g.sel.length){g.sel.forEach(x=>g.a[x]=antiga);return 'Escolha uma figura que toque a área clara.';}
    g.vez++;g.sel=novas;g.valor=novas.length;g.limite('casas');
  };
  return g;
}


function lago(l){
  const n=l+3,g=base(n,'Abra todos os lótus. Um toque inverte a flor escolhida e as quatro vizinhas em cruz.',n*n);
  g.a=Array(n*n).fill(1);
  const solucao=new Set();
  function inverter(i){
    for(const j of [i,...perto(i,n)]) g.a[j]^=1;
    if(solucao.has(i)) solucao.delete(i);else solucao.add(i);
    g.valor=g.a.reduce((x,y)=>x+y);
  }
  for(const i of misturar(ids(n*n)).slice(0,[3,5,8][l])) inverter(i);
  if(g.valor>=g.meta-1) inverter(n+1);
  const inicio=g.a.slice(),resposta=[...solucao];
  g.acoes=[['pista','Uma pista'],['restaurar','Restaurar']];
  g.info=()=>[g.valor+' / '+g.meta+' flores',g.vez+' toques'];
  g.jogar=(i,k)=>{
    if(k==='pista'){g.dica=[[...solucao][0]];return 'Experimente a casa marcada.';}
    if(k==='restaurar'){
      g.a=inicio.slice();solucao.clear();resposta.forEach(x=>solucao.add(x));g.valor=g.a.reduce((x,y)=>x+y);g.vez=0;return;
    }
    inverter(i);g.vez++;
    if(g.valor===g.meta) g.encerrar(true,'O lago floresceu em '+g.vez+' toques!');
  };
  return g;
}

// Uma árvore geradora assegura uma rede completa antes de embaralhar as rotações.
function arvore(n){
  const a=Array(n*n).fill(0),pilha=[sorteio(n*n)];
  while(pilha.length){
    const i=pilha.at(-1),v=lados(i,n),d=escolher(ids(4).filter(d=>v[d]>=0&&!a[v[d]]));
    if(d==null){pilha.pop();continue;}
    a[i]|=1<<d;a[v[d]]|=1<<((d+2)%4);pilha.push(v[d]);
  }
  return a;
}
const girarLuz=x=>(x<<1&15)|(x>>3);
function estrelas(l){
  const n=3+l,g=base(n,'Gire as peças para levar luz do sol a todas as estrelas. As pontas precisam se encontrar.',n*n);
  const solucao=arvore(n);
  g.sol=solucao.indexOf(Math.max(...solucao));
  g.a=solucao.map(x=>ids(sorteio(4)).reduce(girarLuz,x));
  function acender(){
    const luz=new Set([g.sol]);
    for(const j of luz) lados(j,n).forEach((v,d)=>{
      if(v>=0 && g.a[j]&(1<<d) && g.a[v]&(1<<((d+2)%4))) luz.add(v);
    });
    g.sel=[...luz];g.valor=luz.size;
  }
  acender();
  if(g.valor===g.meta){const i=g.a.findIndex(x=>x!==15);g.a[i]=girarLuz(g.a[i]);acender();}
  g.acoes=[['pista','Uma pista']];
  g.info=()=>[g.valor+' / '+g.meta+' luzes',g.vez+' giros'];
  g.jogar=(i,k)=>{
    if(k){g.dica=[g.a.findIndex((v,x)=>v!==solucao[x])];return 'Gire a estrela destacada.';}
    g.a[i]=girarLuz(g.a[i]);g.vez++;acender();
    if(g.valor===g.meta) g.encerrar(true,'Céu inteiro aceso em '+g.vez+' giros!');
  };
  return g;
}

function caminho(l){
  const n=l+5, fim=n*n-1;
  const g=base(n,'Recolha os sóis antes de chegar à flor. Toque na trilha, deslize ou use as setas.',l+3);
  g.a=arvore(n);g.onde=0;g.visitados=new Set([0]);
  g.chaves=new Set(misturar(ids(fim-1).map(i=>i+1)).slice(0,g.meta-1));
  const saidas=i=>lados(i,n).filter((v,d)=>v>=0&&(g.a[i]&(1<<d)));
  g.info=()=>[(g.meta-1-g.chaves.size)+' / '+(g.meta-1)+' sóis',g.vez+' passos'];
  g.acoes=[['pista','Mostrar direção']];g.gesto='passo';
  g.jogar=(i,k)=>{
    if(k==='pista'){
      const fila=[g.onde],prox=new Map([[g.onde,null]]);
      for(const v of fila){
        if(g.chaves.size?g.chaves.has(v):v===fim){g.dica=[prox.get(v)];break;}
        for(const x of saidas(v)) if(!prox.has(x)){fila.push(x);prox.set(x,prox.get(v)??x);}
      }
      return 'Siga a marca dourada.';
    }
    if(!saidas(g.onde).includes(i)) return 'Siga uma passagem aberta.';
    g.onde=i;g.vez++;g.visitados.add(i);g.chaves.delete(i);
    g.valor=g.meta-1-g.chaves.size;
    if(i===fim&&!g.chaves.size){g.valor++;g.encerrar(true,'Você chegou à flor em '+g.vez+' passos!');}
    else if(i===fim) return 'Ainda há sóis para buscar.';
    else if(!g.chaves.size) return 'Agora vá até a flor.';
  };
  return g;
}

function barco(l){
  const n=5,g=base(n,'A cada remada, avance reto ou na diagonal. Colete estrelas e evite as pedras. Três colisões encerram a viagem.',[6,9,12][l]);
  g.dist=[15,20,24][l];g.vidas=3;g.onde=2;
  // Cada trecho inclui uma rota contínua com estrelas, até no nível mais alto.
  let x=2;
  const rio=serie(g.dist,()=>{
    x=escolher([x-1,x,x+1].filter(j=>j>=0&&j<n));
    const faixa=Array(n).fill(0);faixa[x]=1;
    misturar(ids(n).filter(j=>j!==x)).slice(0,l+1).forEach(j=>faixa[j]=2);
    return faixa;
  });
  function desenhar(){
    g.a=serie(20,i=>rio[g.vez+3-linha(i,n)]?.[i%n]??0).concat([0,0,0,0,0]);
    g.a[20+g.onde]=3;
  }
  desenhar();g.gesto='remo';
  g.acoes=[['esquerda','↖'],['reto','↑'],['direita','↗']];
  g.info=()=>[g.valor+'/'+g.meta+' estrelas',g.dist-g.vez+' remadas',g.vidas+' vidas'];
  g.jogar=(i,k)=>{
    const j=k?g.onde+['esquerda','reto','direita'].indexOf(k)-1:i%n;
    if(j<0||j>=n||Math.abs(g.onde-j)>1) return 'Avance uma coluna por vez.';
    const item=rio[g.vez++][j];g.onde=j;
    if(item===2) g.vidas--;
    if(item===1) g.valor++;
    desenhar();
    if(!g.vidas) g.encerrar(false,'O barco atracou. Você juntou '+g.valor+' estrelas.');
    else if(g.vez===g.dist) g.encerrar(g.valor>=g.meta,'Fim do rio! '+g.valor+' estrelas de uma meta de '+g.meta+'.');
    return item===1?'Estrela a bordo!':item===2?'Uma pedra! −1 vida.':'';
  };
  return g;
}

function sopro(l){
  const n=4,g=base(n,'Deslize o tabuleiro ou use as setas. Números iguais se unem e dobram. Alcance '+[32,64,128][l]+'.',[32,64,128][l]);
  g.a=Array(16).fill(0);g.gesto='vento';g.valor=2;
  function nascer(){g.a[escolher(ids(16).filter(i=>!g.a[i]))]=sorteio(10)===0?4:2;}
  nascer();nascer();g.valor=Math.max(...g.a);
  g.info=()=>['Maior '+g.valor+' / '+g.meta,g.vez+' sopros'];
  g.acoes=[['oeste','←'],['norte','↑'],['sul','↓'],['leste','→']];
  g.jogar=(i,k)=>{
    if(!k) return 'Deslize ou escolha uma seta.';
    const antes=g.a.slice();
    for(let j=0;j<n;j++){
      const ordem=ids(n).map(x=>['oeste','leste'].includes(k)?n*j+x:x*n+j);
      if(['sul','leste'].includes(k)) ordem.reverse();
      const fila=ordem.map(x=>g.a[x]).filter(Boolean),saida=[];
      for(let t=0;t<fila.length;t++){
        if(fila[t]===fila[t+1]) saida.push(fila[t++]*2);else saida.push(fila[t]);
      }
      ordem.forEach((x,t)=>g.a[x]=saida[t]||0);
    }
    if(antes.every((x,i)=>g.a[i]===x)) return 'Tente outra direção.';
    g.vez++;nascer();g.valor=Math.max(...g.a);
    if(g.valor>=g.meta) g.encerrar(true,'Você chegou a '+g.valor+' em '+g.vez+' sopros!');
    else if(!g.a.includes(0)&&!g.a.some((x,i)=>perto(i,n).some(j=>g.a[j]===x))) g.encerrar(false,'Sem espaço. Seu maior número foi '+g.valor+'.');
  };
  return g;
}


function mandala(l){
  const n=6,g=base(n,'Alinhe símbolos iguais do centro até a borda. O miolo é fixo. '+['Gire os outros dois anéis.','O anel do meio também gira a borda.','Cada giro do meio move a borda duas vezes.'][l],6);
  g.linhas=3;g.aneis=[0,2+sorteio(3),1+sorteio(5)];
  const distancia=t=>Math.min((t+12)%6,6-(t+12)%6);
  const ideal=distancia(g.aneis[1])+distancia(g.aneis[2]-l*g.aneis[1]);
  g.max=ideal+[5,3,1][l];
  const ordem=misturar(ids(6));
  function desenhar(){
    g.a=serie(18,i=>ordem[(i+6-g.aneis[linha(i,n)])%6]);
    g.valor=ids(6).filter(i=>g.a[i]===g.a[i+6]&&g.a[i]===g.a[i+12]).length;
    g.sel=ids(18).filter(i=>g.a[i]===g.a[i%n]&&i>=6);
  }
  desenhar();
  g.acoes=[['m-','Meio ↶'],['m+','Meio ↷'],['b-','Borda ↶'],['b+','Borda ↷']];
  g.info=()=>[g.aneis[1]===0?'Meio alinhado':'Alinhe o meio',g.max-g.vez+' giros restantes'];
  g.jogar=(i,k)=>{
    if(!k&&i<6) return 'O centro é fixo. Gire o meio ou a borda.';
    const anel=k?(k[0]==='m'?1:2):linha(i,n),d=k?.[1]==='-'?-1:1;
    g.aneis[anel]=(g.aneis[anel]+6+d)%6;
    if(anel===1) g.aneis[2]=(g.aneis[2]+6+d*l)%6;
    g.vez++;desenhar();g.valor=g.aneis.slice(1).filter(v=>!v).length*3;
    if(g.valor===6) g.encerrar(true,'Mandala completa em '+g.vez+' giros!');
    else if(g.vez>=g.max) g.encerrar(false,'Acabaram os giros. Mude a direção na próxima partida.');
  };
  return g;
}

function pares(l){
  const n=4,g=base(n,'Encontre todos os pares antes de gastar as tentativas. Dois acertos seguidos devolvem uma tentativa.',[4,6,8][l]);
  const nomes=misturar(ids(8)).slice(0,g.meta);
  g.a=misturar(nomes.concat(nomes));g.linhas=g.a.length/n;
  g.max=g.meta*2+1;g.fixas=new Set();let serieBoa=0;
  g.info=()=>[g.valor+' / '+g.meta+' pares',g.max-g.vez+' tentativas'];
  g.jogar=i=>{
    if(g.fixas.has(i)) return;
    if(g.sel.length===2) g.sel=[];
    if(g.sel.includes(i)) return;
    g.sel.push(i);
    if(g.sel.length===1) return 'Abra outra carta.';
    g.vez++;
    const acertou=g.a[g.sel[0]]===g.a[i];
    if(acertou){
      g.sel.forEach(x=>g.fixas.add(x));g.sel=[];g.valor++;
      if(++serieBoa%2===0) g.max++;
    }else serieBoa=0;
    if(g.valor===g.meta) g.encerrar(true,'Todos os pares em '+g.vez+' tentativas!');
    else if(g.vez>=g.max) g.encerrar(false,'Você encontrou '+g.valor+' pares. As cartas estão reveladas.');
    return acertou?(serieBoa%2===0?'Sequência! +1 tentativa.':'Par encontrado!'):'Memorize as posições e escolha outra carta.';
  };
  return g;
}

function luzes(l){
  const g=base(2,'Memorize a sequência e depois repita '+(l===2?'de trás para frente.':'na mesma ordem.')+' A cada rodada, uma nova luz.',[4,6,7][l]);
  g.a=misturar(ids(8)).slice(0,4);g.seq=[sorteio(4),sorteio(4)];g.vidas=3;g.ver=true;g.passo=0;
  g.info=()=>['Sequência '+g.seq.length+' / '+g.meta,g.vidas+' vidas'];
  g.acoes=[['ver','Já memorizei']];
  g.jogar=(i,k)=>{
    if(k){g.ver=false;g.acoes=[];return l===2?'Comece pela última figura.':'Repita a sequência.';}
    if(g.ver) return 'Toque em “Já memorizei” para começar.';
    g.vez++;
    if(i!==g.seq[l===2?g.seq.length-1-g.passo:g.passo]){
      g.vidas--;g.ver=true;g.passo=0;g.acoes=[['ver','Tentar a sequência']];
      if(!g.vidas) g.encerrar(false,'Fim da rodada. A sequência tinha '+g.seq.length+' figuras.');
      return 'Observe a sequência de novo.';
    }
    if(++g.passo===g.seq.length){
      g.valor=g.passo;
      if(g.valor===g.meta) g.encerrar(true,'Você lembrou todas as '+g.valor+' luzes!');
      else {g.seq.push(sorteio(4));g.passo=0;g.ver=true;g.acoes=[['ver','Já memorizei']];}
      return 'Sequência certa!';
    }
  };
  return g;
}

function palavras(l,banco){
  banco=banco.concat([
    ['CACTO','Planta de regiões secas com espinhos'],['RAIZ','Segura a planta no solo'],
    ['PÉTALA','Parte colorida de uma flor'],['FONTE','Lugar onde a água brota'],['VENTO','Faz girar um cata-vento'],
    ['CASULO','Abrigo durante uma metamorfose'],['ARARA','Ave de bico curvo e cauda longa'],
    ['CASCATA','Queda de água entre pedras'],['BAMBU','Planta com caule oco e nós'],
    ['TUCANO','Ave de bico grande e colorido'],['MURIQUI','Primata que dá nome ao nosso universo'],
    ['NEBLINA','Nuvem junto ao chão'],['ESTRELA','O Sol é uma delas'],['FLORESTA','Um mar de árvores'],
    ['PLANETA','A Terra é um deles'],['RIACHO','Curso de água pequeno'],['GIRASSOL','Flor amarela que acompanha o Sol quando jovem'],
    ['MONTANHA','Elevação com um cume'],['RELVA','Tapete natural de grama'],['CORUJA','Ave de olhos grandes, símbolo de sabedoria'],
    ['ESPINHO','Ponta que protege certas plantas'],['POMAR','Terreno com árvores frutíferas'],['FORMIGA','Inseto que vive em colônias e caminha em fila']
  ]);
  const g=base(4,'Monte a palavra inteira pela pista. Confira o palpite e use as letras marcadas para corrigir a ordem.',[3,4,5][l]);
  const lista=misturar(banco.filter(([p])=>p.length>=[4,5,6][l]));
  g.max=g.meta*3;g.linhas=2;
  function abrir(){
    const [palavra,pista]=lista[g.valor];
    g.alvo=palavra;g.pista=pista;g.sel=[];g.certas=[];
    g.a=misturar([...palavra]);if(g.a.join('')===palavra) g.a.push(g.a.shift());
  }
  abrir();
  g.info=()=>[g.valor+' / '+g.meta+' palavras',g.max-g.vez+' palpites'];
  g.acoes=[['apagar','Apagar'],['limpar','Limpar'],['testar','Conferir']];
  g.jogar=(i,k)=>{
    if(k==='apagar'){g.sel.pop();return;}
    if(k==='limpar'){g.sel=[];return;}
    if(!k){if(!g.sel.includes(i)) g.sel.push(i);return;}
    if(g.sel.length!==g.a.length) return 'Use todas as letras primeiro.';
    g.vez++;
    const tentativa=g.sel.map(x=>g.a[x]);
    if(tentativa.join('')!==g.alvo){
      tentativa.forEach((c,j)=>{if(c===g.alvo[j])g.certas[j]=c;});g.sel=[];
      if(g.vez>=g.max) g.encerrar(false,'A palavra era '+g.alvo+'. Você resolveu '+g.valor+'.');
      return 'As letras certas estão marcadas. Tente outra ordem.';
    }
    const antes=g.alvo;
    if(++g.valor===g.meta) g.encerrar(true,'Você resolveu as '+g.meta+' palavras em '+g.vez+' palpites!');
    else if(g.vez>=g.max) g.encerrar(false,'Acertou '+antes+' no último palpite! '+g.valor+' palavras resolvidas.');
    else abrir();
    return 'Acertou! '+antes+'.';
  };
  return g;
}

function serra(l){
  const n=l===2?4:3,g=base(n,'Deslize uma peça vizinha para o espaço vazio. Reconstrua a paisagem com o vazio no canto inferior direito.',n*n);
  g.a=ids(n*n);g.vazio=g.meta-1;g.cena=sorteio(3);g.numeros=l===0;
  const caminho=[];
  function mover(i){
    if(caminho.at(-1)===i) caminho.pop();else caminho.push(g.vazio);
    trocar(g.a,g.vazio,i);g.vazio=i;
    g.valor=g.a.filter((x,j)=>x===j).length;
    if(g.valor===g.meta) caminho.length=0;
  }
  for(let j=0;j<[8,22,42][l];j++) mover(escolher(perto(g.vazio,n).filter(x=>x!==caminho.at(-1))));
  if(g.valor>=g.meta-2){
    g.a=ids(g.meta);g.vazio=g.meta-1;caminho.length=0;
    for(const x of [g.meta-2,g.meta-3,g.meta-3-n,g.meta-2-n]) mover(x);
  }
  g.acoes=[['numerar','Números'],['pista','Uma pista']];
  g.info=()=>[g.valor+' / '+g.meta+' no lugar',g.vez+' passos'];
  g.jogar=(i,k)=>{
    if(k==='numerar'){g.numeros=!g.numeros;return;}
    if(k==='pista'){g.dica=[caminho.at(-1)];return 'Deslize a peça marcada.';}
    if(!perto(g.vazio,n).includes(i)) return 'Escolha uma peça ao lado do espaço vazio.';
    mover(i);g.vez++;
    if(g.valor===g.meta) g.encerrar(true,'A serra ficou inteira em '+g.vez+' passos!');
  };
  return g;
}

export function quatro(a,n){
  for(let i=0;i<a.length;i++) if(a[i]) for(const d of [1,n,n-1,n+1]){
    if(d!==n && (d===n-1?i%n<3:i%n+3>=n)) continue;
    const faixa=ids(4).map(j=>i+j*d);
    if(faixa.every(x=>a[x]===a[i])) return faixa;
  }
}
function velha(l){
  const n=6,g=base(n,'Toque numa coluna para soltar uma peça. Alinhe quatro na vertical, horizontal ou diagonal. '+(l===2?'Revezem no mesmo aparelho.':'Você joga com o sol.'),4);
  g.a=Array(n*n).fill(0);g.turno=1;
  const livres=()=>ids(n).map(x=>{let i=n*(n-1)+x;while(i>=0&&g.a[i])i-=n;return i;}).filter(i=>i>=0);
  function ameacas(t){
    return livres().filter(i=>{g.a[i]=t;const ganha=quatro(g.a,n);g.a[i]=0;return ganha;});
  }
  function resposta(){
    const ganha=ameacas(3);if(ganha.length) return escolher(ganha);
    if(l===0&&sorteio(3)===0) return escolher(livres());
    const bloqueia=ameacas(1);if(bloqueia.length) return escolher(bloqueia);
    const opcoes=misturar(livres()).map(i=>{
      g.a[i]=3;
      const valor=ameacas(3).length*5-ameacas(1).length*100-Math.abs(i%n-2.5);
      g.a[i]=0;return {i,valor};
    });
    return opcoes.sort((a,b)=>b.valor-a.valor)[0].i;
  }
  function soltar(i){
    g.a[i]=g.turno;g.vez++;g.queda[i]=1+linha(i,n);
    const faixa=quatro(g.a,n);
    if(faixa){
      g.sel=faixa;g.valor=4;g.encerrar(l===2||g.turno===1,g.turno===1?'O sol alinhou quatro!':'A lua alinhou quatro!');
    }else if(!livres().length) g.encerrar(false,'Empate. O céu está cheio!');
    else g.turno=4-g.turno;
  }
  g.info=()=>[g.turno===1?'Vez do sol':'Vez da lua',g.vez+' peças'];
  g.jogar=i=>{
    const alvo=livres().find(x=>x%n===i%n);
    if(alvo==null) return 'Essa coluna já está cheia.';
    soltar(alvo);
    if(!g.fim&&l!==2) soltar(resposta());
  };
  return g;
}

export const desafios={
  setas:['Setas livres','Encontre as saídas e libere os caminhos.',setas],
  bolhas:['Bolhas em cascata','Troque vizinhas e alinhe três.',bolhas],
  colheita:['Blocos da mata','Encaixe peças e limpe linhas.',blocos],
  barco:['Rio das estrelas','Desvie das pedras e colete estrelas.',barco],
  sopro:['Sopro em dobro','Deslize e junte números iguais.',sopro],
  velha:['Sol e lua','Solte peças e alinhe quatro.',velha],
  lago:['Lago de lótus','Abra as flores em cruz.',lago],
  estrelas:['Constelações','Gire os raios e ilumine o céu.',estrelas],
  caminho:['Clareira','Busque os sóis no labirinto.',caminho],
  jardim:['No jardim','Colha grupos de figuras iguais.',jardim],
  trilha:['Mata em expansão','Conquiste o mapa por cores.',trilha],
  mandala:['Mandala','Alinhe os anéis da flor.',mandala],
  serra:['Serra deslizante','Reconstrua a paisagem.',serra],
  pares:['Pares da mata','Combine cartas e ganhe tentativas.',pares],
  luzes:['Vaga-lumes','Memorize as luzes em sequência.',luzes],
  palavras:['Letras ao vento','Decifre palavras pelas pistas.',palavras]
};
export function criarDesafio(id,nivel,banco,fase=1){
  const g=desafios[id][2](nivel,id==='setas'?fase:banco);
  const passo=(fase-1)%3;
  if(['jardim','bolhas'].includes(id)) g.meta+=passo*(id==='bolhas'?50:12);
  if(id==='colheita') g.meta+=passo;
  if(id==='barco') g.meta+=passo;
  const jogar=g.jogar;
  g.jogar=(i,k,de)=>{
    if(g.fim) return;
    g.dica=[];g.erro=[];g.quadros=[];g.queda=[];
    g.aviso=jogar(i,k,de)||'';
  };
  return g;
}


// Constrói na ordem de saída. Cada ponta enxerga apenas espaço livre ou
// peças anteriores, então remover uma seta livre nunca bloqueia as demais.
function raio(i,d,n){
  const r=[];
  for(let x=lados(i,n)[d];x>=0;x=lados(x,n)[d]) r.push(x);
  return r;
}
function setas(l,fase){
  const n=[6,8,10][l]+Math.min(2,Math.floor((fase-1)/2));
  const g=base(n,'Retire as setas com a saída livre. A ponta indica a direção. Toque em qualquer parte do traço.',0);
  g.a=Array(n*n).fill(null);g.setas=[];g.falhas=0;
  const livres=new Set(ids(n*n));
  const padrao=(fase-1)%4;
  for(const i of livres){
    const x=Math.min(i%n,n-1-i%n),y=Math.min(linha(i,n),n-1-linha(i,n));
    if(padrao===1&&x+y<2||padrao===2&&x+y>=n-2||padrao===3&&x===0&&y>=2) livres.delete(i);
  }
  while(livres.size){
    const candidatas=[];
    for(const i of livres) for(let d=0;d<4;d++){
      const frente=raio(i,d,n);
      if(frente.some(x=>livres.has(x))) continue;
      const atras=lados(i,n)[(d+2)%4];
      const peso=(livres.has(atras)?25:0)+(frente.some(x=>g.a[x]!=null)?8:0)+Math.random()*13;
      candidatas.push({i,d,frente,peso});
    }
    const {i,d,frente}=candidatas.sort((a,b)=>b.peso-a.peso)[0];
    const caminho=[i];livres.delete(i);
    const tamanho=3+sorteio(n-1);
    while(caminho.length<tamanho){
      const vizinhos=caminho.length===1?[lados(i,n)[(d+2)%4]]:perto(caminho.at(-1),n);
      const j=escolher(vizinhos.filter(x=>livres.has(x)&&perto(x,n).filter(y=>caminho.includes(y)).length===1));
      if(j==null) break;
      caminho.push(j);livres.delete(j);
    }
    const id=g.setas.length;
    caminho.forEach(x=>g.a[x]=id);
    g.setas.push({caminho,d,frente});
  }
  g.meta=g.setas.length;
  g.info=()=>[g.meta-g.valor+(g.meta-g.valor===1?' seta':' setas'),g.falhas+(g.falhas===1?' bloqueio':' bloqueios')];
  const obstaculo=p=>p.frente.find(x=>g.a[x]!=null);
  g.acoes=[['pista','Uma pista']];
  g.jogar=(i,k)=>{
    if(k){
      g.dica=g.setas.find(p=>g.a[p.caminho[0]]!=null&&obstaculo(p)==null).caminho;
      return 'A seta destacada tem saída livre.';
    }
    const p=g.setas[g.a[i]];if(!p) return;
    const x=obstaculo(p);
    if(x!=null){g.erro=[...p.caminho];g.dica=g.setas[g.a[x]].caminho;g.falhas++;return 'O traço dourado bloqueia essa saída.';}
    g.quadros.push({a:g.a.slice(),sair:p.caminho,d:p.d});
    p.caminho.forEach(j=>g.a[j]=null);g.valor++;g.vez++;
    if(g.valor===g.meta) g.encerrar(true,'Caminho livre! '+(g.falhas?g.info()[1]+'.':'Sem nenhum bloqueio!'));
  };
  return g;
}
