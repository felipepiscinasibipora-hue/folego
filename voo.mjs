// O voo da folha: a pessoa desliza o dedo em qualquer lugar e a folha vai junto, por uma corrente de vento que dá para ver chegando.
// Nada foge da mão e nada se perde: quem solta o dedo vê a folha planar sozinha.
const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const entre = (a, b, x) => Math.min(b, Math.max(a, x));
/** Força do vento na travessia: sobe, chega no alto e desce. t em segundos, total 180. */
export const rajada = t => suave(4, 78, t) * (1 - suave(100, 176, t)) * .93 + .07;
/** Balanço no ritmo de uma respiração lenta: sobe em 4 segundos, desce em 6. */
const balanco = t => { const u = ((t % 10) + 10) % 10; return u < 4 ? -Math.cos(Math.PI * u / 4) : Math.cos(Math.PI * (u - 4) / 6); };
const LUZ = '255,236,196', OURO = '255,222,164', PASSO = 1.25;

export class Voo {
  /** Voo curto (crise e chegada): o mesmo vento em menos tempo, a primeira luz já perto e um desenho diferente a cada vez. */
  constructor(cena, dura = 180) { const curto = dura < 180; Object.assign(this, { dura, primeira: curto ? 1.6 : 5, giro: curto ? Math.random() * 6.28 : null, cena, t: 0, alvo: 0, em: performance.now(), o: 0, vo: 0, a: 0, x: 0, ax: 0, ix: 0, mao: null, j: 0, solta: 9, laco: 0, perto: 0, usou: false, p: [], rastro: [], bando: [], brilhos: [], acesas: new Set(), prox: 0 }); }
  /** Faixa do voo: entre a frase e os botões, em qualquer tamanho de tela. */
  medir() { const { W, V, texto, piso } = this.cena, baixa = V < 520, b = Math.min(V * .72, (piso || V * .8) - (baixa || (this.dura === 40 && V < 690) ? 26 : 64)), topo = Math.min(b - 88, Math.max(V * .27, texto + 44)); this.b = b; this.topo = topo; this.amp = Math.min(60, (b - topo) * .2); this.x0 = W * (W < 700 ? .36 : .3); this.vel = entre(62, 130, W * .17); }
  /** O vento leva a folha para cima e para baixo sozinho; a mão só cuida do balanço. */
  vento(t) { return this.dura === 180 ? rajada(t) : Math.max(.3, rajada(t * 180 / this.dura)); }
  luzEm(i) { return this.primeira + i * PASSO; }
  existe(i) { return i >= 0 && this.luzEm(i) <= this.dura - 8 && i % 8 !== 7; }
  meio(t) { return this.b - this.amp - 8 - (this.b - this.topo - 2 * this.amp - 16) * this.vento(t); }
  onda(t) { const o = -balanco(t) * this.amp * (.5 + .5 * this.vento(t)) * suave(-1, 9, t); return this.giro == null ? o : o * .8 + Math.sin(t * .83 + this.giro) * this.amp * .3; }
  corrente(t) { return this.meio(t) + this.onda(t); }
  get y() { return this.meio(this.t) + this.o; }

  /** A folha parte sempre de onde está: encostar o dedo nunca a faz pular. */
  pegar() { this.mao = { y: null }; this.a = this.o; }
  /** Vale o quanto o dedo andou, não onde ele está: ele nunca cobre a folha e pode ficar onde for confortável. */
  arrastar(dx, dy) { if (!this.mao) this.pegar(); this.mao.y = null; this.a += dy * 1.3; this.ax = entre(-this.cena.W * .1, this.cena.W * .1, this.ax + dx * .5); this.andou = (this.andou ?? 0) + Math.abs(dy); if (this.andou > 24) this.usou = true; }
  /** Com mouse, a folha vai à altura dele, sem precisar apertar. */
  apontar(y) { this.mao = { y }; this.usou = true; }
  largar() { this.mao = null; }

  /** Chamado pelo relógio da prática. O movimento em si acontece a cada quadro, sem degraus. */
  guiar(t) { const dt = t - this.alvo; this.alvo = t; this.em = performance.now(); this.medir(); const alt = this.b - this.topo, v = (this.b - this.meio(t) - .45 * this.o) / alt, a = this.p.length ? this.p[this.p.length - 1][1] : v; this.p.push([t, a + (entre(-.12, 1.15, v) - a) * (1 - Math.exp(-dt / .8))]); }
  passo(s) {
    this.medir(); const pressa = window.__pressa ?? 1, t = this.t = Math.max(this.t, this.alvo + Math.min(.2, (performance.now() - this.em) / 1000) * pressa), ideal = this.onda(t), m = this.meio(t); let quer, w = 17;
    if (this.mao) { if (this.mao.y != null) this.a = this.mao.y - m; else this.a += (ideal - this.a) * Math.min(1, s * .5); this.a = entre(this.topo - 14 - m, this.b + 14 - m, this.a); const d = ideal - this.a; quer = this.a + d * .4 * this.j * Math.exp(-((d / 60) ** 2)); this.solta = 0; this.perto += s; /* perto da corrente, o vento ajuda */ }
    else { this.a += (ideal * .6 - this.a) * Math.min(1, s * 1.1); quer = this.a; w = 5; this.solta += s; this.ax *= Math.exp(-s * 1.2); }
    const e = Math.exp(-w * s), x = this.o - quer, k = (this.vo + w * x) * s; this.vo = (this.vo - w * k) * e; this.o = quer + (x + k) * e; /* mola sem balanço extra */
    this.ix += (this.ax - this.ix) * Math.min(1, s * 9); this.j += ((this.mao ? 1 : 0) - this.j) * Math.min(1, s * 7); this.laco = Math.max(0, this.laco - s * (this.mao ? .015 : .07)); this.x = this.x0 + this.ix;
    const y = this.y, r = this.rastro, u = r[r.length - 1]; this.vy = (this.vy ?? 0) + ((u && t > u[0] ? (y - u[1]) / (t - u[0]) : 0) - (this.vy ?? 0)) * Math.min(1, s * 8); if (!u || t - u[0] > .03) r.push([t, y]); while (r.length > 2 && t - r[0][0] > this.x0 / this.vel + 1.5) r.shift();
    for (; this.luzEm(this.prox) <= t; this.prox++) if (this.existe(this.prox) && this.solta < .8 && Math.abs(y - this.corrente(this.luzEm(this.prox))) < Math.max(40, this.amp * 1.1)) { this.acesas.add(this.prox); this.laco = Math.min(1, this.laco + .13); this.brilhos.push({ x: this.x, y, i: 0 }); if (this.bando.length < 9) this.bando.push({ i: 0, g: this.prox * 1.7 }); this.cena.aoAcender?.(entre(0, 1, (this.b - y) / (this.b - this.topo))); }
    for (const q of [...this.brilhos, ...this.bando]) q.i += s; this.brilhos = this.brilhos.filter(q => q.i < 1.1); this.cena.guia = [this.x, y]; return this.vel * .8 * Math.min(1, t / 3) * s;
  }

  desenhar(c) {
    const { W } = this.cena, { t, x, y, vel, x0 } = this, fim = 1 - suave(this.dura - 6, this.dura - 1, t), entra = suave(0, 1.6, t), X = q => x0 + (q - t) * vel;
    const via = []; for (let sx = -30; sx <= W + 46; sx += 16) via.push([sx, this.corrente(t + (sx - x0) / vel)]);
    const luz = a => { const g = c.createLinearGradient(0, 0, W, 0), m = x0 / W; g.addColorStop(0, `rgba(${LUZ},0)`); g.addColorStop(m, `rgba(${LUZ},${a * .5})`); g.addColorStop(m + (1 - m) * .35, `rgba(${LUZ},${a})`); g.addColorStop(1, `rgba(${LUZ},${a * .55})`); return g; };
    c.globalAlpha=entra*fim;
    this.traco(c,via,22,luz(.065));this.traco(c,via,7,luz(.15));this.traco(c,via,1.5,luz(.93));
    for(const lado of [-1,1]){
      const curso=via.map(([px,py])=>[px,py+lado*(6+5*Math.sin(px*.025-t*1.7))]);
      this.traco(c,curso,.84,luz(.48));
    }
    for (let i = Math.max(0, Math.floor((t - x0 / vel - this.primeira) / PASSO)); this.luzEm(i) < t + (W - x0) / vel + 1; i++) { if (!this.existe(i) || this.acesas.has(i)) continue; const q = this.luzEm(i) - t, sx = X(this.luzEm(i)); let sy = this.corrente(this.luzEm(i)), a = q < 0 ? Math.max(0, 1 + q / 1.4) * .5 : 1; if (this.mao && q > 0 && q < .9 && Math.abs(sy - y) < 96) sy += (y - sy) * (1 - q / .9) * .7; const p = 1 + .16 * Math.sin(t * 3 + i); this.farol(c,sx,sy,a,p); }
    c.globalAlpha = 1; const r = this.rastro.map(([q, h]) => [X(q) + this.ix, h]); r.push([x, y]);
    if (r.length > 2) { const g = a => { const l = c.createLinearGradient(0, 0, Math.max(1, x), 0); l.addColorStop(0, `rgba(${OURO},0)`); l.addColorStop(1, `rgba(${OURO},${a})`); return l; }; this.traco(c, r, 8 + 16 * this.laco, g(.16 + .2 * this.laco)); this.traco(c, r, 2.6 + 1.6 * this.laco, g(.95)); }
    this.bando.forEach((f, k) => { const atras = .5 + k * .17, q = t - atras; let h = y; for (let i = this.rastro.length - 1; i >= 0; i--) if (this.rastro[i][0] <= q) { h = this.rastro[i][1]; break; } const n = Math.min(1, f.i / .7) * (.55 + .45 * Math.max(this.j, this.laco)) * fim, lado = k % 2 ? 1 : -1; this.folha(c, X(q) + this.ix + Math.sin(this.cena.t * .9 + f.g) * 5, h + lado * (13 + (k % 3) * 8) + Math.sin(this.cena.t * 1.6 + f.g) * 6, (6.5 + (k % 3) * 1.4) * n, Math.sin(this.cena.t * 1.8 + f.g) * .5, `rgba(255,226,170,${.92 * n})`); });
    for (const b of this.brilhos) { const k = b.i / 1.1; c.strokeStyle = `rgba(255,240,208,${.7 * (1 - k)})`; c.lineWidth = 2 * (1 - k) + .4; c.beginPath(); c.arc(x, y, 20 + 38 * (1 - (1 - k) ** 3), 0, 7); c.stroke(); c.fillStyle = `rgba(255,232,184,${1 - k})`; for (let i = 0; i < 5; i++) { const a = i * 1.257 + b.y; c.beginPath(); c.arc(b.x - b.i * vel + Math.cos(a) * 44 * k, b.y + Math.sin(a) * 30 * k + 46 * k * k, 2.4 * (1 - k) + .4, 0, 7); c.fill(); } }
    const R = 40 + 20 * this.j + 14 * this.laco, h = c.createRadialGradient(x, y, 2, x, y, R); h.addColorStop(0, `rgba(255,226,172,${.5 + .25 * this.j})`); h.addColorStop(1, 'rgba(255,226,172,0)'); c.fillStyle = h; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); const inclina=entre(-.78,.78,Math.atan2(this.vy??0,vel)*.72);
    const dt=Math.min(.1,Math.max(0,t-(this.tempoVisual??t)));
    this.tempoVisual=t;this.inclina=(this.inclina??0)+(inclina-(this.inclina??0))*(1-Math.exp(-dt*9));
    this.lamina(c,x,y,1+.06*this.j,this.inclina);
    const a = suave(.8, 1.6, t) * (1 - suave(15, 18, t)); if (!this.usou && a > 0 && this.topo > this.cena.texto + 14) this.convite(c, a);
  }
  /** Até a pessoa mexer: um dedo de luz mostra o gesto, no mesmo ritmo da folha. */
  convite(c, a) { const { W } = this.cena, r = Math.min(24, (this.b - this.topo) * .1), curso = Math.min(34, (this.b - this.topo) * .14), x = W * .66, y0 = Math.max(this.topo + curso, this.meio(this.t) - this.amp - curso - r - 34), y = y0 + Math.sin(this.cena.t * 1.9) * curso; c.strokeStyle = `rgba(255,248,232,${.35 * a})`; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y0 - curso - r); c.lineTo(x, y0 + curso + r); for (const l of [-1, 1]) { const p = y0 + l * (curso + r + 5); c.moveTo(x - 7, p - l * 7); c.lineTo(x, p); c.lineTo(x + 7, p - l * 7); } c.stroke(); c.fillStyle = `rgba(255,248,232,${.42 * a})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = `rgba(255,248,232,${.95 * a})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
  /** Com o movimento reduzido no aparelho: a linha do vento se forma parada, sem folha voando. */
  desenharParada(c) { const { W } = this.cena, L = this.p.map(([t, v]) => [W * (.08 + .84 * Math.min(1, t / this.dura)), this.b - (this.b - this.topo) * v]); if (L.length > 1) this.traco(c, L, 3.4, `rgba(${OURO},.95)`); const f = L[L.length - 1]; if (f) { this.cena.guia = f; this.lamina(c, f[0], f[1], .78, -.24); } }
  traco(c, v, w, cor) { c.strokeStyle = cor; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(v[0][0], v[0][1]); for (let i = 1; i < v.length - 1; i++) c.quadraticCurveTo(v[i][0], v[i][1], (v[i][0] + v[i + 1][0]) / 2, (v[i][1] + v[i + 1][1]) / 2); c.lineTo(v[v.length - 1][0], v[v.length - 1][1]); c.stroke(); }
  // A inclinação é apenas visual. Não entra na trajetória, na coleta de luzes ou no desenho salvo.
  lamina(c,x,y,escala,giro){
    const tempo=this.cena.parada?0:this.cena.t, v=this.cena.vento;
    const flex=Math.sin(tempo*2.35)*.17+Math.sin(tempo*4.1)*.09*v;
    const dobra=.85+.15*Math.cos(tempo*2.6+giro)-.18*Math.abs(giro);
    const tamanho=Math.min(1.12,Math.max(.77,Math.min(this.cena.W/396,(this.b-this.topo)/170)));
    c.save();c.translate(x,y);c.rotate(giro-.18+flex*.42);
    c.scale(escala*tamanho,escala*tamanho*dobra);
    c.lineJoin='round';c.lineCap='round';
    const k=Math.sin(tempo*2.25)*3-4+5*giro;
    const folha=new Path2D();
    folha.moveTo(-30,2);folha.bezierCurveTo(-15,-27,16,-19,36,k-3);
    folha.bezierCurveTo(16,2,2,26,-30,2);folha.closePath();
    const tinta=(...cores)=>{
      const g=c.createLinearGradient(-26,12,19,-13);
      cores.forEach((s,i)=>g.addColorStop(i/(cores.length-1),s));return g;
    };
    c.shadowColor='#36240780';c.shadowBlur=7;c.shadowOffsetY=4;
    c.fillStyle=tinta('#b85b1f','#ef8c23','#ffcb44','#ffeb80');c.fill(folha);
    c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
    c.strokeStyle='#ffefac';c.lineWidth=1.3;c.stroke(folha);
    c.save();c.clip(folha);
    c.fillStyle=tinta('#e98521','#ffcd48','#ffe787','#ffffc8');
    c.beginPath();c.moveTo(-31,2);c.quadraticCurveTo(-8,k-2,36,k-3);c.lineTo(34,-36);c.lineTo(-34,-30);c.fill();
    for(let i=0;i<8;i++){
      const f=i/8,px=-28+f*52,py=2+(k-5)*f;
      for(const l of [1,-1]){
        c.strokeStyle=l>0?'#ffeb9ccc':'#bd5d1f66';
        c.lineWidth=i%2?.68:.93;
        c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+11,py+3*l,px+15,py+17*l);c.stroke();
      }
    }
    for(let i=0;i<34;i++){
      c.fillStyle=i%2?'#762b0a30':'#ffffe580';
      c.fillRect(-29+(i*17)%58,Math.sin(i*35)*11,.88,.68);
    }
    c.restore();
    c.strokeStyle='#983f18';c.lineWidth=1.25;
    c.beginPath();c.moveTo(-42,7);c.bezierCurveTo(-31,0,-13,k,35,k-3);c.stroke();
    c.translate(0,-.86);c.strokeStyle='#ffface';c.lineWidth=1.08;c.stroke();
    c.restore();
  }
  farol(c,x,y,a,r){
    const halo=c.createRadialGradient(0,0,.1,0,0,23);
    halo.addColorStop(0,'#fff8b9');halo.addColorStop(.31,'#ffd35286');halo.addColorStop(1,'#ffc24400');
    c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(r,r);
    c.fillStyle=halo;c.beginPath();c.arc(0,0,24,0,7);c.fill();
    c.strokeStyle='#fff7c79c';c.lineWidth=.9;
    c.beginPath();c.arc(0,0,10,0,7);c.stroke();
    c.rotate(Math.PI/4);c.fillStyle='#fffbe4';
    c.beginPath();c.moveTo(6,6);
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.quadraticCurveTo(0,2.8,6,6)}
    c.fill();c.restore();
  }
  folha(c, x, y, r, giro, cor, nervura) { if (r < .5) return; c.save(); c.translate(x, y); c.rotate(giro); c.fillStyle = cor; this.cena.folha(c, r); if (nervura) { c.strokeStyle = '#8a6a34'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(-r * .8, 0); c.lineTo(r * .8, 0); c.stroke(); } c.restore(); }
}
