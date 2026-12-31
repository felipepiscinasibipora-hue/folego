import { Reserva } from './reserva.mjs';
import { Voo } from './voo.mjs';
// A mata e o vento, desenhados em Canvas 2D. Sem imagem baixada. As árvores são pintadas uma vez e depois só se inclinam.
const semente = n => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mistura = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const rgb = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// céu alto, céu médio, horizonte, folha clara, folha escura, astro, altura do astro
const LUZES = {
  madrugada: ['#0a1422', '#12283a', '#2b4a55', '#41665a', '#0a1713', '#dfe8e6', .1],
  amanhecer: ['#27385a', '#7c5a6c', '#efb27c', '#a3a45c', '#16281f', '#ffe3b0', -.7],
  dia: ['#174f69', '#3f8495', '#c4dcc0', '#a4c062', '#123226', '#fff3cf', .5],
  tarde: ['#243a64', '#a4645a', '#f4bd78', '#bf9c4c', '#1b2a1e', '#ffd896', -.5],
  noite: ['#070e1a', '#0f2036', '#234157', '#375a50', '#07110e', '#e4ebe8', .3],
};
export const luzDaHora = h => h < 4 ? 'noite' : h < 5.5 ? 'madrugada' : h < 7.5 ? 'amanhecer' : h < 16.3 ? 'dia' : h < 18.6 ? 'tarde' : 'noite';
export const CHAO = '#0c1712';

const PONTOS = 60, t2 = c => c.t - c.mexeu;

export class Cena {
  constructor(tela, { hora = new Date().getHours() + new Date().getMinutes() / 60, parada = false } = {}) {
    this.tela = tela; this.c = tela.getContext('2d', { alpha: false }); if (!this.c) throw new Error('sem canvas'); this.parada = parada; this.vento = .12; this.alvo = .12; this.camera = 0; this.alvoCamera = 0; this.t = 0; this.folhas = []; this.riscos = []; this.trilha = null; this.antigas = []; this.soltas = []; this.desl = this.alvoDesl = this.voo = 0; this.flores = this.alvoFlores = 0; this.texto = 170; this.solo = this.alvoSolo = innerHeight * .4; this.quadro = 1000 / 60; this.olhar = [0, 0]; this.alvoOlhar = [0, 0]; this.toque = { x: 0, f: 0, resto: 0 }; this.rola = 0; this.mexeu = 0; this.lento = this.pesada = 0; this.teto = 2;
    this.pintarPara(luzDaHora(hora)); this.medir(); addEventListener('resize', () => { clearTimeout(this.r); this.r = setTimeout(() => this.medir(), 160); }); if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (Math.max(innerHeight, tela.clientHeight) !== this.H || innerWidth !== this.W) this.medir(); }).observe(tela);
    document.addEventListener('visibilitychange', () => { document.hidden ? this.parar() : this.andar(); }); this.andar();
  }
  pintarPara(nome) { const l = LUZES[nome]; this.luz = { nome, alto: hex(l[0]), meio: hex(l[1]), baixo: hex(l[2]), clara: hex(l[3]), escura: hex(l[4]), astro: hex(l[5]), y: l[6] }; }
  medir() {
    // V é a altura à vista; H é a da tela sem a barra do navegador. A barra entra e sai sem esticar nem refazer a mata.
    const w = innerWidth, V = innerHeight, h = Math.max(V, this.tela.clientHeight || 0), outra = this.W !== w; if (outra || !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) this.V = V; if (!outra && this.H === h) return; this.W = w; this.H = h; this.nitidez(); outra ? this.plantar() : this.desenhar(0);
  }
  /** Até duas vezes a densidade no celular; cai sozinha se o aparelho não acompanhar. */
  nitidez() { this.e = Math.min(devicePixelRatio || 1, this.W < 700 ? this.teto : Math.min(this.teto, 1.5), 1500 / this.W); this.tela.width = Math.round(this.W * this.e); this.tela.height = Math.round(this.H * this.e); }
  /** O dedo ou o mouse passa pela mata: as árvores se inclinam e folhas se soltam. */
  tocar(x, y, dx) { if (this.parada || this.trilha) return; const q = this.toque; this.mexeu = this.t; q.x = x; q.f = Math.max(-1, Math.min(1, q.f + dx / 90)); q.resto += Math.abs(dx); if (q.resto > 34) { q.resto = 0; if (this.soltas.length < 24) this.soltas.push({ x, y, g: this.t, i: this.t, d: Math.random() }); } }
  /** Inclinar o celular, ou mover o mouse, dá profundidade: o que está perto anda mais. */
  olharPara(x, y) { if (this.parada) return; if (Math.hypot(x - this.alvoOlhar[0], y - this.alvoOlhar[1]) > .04) this.mexeu = this.t; this.alvoOlhar = [x, y]; }
  /** Ao rolar, a mata sobe mais devagar que o papel. Coberta por ele, descansa e poupa bateria. */
  rolar(y, coberta) { if (this.parada) return; if (y !== this.rola) this.mexeu = this.t; this.rola = Math.min(y, this.H); this.coberta = coberta; }
  /** Uma copa: grupos de folhas, claras do lado do sol e escuras embaixo. */
  copa(r, larg, alt, longe, tipo) {
    const m = 14, W = Math.ceil(larg + 2 * m), H = Math.ceil(alt + m), cv = document.createElement('canvas'), k = this.e; cv.width = W * k; cv.height = H * k; const c = cv.getContext('2d'); c.scale(k, k); const L = this.luz, ar = mistura(L.meio, L.baixo, .55), cor = s => mistura(mistura(L.escura, this.flor && s > .2 ? this.flor : L.clara, this.flor ? Math.min(1, s * 1.5) : s), ar, longe), cx = W / 2;
    const tronco = (g, topo, inc = 0) => { c.strokeStyle = rgb(cor(.16)); c.lineCap = 'round'; c.lineWidth = g; c.beginPath(); c.moveTo(cx, H); c.quadraticCurveTo(cx + inc * .2, H * .6, cx + inc, topo); c.stroke(); };
    if (tipo === 'palmito') { const inc = (r() - .5) * 16, y = alt * .3 + m; tronco(Math.max(1.6, larg * .035), y, inc); for (let i = 0; i < 11; i++) { const a = -Math.PI * (.02 + .96 * i / 10), R = larg * (.42 + r() * .1), x2 = cx + inc + Math.cos(a) * R, y2 = y + Math.sin(a) * R * .62 + R * .28, mx = cx + inc + Math.cos(a) * R * .55, my = y + Math.sin(a) * R * .8 - R * .1; c.lineWidth = Math.max(.7, larg * .012); const s = .25 + .6 * (Math.cos(a) * .3 + .5); for (let j = 2; j <= 15; j++) { const t = j / 15, px = (1 - t) ** 2 * (cx + inc) + 2 * t * (1 - t) * mx + t * t * x2, py = (1 - t) ** 2 * y + 2 * t * (1 - t) * my + t * t * y2, q = larg * .1 * (1 - t * .6); c.strokeStyle = rgb(cor(s * (.7 + r() * .4))); c.beginPath(); c.moveTo(px - q * .25, py); c.lineTo(px + q * .1, py + q); c.moveTo(px, py); c.lineTo(px + q * .55, py + q * .7); c.stroke(); } } return cv; }
    if (tipo === 'embauba') { const topo = alt * .2 + m; tronco(Math.max(2, larg * .04), topo); const pontas = [[0, topo]]; for (const [d, y] of [[-.3, .34], [.32, .3], [-.18, .22], [.2, .46]]) { const yy = m + alt * y; c.lineWidth = Math.max(1.2, larg * .022); c.beginPath(); c.moveTo(cx, yy + alt * .13); c.quadraticCurveTo(cx + d * larg * .7, yy + alt * .1, cx + d * larg, yy); c.stroke(); pontas.push([d * larg, yy]); } for (const [dx, y] of pontas) for (let f = 0; f < 6; f++) { const ox = cx + dx + (r() - .5) * larg * .24, oy = y + (r() - .5) * alt * .07, s = .3 + r() * .65, R = larg * (.1 + r() * .05); c.fillStyle = rgb(cor(s)); for (let d = 0; d < 8; d++) { const a = d * Math.PI / 4 + r() * .3; c.beginPath(); c.ellipse(ox + Math.cos(a) * R * .55, oy + Math.sin(a) * R * .3, R * .5, R * .17, Math.atan2(Math.sin(a) * .55, Math.cos(a)), 0, 7); c.fill(); } } return cv; }
    tronco(larg * .07, alt * .5 + m); const bolas = [], n = 9 + Math.floor(r() * 5), achata = .13 + r() * .09; for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); bolas.push([cx + Math.cos(a) * d * larg * .35, m + alt * (.36 + Math.sin(a) * d * achata + r() * .1), larg * (.09 + r() * .1)]); } bolas.sort((a, b) => a[1] - b[1]);
    const dens = longe > .5 ? 24 : 58, tam = Math.max(1.5, larg * (longe > .5 ? .034 : .02)); for (const [bx, by, R] of bolas) { c.fillStyle = rgb(cor(.07)); c.beginPath(); c.ellipse(bx, by + R * .1, R * .9, R * .7, 0, 0, 7); c.fill(); for (let i = 0; i < dens / 3; i++) { const a = r() * Math.PI; c.beginPath(); c.ellipse(bx + Math.cos(a) * R * .95, by + R * .1 + Math.sin(a) * R * .74, tam * 1.7, tam, r() * 3, 0, 7); c.fill(); } for (let i = 0; i < dens; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()), x = Math.cos(a) * d, y = Math.sin(a) * d, s = Math.min(1, Math.max(.04, .42 - y * .5 + x * .16 + (r() - .5) * .34)); c.fillStyle = rgb(cor(s * s * 1.05)); c.beginPath(); c.ellipse(bx + x * R * 1.06, by + y * R * .86, tam * (.8 + r() * .9), tam * (.45 + r() * .4), r() * 3, 0, 7); c.fill(); } }
    return cv;
  }
  /** Pinta uma árvore por vez e devolve a tela à pessoa entre uma e outra: o app responde antes de a mata ficar pronta. */
  async plantar() {
    const vez = this.vez = (this.vez ?? 0) + 1, r = semente(7), { W, H } = this, u = Math.min(1.25, Math.max(.8, W / 430)), z = Math.min(u, .9), /* as altas não crescem em tela larga: não encostam no texto */ faz = async (n, a, b, longe, tipo) => { const v = []; for (let i = 0; i < n; i++) { if (this.vez !== vez) return v; const l = a + r() * (b - a), h = tipo ? l * 1.7 : l * .98; v.push({ img: this.copa(r, l, h, longe, tipo), l: l + 28, h: h + 14, tipo }); await new Promise(ok => setTimeout(ok)); } return v; };
    const morro = (alt, f, n) => { const v = []; for (let x = -24; x <= W + 36; x += 12) v.push(-alt * (.55 + .3 * Math.sin(x * f + n) + .15 * Math.sin(x * f * 2.7 + n * 2) + .05 * Math.sin(x * f * 7 + n))); return v; }; this.morros = [[morro(104, .0068, 1), .76], [morro(62, .0094, 4), .56]];
    this.estrelas = Array.from({ length: 70 }, () => [r() * W, r() * H * .5, .4 + r() * .9, r() * 6]); this.ramo = Array.from({ length: 30 }, (_, i) => { const t = i / 29; return [t, (r() - .5) * 26, 9 + r() * 9, r() * 6]; });
    this.planos ??= []; this.desenhar(0); // céu e morros já; a mata chega árvore por árvore
    this.reserva=null;
    // A primeira ação já está disponível enquanto o cenário ganha os detalhes.
    await new Promise(ok=>setTimeout(ok,35));
    if(vez!==this.vez)return;
    try {
      const r=new Reserva(this);
      if(r.base)this.reserva=r;
    } catch { /* mantenha a paisagem básica se não houver superfícies auxiliares */ }
    this.desenhar(0);
    const A = await faz(3, 58 * u, 88 * u, .7), Ap = await faz(2, 40 * u, 52 * u, .62, 'palmito'), B = await faz(3, 112 * u, 168 * u, .36), Bp = [...await faz(2, 80 * z, 98 * z, .3, 'palmito'), ...await faz(2, 92 * z, 112 * z, .26, 'embauba')], C = await faz(2, 205 * u, 285 * u, .04), Cp = [...await faz(1, 150 * z, 170 * z, .02, 'palmito'), ...await faz(1, 170 * z, 195 * z, .02, 'embauba')];
    const noite = L => mistura(L, this.luz.meio, /noite|madrugada/.test(this.luz.nome) ? .45 : .08), I = []; for (const cor of ['#ffcf33', '#ec86b4', '#ffdd66']) { this.flor = noite(hex(cor)); const l = 118 * u, i = this.copa(r, l, l * .98, .12); this.flor = null; I.push({ img: i, l: l + 28, h: l * .98 + 14 }); await new Promise(ok => setTimeout(ok)); }
    if (this.vez !== vez) return;
    const linha = (tipos, raros, passo, y, onda, raro) => { const v = []; for (let x = -passo * 1.4; x < W + passo * 1.4; x += passo * (.72 + r() * .5)) { const s = raros.length && r() < raro ? raros[Math.floor(r() * raros.length)] : tipos[Math.floor(r() * tipos.length)]; v.push({ s, x, y: y + Math.sin(x * .011 + y) * onda + (r() - .5) * onda, f: r() < .5 ? -1 : 1, q: r() * 6, e: .86 + r() * .28 }); } return v.sort((a, b) => a.y - b.y); };
    const planos = [{ p: .22, l: .6, y: 78, f: 80 * u, v: linha(A, Ap, 33 * u, 78, 13, .12) }, { p: .5, l: .3, y: 156, f: 140 * u, v: linha(B, Bp, 60 * u, 156, 20, .22) }, { p: 1, l: .04, y: 308, f: 240 * u, v: linha(C, Cp, 128 * u, 308, 26, .18) }];
    this.folhas = Array.from({ length: Math.round(Math.min(64, 28 + W / 22)) }, () => ({ x: r() * W, y: r() * H, z: .4 + r() * .9, g: r() * 6, v: .6 + r() * .8, c: r() })); this.riscos = Array.from({ length: 9 }, () => ({ x: r() * W, y: r() * H * .6, l: 90 + r() * 180, v: .7 + r() * .6, q: r() * 6 }));
    if (!this.planos.length) this.nasceu = this.t; planos.forEach((p, i) => { p.passo = [33, 60, 128][i] * u; p.volta = W + p.passo * 2.8; }); { let k = 0; for (const p of [planos[1], planos[0]]) for (const a of [...p.v].sort((x, y) => Math.abs(x.x - W * .62) - Math.abs(y.x - W * .62)).filter((_, j) => j % 2 === 0)) { a.ipe = k; a.flor = I[k % 3]; k++; } }
    this.planos = planos; this.desenhar(0); this.tela.classList.add('pronta');
  }
  sopro(x, t) { return this.vento * (.62 + .38 * Math.sin(x * .0072 - t * 1.7) * Math.sin(x * .0031 - t * .83 + 1)) + .035 * Math.sin(t * .8 + x * .01) + (Math.abs(this.toque.f) > .01 ? this.toque.f * Math.exp(-(((x - this.toque.x) / 90) ** 2)) : 0); }
  andar() { if (this.id || document.hidden) return; if (this.parada) { this.vento = this.alvo; this.assentar(); return; } let ultimo = performance.now(); const passo = a => { this.id = requestAnimationFrame(passo); const d = a - ultimo; if (this.coberta || d < this.quadro - 3) return; ultimo = a; const s = Math.min(.1, d / 1000); this.toque.f *= Math.exp(-s * 1.7); for (const i of [0, 1]) this.olhar[i] += (this.alvoOlhar[i] - this.olhar[i]) * Math.min(1, s * 5); this.t += s; this.vento += (this.alvo - this.vento) * Math.min(1, s * 1.3); this.camera += (this.alvoCamera - this.camera) * Math.min(1, s * 1.5); this.desl += (this.alvoDesl - this.desl) * Math.min(1, s * 1.8); this.flores += Math.sign(this.alvoFlores - this.flores) * Math.min(Math.abs(this.alvoFlores - this.flores), s * .7); this.solo += (this.alvoSolo - this.solo) * Math.min(1, s * 2.4); if (this.trilha) this.voo += this.trilha.passo(s); const i = performance.now(); this.desenhar(s); const custo = performance.now() - i; this.custo = (this.custo ?? custo) * .95 + custo * .05; 
    // 60 quadros quando algo se move ou a cena é o assunto; 30 em repouso, para poupar bateria; menos se o aparelho não der conta
    const viva = this.trilha || this.alvoCamera || t2(this) < 2.5 || Math.abs(this.alvoDesl - this.desl) > 2 || Math.abs(this.alvoSolo - this.solo) > 2 || this.flores !== this.alvoFlores; if (viva && this.quadro < 17 && d < 200) { this.real = (this.real ?? 16.7) * .96 + d * .04; if (this.real > 27 && ++this.lento > 45) { this.lento = 0; this.real = 16.7; if (this.teto > 1.25) { this.teto -= .4; this.nitidez(); } else this.folego = 1000 / 30; } } if (this.custo > 11 && this.teto > 1.25 && this.t > 1.5) { if (++this.pesada > 20) { this.pesada = 0; this.teto -= .4; this.nitidez(); } } else this.pesada = 0; this.quadro = Math.max(this.folego ?? 0, this.custo > 24 ? 1000 / 15 : this.custo > 14 ? 1000 / 22 : this.custo > 8 || !viva ? 1000 / 30 : 1000 / 60); }; this.id = requestAnimationFrame(passo); }
  parar() { cancelAnimationFrame(this.id); this.id = 0; }
  /** A mata se acomoda ao texto: o horizonte fica sempre abaixo dele. `texto` e `fim` em pixels; `aberta` é a tela cheia da travessia. */
  enquadrar({ aberta, texto, fim, alto, lado, piso }) { this.piso = piso; this.janela = fim - 26; const H = this.V; this.lado = lado; this.texto = Math.min(texto, H * .8); this.alvoCamera = aberta ? 1 : 0; this.alvoSolo = aberta ? H * .66 : Math.min(H * .8, Math.max(texto + 46, fim - (alto ? 120 : 130))); if (this.parada || !this.jaViu) { this.jaViu = true; this.assentar(); } }
  /** Leva tudo direto ao lugar, sem deslizar. */
  assentar() { this.camera = this.alvoCamera; this.solo = this.alvoSolo; this.desl = this.alvoDesl; this.flores = this.alvoFlores; this.desenhar(0); }
  /** Cada tela de uma parada é um trecho andado na mata. */
  andarAte(n) { this.mexeu = this.t; this.alvoDesl = n * 170; if (this.parada) this.assentar(); }
  /** Um ipê florido para cada parada feita. */
  florir(n) { if (!this.jaFloriu) { this.jaFloriu = true; this.flores = n; } this.alvoFlores = n; if (this.parada) this.assentar(); }
  soprar(v) { this.alvo = v; if (this.parada) { this.vento = v; this.desenhar(0); } }

  comecarTrilha(dura) { this.trilha = new Voo(this, dura); this.trilha.medir(); this.soltas = []; this.feito = -9; }
  guiar(t) { if (!this.trilha) return; this.trilha.guiar(t); if (this.parada && !(t - this.feito < 1)) { this.feito = t; this.desenhar(0); } }
  pegar() { this.trilha?.pegar(); }
  arrastar(dx, dy) { this.trilha?.arrastar(dx, dy); }
  apontar(y) { this.trilha?.apontar(y); }
  largar() { this.trilha?.largar(); }
  resumo() { const p = this.trilha?.p ?? []; if (p.length < 5) return null; const fim = p.at(-1)[0]; let j = 0; return Array.from({ length: PONTOS }, (_, i) => { const t = fim * i / (PONTOS - 1); while (j < p.length - 1 && p[j][0] < t) j++; return Math.round(p[j][1] * 100); }); }
  largarTrilha() { this.trilha = null; this.guia = null; this.aoAcender = null; }
  /** Quanto tempo a mão ficou com a folha: o app só diz que a linha é da pessoa quando ela de fato a guiou. */
  acompanhou() { return (this.trilha?.perto ?? 0) > 8; }

  desenhar(s) {
    const { c, W, H, e, luz: L, t } = this; if (!this.planos) return; const cam = this.camera, solo = this.solo - this.rola * .3 + this.olhar[1] * 5, fimTexto = Math.min(.9, Math.max(.4, (this.texto + 6) / (solo + 30))); c.setTransform(e, 0, 0, e, 0, 0);
    const mata=this.reserva;
    if(mata){mata.encostar(s);mata.fundo(c)} else {
    const g = c.createLinearGradient(0, 0, 0, solo + 30); g.addColorStop(0, rgb(L.alto)); g.addColorStop(fimTexto * .5, rgb(mistura(L.alto, L.meio, .28))); g.addColorStop(fimTexto, rgb(mistura(L.alto, L.meio, .72))); g.addColorStop(1, rgb(L.baixo)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (L.nome === 'noite' || L.nome === 'madrugada') for (const [x, y, r, q] of this.estrelas) { c.fillStyle = rgb(L.astro, .3 + .3 * Math.sin(t * .7 + q)); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    const ax = W * (this.lado ? .34 : .8), ay = Math.min(solo + 22, Math.max(this.texto + 30, solo - 62 - L.y * 30)), R = Math.max(150, W * .3), b = c.createRadialGradient(ax, ay, 0, ax, ay, R); b.addColorStop(0, rgb(L.astro, .5)); b.addColorStop(.12, rgb(L.astro, .24)); b.addColorStop(1, rgb(L.astro, 0)); c.fillStyle = b; c.fillRect(ax - R, ay - R, 2 * R, 2 * R); c.fillStyle = rgb(L.astro, .92); c.beginPath(); c.arc(ax, ay, 17, 0, 7); c.fill();
    this.morros.forEach(([v, k], i) => { c.fillStyle = rgb(mistura(L.escura, mistura(L.meio, L.baixo, .62), k)); c.beginPath(); const ox = -this.olhar[0] * (3 + i * 4); c.moveTo(-24 + ox, H); v.forEach((y, j) => c.lineTo(j * 12 - 24 + ox, solo + 46 + i * 22 + y)); c.lineTo(W + 36 + ox, H); c.fill(); });
    { const y = this.texto + 10, m = c.createLinearGradient(0, 0, 0, y + 120); m.addColorStop(0, 'rgba(6,16,20,.3)'); m.addColorStop(y / (y + 120), 'rgba(6,16,20,.36)'); m.addColorStop((y + 45) / (y + 120), 'rgba(6,16,20,.13)'); m.addColorStop(1, 'rgba(6,16,20,0)'); c.fillStyle = m; c.fillRect(0, 0, W, y + 120); }
    }
    if (!this.destaque) for (const r of this.antigas) this.fita(c, r, { w: this.vivas ? 2 : 1.2, a: this.vivas ? .8 : .2 });
    const v = this.vento;
    c.globalAlpha = this.parada ? 1 : Math.min(1, .02 + (t - (this.nasceu ?? 0)) / 1.4); for (const p of this.planos) { const y0 = mata ? mata.baseY - 4 + p.p * 14 : solo + cam * p.p * 26 + this.olhar[1] * p.p * 9; { const topo = y0 + p.y - p.f * .42, g2 = c.createLinearGradient(0, topo, 0, topo + p.f * .4), k2 = mistura(L.escura, mistura(L.meio, L.baixo, .55), p.l); g2.addColorStop(0, rgb(k2, 0)); g2.addColorStop(1, rgb(k2, .94)); c.fillStyle = g2; c.fillRect(0, topo, W, H - topo); } for (const a of p.v) { const { s: q } = a, h = q.h * a.e, l = q.l * a.e, m = p.passo * 1.4, x = ((a.x + m - (this.desl + this.voo + this.olhar[0] * 30) * p.p) % p.volta + p.volta) % p.volta - m, f = this.parada ? v * .5 : this.sopro(x, t + a.q * .15), abre = a.flor ? Math.min(1, Math.max(0, this.flores - a.ipe)) : 0; const margem = mata && !abre ? Math.max(0,Math.min(1,(Math.abs(x/W-.5)-.29)*12)) : 1; if (!margem) continue; c.save(); c.globalAlpha *= margem; c.translate(x, y0 + a.y); c.transform(1, 0, -f * (q.tipo ? .4 : .26), 1 - Math.abs(f) * .03, 0, 0); if (!this.parada && v > .25) c.rotate(Math.sin(t * 7 + a.q) * .009 * v); c.scale(a.f, 1); if (abre < 1) c.drawImage(q.img, -l / 2, -h, l, h); if (abre > 0) { const g = c.globalAlpha, i = a.flor, z = p.p < .3 ? .62 : 1; c.globalAlpha = g * abre; c.drawImage(i.img, -i.l * z / 2, -i.h * z, i.l * z, i.h * z); c.globalAlpha = g; } c.restore(); } }
    c.globalAlpha=1;if(mata)mata.moldura(c);else {     c.globalAlpha = 1; const base = solo + 260 + cam * 30; const n = c.createLinearGradient(0, base - 130, 0, Math.min(H, base + 90)); n.addColorStop(0, rgb(hex(CHAO), 0)); n.addColorStop(1, CHAO); c.fillStyle = n; c.fillRect(0, base - 130, W, H - base + 130); }
    if (!this.parada) {
      c.lineCap = 'round'; for (const r of this.riscos) { r.x += s * (90 + 355 * v) * r.v; if (r.x - r.l > W) { r.x = -20; r.y = H * (.22 + .42 * Math.random()); } const a = Math.max(0, v - .2) * .22; if (a > .01) { const x0 = r.x - r.l, gg = c.createLinearGradient(x0, 0, r.x, 0); gg.addColorStop(0, rgb(L.astro, 0)); gg.addColorStop(.7, rgb(L.astro, a)); gg.addColorStop(1, rgb(L.astro, 0)); c.strokeStyle = gg; c.lineWidth = 1.3; c.beginPath(); for (let i = 0; i <= 8; i++) { const x = x0 + r.l * i / 8, y = r.y + Math.sin(x * .013 + r.q + t) * 9; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } }
      const vivas = Math.round(this.folhas.length * Math.min(1, .04 + v * .56)); for (let i = 0; i < vivas; i++) { const f = this.folhas[i]; f.x += s * (24 + 305 * v) * f.v * f.z; f.y += s * (16 * f.z + Math.sin(t * 2 + f.g) * 46 * v - 20 * v); f.g += s * (1 + 7 * v) * f.v; if (f.x > W + 20 || f.y > H) { f.x = -20 - Math.random() * 90; f.y = this.texto + Math.random() * Math.max(60, solo + 170 - this.texto); } if (f.y < this.texto) f.y += s * 90; c.save(); c.translate(f.x, f.y); c.rotate(f.g); c.scale(1, .35 + .65 * Math.abs(Math.sin(f.g * 1.3))); c.fillStyle = rgb(mistura(L.clara, L.astro, f.c * .55), .86); this.folha(c, 5.1 * f.z); c.restore(); }
    }
    if (this.destaque) { const k = this.parada ? 1 : Math.min(1, (t - this.desde) / 2.6), q = this.destaque, n = Math.max(2, Math.ceil(q.length * k)), a = Math.max(this.texto + 26, solo * .3), b = solo - 6, v2 = q.slice(0, n).map((y, i) => [W * (.06 + .88 * i / (q.length - 1)), b - Math.max(0, y) / 115 * (b - a)]); this.linha(c, v2, { w: 13, a: .16 }); this.linha(c, v2, { w: 4, a: 1, cor: [255, 231, 184] }); }
    if (this.soltas.length) { this.soltas = this.soltas.filter(f => t - f.i < 2.6); for (const f of this.soltas) { const i = t - f.i; c.save(); c.translate(f.x + i * (26 + 120 * v) + Math.sin(i * 3 + f.d * 6) * 9, f.y + i * (12 + 34 * f.d)); c.rotate(i * 2 + f.d * 6); c.fillStyle = `rgba(255,230,180,${.85 * (1 - i / 2.6)})`; this.folha(c, 4 + 3 * f.d); c.restore(); } }
    if (this.trilha) this.parada ? this.trilha.desenharParada(c) : this.trilha.desenhar(c);
  }
  folha(c, r) { c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * .78, r, 0); c.quadraticCurveTo(0, r * .78, -r, 0); c.fill(); }
  linha(c, v, { w, a, cor = [255, 222, 164] }) { c.strokeStyle = rgb(cor, a); c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(...v[0]); for (let i = 1; i < v.length - 1; i++) c.quadraticCurveTo(v[i][0], v[i][1], (v[i][0] + v[i + 1][0]) / 2, (v[i][1] + v[i + 1][1]) / 2); c.lineTo(...v.at(-1)); c.stroke(); }
  /** Rajadas já atravessadas, no céu de quem as atravessou. */
  fita(c, { d, n }, o) { const a = this.vivas ? this.texto + 18 : this.solo * .2, H = this.solo - a, y0 = a + H * (.52 + .1 * (n % 5)), v = d.map((y, i) => [this.W * (-.03 + 1.06 * i / (d.length - 1)), y0 - (y / 100) * H * (.36 + .05 * (n % 4)) + Math.sin(this.t * .5 + i * .22 + n) * 2.2]); this.linha(c, v, o); }
  /** `vivas`: o céu é o assunto da tela. `destaque`: a linha que a pessoa acabou de fazer. */
  mostrarAntigas(lista, vivas = false, destaque = null) { if (destaque && destaque !== this.destaque) this.desde = this.t + .3; this.destaque = destaque; this.vivas = vivas; this.antigas = lista.slice(-14).map((d, n) => ({ d, n })); if (this.parada) this.desenhar(0); }

  /** Imagem para guardar ou mostrar: a mata e as linhas, sem tema nem dados. */
  async cartaz(lista, w = 1080, h = 1350) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), L = this.luz, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rgb(L.alto)); g.addColorStop(.62, rgb(L.meio)); g.addColorStop(1, rgb(L.baixo)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const v = lista.slice(-24); v.forEach((d, n) => this.linha(c, d.map((y, i) => [w * (-.03 + 1.06 * i / (d.length - 1)), h * (.24 + .4 * (n + .5) / Math.max(4, v.length)) - y / 100 * h * .15]), { w: 4, a: .45 + .5 * (n + 1) / v.length }));
    const k = w / this.W, corte = Math.min(this.tela.height, Math.round(this.tela.width * .62)), y0 = Math.round((this.solo + 70) * this.e); const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = Math.round(h * .3); const x = tmp.getContext('2d'); void k; void corte; x.drawImage(this.tela, 0, y0, this.tela.width, this.tela.width * tmp.height / w, 0, 0, w, tmp.height); x.globalCompositeOperation = 'destination-in'; const m = x.createLinearGradient(0, 0, 0, tmp.height * .4); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); x.fillStyle = m; x.fillRect(0, 0, w, tmp.height); c.drawImage(tmp, 0, h - tmp.height);
    await document.fonts.load('500 40px Newsreader').catch(() => { }); c.fillStyle = '#fbf5ea'; c.font = '500 44px Newsreader, Georgia, serif'; c.fillText('Fôlego', 72, 118); return new Promise(ok => cv.toBlob(ok, 'image/png'));
  }
}
