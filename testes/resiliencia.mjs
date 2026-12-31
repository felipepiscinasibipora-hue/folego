import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../estado.mjs';
let valor = null, falha = false;
globalThis.localStorage = {
  getItem: () => valor,
  setItem(k,v) { if(falha) throw new Error('quota'); valor = v; },
  removeItem() { valor = null; }
};
const d = n => E.somar(E.dia(),n);
test('cópia antiga completa, datas, dados sensíveis e falha de escrita',()=>{
  E.reler(true);
  const base = { ...E.e, inicio:d(-8), data:d(-7), dias:{[d(-1)]:'livre'}, remedios:['insulina'] };
  delete base.produtos;
  assert.ok(E.restaurar(base));
  assert.equal(E.livres(),1);
  const original=valor;
  for (const dano of [{v:1}, {...base,v:2}, {...base,remedios:['xxx']}, {...base, dias: {'2024-02-30':'livre'}},
      {...base, dias:{[d(0)]:'livre'}}, {...base,data:[d(-2)]}, {...base,ondas:[null]}, {...base,data:'2023-02-29'}]) {
    assert.equal(E.restaurar(dano),false);
    assert.equal(valor,original);
  }
  falha=true;
  assert.equal(E.restaurar({...base,remedios:[]}),false);
  assert.deepEqual(E.e.remedios,['insulina']);
  assert.equal(valor, original);
  falha=false;
  E.reler(true);
  assert.equal(E.livres(),1);
  assert.ok(E.copiaValida(JSON.parse(valor)));
});
test('dados corrompidos não são substituídos por abertura ou edição',()=>{
  for(const s of ['{"v":1}','{','null']) {
    valor=s; E.reler(true);
    assert.equal(E.falha,'ilegivel');
    assert.equal(E.salvar({inicio:d(0)}),false);
    assert.equal(valor,s);
  }
  assert.ok(E.apagar());
});
test('uma cópia em memória desatualizada não deve ressuscitar dados',()=>{
  E.salvar({inicio:d(-2)});
  valor=null;
  assert.equal(E.salvar({inicio:d(-5)}),false);
  assert.equal(valor,null);
  E.reler(true); assert.equal(E.e.inicio,null);
});
test('marca com uso prevalece, registro de vontade não é consumo, lacuna quebra sequência',()=>{
  E.trocar({v:1,data:d(-8),dias:{[d(-7)]:'livre',[d(-2)]:'livre',[d(-1)]:'livre'},marcas:[-2,-1].map(n=>({t:Date.parse(d(n)+'T12:00:00'),f:n===-1}))});
  assert.deepEqual(E.painel(),{total:2,sequencia:0,uso:1,faltam:5,anteriores:0});
  assert.equal(E.seguidos(),1);
  E.salvar({data:d(0)});
  assert.equal(E.seguidos(),0);
  assert.equal(E.painel().anteriores,2);
  E.trocar({v:1,tipo:'vape',data:d(5),reduzir:true,cig:18});
  assert.equal(E.metaDeHoje(),null);
});
