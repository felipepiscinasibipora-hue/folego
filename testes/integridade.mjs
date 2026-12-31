import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../estado.mjs';
import { PRATICAS, PASSOS_TRAVESSIA } from '../conteudo.mjs';
import { cuidado } from '../condutor.mjs';
const d = n => E.somar(E.dia(), n);
test('lacunas não geram dias nem economia', () => {
  E.trocar({v:1,data:d(-7),cig:20,preco:10});
  assert.equal(E.livres(),0);
  assert.equal(E.economia(),null);
});
test('total, sequência até ontem, consumo, limites e restauração', () => {
  E.trocar({v:1,data:d(-7),cig:20,preco:10,dias:{
    [d(-8)]:'livre',[d(-7)]:'livre',[d(-6)]:'fumei',[d(-3)]:'livre',
    [d(-2)]:'?', [d(-1)]:'livre',[d(0)]:'livre',[d(1)]:'livre'
  }});
  assert.deepEqual(E.resumo(),{total:3,sequencia:1});
  assert.equal(E.economia(),30);
  E.trocar({...E.e,tipo:'vape'});
  assert.equal(E.economia(),null);
  assert.equal(E.livres(),0); // o registro de cigarro não prova um dia sem vape
  assert.equal(E.painel().anteriores,4);
  E.trocar({...E.e,tipo:'cigarro'});
  E.e.dias[d(-1)]='fumei';
  assert.deepEqual(E.resumo(),{total:2,sequencia:0});
});
test('treino separado e relato antigo desconhecido', () => {
  const t=Date.now();
  E.trocar({v:1,ondas:[{t,tr:true},{t},{t,relato:'adiei'},{t,relato:'aliviou'}]});
  assert.deepEqual(E.episodios().map(o=>o.relato),[null,'adiei','aliviou']);
  assert.equal(E.livres(),0);
});
test('segurança e escopo', () => {
  assert.match(cuidado({insulina:true}).join(' '),/nada pela boca/);
  assert.equal(Object.keys(PRATICAS).length,11);
  assert.equal(PASSOS_TRAVESSIA.length,22);
  assert.equal(PASSOS_TRAVESSIA.at(-1)[0],90);
});
