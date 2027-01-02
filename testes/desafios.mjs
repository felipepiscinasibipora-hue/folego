import {test} from 'node:test';
import assert from 'node:assert/strict';
import {criarDesafio, desafios, linhas, trocaValida, encaixe, quatro} from '../desafios.mjs';
import {banco} from '../jogos-novos.mjs';

const abrir=(id,l=0,f=1)=>criarDesafio(id,l,banco,f);
const indices=g=>g.a.map((_,i)=>i);
test('As 16 regras abrem em três níveis e sem vitória automática',()=>{
  assert.equal(Object.keys(desafios).length,16);
  for(const k of Object.keys(desafios))for(let l=0;l<3;l++){
    const g=abrir(k,l);assert.ok(g.a.length && !g.fim && g.valor<g.meta,k);
    assert.ok(g.info().every(x=>!x.includes('undefined')),k);
  }
});
test('Setas: bloqueio preserva as peças e toda fase admite saídas até o fim',()=>{
  let bloqueadas=0;
  for(let f=1;f<=60;f++){
    const g=abrir('setas',f%3,f);
    const obstaculo=g.setas.find(p=>p.frente.some(x=>g.a[x]!=null));
    if(obstaculo){
      const antes=g.a.slice();g.jogar(obstaculo.caminho.at(-1));
      assert.deepEqual(g.a,antes);assert.equal(g.falhas,1);bloqueadas++;
    }
    for(let j=0;j<g.meta;j++){
      const livres=g.setas.filter(p=>g.a[p.caminho[0]]!=null && p.frente.every(x=>g.a[x]==null));
      assert.ok(livres.length);
      g.jogar(livres.at(-1).caminho.at(-1));
    }
    assert.ok(g.fim.ok && g.a.every(x=>x==null));
  }
  assert.ok(bloqueadas>50);
});
test('Bolhas: primeiro toque não pontua, troca inválida é neutra, cascatas assentam com nova troca',()=>{
  for(let t=0;t<40;t++){
    const g=abrir('bolhas',t%3);
    const inicio=g.a.slice();g.jogar(0);assert.equal(g.valor,0);g.jogar(0);
    const par=indices(g).find(i=>i%6<5&&g.a[i]===g.a[i+1]);
    if(par!=null){g.jogar(par);g.jogar(par+1);assert.deepEqual(g.a,inicio);assert.equal(g.vez,0);}
    for(let k=0;!g.fim && k<=g.max;k++){
      assert.equal(linhas(g.a,6).size,0);
      const [i,j]=trocaValida(g.a,6);g.jogar(j,null,i);assert.equal(g.vez,k+1);
    }
    assert.ok(g.fim);assert.ok(g.valor>=g.vez*30);
  }
});
test('Blocos: borda, rotação, colisão e linha completa',()=>{
  const g=abrir('colheita');
  const forma=[[0,0],[1,0]];g.pecas[0]={forma,cor:1};
  assert.deepEqual(encaixe(g.a,7,forma,6),[]);g.jogar(6);assert.equal(g.vez,0);
  g.jogar(null,'girar');assert.deepEqual(encaixe(g.a,7,g.pecas[0].forma,6),[6,13]);
  g.jogar(null,'girar');g.a.fill(2,0,5);g.jogar(4);assert.equal(g.vez,0);
  g.jogar(5);assert.equal(g.valor,1);assert.ok(g.a.slice(0,7).every(x=>x==null));
});
test('Lago, constelações, serra e labirinto são solucionáveis e a pista não joga sozinha',()=>{
  for(const id of ['lago','estrelas','serra','caminho'])for(let t=0;t<24;t++){
    const g=abrir(id,t%3);
    for(let k=0;!g.fim&&k<400;k++){
      g.jogar(null,'pista');assert.equal(g.vez,k);
      assert.ok(Number.isInteger(g.dica[0]),id);g.jogar(g.dica[0]);
    }
    assert.ok(g.fim?.ok,id);
  }
});
test('Pares, letras e luzes exigem memória, tentativas e ordem correta inclusive inversa',()=>{
  for(let l=0;l<3;l++){
    const p=abrir('pares',l);
    for(const x of new Set(p.a)){p.jogar(p.a.indexOf(x));p.jogar(p.a.lastIndexOf(x));}
    assert.ok(p.fim.ok);
    const g=abrir('palavras',l);
    while(!g.fim){
      assert.ok(g.a.length<=8);
      for(const letra of g.alvo)g.jogar(g.a.findIndex((v,i)=>!g.sel.includes(i)&&v===letra));
      g.jogar(null,'testar');
    }
    assert.ok(g.fim.ok);
    const h=abrir('luzes',l);
    while(!h.fim){
      h.jogar(null,'ver');
      for(const i of l===2?h.seq.slice().reverse():h.seq.slice())h.jogar(i);
    }
    assert.ok(h.fim.ok);
  }
});
test('Rio, mandala, fusão, jardim e expansão têm objetivos independentes',()=>{
  for(let l=0;l<3;l++){
    const b=abrir('barco',l);
    while(!b.fim)b.jogar(b.a.slice(15,20).indexOf(1)+15);
    assert.ok(b.fim.ok);
    const g=abrir('mandala',l);
    for(const [k,i] of [['m',1],['b',2]])while(!g.fim&&g.aneis[i])g.jogar(null,k+(g.aneis[i]>3?'+':'-'));
    assert.ok(g.fim.ok);
    const s=abrir('sopro',l);
    s.a.fill(0);s.a.fill(2,0,4);s.jogar(null,'oeste');
    assert.deepEqual(s.a.slice(0,2),[4,4]);
    const j=abrir('jardim',l);j.a.fill(0);j.jogar(1);assert.ok(j.fim.ok);
    const t=abrir('trilha',l);const v=t.valor;t.jogar(0);assert.equal(t.vez,0);t.jogar(1);assert.ok(t.valor>v);
  }
});
test('Quatro em linha com gravidade, sem atravessar bordas',()=>{
  const g=abrir('velha',2);
  for(const i of [0,1,0,1,0,1,0])g.jogar(i);
  assert.deepEqual(g.sel,[12,18,24,30]);assert.ok(g.fim.ok);
  const a=Array(36).fill(0);a.fill(1,4,8);assert.equal(quatro(a,6),undefined);
});
