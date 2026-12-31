const {chromium}=require('playwright'), assert=require('node:assert/strict');
const fs=require('node:fs'), http=require('node:http');
let base=process.env.BASELINE || '.';
const server=http.createServer((req,res)=>{
  const file=req.url.split('?')[0].slice(1)||'index.html';
  if(!/^[\w./-]+$/.test(file)||file.includes('..')) return res.writeHead(400).end();
  const type={mjs:'text/javascript',js:'text/javascript',html:'text/html',css:'text/css'}[file.split('.').pop()];
  fs.readFile(base+'/'+file,(err,data)=>{
    if(err)return res.writeHead(404).end();
    res.setHeader('Content-Type',type||'application/octet-stream');
    if(file==='sw.js' && base==='.' && !process.env.BASELINE && updated) data=data.toString().replace(/VERSAO = '[^']*'/,"VERSAO = 'update-test'");
    res.end(data);
  });
});
let updated=false;
(async()=>{
  server.listen(0,'127.0.0.1'); await require('node:events').once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port+'/';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  try {
    const ctx=await browser.newContext({viewport:{width:360,height:640},reducedMotion:'reduce'});
    const errors=[];
    let p=await ctx.newPage();
    function listen(){p.setDefaultTimeout(5000);p.on('pageerror',e=>{console.error(e);errors.push(e.message)})}
    listen();
    await p.goto(url);
    await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
    await p.evaluate(async()=>{const E=await import('./estado.mjs');E.salvar({inicio:E.somar(E.dia(),-7),data:E.somar(E.dia(),-7),cuidado:true,remedios:['insulina']})});
    await p.goto(url+'#/socorro');
    await p.waitForTimeout(650);
    await p.locator('[data-faz="crise:sim"]').click();
    await p.locator('a[href="tel:192"]').first().waitFor();
    const before=await p.evaluate(()=>performance.timeOrigin);
    base='.';updated=true;
    await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update()});
    await p.waitForFunction(async()=>!!(await navigator.serviceWorker.ready).waiting);
    await p.waitForTimeout(1700);
    assert.equal(await p.evaluate(()=>performance.timeOrigin),before);
    assert.ok(p.url().endsWith('#/socorro'));
    console.log('OK atualização aguardou socorro');
    await p.close();p=await ctx.newPage();listen();
    await p.goto(url+'#/quais');
    await p.locator('select').nth(1).selectOption('livre');
    await p.locator('#fv button').click();
    await p.waitForURL('**/#/hoje');
    await ctx.setOffline(true);
    await p.reload();
    await p.locator('a[href="#/quais"]').first().waitFor();
    assert.equal(await p.evaluate(async()=> (await import('./estado.mjs')).livres()),1);
    console.log('OK registro, persistência e offline');
    await p.goto(url+'#/socorro');
    await p.waitForTimeout(650);
    await p.locator('[data-faz="crise:sim"]').click();
    await p.getByText(/nada pela boca/).first().waitFor();
    await p.waitForTimeout(650);
    await p.locator('[data-faz="crise:nada"]').click();
    await p.waitForTimeout(650);
    await p.locator('[data-faz="crise:baixou"]').click();
    await p.locator('details summary').first().click();
    await p.locator('[data-faz="relato:adiei"]').click();
    await p.goto(url+'#/progresso');
    await p.getByText(/Adiamento: 1/).waitFor();
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    console.log('OK insulina, episódio, relato, largura móvel');
    await p.goto(url+'#/cuidado');
    await p.locator('[name=hum][value=sim]').evaluate(el=>el.click());
    await p.locator('#fc button').click();
    await p.waitForURL('**/#/primeiro');
    assert.equal(await p.locator('#tela a').first().getAttribute('href'),'tel:192');
    assert.deepEqual(errors,[]);
    console.log('OK ajuda imediata');
    await p.goto(url+'#/jogos');await p.reload();
    await p.waitForSelector('.j-menu');
    const jogos=await p.locator('[data-jogo]').evaluateAll(lista=>lista.map(el=>el.dataset.jogo));
    assert.equal(new Set(jogos).size,15);
    for(const jogo of jogos) {
      await p.locator('[data-jogo="'+jogo+'"]').click();
      await p.locator('.j-menu').waitFor({state:'hidden'});
      await p.locator('[data-j=voltar]').click();
      await p.waitForSelector('.j-menu');
    }
    await p.goto(url+'#/apoiar');
    await p.waitForFunction(()=>[...document.images].some(x=>x.src.includes('pix-folego.png') && x.naturalWidth>0));
    assert.deepEqual(errors,[]);
    console.log('OK abertura e saída de 15 jogos, QR Pix local e nenhuma exceção offline');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
