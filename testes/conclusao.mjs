import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as E from '../estado.mjs';
import * as K from '../condutor.mjs';
import {FALAS_RAJADA,RAJADA_MOUSE,roteiroRajada} from '../conteudo.mjs';
import {ARQUIVO,ONDE,TAMANHO} from '../vozes.mjs';

const dia=n=>E.somar(E.dia(),n);
const em=n=>new Date(dia(n)+'T12:00:00').getTime();
test('Marcas, calendário e estimativa em centavos respeitam o produto e o período',()=>{
  const x=E.limpar({v:1,data:dia(-5),tipo:'ambos',preco:12.35,cig:7,
    dias:{[dia(-1)]:'livre',[dia(-2)]:'livre',[dia(-4)]:'fumei',[dia(-5)]:'livre'},
    produtos:{[dia(-1)]:'ambos',[dia(-2)]:'cigarro',[dia(-4)]:'vape',[dia(-5)]:'ambos'},
    marcas:[{t:em(-2),f:true,produto:'vape'},{t:em(-2)+1,f:true,produto:'vape'},{t:em(-1),f:false}]});
  Object.assign(E.e,x);
  assert.deepEqual(E.painel(),{anteriores:0,total:2,sequencia:1,uso:2,faltam:1});
  assert.equal(E.economia(),8.65);
  E.e.tipo='cigarro';
  assert.deepEqual(E.painel(),{anteriores:0,total:3,sequencia:2,uso:0,faltam:2});
  assert.equal(E.economia(),12.97);
  E.e.tipo='vape';
  assert.equal(E.economia(),null);
  E.e.marcas=[];
  assert.deepEqual(E.painel(),{anteriores:1,total:2,sequencia:1,uso:1,faltam:2});
  delete E.e.dias[dia(-1)];
  assert.equal(E.painel().sequencia,0);
  assert.equal(E.painel().faltam,3);
});
test('Cópia antiga com etiqueta órfã conserva dias, planos e notas. Campo futuro bloqueia perda',()=>{
  const x=E.limpar({v:1,razao:'Motivo anterior',planos:[{m:'cafe',entao:'água'}],
    ondas:[{t:em(-1),a:0,d:1,p:'respirar'}],dias:{[dia(-2)]:'livre'}});
  delete x.forcas;delete x.mostrarForca;
  delete x.ondas[0].durante;delete x.ondas[0].apos;
  x.produtos[dia(-3)]='vape';
  assert.ok(E.copiaValida(x));
  const novo=E.limpar(x);
  assert.equal(novo.produtos[dia(-3)],undefined);
  assert.deepEqual(novo.dias,x.dias);
  assert.equal(novo.razao,x.razao);
  assert.deepEqual(novo.planos,x.planos);
  assert.equal(novo.ondas[0].a,0);
  assert.equal(novo.ondas[0].durante,false);
  assert.equal(E.copiaValida({...x,futuro:1}),false);
});
test('Sugestão local só usa o contexto fornecido, com amostra mínima e prioridade à escolha',()=>{
  const f={aprender:true,intensidade:9,gatilho:'cafe',
    historico:Array.from({length:6},(_,i)=>({p:'respirar',t:Date.now()-10000+i,
      relato:i<3?'igual':'aliviou',gatilho:i<3?null:'cafe',a:i<3?3:8,durante:true}))};
  assert.equal(K.sugestao(f).recorte,'situação e intensidade parecidas');
  assert.equal(K.sugestao({...f,gatilho:null}).recorte,'intensidade parecida');
  assert.equal(K.sugestao({...f,fixa:'onda'}).k,'onda');
  assert.equal(K.sugestao({...f,aprender:false}).motivo,'alternar');
  assert.equal(K.comecar({...f,insulina:true}).no,'acucar');
  f.historico.forEach(o=>o.durante=false);
  assert.equal(K.sugestao(f).recorte,'mesma situação');
  assert.notEqual(K.sugestao({...f,gatilho:null}).motivo,'relatos');
  f.historico.at(-1).mista=true;
  assert.notEqual(K.sugestao(f).motivo,'relatos');
});
test('Rajada de 180 s, início por mouse, treino e movimento reduzido usam os trechos previstos',()=>{
  const {trechos,taxa}=JSON.parse(readFileSync(new URL('rajada.json',import.meta.url)));
  assert.deepEqual(FALAS_RAJADA.map(x=>x[0]),[0,9,18,26,38,50,64,74,88,102,118,130,144,162]);
  assert.deepEqual(trechos.map(x=>[x.tempo,x.texto]),[...FALAS_RAJADA,[0,RAJADA_MOUSE]]);
  assert.deepEqual(roteiroRajada(180,false,true),[[0,RAJADA_MOUSE],...FALAS_RAJADA.slice(1)]);
  assert.equal(roteiroRajada(60).length,5);
  assert.ok(!roteiroRajada(180,true).some(([,s])=>/folha|deslize|luzes/i.test(s)));
  const banco=readFileSync(new URL('../'+ARQUIVO,import.meta.url));
  assert.equal(banco.length,TAMANHO);
  assert.equal('voz-'+createHash('sha256').update(banco).digest('hex').slice(0,10)+'.bin',ARQUIVO);
  let pos=0;
  for(const [de,n] of Object.values(ONDE).sort(([a],[b])=>a-b)){
    assert.equal(de,pos);
    pos+=n;
  }
  assert.equal(pos,TAMANHO);
  for(const [i,x] of trechos.entries()){
    const [de,n]=ONDE[x.texto.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()];
    const a=banco.subarray(de,de+n);
    assert.equal(a.toString('ascii',0,4),'fLaC');
    const bits=a.readBigUInt64BE(18);
    assert.equal(Number(bits>>44n),taxa);
    const ms=x.fimExclusivoMs-x.inicioMs;
    assert.equal(Number(bits&0xfffffffffn),ms*taxa/1000);
    assert.ok(x.tempo+ms/1000<(i===14?9:i===13?180:trechos[i+1].tempo));
  }
});

test('Cada texto de narração previsto tem entrada no banco ou frase exata no roteiro complementar',async()=>{
  const {EMOCOES,PENSAMENTOS,paraVape}=await import('../conteudo.mjs');
  const chave=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const frases=new Set([RAJADA_MOUSE,'Acompanhe com calma. Aqui a mata fica parada e as frases conduzem.',
    'Voz ligada.','Pronto. Guarde o celular. Apertou de novo, volte.','Puxe o ar','Solte devagar',
    ...Object.values(K.APERTO),...K.ONDA.map(x=>x[1]),...K.GOLE,K.PARE,...K.cuidado({insulina:true}),
    ...FALAS_RAJADA.map(x=>x[1]),...[...EMOCOES,...PENSAMENTOS].flatMap(x=>x.slice(1))]);
  for(let i=0;i<24;i++)frases.add(K.pedido(i));
  for(const sentiu of [false,true]){
    for(const no of ['entra','volante','acucar','dor','corpo','galhos','segurar','onda','agua','longe','motivo','respirar','pergunta','checar','gente','mal']){
      frases.add(K.mostrar({no,feitas:[],sentiu},{}).fala);
    }
  }
  for(const noite of [false,true])for(const no of ['andar','rajada']){
    for(const [,s] of K.falas(no,{vezes:0,noite}))frases.add(s);
  }
  for(const s of [...frases])frases.add(paraVape(s));
  const faltam=[...frases].filter(s=>!ONDE[chave(s)]).sort();
  const doc=readFileSync(new URL('../docs/NARRACOES-COMPLEMENTARES.md',import.meta.url),'utf8');
  assert.deepEqual(faltam,[...doc.matchAll(/^\d+\. (.+)$/gm)].map(m=>m[1]).sort());
});
