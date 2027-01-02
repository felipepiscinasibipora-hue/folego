const { chromium }=require('playwright'), assert=require('node:assert/strict'), http=require('node:http'), fs=require('node:fs');
const server=http.createServer((req,res)=>{
 const p=req.url.split('?')[0].slice(1)||'index.html';if(!/^[\w./-]+$/.test(p)||p.includes('..'))return res.writeHead(400).end();
 const tipos={html:'text/html',mjs:'text/javascript',js:'text/javascript',css:'text/css'};
 fs.readFile(p,(err,data)=>{if(err)return res.writeHead(404).end();res.setHeader('Content-Type',tipos[p.split('.').pop()]||'application/octet-stream');res.end(data)});
});
(async()=>{
 server.listen(0,'127.0.0.1');await require('node:events').once(server,'listening');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const c=await browser.newContext({viewport:{width:360,height:640},hasTouch:true});
  const p=await c.newPage(), erros=[];
  p.on('pageerror',e=>erros.push(e.message));
  await p.addInitScript(()=>{
   window.vozesAutomaticas=0;window.gravadas=[];
   if(window.speechSynthesis)speechSynthesis.speak=()=>{vozesAutomaticas++};
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer?.duration>.3)gravadas.push(this.buffer.duration);return start.apply(this,a)};
  });
  await p.goto('http://127.0.0.1:'+server.address().port);
  await p.evaluate(()=>navigator.serviceWorker.ready);
  await p.mouse.click(1,1);
  await p.evaluate(async()=>{
   const {voz}=await import('./som.mjs');voz.ligada=true;voz.pedida();
   const c=await caches.open('folego-voz');await c.put('voz-bc8388e920.bin',new Response('fake-legacy'));
   voz.guardar();
  });
  await p.waitForFunction(async()=>{const {ARQUIVO}=await import('./vozes.mjs');const cache=await caches.open('folego-voz');return !!await cache.match(ARQUIVO)&&!(await cache.match('voz-bc8388e920.bin'));});
  await c.setOffline(true);
  const falas=await p.evaluate(async()=>{const {voz}=await import('./som.mjs');const K=await import('./condutor.mjs');return [voz.tem(K.mostrar({no:'onda'},{}).fala),...K.ONDA.map(x=>voz.tem(x[1]))];});
  assert.deepEqual(falas,[true,false,false,true]);
  await p.evaluate(async()=>{const {voz}=await import('./som.mjs');await voz.falar('Se quiser, toque onde percebe a vontade.');});
  await p.waitForFunction(()=>gravadas.length===1);
  await p.evaluate(async()=>{const {voz}=await import('./som.mjs');await voz.falar('Suba ou desça o dedo junto com a vontade.');await voz.falar('Só observe. Não precisa brigar com ela.');});
  assert.deepEqual(await p.evaluate(()=>[gravadas.length,vozesAutomaticas]),[1,0]);
  await p.evaluate(async()=>{const {voz}=await import('./som.mjs');await voz.falar('Perceba como você se sente agora.');});
  await p.waitForFunction(()=>gravadas.length===2);
  assert.equal(await p.evaluate(()=>vozesAutomaticas),0);
  assert.deepEqual(erros,[]);
  console.log('OK Onda: gravações originais offline; frases faltantes jamais usam voz antiga; cache legado removido');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
