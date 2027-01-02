// Executar com node --test jogos.test.mjs. CHROME pode apontar a um Chromium local.
// Playwright é usado só pela suíte de navegador, nunca pela aplicação.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { jogosHTML } from './jogos.mjs';

test('Galeria e referências locais', () => {
  const html = jogosHTML();
  assert.equal(html.match(/data-jogo=/g).length, 19);
  for (const destino of ['socorro', 'pratica/galhos', 'pratica/rajada']) assert.ok(html.includes('#/'+destino));
  assert.doesNotMatch(html, /<script|onclick=|src=|data-faz=/);
  for (const id of ['36871835', '100895', '28150', '35822447', '39864026']) assert.ok(html.includes(id));
});

let chromium;
try { ({chromium} = createRequire(import.meta.url)('playwright')); }
catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
test('Quinze jogos, variações, sorteio, desenho, gestos, teclado, ritmos, reinício e limpeza', {skip: !chromium && 'Instale Playwright para executar a suíte do navegador'}, async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME});
  t.after(() => browser.close());
  const p = await browser.newPage({viewport:{width:360,height:740},hasTouch:true});
  const erros = [];
  p.on('pageerror', e => erros.push(e.message));
  p.setDefaultTimeout(3000);
  await p.route('**/*', r => {
    const nome = new URL(r.request().url()).pathname.slice(1);
    if (!nome) return r.fulfill({contentType:'text/html',body:'<meta charset="utf-8"><link rel="stylesheet" href="estilo.css"><link rel="stylesheet" href="jogos.css"><main></main>'});
    if (['desafios.mjs','tabuleiros.mjs','jogos.mjs','mata.mjs','jogos-base.mjs','jogos-novos.mjs','estilo.css','jogos.css','fontes/news-normal.woff2','fontes/manrope.woff2'].includes(nome))
      return r.fulfill({path:fileURLToPath(new URL(nome,import.meta.url))});
    return r.abort();
  });
  await p.goto('http://localhost/');
  await p.clock.install();
  await p.evaluate(async () => {
    const {jogosHTML,montarJogos} = await import('./jogos.mjs');
    const root = document.querySelector('main');
    root.innerHTML = jogosHTML();
    window.desmontar = montarJogos(root);
  });
  const abrir = nome => p.tap('[data-jogo='+nome+']');
  const acao = nome => p.tap('[data-j='+nome+']');
  const tocar = i => p.tap('[data-casa="'+i+'"]');
  const fim = async () => {
    assert.ok(await p.isVisible('.j-final'));
    await acao('repetir');
    assert.ok(await p.isHidden('.j-final'));
    await acao('voltar');
    assert.ok(await p.isVisible('.j-menu'));
  };
  await acao('classicos');
  for (const f of ['Focar','Distrair','Acalmar','Todos']) {
    await p.tap('[data-filtro='+f+']');
    assert.equal(await p.locator('.j-capa:visible').count(), f==='Todos'?15:5);
  }
  await abrir('barco');
  assert.equal(await p.getAttribute('[data-j=efeitos]','aria-pressed'),'false');
  await acao('efeitos');
  assert.equal(await p.getAttribute('[data-j=efeitos]','aria-pressed'),'true');
  await acao('efeitos');
  for(let i=0;i<5;i++) await acao('soprar');
  await fim();
  await p.emulateMedia({reducedMotion:'reduce'});
  await abrir('lago');
  for(let i=0;i<9;i++) await p.tap('[data-estado=broto]');
  await fim();
  assert.equal(await p.locator('.j-faiscas').count(),0);
  await p.emulateMedia({reducedMotion:'no-preference'});
  await abrir('bolhas');
  const caixa=await p.locator('.j-grade').boundingBox();
  await p.mouse.move(caixa.x+30,caixa.y+30);
  await p.mouse.down();
  await p.mouse.move(caixa.x+caixa.width-30,caixa.y+30,{steps:15});
  await p.mouse.up();
  assert.equal(await p.locator('[data-estado=ok]').count(),4);
  for(let i=4;i<16;i++) await tocar(i);
  await fim();
  await abrir('mandala');
  await acao('petala');
  await acao('desfazer');
  assert.ok(await p.isDisabled('[data-j=pronta]'));
  await acao('refazer');
  assert.equal(await p.locator('.j-tinta-svg>g').count(),1);
  await acao('desfazer');
  await acao('traco');
  await p.tap('.j-tinta button:nth-child(2)');
  const papel=await p.locator('.j-papel').boundingBox();
  await p.mouse.move(papel.x+70,papel.y+100);
  await p.mouse.down();
  await p.mouse.move(papel.x+130,papel.y+190,{steps:14});
  await p.mouse.up();
  assert.ok((await p.locator('.j-tinta-svg path').first().getAttribute('d')).includes('L'));
  await acao('pronta');
  const arte=await p.locator('a[download]').evaluate(async a=>(await fetch(a.href)).text());
  assert.match(arte,/svg xmlns=/);
  assert.match(arte,/stroke-width="2.6"/);
  assert.doesNotMatch(arte,/script|foreignObject|href=/i);
  await fim();
  await abrir('estrelas');
  await acao('dica');
  for(let i=1;i<=10;i++) await p.getByRole('button',{name:'Estrela '+i,exact:true}).tap();
  await fim();
  await abrir('luzes');
  for(let i=2;i<6;i++){
    const seq=await p.locator('.j-fila span').evaluateAll(l=>l.map(x=>x.ariaLabel));
    assert.equal(seq.length,i);
    await acao('ver');
    for(const nome of seq) await p.getByRole('button',{name:nome,exact:true}).tap();
  }
  await fim();
  for(const id of ['caminho','palavras','colheita']){
    await abrir(id);
    await p.evaluate(id=>{
      const q=s=>document.querySelector(s);
      for(let partida=0;partida<16;partida++){
        for(let n=0;n<32 && q('.j-final').hidden;n++){
          if(id!=='colheita') q('[data-j=dica]').click();
          else {
            const casas=[...document.querySelectorAll('[data-casa]')];
            const nomes=casas.map(b=>b.ariaLabel.split(', ').at(-1));
            const livre=i=>nomes[i]!=='vazio';
            const grupo=nomes.findIndex((x,i)=>livre(i) && ((i%4!==3 && nomes[i+1]===x) || nomes[i+4]===x));
            casas[grupo<0?nomes.findIndex((_,i)=>livre(i)):grupo].click();
          }
        }
        if(q('.j-final').hidden) throw Error(id+': '+q('.j-status').textContent);
        if(partida<15) q('[data-j=repetir]').click();
      }
    },id);
    await fim();
  }
  for(const [id,total] of [['pares',16],['serra',16],['jardim',16]]){
    await abrir(id);
    await p.tap('[data-nivel="2"]');
    assert.equal(await p.locator('[data-casa]').count(),total);
    if(id==='serra'){
      await p.evaluate(()=>{for(let i=0;i<16;i++) document.querySelector('[data-j=dica]').click()});
      assert.ok(await p.isVisible('.j-final'));
    }
    await acao('voltar');
  }
  await p.tap('[data-filtro=Focar]');
  const escolhidos=new Set();
  for(let i=0;i<5;i++){
    await acao('sortear');
    escolhidos.add(await p.textContent('.j-partida h2'));
    await acao('voltar');
  }
  assert.equal(escolhidos.size,5);
  await p.tap('[data-filtro=Todos]');
  await abrir('pares');
  await p.locator('[data-casa]').first().focus();
  await p.keyboard.press('ArrowRight');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.casa),'1');
  await p.evaluate(() => {
    const cartas = [...document.querySelectorAll('[data-casa]')], vistas = {};
    for (const b of cartas) {
      b.click();
      const nome = b.ariaLabel.split(', ')[1];
      (vistas[nome] ??= []).push(b);
    }
    for (const par of Object.values(vistas)) par.forEach(b=>b.click());
    for (const par of Object.values(vistas)) par.forEach(b=>b.click());
  });
  await fim();
  await abrir('serra');
  const antes=await p.locator('[data-casa="0"]').getAttribute('aria-label');
  const de=await p.locator('[data-casa="0"]').boundingBox(), para=await p.locator('[data-casa="8"]').boundingBox();
  await p.mouse.move(de.x+20,de.y+20);
  await p.mouse.down();
  await p.mouse.move(para.x+20,para.y+20,{steps:9});
  await p.mouse.up();
  assert.ok((await p.locator('[data-casa="8"]').getAttribute('aria-label')).endsWith(antes.split('. ')[1]));
  await acao('numeros');
  await tocar(0);
  await tocar(1);
  await p.evaluate(()=>{for(let i=0;i<9;i++) document.querySelector('[data-j=dica]').click()});
  await fim();
  await abrir('trilha');
  await acao('trocar');
  for(let i=0;i<3;i++) await acao('achei');
  await fim();
  await abrir('velha');
  await p.evaluate(()=>document.querySelectorAll('[data-casa]').forEach(b=>b.click()));
  await fim();
  await abrir('velha');
  await p.tap('[data-nivel="2"]');
  for(const i of [0,3,1,4,2]) await tocar(i);
  assert.match(await p.textContent('.j-status'),/sol fez uma linha/);
  await acao('voltar');
  await abrir('velha');
  await p.tap('[data-nivel="1"]');
  await tocar(0);
  assert.match(await p.locator('[data-casa="4"]').getAttribute('aria-label'),/lua/);
  await acao('voltar');
  await abrir('caminho');
  await p.locator('[data-casa="0"]').focus();
  const direita=(await p.textContent('.j-status')).includes('direita');
  await p.keyboard.press(direita?'ArrowRight':'ArrowDown');
  assert.match(await p.getAttribute('[data-casa="'+(direita?1:4)+'"]','aria-label'),/borboleta/);
  await acao('voltar');
  await abrir('jardim');
  await p.evaluate(()=>{
    for(let i=0;i<3;i++){
      const alvo = document.querySelector('.j-alvo b').textContent;
      [...document.querySelectorAll('[data-casa]')].filter(b=>b.ariaLabel.endsWith(alvo)).forEach(b=>b.click());
    }
  });
  await fim();
  await abrir('sopro');
  await acao('alternar');
  await p.clock.runFor(4200);
  assert.equal(await p.textContent('.j-flor strong'),'Solte o ar');
  await acao('alternar');
  await p.clock.runFor(9000);
  assert.equal(await p.textContent('.j-flor strong'),'Pausa');
  await acao('alternar');
  await acao('parar');
  await acao('longo');
  await acao('alternar');
  await p.clock.runFor(4100);
  await acao('pular');
  assert.equal(await p.textContent('.j-flor strong'),'Solte o ar');
  await p.clock.runFor(47000);
  await fim();
  await abrir('sopro');
  await acao('alternar');
  await p.evaluate(()=>window.desmontar());
  await p.clock.runFor(70000);
  assert.equal(await p.textContent('.j-flor strong'),'Puxe o ar');
  await acao('voltar');
  assert.ok(await p.isHidden('.j-menu'));
  assert.deepEqual(erros,[]);
});

test('Desafios: toque, fase seguinte, gesto de troca e saída no meio da animação', {skip:!chromium}, async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME});
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:360,height:740},hasTouch:true});
  const erros=[];
  p.on('pageerror',e=>erros.push(e.message));
  p.setDefaultTimeout(4000);
  await p.route('**/*',r=>{
    const nome=new URL(r.request().url()).pathname.slice(1);
    if(!nome)return r.fulfill({contentType:'text/html',body:'<meta charset="utf-8"><link rel="stylesheet" href="estilo.css"><link rel="stylesheet" href="jogos.css"><main></main>'});
    if(/^(?:jogos(?:-base|-novos)?|mata|desafios|tabuleiros)\.mjs$|^(?:jogos|estilo)\.css$/.test(nome))
      return r.fulfill({path:fileURLToPath(new URL(nome,import.meta.url))});
    return r.abort();
  });
  await p.goto('http://localhost/');
  await p.evaluate(async()=>{
    const {jogosHTML,montarJogos}=await import('./jogos.mjs');
    const root=document.querySelector('main');root.innerHTML=jogosHTML();montarJogos(root);
  });
  const abriu=k=>p.tap('[data-jogo='+k+']');
  const acao=k=>p.tap('[data-j='+k+']');
  await abriu('setas');
  await acao('pista');await p.locator('.d-dica').first().tap();
  await p.waitForTimeout(270);
  assert.ok(await p.locator('[data-estado=vazio]').count()>0);
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.evaluate(()=>{
    const q=s=>document.querySelector(s);
    for(let i=0;i<36&&q('.j-final').hidden;i++){q('[data-j=pista]').click();q('.d-dica').click();}
  });
  await acao('avancar');
  assert.equal(await p.textContent('.j-partida h2 small'),'Fase 2');
  await acao('voltar');
  await abriu('bolhas');await acao('pista');
  const [a,b]=await Promise.all((await p.locator('.d-dica').all()).map(x=>x.boundingBox()));
  await p.mouse.move(a.x+a.width/2,a.y+a.height/2);
  await p.mouse.down();await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:4});await p.mouse.up();
  assert.match(await p.textContent('.d-painel'),/10 trocas/);
  await acao('pista');
  await p.locator('.d-dica').first().tap();
  assert.equal(await p.locator('.d-sel').count(),1);
  await acao('pista');await p.emulateMedia({reducedMotion:'no-preference'});
  const dupla=await p.locator('.d-dica').all();
  const locais=await Promise.all(dupla.map(x=>x.getAttribute('data-casa')));
  for(const i of locais)await p.tap('[data-casa="'+i+'"]');
  await acao('voltar');await abriu('barco');await acao('reto');
  await p.waitForTimeout(400);
  assert.match(await p.textContent('.d-painel'),/14 remadas/);
  assert.equal(await p.locator('.d-barco .d-acoes svg').count(),3);
  await acao('voltar');await abriu('colheita');
  await acao('girar');await p.tap('[data-casa="2"]');
  assert.ok(await p.locator('[data-estado=bloco]').count()>=2);
  await acao('voltar');await abriu('velha');await p.tap('[data-nivel="2"]');
  for(const i of [0,1,0,1,0,1,0])await p.tap('[data-casa="'+i+'"]');
  assert.match(await p.textContent('.j-status'),/sol alinhou quatro/);
  assert.deepEqual(erros,[]);
});
