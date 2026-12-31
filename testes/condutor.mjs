import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../condutor.mjs';
const t = new Date(2026,11,20,2).getTime();
const hist = (p,n,relato='aliviou',dados={}) =>
  Array.from({length:n},(_,i)=>({p,relato,t:t-(i+1)*864e5,...dados}));
test('uma prática inicial sem pergunta, nunca esforço, inclusive com notas antigas',()=>{
  for(const semVoo of [true,false]) for(let vezes=0;vezes<40;vezes++) {
    const f={semVoo, vezes, notas:{andar:[20,20]},podeAndar:true};
    const v=K.comecar(f);
    assert.ok(K.ABREM.includes(v.no));
    if(semVoo)assert.notEqual(v.no,'rajada');
    const primeira=v.no;
    K.responder(v,'outra',f);
    assert.notEqual(v.no,primeira);
  }
});
test('poucos relatos, mistura, ausência e treino não promovem uma prática',()=>{
  const f={aprender:true,historico:[...hist('galhos',2),...hist('galhos',7,'adiei'),...hist('galhos',6,null),
    ...hist('galhos',5,'aliviou',{tr:true}),...hist('respirar',8,'aliviou',{mista:true})]};
  assert.equal(K.sugestao(f,t).motivo,'alternar');
  f.historico.push(...hist('galhos',1));
  assert.equal(K.sugestao(f,t).k,'galhos');
  assert.equal(K.sugestao({...f,aprender:false},t).motivo,'alternar');
  assert.equal(K.sugestao({...f,desde:t},t).motivo,'alternar');
  assert.equal(K.sugestao(f,t+91*864e5).motivo,'alternar');
  assert.equal(K.sugestao({...f,fixa:'respirar'},t).k,'respirar');
  f.historico.push({p:'galhos',relato:'piorou',t});
  assert.notEqual(K.sugestao(f,t).k,'galhos');
});
test('horário pesa com amostra mínima, pode ser ignorado',()=>{
  const historico=[...hist('respirar',7,'igual').map(o=>({...o,t:o.t-12*36e5})),...hist('respirar',3)];
  const s=K.sugestao({aprender:true,historico},t);
  assert.equal(s.horario,true);assert.equal(s.n,3);assert.equal(s.k,'respirar');
});
test('triagem, restrição de esforço e direção prevalecem',()=>{
  const f={podeAndar:false,semForca:true,insulina:true,fixa:'galhos'};
  const v=K.comecar(f);assert.equal(v.no,'acucar');
  K.responder(v,'nao',f);assert.equal(v.no,'galhos');
  K.responder(v,'dirigindo',f);assert.equal(v.no,'volante');
  K.responder(v,'parei',f);
  for(let i=0;i<20;i++){assert.ok(!['andar','segurar','entra'].includes(v.no));K.responder(v,'outra',f)}
  const u={...v,no:'corpo'};K.responder(u,'nao',f);assert.notEqual(u.no,'andar');
});
