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
    const toque=process.env.TOQUE==='1';
    const ctx=await browser.newContext({viewport:{width:360,height:640},reducedMotion:'reduce',hasTouch:toque});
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
    const bancoAntigo=await p.evaluate(async()=>{
      const {ARQUIVO}=await import('./vozes.mjs');
      const c=await caches.open('folego-voz');
      await c.add(ARQUIVO);
      return ARQUIVO;
    });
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
    const complementares=JSON.parse(fs.readFileSync('testes/complementares.json')).trechos;
    const trechos=[...JSON.parse(fs.readFileSync('testes/rajada.json')).trechos,...complementares];
    const vozes=await p.evaluate(async trechos=>{
      const {ARQUIVO,ONDE,TAMANHO}=await import('./vozes.mjs');
      const banco=await (await caches.open('folego-voz')).match(ARQUIVO);
      if(!banco)throw Error('Voz indisponível offline');
      const b=await banco.arrayBuffer();
      if(b.byteLength!==TAMANHO)throw Error('Banco incompleto');
      const ctx=new AudioContext({sampleRate:24000});
      try{
        for(const {texto,inicioMs,fimExclusivoMs,sha256PCM} of trechos){
          const [i,tam]=ONDE[texto.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()];
          const a=await ctx.decodeAudioData(b.slice(i,i+tam));
          if(a.numberOfChannels!==1 || a.length!==(fimExclusivoMs-inicioMs)*24)throw Error(texto);
          // O decodificador pode dividir as amostras positivas por 32767 ou 32768.
          // Desfaça a convenção do navegador e exija uma correspondência exata.
          async function confere(positivo){
            const pcm=Int16Array.from(a.getChannelData(0),n=>Math.round(n*(n>0?positivo:32768)));
            const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',pcm));
            return Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('')===sha256PCM;
          }
          if(!await confere(32767) && !await confere(32768))throw Error('PCM '+texto);
        }
      }finally{await ctx.close()}
      return ARQUIVO;
    },trechos);
    console.log('OK atualização da voz, PCM de',trechos.length,'trechos verificado offline',bancoAntigo,vozes);
    if(process.env.SOMENTE_VOZ==='1'){
      // Um SOS real com a opção insulina no perfil sintético, sem acelerar as orientações.
      await p.evaluate(async()=>{
        const {voz}=await import('./som.mjs');
        voz.ligada=true;
        const start=AudioBufferSourceNode.prototype.start;
        window.reproducoes=[];
        AudioBufferSourceNode.prototype.start=function(...args){
          if(!this.loop && this.buffer?.duration>0.4){
            const registro={chave:voz.disse,duracao:this.buffer.duration};
            const t=this.context.currentTime;
            window.reproducoes.push(registro);
            this.addEventListener('ended',()=>{registro.tocou=this.context.currentTime-t},{once:true});
          }
          return start.apply(this,args);
        };
      });
      await p.mouse.click(1,1);
      await p.goto(url+'#/socorro');
      await p.waitForTimeout(650);
      await p.locator('[data-faz="crise:sim"]').click();
      await p.getByText(/nada pela boca/).first().waitFor();
      const alvo=complementares.find(x=>x.contexto==='sos-hipoglicemia');
      const chave=alvo.texto.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
      await p.waitForFunction(k=>reproducoes.some(x=>x.chave===k && x.tocou),chave,{timeout:45000});
      const tocadas=await p.evaluate(()=>reproducoes);
      const ultima=tocadas.at(-1);
      assert.equal(ultima.chave,chave);
      assert.ok(Math.abs(ultima.duracao-(alvo.fimExclusivoMs-alvo.inicioMs)/1000)<.005);
      assert.ok(ultima.tocou>=ultima.duracao-.05);
      assert.equal(tocadas.filter(x=>x.chave===chave).length,1);
      console.log('OK orientação completa no SOS offline, em segundos',ultima.duracao);
      assert.deepEqual(errors,[]);
      return;
    }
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
    assert.equal(new Set(jogos).size,19);
    for(const jogo of jogos) {
      await p.locator('[data-jogo="'+jogo+'"]').click();
      await p.locator('.j-menu').waitFor({state:'hidden'});
      await p.locator('[data-j=voltar]').click();
      await p.waitForSelector('.j-menu');
    }
    await p.goto(url+'#/apoiar');
    await p.waitForFunction(()=>[...document.images].some(x=>x.src.includes('pix-folego.png') && x.naturalWidth>0));
    assert.deepEqual(errors,[]);
    console.log('OK abertura e saída de 16 jogos e 3 práticas, QR Pix local e nenhuma exceção offline');
    // Observa o que de fato chega ao Web Audio, sem enviar voz ou dados.
    if(process.env.RAJADA){
      await p.emulateMedia({reducedMotion:'no-preference'});
      await p.addInitScript(velocidade=>{
        window.__pressa=velocidade;
        window.inicios=[];
        const start=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
          const texto=document.querySelector('.fala')?.textContent;
          if(texto && !this.loop && this.buffer?.duration>1)
            window.inicios.push({texto,duracao:this.buffer.duration,t:performance.now()});
          return start.apply(this,args);
        };
      },Number(process.env.RAJADA));
      await p.reload();
      await p.waitForSelector('.apoio-capa');
      await p.evaluate(async()=>{
        const {voz}=await import('./som.mjs');
        voz.ligada=true;
        voz.guardar();
      });
      await p.mouse.click(2,2);
      await p.goto(url+'#/pratica/rajada');
      await p.locator('.tocar .fala').waitFor();
      if(toque){
        assert.equal(await p.locator('#dica-mouse').count(),0);
        await p.touchscreen.tap(120,260);
      }else{
        await p.locator('#dica-mouse').waitFor();
        await p.mouse.move(80,140);
        await p.keyboard.press('ArrowDown');
      }
      await p.waitForFunction(()=>inicios.length>=14,null,{timeout:200000/Number(process.env.RAJADA)+10000});
      const inicios=await p.evaluate(()=>window.inicios);
      const lista=JSON.parse(fs.readFileSync('testes/rajada.json')).trechos;
      const roteiro=toque ? lista.slice(0,14) : [lista.at(-1),...lista.slice(1,14)];
      assert.deepEqual(inicios.map(x=>x.texto),roteiro.map(x=>x.texto));
      const diferenca=Math.max(...inicios.map(({duracao,t},i)=>{
        const x=roteiro[i];
        assert.ok(Math.abs(duracao-(x.fimExclusivoMs-x.inicioMs)/1000)<.005,x.texto);
        return Math.abs((t-inicios[0].t)/1000*Number(process.env.RAJADA)-x.tempo);
      }));
      assert.ok(diferenca<Math.max(1,Number(process.env.RAJADA)),String(diferenca));
      await p.waitForURL('**/#/hoje',{timeout:30000});
      assert.deepEqual(errors,[]);
      console.log('OK Rajada, texto e 14 inícios offline',toque?'toque':'mouse','desvio máximo em segundos',diferenca);
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
