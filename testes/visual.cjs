// Usar com o servidor local de testes. Nunca interage com dados reais.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const url = process.argv[2] || 'http://127.0.0.1:8883/';
assert.ok(['127.0.0.1','localhost'].includes(new URL(url).hostname));
const tamanhos = [[320,568],[360,640],[390,844],[430,932],[740,360],[1366,860],[360,720,135]];
const rotas = ['inicio','socorro','hoje','mochila','progresso','motivos','fonte','mais','ajuda','preferencias','quais','apoiar','jogos','pratica/rajada'];
(async()=>{
  const browser = await chromium.launch({executablePath:process.env.CHROME});
  const erros=[];
  try {
    const p=await browser.newPage({locale:'pt-BR',reducedMotion:'reduce',hasTouch:true});
    p.on('pageerror',e=>erros.push(e.message));
    await p.addInitScript(()=>{window.__teste=1});
    await p.goto(url+'#/inicio');
    await p.waitForSelector('.chegada');
    await p.evaluate(async()=>{
      const E=await import('./estado.mjs'),d=n=>E.somar(E.dia(),n);
      E.salvar({inicio:d(-11),data:d(-7),cuidado:true,visto:d(0),fixa:'respirar',dias:{[d(-2)]:'livre'},forcas:[{motivo:'Tempo em família',objeto:'Minha pulseira'}]});
      await document.fonts.ready;
    });
    const abrir=async r=>{
      await p.evaluate(r=>{location.hash='#/'+r},r);
      await p.waitForFunction(r=>document.body.dataset.tela===r,r.split('/')[0],{timeout:4200});
      await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    };
    async function conferir(chave) {
      const falhas=await p.evaluate(()=>{
        const problemas=[];
        if(document.documentElement.scrollWidth>innerWidth+1)problemas.push('página '+document.documentElement.scrollWidth);
        for(const e of document.querySelectorAll('button,a,h1,h2,.fala,summary,.notas-toque,.j-palco,.peca')){
          const {left,right,width,height}=e.getBoundingClientRect();
          if(!width||!height||e.classList.contains('lido')||e.closest('[hidden]'))continue;
          const item=e.tagName+' '+(e.className||'')+' '+e.textContent.slice(0,16);
          if(left < -2 || right>innerWidth+2) problemas.push(item+' fora');
          if(e.scrollWidth>e.clientWidth+3 && e.clientWidth>0) problemas.push(item+' texto '+e.scrollWidth+'/'+e.clientWidth);
        }
        const titulo=document.querySelector('main h1:not(.lido),main .crise .fala'),topo=document.querySelector('#topo');
        if(titulo&&topo&&scrollY===0 && titulo.getBoundingClientRect().top+3<topo.getBoundingClientRect().bottom&&titulo.offsetHeight>1)problemas.push('topo');
        return problemas;
      });
      if(falhas.length)erros.push([chave,...falhas.slice(0,4)]);
    }
    for(const [width,height,fonte=100] of tamanhos){
      const id=width+'@'+fonte;
      await p.setViewportSize({width,height});
      await p.evaluate(x=>document.documentElement.style.fontSize=x+'%',fonte);
      for(const r of rotas){
        await abrir(r);
        await conferir(id+'/'+r);
        if(r==='inicio'){
          const b=p.locator('.chegada .acao.viva');
          const pos=await b.boundingBox();
          if(pos.y+pos.height>height+1)erros.push([id,'SOS abaixo da dobra',pos.y+pos.height]);
          await b.tap();
          await p.waitForSelector('.crise');
          assert.equal(await p.locator('.crise .notas-toque button').count(),11);
        }
        if(r==='jogos' && [320,740].includes(width)){
          const capas=p.locator('[data-jogo]');
          assert.equal(await capas.count(),19);
          for(const c of await capas.all()){
            const k=await c.getAttribute('data-jogo');
            await c.click();
            await conferir(id+'/'+k);
            await p.locator('[data-j=voltar]').click();
          }
        }
      }
      assert.equal(await p.evaluate(()=>Boolean(__app.cena.id)),false);
      console.log(id,erros.length);
    }
    await p.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
    await p.emulateMedia({reducedMotion:'no-preference'});
    await p.setViewportSize({width:390,height:844});
    await p.reload();
    await p.waitForFunction(()=>window.__app?.cena?.trilha && __app.cena.reserva);
    const cdp=await p.context().newCDPSession(p);
    const tocar=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:150,y}]:[]});
    await tocar('touchStart',450);
    await tocar('touchMove',385);
    await p.waitForFunction(()=>__app.cena.trilha.usou);
    await tocar('touchEnd');
    await p.keyboard.press('ArrowDown');
    await p.waitForFunction(()=>!!__app.cena.trilha.mao);
    assert.equal(await p.evaluate(()=>{
      Object.defineProperty(document,'hidden',{value:true,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
      const parou=!__app.cena.id;
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
      return parou&&Boolean(__app.cena.id);
    }),true);
    assert.deepEqual(erros,[]);
    console.log('OK dimensões, SOS por toque, 16 jogos e 3 práticas, gesto da folha, teclado, redução e suspensão');
  } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1});
