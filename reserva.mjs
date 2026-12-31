// Uma ilustração em três planos. Só as folhas da borda, a água e as aves
// se movem a cada quadro. Todas as formas são geradas aqui, sem imagens externas.
const paletas = {
  // céu, névoa, horizonte, disco, encostas distantes, mata, rio, folhas, flor
  dia: ['#092c3c','#2b8090','#ffdf9e','#fff8d6','#68aca1','#367876','#145257','#082e33','#051f24','#4da69a','#f3974d'],
  amanhecer: ['#142b4b','#94769b','#ffc994','#fff2ce','#b18282','#70657c','#33546a','#143844','#082832','#559b8c','#fa8781'],
  tarde: ['#172544','#986081','#ffb667','#fff3b7','#c57260','#814e60','#394964','#103742','#07242b','#508d7b','#ff8147'],
  noite: ['#040e21','#164469','#7db8b3','#ffefc6','#436f85','#274968','#15384d','#092839','#041822','#227572','#efa261'],
  madrugada: ['#091530','#414b7a','#e9988e','#fff0d0','#79577b','#494264','#243453','#11283b','#051d27','#32726c','#ec8272']
};
const az = n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
const TAU=2*Math.PI;
function cor(c,x,y,u,v,...cores){
  const g=c.createLinearGradient(x,y,u,v);
  cores.forEach((s,i)=>g.addColorStop(i/(cores.length-1),s));
  return g;
}
function oval(c,x,y,w,h,t,fill){
  c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,t,0,TAU);c.fill();
}
function halo(c,x,y,r,base,a){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,base+a);g.addColorStop(1,base+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function superficie(w,h,dpr){
  const cv=document.createElement('canvas');
  cv.width=Math.ceil(w*dpr);cv.height=Math.ceil(h*dpr);
  const c=cv.getContext('2d');if(!c)return null;
  c.scale(dpr,dpr);return c;
}
function risco(c,x,y,x2,y2,tx,ty,w,fill){
  c.strokeStyle=fill;c.lineWidth=w;c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo(tx,ty,x2,y2);c.stroke();
}
// A linha d'água fica no vale. Cada serra recebe sua própria crista,
// com mudanças de escala e neblina de cor progressivamente mais fria.
function serra(c,w,y,h,p,r,i,sol){
  const linha=new Path2D(),fase=i*2.3;
  const contorno=x=>{
    const u=x/w,dist=Math.abs(u-sol+.08*Math.sin(fase));
    const ondas=Math.sin(x*.014+fase)*.098+Math.sin(x*.037+fase)*.041+Math.sin(x*.07+fase)*.012;
    const pico=Math.exp(-(((u-(i%2?.12:.87))/.15)**2))*.22;
    return y-h*Math.max(.025,.44-i*.135+Math.min(1,dist*1.75)*(.23+.06*i)+ondas+pico);
  };
  linha.moveTo(-1,y+1);
  for(let x=-1;x<w+4;x+=2)linha.lineTo(x,contorno(x)-(r()-.3)*(i+1)*1.1);
  linha.lineTo(w+4,y+1);linha.closePath();
  const tinta=p[4+i],baixo=p[5+i];
  c.fillStyle=cor(c,0,y-h*.65,0,y,tinta,tinta,baixo);c.fill(linha);
  c.save();c.clip(linha);
  for(let j=0;j<20;j++){
    const x=r()*w,a=contorno(x),b=y-a;
    c.fillStyle=j%3?baixo+'45':p[2]+'10';
    c.beginPath();c.moveTo(x,a-4);c.bezierCurveTo(x+10,a+b*.42,x+40,y-20,x+80,y);
    c.lineTo(x-4,y);c.closePath();c.fill();
  }
  c.restore();
  // Pequenas copas iluminadas na linha da serra.
  if(i>=1)for(let x=0;x<w+9;x+=2+r()*2){
    const a=contorno(x),s=(1+r()*2.6)*i*.7;
    oval(c,x,a,s*1.42,s,0,tinta);
    if(i>1)oval(c,x-1,a-s*.52,s*.92,s*.38,-.3,p[9]+'47');
  }
  if(i<3){
    c.fillStyle=cor(c,0,y-h*.49,0,y,p[2]+'00',p[2]+(i===0?'98':'56'));
    c.fillRect(0,y-h*.49,w,h*.49);
    for(let j=0;j<18;j++){
      const x=r()*w,a=y-h*r()*.29,sz=w*(.07+.27*r());
      oval(c,x,a,sz,r()*4+.7,.03*Math.sin(j),p[3]+'0b');
    }
  }
}
function ceu(c,w,h,p,noturna){
  const r=az(509),sol=w>680?.69:.715, x=w*sol, y=h*.757, u=Math.min(h*.38,w*.62);
  const sy=y-u*.58,raio=Math.min(w*.081,u*.163);
  c.fillStyle=cor(c,0,0,0,y,p[0],p[0],p[1],p[2]);c.fillRect(0,0,w,h);
  halo(c,x,sy,u*1.18,p[2],'b8');
  halo(c,x,sy,raio*2.4,p[3],'78');
  const lum=cor(c,0,sy-raio,0,sy+raio,p[3],noturna?'#e6f7ed':'#ffdea0');
  oval(c,x,sy,raio,raio,0,lum);
  if(noturna) for(let i=0;i<15;i++){
    const a=r()*TAU,b=raio*r()*.8;
    oval(c,x+Math.sin(a)*b,sy+Math.cos(a)*b,r()*raio*.16,raio*.075,a,p[4]+'15');
  }
  for(let i=0;i<24;i++){
    const px=w*r(),py=sy-u*(.75*r()-.12),s=w*(.04+.21*r());
    for(let j=0;j<9;j++){
      const xx=px+(r()-.5)*s, yy=py+(r()-.35)*s*.096;
      oval(c,xx,yy,s*(r()*.48+.12),.4+r()*s*.055,-.055,p[2]+(j%3?'0b':'13'));
    }
  }
  for(let i=0;i<4;i++)serra(c,w,y,u,p,r,i,sol);
  c.save();c.globalCompositeOperation='screen';
  halo(c,x,sy,u*.85,p[2],noturna?'37':'80');
  for(let i=0;i<11;i++){
    const dx=-u*(.3+r()*2.2);
    c.fillStyle=cor(c,x,sy,x+dx,y,p[3]+'00',p[3]+'16',p[3]+'00');
    c.beginPath();c.moveTo(x,sy);c.lineTo(x+dx,y+12);c.lineTo(x+dx+3+r()*39,y+12);c.fill();
  }
  c.restore();
  // Reflexos em lâminas, protegidos por duas margens irregulares.
  c.fillStyle=cor(c,0,y-1,0,h,p[9],p[6],p[7],p[8]);c.fillRect(0,y-1,w,h-y+1);
  for(let i=0;i<440;i++){
    const t=r()**1.65,a=y+t*(h-y),perto=i%3;
    const xx=perto?x+(r()-.5)*raio*(.95+2.7*t):w*r();
    oval(c,xx,a,1+r()*(4+12*t),.2+r()*.65,0,perto?p[3]+(i%5?'66':'d0'):p[2]+'4a');
  }
  for(const lado of [-1,1]){
    c.save();c.translate(lado===1?0:w,0);c.scale(lado,1);
    const b=lado===1?.57:.22;
    for(let i=0;i<3;i++){
      const largura=w*b*(1-i*.27),dy=y+i*h*.045;
      c.fillStyle=p[6+i];c.beginPath();c.moveTo(0,dy-u*.14);
      c.quadraticCurveTo(largura*.34,dy,largura,dy+1);
      c.quadraticCurveTo(largura*.1,dy+3,0,h);c.fill();
      for(let j=0;j<90;j++){
        const f=r(),a=largura*f,b=dy-(1-f)**2*u*.17,s=(1-f)*u*(.018+r()*.07);
        oval(c,a,b,s+1,s*.74+1,0,p[6+i]);
        if(j%2)oval(c,a,b-s*.45,s*.83,s*.33,0,p[9]+'50');
      }
    }
    c.restore();
  }
  // Granulação de tinta estática. O céu nunca cintila ao redesenhar.
  for(let i=0,n=Math.min(23000,w*h*.056);i<n;i++){
    c.fillStyle=i%2?'#ffedbf0c':'#030f150d';c.fillRect(r()*w,r()*h,.8+r()*1.1,.8);
  }
  c.fillStyle=cor(c,0,h*.89,0,h,p[8]+'00',p[8]);c.fillRect(0,h*.89,w,h*.12);
}

// Folhas de dois planos, samambaias, palmeiras e inflorescências de helicônia.
function folha(c,x,y,t,l,b,a,cor2,dentada=false){
  c.save();c.translate(x,y);c.rotate(t);c.scale(l/100,b/40);
  for(const lado of [-1,1]){
    c.save();c.scale(1,lado);
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(12,30,58,22,100,0);c.quadraticCurveTo(42,-lado*7,0,0);
    c.fillStyle=cor(c,0,0,94,9,lado>0?cor2:a,lado>0?a:cor2);c.fill();
    c.clip();
    for(let j=9;j<96;j+=9){
      risco(c,j,-4,j+25,20,j+4,11,dentada?2.7:.84,dentada?'#061e288c':'#edffd231');
    }
    c.restore();
  }
  risco(c,-9,.4,98,0,43,-6,1.6,'#d8efac80');
  c.restore();
}
function orla(c,p,esq){
  const r=az(esq?209:71);
  c.lineCap='round';
  // Palmeira dobrada sobre o rio.
  const tx=esq?49:28,ty=esq?151:140;
  risco(c,-11,382,tx,ty,tx+13,256,9,p[8]);
  for(let j=0;j<11;j++){
    const a=(j/10-.5)*3.25, d=76+r()*91;
    c.save();c.translate(tx,ty);c.rotate(a);
    risco(c,0,0,d,23,d*.53,-76,2.3,p[7]);
    for(let k=0;k<29;k++){
      const t=k/30,x=d*t, y=175*t*t-152*t;
      const ang=Math.atan2(350*t-152,d),s=5+Math.sin(t*Math.PI)*24;
      c.save();c.translate(x,y);c.rotate(ang);
      for(const lado of [-1,1]){
        c.fillStyle=lado<0&&j%2?p[9]:p[7];
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*.36,s*lado*.75,s*(1.45-t*.25),s*lado*.66+5);
        c.quadraticCurveTo(s*.48,s*lado*.38,0,0);c.fill();
      }
      c.restore();
    }
    c.restore();
  }
  for(let j=0;j<5;j++)for(let k=0;k<9;k++){
    const t=(k/8-.5)*2.3;
    folha(c,j*36-26,288+j*27,t,55+r()*100,27+r()*30,j%2?p[7]:p[8],j%2?p[6]:p[7],k%3===0);
  }
  // Fronde arqueada e folíolos.
  for(const [x,y,t] of [[12,254,-.31],[83,327,-.13],[128,358,-.49]]){
    c.save();c.translate(x,y);c.rotate(t);
    risco(c,0,0,150,1,65,-68,1.5,p[9]);
    for(let j=0;j<17;j++){
      const f=j/17;
      for(const n of [-1,1])folha(c,150*f,136*(f-1)*f,n*.81+f*1.36-.71,8+34*Math.sin(f*Math.PI),4+6*Math.sin(f*Math.PI),p[9],p[7]);
    }
    c.restore();
  }
  const flor=(x,y,t,s)=>{
    c.save();c.translate(x,y);c.rotate(t);c.scale(s,s);
    risco(c,0,0,-24,150,-1,44,2.5,p[9]);
    for(let j=0;j<8;j++){
      const lado=j%2?1:-1,l=15+3*j;
      folha(c,0,7*j,lado===1?-.91:-2.28,l,l*.53,j%2?'#cc4633':'#e85e33',j<3?'#ffd573':p[10]);
    }
    folha(c,-5,61,-.36,71,22,p[7],p[9]);folha(c,-6,70,-2.3,66,26,p[7],p[9]);
    c.restore();
  };
  if(esq){flor(89,224,.26,.96);flor(131,264,.45,.65)}
  else flor(56,193,.2,1.05);
  for(let j=0;j<8;j++)folha(c,j*32-42,352,-1.2+r()*1.4,76+r()*66,42+r()*35,p[8],j%2?p[7]:p[6],j%2);
}
export class Reserva{
  constructor(cena){
    this.cena=cena;
    const {W,H,e,luz}=cena;
    this.p=paletas[luz.nome];this.noite=/noite|madrugada/.test(luz.nome);
    const d=Math.min(1.65,e,Math.sqrt(1300000/(W*H)));
    this.w=W+28;this.h=this.medida();
    const fundo=superficie(this.w,this.h,d);
    if(!fundo)return;
    ceu(fundo,this.w,this.h,this.p,this.noite);this.base=fundo.canvas;
    this.bordas=[false,true].map(esq=>{
      const l=superficie(312,360,Math.min(1.4,d));if(!l)return;
      orla(l,this.p,esq);return l.canvas;
    });
  }
  medida(){
    const {H,V,piso,alvoCamera,janela,lado}=this.cena;
    return Math.max(278,Math.min(H*1.13,1.1*(alvoCamera?(piso||V*.79)+16:lado?V:(janela||V*.5)+4)));
  }
  fundo(c){
    const {W,H,V,olhar,rola,t,estrelas,parada}=this.cena;
    const p=this.p,h=this.altura,w=this.w,x=-14-olhar[0]*3,y=this.y;
    c.fillStyle=p[8];c.fillRect(0,0,W,H);
    if(y>0){c.fillStyle=p[0];c.fillRect(0,0,W,y+1)}
    c.drawImage(this.base,x,y,w,h);
    const sx=x+(w>680?.69:.715)*w;
    if(this.noite) for(const [a,b,r,q] of estrelas){
      if(b>h*.56) continue;
      oval(c,a,b,r,r,0,q>2?'#fff9cf9c':'#fff9cf46');
    }
    c.save();
    // Brisa na superfície do rio.
    for(let i=0;i<26;i++){
      const f=(i*.618)%1, px=sx+Math.sin(i*75)*W*.077+Math.sin(t*.37+i)*6;
      const py=y+h*(.764+f*.128);
      c.globalAlpha=.23+.19*Math.cos(t*1.6+i*3);
      oval(c,px,py,3+f*7,.65,0,p[3]);
    }
    c.globalAlpha=.78;c.lineWidth=1.28;c.strokeStyle=p[7];
    for(let i=0;i<3;i++){
      const bx=W*(.47-i*.038)+Math.sin(t*.11)*16,by=y+h*(.55+i*.024)+Math.cos(t*.5+i)*3;
      const l=6-i,d=1.8+Math.sin(t*2.1-i)*1.8;
      c.beginPath();c.moveTo(bx-l,by-d);c.quadraticCurveTo(bx-2,by-3,bx,by);c.quadraticCurveTo(bx+2,by-3,bx+l,by-d);c.stroke();
    }
    c.restore();
    const corte=Math.min(h*.88,Math.max(90,this.cena.texto-y+56));
    const sombra=c.createLinearGradient(0,y,0,y+corte);
    sombra.addColorStop(0,p[0]+'c4');sombra.addColorStop(.67,p[0]+'88');sombra.addColorStop(1,p[0]+'00');
    c.fillStyle=sombra;c.fillRect(0,y,W,corte);
  }
  encostar(s){
    const {H,W,V,piso,alvoCamera,janela,lado,parada,rola,olhar}=this.cena;
    const fim=alvoCamera?Math.min(H,(piso||V*.79)+16):lado?V:(janela||V*.5)+4;
    const alvo=Math.max(164,fim);
    this.limite=parada||!this.limite?alvo:this.limite+(alvo-this.limite)*(1-Math.exp(-s*6.5));
    const altura=this.medida();
    if(Math.abs(this.h-altura)>44&&!this.espera){
      this.espera=setTimeout(()=>{
        this.espera=null;
        if(this.cena.reserva!==this)return;
        const h=this.medida();
        if(Math.abs(this.h-h)<44)return;
        const novo=superficie(this.w,h,Math.min(1.65,this.cena.e,Math.sqrt(1300000/(this.w*h))));
        if(!novo)return;
        ceu(novo,this.w,h,this.p,this.noite);
        this.base=novo.canvas;this.h=h;
        if(this.cena.parada)this.cena.desenhar(0);
      },180);
    }
    this.altura=Math.min(this.h*1.32,Math.max(276,this.limite*1.1));
    this.y=this.limite-this.altura-rola*.22+olhar[1]*3;
    this.baseY=this.y+this.altura;
  }
  moldura(c){
    const {W,V,t,olhar,vento,parada}=this.cena;
    for(const [i,folhas] of this.bordas.entries()){
      if(!folhas)continue;
      const f=Math.min(1.07,W/690,this.altura/560),x=i?-17:W+19;
      const sopro=parada?0:this.cena.sopro(x,t)*.055+Math.sin(t*.75+i)*.009;
      c.save();c.translate(x-olhar[0]*10,this.baseY+7+olhar[1]*9);
      c.rotate(sopro);c.scale(i?f:-f,f);
      c.drawImage(folhas,0,-360,312,360);c.restore();
    }
    // Na tela larga, o painel deixa as laterais à vista. Dissolver os
    // troncos na sombra antes da borda inferior do desenho em cache.
    if(this.baseY<this.cena.H-3){
      const fundo=c.createLinearGradient(0,this.baseY-24,0,this.baseY+186);
      fundo.addColorStop(0,this.p[8]+'00');
      fundo.addColorStop(.24,this.p[8]+'82');
      fundo.addColorStop(1,this.p[8]);
      c.fillStyle=fundo;
      c.fillRect(0,this.baseY-24,W,this.cena.H-this.baseY+24);
    }
    if(parada)return;
    for(let i=0;i<13;i++){
      const a=t*.53+i*37,u=(Math.sin(i*1.73)+1)*.5;
      const x=u*W+Math.cos(a)*9+olhar[0]*5;
      const y=this.baseY-this.altura*(.061+.285*((i*.386)%1))+Math.sin(a)*9;
      const f=.58+.41*Math.sin(i+t*.86);
      c.globalAlpha=f;
      if(i%3===0)halo(c,x,y,8,'#fff6a4','6d');
      oval(c,x,y,1.1,1.1,0,'#fff9bf');c.globalAlpha=1;
    }
  }
}
