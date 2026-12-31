const {chromium}=require("playwright"), http=require("http"), fs=require('fs'), path=require('path');
const id=process.argv[2]||"depois";
const pasta = path.resolve(process.env.CAPTURAS || 'capturas');
fs.mkdirSync(pasta,{recursive:true});
if(id==="antes")process.chdir(process.env.BASELINE);
const s=http.createServer((req,res)=>{
 let file=new URL(req.url,'http://localhost').pathname.replace(/^\/folego\//,'')||'index.html';
 if(!/^[\w.\/-]+$/.test(file)||file.includes('..')||!fs.existsSync(file))return res.writeHead(404).end();
 const ext=file.split('.').pop();res.setHeader('content-type',({html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',css:'text/css',woff2:'font/woff2',svg:'image/svg+xml',png:'image/png',webmanifest:'application/manifest+json'})[ext]||'application/octet-stream'); res.end(fs.readFileSync(file));
});
s.listen(0,'127.0.0.1',async()=>{
const url='http://127.0.0.1:'+s.address().port+'/folego/';
const browser=await chromium.launch({executablePath:process.env.CHROME});
try{
let p=await browser.newPage({viewport:{width:360,height:640}, reducedMotion:'reduce',bypassCSP:true,locale:'pt-BR'});
p.on("pageerror",e=>console.log(e.message)); p.setDefaultTimeout(5000)
await p.addInitScript(()=>{window.__teste=1;window.__parada=true});
await p.goto(url+"#/inicio");await p.evaluate(require('axe-core').source);
async function medir(r){
await p.waitForTimeout(330);await p.screenshot({path:path.join(pasta,id+'-'+r.replaceAll('/','-')+'.png'),fullPage:!['sos','inicio'].includes(r)});
if(r==='progresso'){
  await p.evaluate(()=>window.scrollTo(0,document.querySelector('.chao').offsetTop-65));
  await p.waitForTimeout(350);
  await p.screenshot({path:path.join(pasta,id+'-semana.png')});
}
console.log(r,await p.evaluate(async()=>[(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']})).violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,2).map(n=>n.target.join(' ')).join(',')].join('/')),document.documentElement.scrollWidth,document.querySelector('h1')?.textContent?.slice(0,45)]))
}
await medir('inicio')
let tempos=[]
for(let i=0;i<7;i++){
await p.goto(url+'#/inicio')
await p.waitForSelector('.chegada a[href="#/socorro"]')
tempos.push(await p.evaluate(async()=>{
const ini=performance.now();document.querySelector('.chegada a[href="#/socorro"]').click();
await new Promise(r=>{const loop=()=>document.querySelector('.chegada')?requestAnimationFrame(loop):requestAnimationFrame(r);requestAnimationFrame(loop)})
return Math.round(performance.now()-ini)}))
if(!i)await medir("sos")
}
console.log(tempos);
await p.evaluate(async()=>{const E=await import('./estado.mjs'),d=n=>E.somar(E.dia(),n);E.trocar({v:1,inicio:d(-8),data:d(-7),visto:d(0),cuidado:true,cig:20,preco:10,forcas:[{motivo:'Família',objeto:'Pulseira',se:'terminar o café',entao:'vou pegar água'}]})})
for(let r of ['hoje','progresso','cuidados','jogos','apoiar',...(id==='antes'?[]:['quais','preferencias','motivos','fonte','ensaio/0'])]){await p.goto(url+'#/'+r);await medir(r)}
}finally{await browser.close();s.close()}
});
