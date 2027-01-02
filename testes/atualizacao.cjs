// Duas versões geradas de verdade, em subdiretório como no Pages. Perfil temporário.
const { chromium } = require('playwright');
const assert = require('node:assert/strict'), fs = require('node:fs'), http = require('node:http');
const path = require('node:path'), { once } = require('node:events'), { execFileSync } = require('node:child_process');
const nova = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'folego-'));
let raiz = '.', falha = '', erros = [];
const server = http.createServer((req, res) => {
  if (!req.url.startsWith('/folego/')) return res.writeHead(404).end();
  const nome = req.url.slice(8).split('?')[0] || 'index.html';
  if (!/^(fontes\/)?[\w-]+\.(js|mjs|css|webmanifest|html|svg|png|woff2|bin)$/.test(nome))
    return res.writeHead(404).end();
  const mime = { js:'text/javascript', mjs:'text/javascript', html:'text/html', css:'text/css',
    webmanifest:'application/manifest+json', svg:'image/svg+xml', png:'image/png', woff2:'font/woff2' };
  const arq = path.join(raiz, nome);
  if (!fs.existsSync(arq)) return res.writeHead(404).end();
  res.setHeader('Content-Type', mime[nome.split('.').pop()] || 'application/octet-stream');
  res.setHeader('Cache-Control','no-store');
  if (nome === 'refugio.css' && falha === 'rede') return res.destroy();
  if (nome === 'refugio.css' && falha === 'integridade') return res.end('/* cache de outra versão */');
  res.end(fs.readFileSync(arq));
});

async function aguardar(pagina, condicao, arg) {
  const fim = Date.now() + 10000;
  while (!(await pagina.evaluate(condicao, arg))) {
    if (Date.now() > fim) throw Error('Condição não atendida: ' + condicao);
    await pagina.waitForTimeout(60);
  }
}

async function executar() {
  for (const nome of fs.readdirSync('.').filter(n => n === 'ferramentas' || n === 'fontes' ||
    /\.(mjs|js|css|webmanifest|html|svg|png|bin)$/.test(n))) {
    fs.cpSync(nome, path.join(nova, nome), { recursive: true });
  }
  fs.appendFileSync(path.join(nova, 'refugio.css'), '\n:root{--versao-qa:segunda}\n');
  const alvo = execFileSync(process.execPath, ['ferramentas/versao.mjs'], { cwd: nova, encoding:'utf8' }).trim();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = 'http://127.0.0.1:' + server.address().port + '/folego/';
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
  try {
    const ctx = await browser.newContext({viewport:{width:360,height:640}, reducedMotion:'reduce', locale:'pt-BR'});
    ctx.setDefaultTimeout(11000);
    ctx.on('page', p => p.on('pageerror', e => erros.push(e.message)));
    const p = await ctx.newPage(), manual = p.locator('#verificar-versao'), painel = p.locator('.nova-versao');
    const agora = painel.getByText('Atualizar agora'), adiar = painel.getByText('Mais tarde');
    const esperar = t => p.getByText(t, {exact:false}).first().waitFor();
    const troca = async rota => { await p.goto(url + '#/' + rota); await p.waitForSelector('body[data-tela="' + rota.split('/')[0] + '"]'); };
    const tempo = p => p.evaluate(() => performance.timeOrigin);
    const local = p => p.evaluate(() => JSON.stringify(localStorage));
    await troca('mais');
    await p.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
    await p.evaluate(async () => {
      const E = await import('./estado.mjs'), hoje = E.dia(), ontem = E.somar(hoje, -1);
      const dados = E.limpar({...E.e, inicio:ontem, data:ontem, visto:hoje, cig:12, preco:16,
        fixa:'respirar', frase:'Frase de teste', razao:'Razão de teste', razoes:['Família'],
        forcas:[{motivo:'Passear',frase:'Com calma'}], planos:[{m:'cafe',entao:'beber água'}],
        dias:{[ontem]:'livre'}, notas:{respirar:[2,1]}, feitos:{m1:ontem},
        marcas:[{t:Date.now()-90000000,f:true}], ondas:[{t:Date.now()-10000,a:7,d:3,p:'respirar'}]});
      if (!E.salvar(dados)) throw Error('perfil');
      localStorage.setItem('outra.chave','preservar');
      sessionStorage.setItem('outra.sessao','preservar');
      await (await caches.open('folego-voz')).add((await import('./vozes.mjs')).ARQUIVO);
    });
    const perfil = await local(p), inicial = await tempo(p);
    await manual.click();
    await esperar('Nenhuma atualização');
    assert.equal(await painel.count(), 0);
    const cdp = await ctx.newCDPSession(p);
    assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors, []);
    const app = await browser.newContext({viewport:{width:390,height:844}, reducedMotion:'reduce'});
    await app.addInitScript(() => Object.defineProperty(navigator, 'standalone', {value:true}));
    const tela = await app.newPage();
    await tela.goto(url + '#/mais');
    await tela.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated');
    assert.equal(await tela.locator('a[href="#/instalar"]').count(),0);
    const inicio = await tempo(tela);
    raiz = nova;
    await tela.locator('#verificar-versao:enabled').waitFor();
    await tela.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));

    await tela.locator('.nova-versao .acao').waitFor();
    await tela.evaluate(() => {
      navigator.serviceWorker.addEventListener('message', e => {
        if (e.data?.tipo === 'folego-confirmar') location.hash = '#/socorro';
      });
    });
    await tela.locator('.nova-versao .acao').click();
    await tela.waitForSelector('body[data-tela="socorro"]');
    await tela.waitForFunction(() => navigator.serviceWorker.controller.state === "activated");
    await aguardar(tela, async id => {
      const c = await caches.open('folego-pwa-controle');
      const r = await c.match('.folego-versoes');
      return r && (await r.json()).atual === 'folego-pwa-' + id;
    }, alvo);
    assert.equal(await tempo(tela),inicio);
    assert.equal(await tela.evaluate(async () => (await (await fetch('refugio.css')).text()).includes('--versao-qa')),false);
    await app.setOffline(true);
    const reaberta = await app.newPage();
    await reaberta.goto(url + '#/mais');
    await reaberta.waitForSelector('#verificar-versao');
    assert.equal(await reaberta.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--versao-qa')),'segunda');
    assert.equal(await tempo(tela),inicio);
    await app.close();
    console.log('OK instalação sem erros no CDP, standalone e retorno simulados, SOS na confirmação conserva versão, nova janela offline atualizada');
    for (falha of ['rede','integridade']) {
      await manual.click();
      await esperar('Não foi possível atualizar');
      await aguardar(p, async () => !(await navigator.serviceWorker.ready).installing);
      assert.equal(await p.evaluate(async () => !!(await navigator.serviceWorker.ready).waiting),false);
      assert.equal(await tempo(p), inicial);
      assert.equal(await local(p),perfil);
      assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--versao-qa')), '');
      console.log('OK falha de', falha, 'mantém o pacote anterior');
    }
    falha = '';
    await ctx.setOffline(true);
    await manual.click();
    await esperar('Sem conexão');
    await p.reload();
    await manual.waitFor();
    assert.equal(await local(p), perfil);
    await troca('preferencias');
    await p.locator('#pref select').selectOption('onda');
    await ctx.setOffline(false);
    await aguardar(p, async () => !!(await navigator.serviceWorker.ready).waiting);
    assert.equal(await p.locator('#pref select').inputValue(),'onda');
    assert.equal(await painel.count(),0);
    console.log('OK offline, reconexão automática, formulário preservado');
    for (const rota of ['socorro','pratica/respirar','jogos']) {
      await troca(rota);
      assert.equal(await painel.count(),0);
    }
    await troca('mais');
    await adiar.click();
    await troca('hoje');
    await troca('mais');
    await p.reload();
    await manual.waitFor();
    await p.waitForTimeout(500);
    assert.equal(await painel.count(),0);
    await manual.click();
    await agora.waitFor();
    if (process.env.CAPTURAS) {
      await painel.scrollIntoViewIfNeeded();
      await p.screenshot({path:path.join(process.env.CAPTURAS,'atualizar.png')});
    }
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
    console.log('OK aviso só em telas seguras, Mais tarde persiste na aba e a busca manual o reabre');
    const outra = await ctx.newPage();
    await outra.goto(url + '#/socorro');
    await outra.waitForSelector('body[data-tela="socorro"]');
    const inicioSOS = await tempo(outra);
    await p.bringToFront();
    await agora.click();
    await esperar('Há outra janela');
    assert.equal(await tempo(outra),inicioSOS);
    assert.ok(outra.url().endsWith('#/socorro'));
    await outra.goto(url + '#/preferencias');
    await outra.locator('#pref select').selectOption('onda');
    await p.bringToFront();
    await agora.click();
    await esperar('Há outra janela');
    assert.equal(await outra.locator('#pref select').inputValue(), 'onda');
    await outra.close();
    console.log('OK segunda aba em SOS veta a troca');
    const antes = await tempo(p);
    await p.evaluate(async () => {
      const { voz } = await import('./som.mjs');
      voz.ligada = true;
      voz.pedida();
      voz.falar('Perceba como você se sente agora. Sem precisar mudar nada.');
    });
    await p.waitForFunction(() => document.querySelector('.nova-versao .acao'));
    await p.waitForFunction(async()=> (await import('./som.mjs')).voz.ocupada);
    await agora.click();
    assert.equal(await tempo(p), antes);
    assert.equal(await painel.count(), 0);
    await aguardar(p, async () => !(await import('./som.mjs')).voz.ocupada);
    await manual.click();
    await agora.waitFor();
    console.log('OK narração em curso impede a troca');
    await p.evaluate(async id => {
      const c = await caches.open('folego-pwa-' + id);
      await c.delete('refugio.css');
    }, alvo);
    falha = 'rede';
    await agora.click();
    await esperar('Não foi possível atualizar');
    assert.equal(await tempo(p), antes);
    falha = '';
    await agora.click();
    await p.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue('--versao-qa') === 'segunda');
    await esperar('Fôlego atualizado.');
    const depois = await tempo(p);
    assert.notEqual(depois,antes);
    await p.waitForTimeout(900);
    assert.equal(await tempo(p),depois);
    assert.equal(await painel.count(),0);
    assert.equal(await local(p),perfil);
    assert.equal(await p.evaluate(() => sessionStorage.getItem('outra.sessao')),'preservar');
    console.log('OK cache incompleto vetado, recuperação, confirmação após uma só recarga, dados idênticos');
    await ctx.setOffline(true);
    await p.reload();
    await manual.waitFor();
    assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--versao-qa')), 'segunda');
    assert.equal(await local(p),perfil);
    assert.deepEqual(erros,[]);
    console.log('OK segunda versão offline, sem exceções');
  } finally { await browser.close(); }
}
executar().catch(e => { console.error(e, erros); process.exitCode = 1; })
  .finally(() => { server.close(); fs.rmSync(nova,{recursive:true,force:true}); });
