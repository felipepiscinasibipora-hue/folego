// Use apenas com uma cópia local da aplicação, servida por HTTP.
// node testes/desempenho.cjs http://127.0.0.1:8883/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=new URL(process.argv[2]);
assert.ok(['127.0.0.1','localhost'].includes(url.hostname));
async function medir(){
  const cena=window.__app.cena,intervalos=[],tempos=[];
  const inicio=performance.now(),desenhar=cena.desenhar;
  let ultimo=inicio;
  cena.desenhar=function(...args){
    const t=performance.now();
    intervalos.push(t-ultimo);
    ultimo=t;
    const r=desenhar.apply(cena,args);
    tempos.push(performance.now()-t);
    return r;
  };
  await new Promise(r=>setTimeout(r,5000));
  cena.desenhar=desenhar;
  const taxa=intervalos.length*1000/(performance.now()-inicio);
  const ordenar=v=>v.sort((a,b)=>a-b);
  const mediana=v=>ordenar(v)[Math.floor(v.length/2)];
  // RGBA nominal, sem duplicar sprites compartilhados nem contar cópias do compositor.
  const imagens=new Set([cena.tela,cena.reserva?.base,...(cena.reserva?.bordas||[])]);
  for(const plano of cena.planos)for(const a of plano.v){
    imagens.add(a.s.img);
    imagens.add(a.flor?.img);
  }
  const rgba=[...imagens].filter(Boolean).reduce((n,t)=>n+t.width*t.height*4,0);
  return {fps:+taxa.toFixed(1),medianaMS:mediana(tempos),p95MS:tempos[Math.floor(tempos.length*.95)],
    intervalo:mediana(intervalos),escala:cena.e,rgbaMiB:+(rgba/1048576).toFixed(2)};
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME});
  try{
    const dados=[],sos=[];
    const p=await browser.newPage({viewport:{width:390,height:844},locale:'pt-BR',hasTouch:true});
    await p.addInitScript(()=>{window.__teste=1;Date.prototype.getHours=()=>17});
    await p.goto(url.href+'#/inicio');
    await p.waitForFunction(()=>window.__app?.cena?.planos?.length>0);
    await p.waitForTimeout(1700);
    const session=await p.context().newCDPSession(p);
    await session.send('Performance.enable');
    for(const rota of ['inicio','pratica/rajada','jogos']){
      await p.goto(url.href+'#/'+rota);
      await p.waitForTimeout(1200);
      const q=await p.evaluate(medir);
      await session.send('HeapProfiler.collectGarbage');
      const m=(await session.send('Performance.getMetrics')).metrics.find(x=>x.name==='JSHeapUsedSize');
      dados.push({rota,...q,jsMiB:+(m.value/1048576).toFixed(2)});
    }
    for(let j=0;j<5;j++){
      await p.goto(url.href+'#/inicio');
      await p.waitForSelector('.chegada');
      const t=await p.evaluate(async()=>{
        const a=performance.now();
        document.querySelector('.chegada a[href="#/socorro"]').click();
        await new Promise(resolve=>{
          const f=()=>requestAnimationFrame(document.querySelector('.crise') ? resolve : f);
          requestAnimationFrame(f);
        });
        return Math.round(performance.now()-a);
      });
      sos.push(t);
    }
    console.log(JSON.stringify({dados,sos}));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
