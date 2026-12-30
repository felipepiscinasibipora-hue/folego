// Executar com node --test jogos.test.mjs. CHROME pode apontar a um Chromium local.
// Playwright é usado só pela suíte de navegador, nunca pela aplicação.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { jogosHTML } from './jogos.mjs';

test('Galeria e referências locais', () => {
  const html = jogosHTML();
  assert.equal(html.match(/data-jogo=/g).length, 6);
  for (const destino of ['socorro', 'pratica/galhos', 'pratica/rajada']) assert.ok(html.includes('#/'+destino));
  assert.doesNotMatch(html, /<script|onclick=|src=|data-faz=/);
  for (const id of ['36871835', '100895', '28150', '35822447', '39864026']) assert.ok(html.includes(id));
});

let chromium;
try { ({chromium} = createRequire(import.meta.url)('playwright')); }
catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
test('Seis partidas completas, teclado, ritmos, reinício e limpeza', {skip: !chromium && 'Instale Playwright para executar a suíte do navegador'}, async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROME});
  t.after(() => browser.close());
  const p = await browser.newPage({viewport:{width:360,height:740},hasTouch:true});
  const erros = [];
  p.on('pageerror', e => erros.push(e.message));
  p.setDefaultTimeout(3000);
  await p.route('**/*', r => {
    const nome = new URL(r.request().url()).pathname.slice(1);
    if (!nome) return r.fulfill({contentType:'text/html',body:'<meta charset="utf-8"><link rel="stylesheet" href="estilo.css"><link rel="stylesheet" href="jogos.css"><main></main>'});
    if (['jogos.mjs','estilo.css','jogos.css','fontes/news-normal.woff2','fontes/manrope.woff2'].includes(nome))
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
  for (const f of ['Focar','Distrair','Acalmar','Todos']) {
    await p.tap('[data-filtro='+f+']');
    assert.equal(await p.locator('.j-capa:visible').count(), f==='Todos'?6:2);
  }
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
