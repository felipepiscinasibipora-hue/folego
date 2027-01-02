// Telas e caminhos. Uma função por tela devolve o HTML; os botões dizem o que fazem em data-ir (vai para) e data-faz (executa).
import './antigos.mjs';
import { iniciarAtualizacoes } from './atualizacao.mjs';
import * as T from './conteudo.mjs';
import { e, salvar, trocar, apagar, dia, somar, entre, porExtenso, fase, livres, seguidos, episodios, economia, metaDeHoje, travado, noDia } from './estado.mjs';
import * as E from './estado.mjs';
import { Cena } from './cena.mjs'; import { rajada } from './voo.mjs';
import { som, voz, tremer } from './som.mjs';
import * as C from './caminho.mjs';
import { horasFortes } from './caminho.mjs';
import { icone } from './icones.mjs';
import { luzDaHora } from './cena.mjs';
import { novoTabuleiro, ligados, desenharPeca } from './galhos.mjs';
import * as K from './condutor.mjs';
import { apoioHTML, montarApoio } from './apoio.mjs';
import { jogosHTML, montarJogos } from './jogos.mjs';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], tela = $('#tela');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
class Cru { constructor(s) { this.s = s; } toString() { return this.s; } }
const cru = s => new Cru(s);
/** Modelo de HTML que protege tudo o que vem da pessoa. */
const h = (p, ...v) => cru(p.reduce((a, s, i) => a + s + (i < v.length ? v[i] === false && s.endsWith('="') ? 'false' : [v[i]].flat().map(x => x == null || x === false ? '' : x instanceof Cru ? x.s : esc(x)).join('') : ''), ''));
const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
let cena, temCena = true; try { cena = new Cena($('#cena'), { parada: parado || !!window.__parada }); } catch (x) { console.warn('sem cena', x); temCena = false; cena = new Proxy({}, { get: (_, k) => k === 'resumo' ? () => null : k === 'cartaz' ? async () => null : () => { } }); }
let limpeza = []; const aoSair = f => limpeza.push(f);
const ir = r => { const n = '#/' + r; if (location.hash === n) mostrar(); else location.hash = n; };
let tAviso; const avisar = t => { const a = $('#aviso'); a.textContent = t; a.className = 'ver'; clearTimeout(tAviso); tAviso = setTimeout(() => { a.className = ''; }, 4200); };
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const vape = () => e.tipo === 'vape', pal = s => vape() ? T.paraVape(s) : s;
/** Texto que a pessoa escreveu: aparece como ela escreveu. */
const meu = s => h`<span data-meu>${s}</span>`;
const iPhone = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), instalado = matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
let convite; addEventListener('beforeinstallprompt', x => { x.preventDefault(); convite = x; });

const FORMAS = { corpo: '<circle cx="13" cy="13" r="9"/>', habito: '<rect x="4.5" y="4.5" width="17" height="17" rx="2"/>', gente: '<path d="M13 3 24 22H2z"/>', fuga: '<path d="M13 1 25 13 13 25 1 13z"/>', nada: '<path d="M4 13h18"/>' };
const sinal = (k, cheio = true) => cru(`<svg class="sinal" viewBox="0 0 26 26" aria-hidden="true" fill="${cheio ? `var(--${k})` : 'none'}" stroke="var(--${k},var(--tinta2))" stroke-width="2.4">${FORMAS[k] ?? FORMAS.nada}</svg>`);
const ceu = (t, p, forma = 'baixo') => h`<section class="ceu ${forma}"><h1 tabindex="-1">${t}</h1>${p && h`<p>${p}</p>`}</section>`;
const pagina = (t, p, corpo) => h`${ceu(t, p)}<section class="chao folha">${corpo}</section>`;
const item = (r, a, b) => h`<li><a class="vai" href="#/${r}"><span><b>${a}</b>${b && h`<small>${b}</small>`}</span></a></li>`;
const marcar = (nome, k, t, d, sel, tipo = 'checkbox') => h`<label class="opcao"><input type="${tipo}" name="${nome}" value="${k}" ${sel ? cru('checked') : ''}><span><b>${t}</b>${d && h`<small>${d}</small>`}</span></label>`;

// ---------- começo ----------
const telas = {};
telas.apoiar = () => {
  queueMicrotask(() => { if (location.hash === '#/apoiar') aoSair(montarApoio(tela)); });
  return cru(apoioHTML());
};
telas.jogos = () => {
  queueMicrotask(() => { if (location.hash === '#/jogos') aoSair(montarJogos(tela)); });
  return cru(jogosHTML());
};
const atalhoApoio = () => h`<a class="apoio-atalho" href="#/apoiar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C9 18 2 14 2 8a5.4 5.4 0 0 1 10-3 5.4 5.4 0 0 1 10 3c0 6-7 10-10 13Z"/></svg><span><b>Apoie o Fôlego por Pix</b><small>Gratuito para sempre. Conheça o projeto e saiba como contribuir.</small></span><span aria-hidden="true">›</span></a>`;
// ---------- vontade ----------
function sessao(chave) {
  try {
    const x = JSON.parse(sessionStorage.getItem(E.SESSAO + '.' + chave));
    if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
    if (chave === 'p') {
      if (x.id !== 'chegada' && !Object.hasOwn(C.PARADAS, x.id) || !x.r || typeof x.r !== 'object' || Array.isArray(x.r)) return null;
      if (x.r.data && !E.dataValida(x.r.data)) return null;
      if (x.id === 'cuidado' && [['rem',T.REMEDIOS],['sit',T.SITUACOES]].some(([k,lista]) =>
        x.r[k] != null && (!Array.isArray(x.r[k]) || !x.r[k].every(s=>Object.hasOwn(lista,s))))) return null;
      if (x.r.mom && !Object.hasOwn(T.MOMENTOS,x.r.mom)) return null;
      return x;
    }
    if (x.volta && (typeof x.volta !== 'string' || !/^[a-z0-9/]+$/.test(x.volta))) return null;
    if (x.traco && (!Array.isArray(x.traco) || x.traco.length !== 60 || !x.traco.every(Number.isFinite))) return null;
    if (x.fim) return e.ondas.some(o=>o.t === x.t) ? {fim:true,t:x.t,traco:x.traco,a:e.ondas.find(o=>o.t===x.t).a} : null;
    if (!x.crise || x.avulsa || typeof x.no !== 'string' ||
        !Array.isArray(x.feitas) || !x.feitas.every(k=>Object.hasOwn(K.DURA,k)) ||
        !Number.isFinite(x.t) || !Number.isInteger(x.trocas) || !Number.isInteger(x.fortes) ||
        !Object.hasOwn({entra:1,acucar:1,checar:1,longe:1,volante:1,motivo:1,gente:1,mal:1,pergunta:1,...K.DURA},x.no)) return null;
    return {crise:true, no:x.no, t:x.t, feitas:x.feitas, trocas:x.trocas, fortes:x.fortes, ini:Number.isFinite(x.ini) ? x.ini : x.t, traco:x.traco,
      a:Number.isInteger(x.a) && x.a >= 0 && x.a <= 10 ? x.a : null,
      lembrou:x.lembrou===true, passos:E.limpar({v:1,ondas:[x]})?.ondas[0]?.passos ?? [],
      gatilho:Object.hasOwn(T.MOMENTOS,x.gatilho) ? x.gatilho : null};
  } catch { return null; }
}
let v = sessao('v'); // a travessia em curso, guardada só até fechar a aba
const lembrarV = () => { try { v && (e.registrar || !(v.crise || v.fim)) ? sessionStorage.setItem(E.SESSAO + '.v', JSON.stringify(v)) : sessionStorage.removeItem(E.SESSAO + '.v'); enc ? sessionStorage.setItem(E.SESSAO + '.p', JSON.stringify(enc)) : sessionStorage.removeItem(E.SESSAO + '.p'); } catch { /* sem sessão */ } };
/** Quem tem problema no coração não recebe esforço por nenhum caminho: sugestão, lista, mochila ou endereço direto. */
const podeAndar = () => !e.sentado && !e.situacoes.includes('coracao') && e.anda !== false;
const comoSom = () => h`<button class="liga" data-faz="som" aria-pressed="${e.som}">${e.som ? 'Desligar som' : 'Ligar som do vento'}</button>${voz.existe() ? h`<button class="liga" data-faz="voz" aria-pressed="${e.voz}">${e.voz ? 'Desligar voz' : 'Ouvir as frases'}</button>` : ''}`;
// ---------- a hora da vontade: uma tela só, que troca a frase e os botões. Quem decide o próximo passo é o condutor.
// Só o botão que a pessoa toca fornece uma nota. Zero é uma resposta válida.
function escala(fase, texto, nota = null) {
  return h`<div class="nota-vontade" role="group" aria-label="${texto}">
    <p class="mini">${texto}</p>
    <div class="notas-toque">${Array.from({length:11},(_,n) =>
      h`<button type="button" data-faz="nivel:${fase}-${n}" aria-label="${n} de 10${n === 0 ? ', nenhuma vontade' : n === 10 ? ', vontade máxima' : ''}" aria-pressed="${nota === n}">${n}</button>`)}</div>
  </div>`;
}
let entrada = null;
function abrirSOS(a, gatilho) {
  if (e.som) som.ligar();
  entrada = { a, gatilho };
  ir('socorro');
}
function pressionarNota(botao, nota) {
  if (!botao) return;
  for (const el of $$('button',botao.closest('.notas-toque'))) el.setAttribute('aria-pressed',String(nota !== null && +el.textContent === nota));
}
const contexto = (dados = v) => {
  const hora = new Date().getHours(), historico = episodios();
  return {
    podeAndar: podeAndar(), semForca: !podeAndar(), motivo: fonteAtiva() || e.razao || e.razoes[0] || null,
    intensidade:dados?.a, gatilho:dados?.gatilho,
    insulina: e.remedios.includes('insulina'), noite: hora >= 22 || hora < 6,
    semVoo: parado || !temCena, vezes: historico.length, historico,
    fixa: e.fixa, aprender: e.aprender, desde: e.desde
  };
};
/** O dedo em qualquer lugar da tela conduz a folha. */
function maos(s, puxou) {
  if (!temCena) return; let dedo = null, solta; const fora = a => a.target.closest?.('button,a');
  s.addEventListener('pointerdown', a => { if (fora(a) || !cena.trilha || a.pointerType === 'mouse' || dedo && !a.isPrimary) return; try { s.setPointerCapture(a.pointerId); } catch { /* toque já solto */ } dedo = { id: a.pointerId, x: a.clientX, y: a.clientY, n: 0 }; cena.pegar(); });
  s.addEventListener('pointermove', a => { if (a.pointerType === 'mouse') { cena.apontar(a.clientY); return s.matches('.chegada') && puxou?.(); } if (dedo?.id !== a.pointerId) return; dedo.n += Math.abs(a.clientY - dedo.y); cena.arrastar(a.clientX - dedo.x, a.clientY - dedo.y); dedo.x = a.clientX; dedo.y = a.clientY; if (dedo.n > 40) puxou?.(); });
  for (const x of ['pointerup', 'pointercancel', 'pointerleave']) s.addEventListener(x, a => { if (a.pointerType === 'mouse' ? x === 'pointerleave' : dedo?.id === a.pointerId) { dedo = null; cena.largar(); } });
  const tecla = a => { const d = { ArrowUp: -26, ArrowDown: 26 }[a.key]; if (!d || !cena.trilha) return; a.preventDefault(); cena.arrastar(0, d); clearTimeout(solta); solta = setTimeout(() => cena.largar(), 1500); }; addEventListener('keydown', tecla); aoSair(() => { removeEventListener('keydown', tecla); clearTimeout(solta); });
}
telas.socorro = () => {
  const recente = v?.crise && !v.avulsa && Date.now() >= v.t && Date.now() - v.t < 12e4;
  if (entrada || !recente || ['andar','segurar','dor','corpo'].includes(v.no) ||
      e.remedios.includes('insulina') && !['mal','volante'].includes(v.no)) {
    const dados = entrada ?? {};
    entrada = null;
    v = { ...K.comecar(contexto(dados)), ...dados, ini: Date.now() };
  }
  return moldura();
};
let parar = null, trocou = 0, vaga = null; // vaga: a linha que a pessoa desenhou agora
const moldura = () => { queueMicrotask(() => { if (!$('.crise')) return; acordado(); aoSair(() => { parar?.(); parar = null; cena.largarTrilha(); }); maos($('.crise')); passo(true); }); return h`<section class="cheia crise"><div class="dizer"><h1 class="fala" tabindex="-1" aria-live="polite">${pal(K.mostrar(v, contexto()).fala ?? K.falas(v.no, contexto())[0]?.[1] ?? '')}</h1></div><div class="meio"></div><div class="pe"></div></section>`; };
function responde(r) {
  if (!v?.crise) return ir('socorro'); if (!$('.crise')) return; if (v.no === 'rajada') guardarTraco();
  if (r === 'forca' || v.no === 'motivo') v.lembrou = true;
  const anterior = v.no, x = K.responder(v, r, contexto());
  if (!v.avulsa && Object.hasOwn(K.DURA, anterior)) {
    const fim = r === 'acabou' ? 'concluiu' : r === 'outra' ? 'trocou' : x.fim ? 'saiu' : 'interrompeu';
    v.passos = [...(v.passos ?? []), { p: anterior, fim }].slice(-20);
  }
  if ('esforco' in x) salvar({ anda: x.esforco, andaEm: dia() });
  if (v.avulsa && (x.fim || v.no === 'pergunta')) return terminar();
  if (x.fim) { const t = Date.now(); if (e.registrar) salvar({ ondas: [...e.ondas, { t, passos: v.passos ?? [], mista: v.feitas.length !== 1 || !!v.lembrou, relato: null,
      a: v.a ?? null, durante: v.a != null, d: null, gatilho: v.gatilho ?? null, m: null, p: v.feitas.at(-1) ?? null, l: v.traco ?? null }] }); v = { fim: true, t, a:v.a ?? null, traco: v.traco, guiou: v.guiou }; return location.replace('#/passou'); }
  passo();
}
const ACOES = {
  rajada() { const F = K.falas('rajada', contexto()); let k = -1; cena.aoAcender = alto => { som.nota(alto); if (e.tremer) tremer(12); }; return contar(60, t => { v.seg = t; const f = Math.max(.3, rajada(t * 3)); cena.soprar(f); som.soprar(f); cena.guiar(t); const j = F.findLastIndex(q => q[0] <= t); if (j !== k) { k = j; falar(F[j][1]); } }, () => responde('acabou'), { de: cena.trilha.alvo }); },
  galhos() { cena.soprar(.2); let tempo, ajuda, mexeu; const m = $('.meio'); m.innerHTML = h`<div class="mata"><div class="galhos tres" role="group" aria-label="Galhos"></div><svg class="muriqui" viewBox="0 0 64 52" aria-hidden="true"><path d="M4 42 14 13C17 4 26 4 29 13l10 26c3 8 12 8 15 0l2-6M60 42 50 13c-3-9-12-9-15 0L25 39c-3 8-12 8-15 0l-2-6"/></svg></div>`; const { dica } = quebra($('.galhos'), 3, fim => { mexeu = performance.now(); if (!fim) return; clearInterval(ajuda); falar('Ligou. Olha o muriqui passando.'); $('.mata').classList.add('passa'); som.nota(1); if (e.tremer) tremer(40); tempo = setTimeout(() => responde('acabou'), (e.voz ? 4200 : 2600) / Math.min(20, window.__pressa ?? 1)); }); /* parou de mexer: o vento encaixa uma peça */ ajuda = setInterval(() => { if (!document.hidden && performance.now() - mexeu > 9000 / Math.max(1, Math.min(20, window.__pressa ?? 1))) dica(); }, 200); return () => { clearTimeout(tempo); clearInterval(ajuda); }; },
  /** Um aperto por vez: o dedo na tela marca o tempo, a outra mão faz a força. Sem dedo, o tempo corre sozinho. */
  segurar() { cena.soprar(.2); const s = $('.crise'); let dedo = false, cheio = 0, solto = false, voltas = 0, quieto = 0, folga = 0, u = 0, disse = false, bate = 0; $('.meio').innerHTML = h`<div class="punho" aria-hidden="true"><svg viewBox="0 0 240 240"><circle class="trilho" cx="120" cy="120" r="108"/><circle class="tempo" cx="120" cy="120" r="108" pathLength="1"/><g class="mao"><rect class="d" x="78" y="60" width="19" height="70" rx="9.500"/><rect class="d" x="100" y="48" width="19" height="82" rx="9.500"/><rect class="d" x="122" y="52" width="19" height="78" rx="9.500"/><rect class="d" x="144" y="68" width="18" height="62" rx="9"/><rect class="palma" x="76" y="112" width="88" height="66" rx="26"/><rect class="polegar" x="54" y="112" width="19" height="58" rx="9.500"/></g></svg></div>`; const p = $('.punho'), anel = $('.tempo');
    const desce = a => { if (!a.target.closest?.('button,a')) dedo = true; }, sobe = () => { dedo = false; }; s.addEventListener('pointerdown', desce); for (const x of ['pointerup', 'pointercancel', 'pointerleave']) s.addEventListener(x, sobe);
    const para = contar(600, t => { const d = t - u; u = t; if (!solto) { quieto += dedo ? 0 : d; const vai = dedo || quieto > (voltas ? 3 : 7); p.classList.toggle('fecha', vai); if (vai) { cheio += d / 7; if (!disse) { disse = true; falar(K.APERTO.firme); } if (e.tremer && t - bate > 1) { bate = t; tremer(10); } } anel.style.strokeDashoffset = Math.max(0, 1 - cheio); if (cheio >= 1) { solto = true; voltas++; folga = 0; disse = false; p.classList.remove('fecha'); som.nota(voltas / 4); if (e.tremer) tremer(45); falar(K.APERTO.solte); } } else { folga += d; anel.style.strokeDashoffset = Math.min(1, folga / 6); if (folga > 3 && !disse) { disse = true; if (voltas < 3) falar(K.APERTO.sinta); } if (folga >= 7) { if (voltas >= 4) return responde('acabou'); solto = false; cheio = quieto = 0; disse = true; falar(K.APERTO.denovo); } } }, () => responde('acabou'));
    return () => { para(); s.removeEventListener('pointerdown', desce); for (const x of ['pointerup', 'pointercancel', 'pointerleave']) s.removeEventListener(x, sobe); }; },
  /** Achar a vontade no corpo e desenhá-la com o dedo, sem brigar com ela. */
  onda() { cena.soprar(.25); const s = $('.crise'), m = $('.meio'), Z = [['Cabeça', 50, 11], ['Garganta', 50, 27], ['Peito', 50, 41], ['Barriga', 50, 59], ['Mãos', 13, 66], ['Mãos', 87, 66]]; let nivel = .5, mao = null, k = -1, T0 = null, marcou = null, demora = 2, u = 0, L = [], x = 0;
    m.innerHTML = h`<div class="corpo"><svg viewBox="0 0 200 250" aria-hidden="true"><circle cx="100" cy="28" r="22"/><path d="M100 58c-34 0-48 14-52 38l-20 66M100 58c34 0 48 14 52 38l20 66M66 104l4 66-4 74M134 104l-4 66 4 74M88 50v10M112 50v10"/></svg>${Z.map(([n, a, b], i) => h`<button style="left:${a}%;top:${b}%" data-zona="${i}" aria-label="${n}"></button>`)}</div>`;
    const corpo = $('.corpo'); corpo.onclick = a => { if (marcou != null) return; const r = corpo.getBoundingClientRect(), b = a.target.closest('button'), d = b ? +b.dataset.zona : Z.map(([, q, w], i) => [Math.hypot((a.clientX - r.left) - r.width * q / 100, (a.clientY - r.top) - r.height * w / 100), i]).sort((q, w) => q[0] - w[0])[0][1]; marcou = u; $(`[data-zona="${d}"]`).classList.add('aqui'); if (e.tremer) tremer(20); som.nota(.4); if (d === 2) demora = 4.5, corpo.insertAdjacentHTML('beforeend', '<p class="mini">Se for dor, toque em “Passando mal”.</p>'); };
    const desenha = t => { const X = q => 14 + q / K.DURA.onda * 292, Y = n => 176 - n * 150, d = L.map(([q, n], i) => (i ? 'L' : 'M') + X(q).toFixed(1) + ' ' + Y(n).toFixed(1)).join(''), a = L.at(-1); $('.linha', m).setAttribute('d', d); $('.agua', m).setAttribute('d', d + `L${X(a[0]).toFixed(1)} 200L14 200z`); $('.ponta', m).setAttribute('transform', `translate(${X(a[0]).toFixed(1)} ${Y(a[1]).toFixed(1)})`); vaga = $('.vaga', m)?.outerHTML; };
    const muda = q => { nivel = Math.max(0, Math.min(1, nivel + q)); }, desce = a => { if (T0 != null && !a.target.closest?.('button,a')) mao = [a.pointerId, a.clientY]; }, move = a => { if (mao?.[0] !== a.pointerId) return; muda((mao[1] - a.clientY) / 190); mao[1] = a.clientY; }, sobe = () => { mao = null; }, tecla = a => { const d = { ArrowUp: .08, ArrowDown: -.08 }[a.key]; if (d && T0 != null) { a.preventDefault(); muda(d); } };
    s.addEventListener('pointerdown', desce); s.addEventListener('pointermove', move); for (const q of ['pointerup', 'pointercancel']) s.addEventListener(q, sobe); addEventListener('keydown', tecla);
    const para = contar(600, t => { u = t; if (T0 == null) { if (marcou == null ? t < 14 : t - marcou < demora) return; T0 = t; m.innerHTML = '<div class="vaga"><svg viewBox="0 0 320 200" aria-hidden="true"><defs><linearGradient id="gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6b4" stop-opacity=".42"/><stop offset="1" stop-color="#ffe6b4" stop-opacity="0"/></linearGradient></defs><path class="base" d="M14 101h292"/><path class="agua" fill="url(#gv)"/><path class="linha"/><g class="ponta"><circle r="22"/><circle r="9"/><path d="M0-34l-7 8M0-34l7 8M0 34l-7-8M0 34l7-8"/></g></svg></div>'; s.classList.add('sente'); } x = t - T0; const j = K.ONDA.findLastIndex(q => q[0] <= x); if (j !== k) { k = j; falar(K.ONDA[j][1]); } if (x >= K.DURA.onda) return responde('acabou'); if (!L.length || x - L.at(-1)[0] >= .2) L.push([x, nivel]); else L.at(-1)[1] = nivel; cena.soprar(.12 + .7 * nivel); som.soprar(.12 + .7 * nivel); desenha(); const b = $('.andamento i'); if (b) b.style.transform = `scaleX(${x / K.DURA.onda})`; }, () => responde('acabou'));
    return () => { para(); s.classList.remove('sente'); s.removeEventListener('pointerdown', desce); s.removeEventListener('pointermove', move); for (const q of ['pointerup', 'pointercancel']) s.removeEventListener(q, sobe); removeEventListener('keydown', tecla); }; },
  agua() { cena.soprar(.12); const b = $('#gole'), espera = 3000 / Math.max(1, Math.min(20, window.__pressa ?? 1)); let n = -1, ate = 0, fimAgua; $('.meio').innerHTML = '<div class="copo" aria-hidden="true"><svg viewBox="0 0 160 200"><defs><clipPath id="vidro"><path d="M20 14h120l-16 172H36z"/></clipPath></defs><g clip-path="url(#vidro)"><g class="nivel"><path d="M-80 40c20-10 40-10 60 0s40 10 60 0 40-10 60 0 40 10 60 0 40-10 60 0v180H-80z"/></g></g><path class="vidro" d="M20 14h120l-16 172H36z"/></svg></div>'; const nivel = $('.nivel'); nivel.style.transform = 'translateY(0)';
    b.onclick = () => { if (performance.now() < ate) return; n++; if (!n) { b.textContent = 'Bebi um gole'; return falar(K.GOLE[0]); } ate = performance.now() + espera; nivel.style.transform = `translateY(${n * 29}px)`; som.nota(n / 5); if (e.tremer) tremer(18); if (n >= 5) { b.hidden = true; fimAgua = setTimeout(() => responde('acabou'), espera * .6); } else falar(K.GOLE[1]); }; $('.copo').onclick = () => b.click(); return () => clearTimeout(fimAgua); },
  respirar() { let k = -1; $('.meio').innerHTML = h`<div class="ar"><i></i></div>`; const c = $('.ar'); return contar(60, t => { const m = Math.floor(t / 10) * 2 + (t % 10 >= 4 ? 1 : 0), entra = m % 2 === 0; if (m === k) return; k = m; cena.soprar(entra ? .5 : .16); som.soprar(entra ? .5 : .2); c.style.setProperty('--dura', entra ? '4s' : '6s'); c.classList.toggle('cheio', entra); const x = entra ? 'Puxe o ar.' : 'Solte devagar.'; k < 6 ? falar(x) : $('.fala').textContent = x; if (e.tremer && entra) tremer(18); }, () => responde('acabou')); },
  andar() { cena.soprar(.4); const F = K.falas('andar', contexto()), P = K.pedidos(20), b = $('#achei'); let k = -1, i = -1, desde = 0, agora = 0; const seguir = () => { i++; desde = agora; b.hidden = false; falar(K.pedido(P[i % P.length])); }; b.onclick = () => { som.nota((i % 6) / 5); if (e.tremer) tremer(25); $('.achados').append(document.createElement('i')); seguir(); }; $('.meio').innerHTML = '<p class="achados" aria-hidden="true"></p>'; return contar(180, t => { agora = t; if (t >= 26 && t < 172) { if (i < 0 || t - desde >= 25) seguir(); return; } const j = F.findLastIndex(q => q[0] <= t); if (j !== k) { k = j; b.hidden = true; falar(F[j][1], ...(j ? [] : [K.PARE])); } }, () => { if (e.tremer) tremer([80, 60, 80]); responde('acabou'); }, { sempre: true }); },
};
const alo = (n, t, c = 'segunda') => h`<a class="${c}" href="tel:${n}">${t}</a>`;
function passo(abriu) {
  parar?.(); parar = null; trocou = performance.now(); v.t = Date.now(); const f = contexto(), n = v.no, { fala, botoes } = K.mostrar(v, f), acao = K.DURA[n] != null, voa = !f.semVoo && n === 'rajada', s = $('.crise'), B = botoes.filter(b => !(v.avulsa && b[0] === 'outra')).map(([k, t]) => [k, v.avulsa && k === 'baixou' ? 'Parar' : t]);
  if (!voa) cena.largarTrilha(); else if (!cena.trilha || n === 'rajada' && cena.trilha.alvo > 15) cena.comecarTrilha(60);
  s.className = 'cheia crise passo-' + n + (voa ? ' tocar' : ''); $('.meio').innerHTML = n === 'motivo' ? (fonteAtiva() ? verFonte(fonteAtiva(),true) : h`<p class="importa">${meu(f.motivo)}</p>`) : n === 'pergunta' && vaga || ''; if (n !== 'pergunta') vaga = null; if (n === 'mal' || n === 'volante') { som.pausar(); voz.calar(); }
  const cheio = (b, i) => h`<button class="${i || ['dor', 'acucar', 'corpo', 'checar'].includes(n) ? 'segunda' : 'acao viva'}" data-faz="crise:${b[0]}">${b[1]}</button>`, leve = b => h`<button class="liga" data-faz="crise:${b[0]}">${b[1]}</button>`;
  $('.pe', s).innerHTML = h`${n === 'mal' ? h`<p class="mini">${K.cuidado(f).join(' ')}</p><div class="escolhas">${alo(192, 'Ligar 192', 'acao viva')}${alo(188, 'Apoio emocional: CVV 188')}${cheio(B[0], 1)}</div>`
    : n === 'gente' ? h`<div class="escolhas">${e.pessoa?.tel ? alo(e.pessoa.tel, h`<span>Ligar para ${meu(e.pessoa.nome)}</span>`, 'acao viva') : ''}${e.pessoa?.tel ? '' : h`<a class="acao viva" href="sms:?&body=${encodeURIComponent(pal('Estou com muita vontade de fumar. Fala comigo cinco minutos?'))}">Escrever para alguém</a>`}${alo(192, 'Risco imediato: SAMU 192')}${T.aberto136() ? alo(136, 'Tratamento grátis: 136') : ''}${alo(188, 'Apoio emocional: CVV 188')}</div><div class="controles">${leve(B[0])}<a class="liga" href="#/fumei">Acabei fumando</a></div>`
    : acao ? h`${!v.avulsa && n !== 'andar' && v.feitas.length === 1 && !v.passos?.length && v.a == null && escala('inicio','Vontade no início · opcional')}${n === 'respirar' && h`<p class="mini">Sem forçar. Se sentir tontura, pare e respire normalmente.</p>`}${n === 'andar' ? h`<p class="mini">Dor, falta de ar ou tontura: pare. <a href="tel:192">Ligar 192</a>${!voz.tem(K.PARE) && " · Pare em um local seguro antes de ler ou tocar na tela."}</p><button class="acao" id="achei" hidden>Achei</button>` : n === 'agua' ? h`<button class="acao" id="gole">Já peguei</button>` : ''}${['galhos', 'segurar', 'agua'].includes(n) ? '' : h`<div class="andamento"><i></i></div>`}<div class="controles">${B.map(leve)}${!v.avulsa && n !== 'andar' && fonteAtiva() && leve(['forca','Minha força'])}</div>`
    : h`${n === 'pergunta' && v.ini && Date.now() - v.ini > 6e4 ? h`<p class="mini">Você já ficou ${plural(Math.floor((Date.now() - v.ini) / 6e4), 'minuto', 'minutos')} aqui.</p>` : ''}<div class="escolhas ${B.length > 2 ? 'tres' : ''}">${B.map(cheio)}</div>`}${n === 'mal' || n === 'volante' ? '' : h`<div class="controles">${leve(['mal', 'Passando mal'])}${n === 'entra' || acao && n !== 'andar' && !v.avulsa ? leve(['dirigindo', 'Dirigindo']) : ''}<button class="liga" data-faz="ouvir">${e.som || e.voz ? 'Sem som' : 'Som'}</button></div>`}`;
  if (vape()) emVape(s); if (fala) falar(fala, ...(n === 'mal' ? K.cuidado(f) : [])); else $('.fala').textContent = pal(K.falas(n, f)[0][1]); enquadrar(); lembrarV(); if (!abriu) { scrollTo(0,0); $('.fala').focus({ preventScroll: true }); }
  s.style.touchAction = document.documentElement.scrollHeight > innerHeight + 4 ? 'pan-y' : ''; // letra muito grande: dá para rolar até os botões
  if (acao) {
    const area = $('.nota-vontade', s);
    const tempo = area && setTimeout(() => {
      if (!area.contains(document.activeElement) && v?.a == null) area.hidden = true;
    }, 12000);
    const fim = ACOES[n]();
    parar = () => { clearTimeout(tempo); fim?.(); };
  } else cena.soprar(n === 'mal' || n === 'volante' ? .06 : .4);
}
telas.treino = () => { v = { treino: true, passo: 3 }; return telas.pratica('rajada'); };

const praticas = {};
telas.pratica = k => { if (!Object.hasOwn(T.PRATICAS, k ?? '')) return telas.hoje(); if (['andar', 'segurar'].includes(k) && !podeAndar()) k = 'respirar'; if (v?.crise && !v.avulsa) v = null; if (['segurar', 'onda', 'agua'].includes(k)) { v = { crise: true, avulsa: true, volta: v?.volta, no: k, feitas: [k], fortes: 0, trocas: 0 }; return moldura(); } if (k === 'andar') { v = { crise: true, avulsa: true, volta: v?.volta, no: 'dor', feitas: [], fortes: 0, trocas: 0 }; return moldura(); } if (v?.treino && k !== 'rajada') v = null; v ??= { avulsa: true }; v.pratica = k; (v.feitas ??= []).push(k); acordado(); return praticas[k](); };
const fim = (t = 'Pronto') => h`<button class="acao" data-faz="terminar">${t}</button>`;
const trocarPratica = () => h`<a class="liga" href="#/${v?.volta ?? 'hoje'}">Parar</a>`;
document.addEventListener('folego-voz-texto',a=>{const f=$('.fala');if(f?.textContent===a.detail.texto)f.setAttribute('aria-live','polite');});
const falar = (x, ...segue) => { const t = pal(x), f = $('.fala'); if (f) f.setAttribute('aria-live',e.voz && voz.tem(t) ? 'off' : 'polite'); if (f && f.textContent !== t) { f.textContent = t; f.classList.remove('surge'); void f.offsetWidth; f.classList.add('surge'); } voz.falar(t, ...segue); };
/** Relógio que só conta com a tela à vista. */
function contar(total, cada, acabou, { de = 0, sempre } = {}) { let t = de, u = performance.now(); const id = setInterval(() => { const a = performance.now(); if (sempre) t += (a - u) / 1000 * (window.__pressa ?? 1); else if (!document.hidden) t += Math.min(.5, (a - u) / 1000) * (window.__pressa ?? 1); u = a; const b = $('.andamento i'); if (b) b.style.transform = `scaleX(${Math.min(1, t / total)})`; if (t >= total) { clearInterval(id); acabou(); } else cada(t); }, 50); const parar = () => clearInterval(id); aoSair(parar); return parar; }
/** A tela não apaga durante a prática, nem depois de a pessoa sair e voltar. */
function acordado() { let w, fim = false; const pede = async () => { if (document.hidden || fim) return; try { w = await navigator.wakeLock?.request('screen'); if (fim) w?.release(); } catch { /* segue sem */ } }; pede(); document.addEventListener('visibilitychange', pede); aoSair(() => { fim = true; document.removeEventListener('visibilitychange', pede); w?.release(); }); }

praticas.rajada = () => {
  const dura = v?.dura ?? 180, m = 180 / dura;
  const estatica = parado || !temCena, mouse = !estatica && matchMedia('(hover:hover) and (pointer:fine)').matches;
  const roteiro = T.roteiroRajada(dura, estatica, mouse);
  queueMicrotask(() => {
    cena.comecarTrilha(dura);
    aoSair(() => cena.largarTrilha());
    maos($('.cheia'));
    cena.aoAcender = alto => { som.nota(alto); if (e.tremer) tremer(12); };
    let k = -1;
    const atualizar = t => {
      if (v) v.seg = t;
      const f = rajada(t * m);
      cena.soprar(f); cena.guiar(t); som.soprar(f);
      const j = roteiro.findLastIndex(([inicio]) => inicio <= t);
      if (j === k) return;
      k = j;
      const dica = $('#dica-mouse');
      if (dica) dica.hidden = k !== 0;
      falar(roteiro[k][1]);
      enquadrar();
    };
    atualizar(0);
    contar(dura, atualizar, () => { guardarTraco(); terminar(); });
  });
  return h`<section class="cheia tocar"><div><p class="fala" role="status"></p>
    ${mouse && h`<p id="dica-mouse" class="mini">Mova o mouse para cima ou para baixo, ou use as setas ↑ ↓.</p>`}
    <h1 class="lido" tabindex="-1">Atravessar a rajada</h1></div>
    <div class="pe"><div class="andamento"><i></i></div><div class="controles">${comoSom()}</div>
      <div class="controles">${v.treino ? '' : h`<button class="liga" data-faz="terminar">Já baixou</button>`}${trocarPratica()}</div>
    </div></section>`;
};
const guardarTraco = () => { const l = cena.resumo(); if (l && v && v.seg >= 20) { v.traco = l; v.guiou = cena.acompanhou?.() === true; } };

praticas.respirar = () => { queueMicrotask(() => { let k = -1; const c = $('.ar'); contar(120, t => { const m = Math.floor(t / 10) * 2 + (t % 10 >= 4 ? 1 : 0), entra = m % 2 === 0; cena.soprar(entra ? .5 : .16); som.soprar(entra ? .5 : .2); if (m !== k) { k = m; c.style.setProperty('--dura', entra ? '4s' : '6s'); c.classList.toggle('cheio', entra); $('#ar').textContent = entra ? 'Puxe o ar' : 'Solte devagar'; if (k < 6) voz.falar(entra ? 'Puxe o ar' : 'Solte devagar'); if (e.tremer && entra) tremer(18); } }, terminar); }); return h`<section class="cheia"><div class="dizer"><h1 tabindex="-1">Solte o ar mais devagar do que puxou.</h1></div><div class="ar"><i></i></div><div class="pe"><p class="grande" id="ar" role="status">Puxe o ar</p><p class="mini">Sem forçar ou prender o ar. Se ficar tonto, pare e respire do seu jeito.</p><div class="andamento"><i></i></div><div class="controles"><button class="liga" data-faz="terminar">Já baixou</button>${comoSom()}${trocarPratica()}</div></div></section>`; };


/** Tabuleiro de galhos. Avisa quando tudo se liga; devolve como montar outro e como dar uma ajuda. */
const quebra = (g, lado, diz) => { let jogo; const montar = () => { const on = ligados(jogo); if (!g.children.length) g.innerHTML = jogo.p.map((_, i) => `<button data-peca="${i}"></button>`).join(''); $$('button', g).forEach((b, i) => { const p = jogo.p[i]; b.className = on.has(i) ? 'viva' : ''; b.setAttribute('aria-label', `Linha ${Math.floor(i / lado) + 1}, coluna ${i % lado + 1}: liga ${desenharPeca.lados(p)}${on.has(i) ? ', no caminho' : ''}`); if (!b.firstChild) b.innerHTML = desenharPeca(p); b.firstChild.style.transform = `rotate(${p.giro * 90}deg)`; }); jogo.fim = on.size === jogo.p.length; diz(jogo.fim, on.size, jogo.p.length); }; const nova = () => { jogo = novoTabuleiro(lado); g.innerHTML = ''; montar(); }; g.addEventListener('click', a => { const b = a.target.closest('button'); if (!b || jogo.fim) return; jogo.p[b.dataset.peca].giro++; montar(); }); nova(); return { nova, dica() { const i = jogo.p.findIndex(p => p.giro % 4); if (i < 0 || jogo.fim) return; while (jogo.p[i].giro % 4) jogo.p[i].giro++; montar(); } }; };
praticas.galhos = () => { queueMicrotask(() => { cena.soprar(.2); let jogou = false; const { nova } = quebra($('.galhos'), 4, (fim, n, de) => { $('#ga').textContent = fim ? 'A mata se ligou. O muriqui já pode passar.' : `${n} de ${de} galhos ligados.`; $('#outro').hidden = !fim; if (fim) { cena.soprar(.45); if (e.tremer) tremer(40); if (jogou) $('#outro').focus(); } jogou = true; }); $('#outro').addEventListener('click', () => { nova(); $('.galhos button').focus(); }); }); return h`<section class="cheia"><div class="dizer"><h1 tabindex="-1">Ligue os galhos.</h1><p>Toque para girar até a mata inteira se unir.</p></div><div><div class="galhos" role="group" aria-label="Peças"></div></div><div class="pe"><p id="ga" role="status"></p><button class="segunda" id="outro" hidden>Mais um caminho</button>${fim()}<div class="controles">${trocarPratica()}</div></div></section>`; };

praticas.lugar = () => h`<section class="cheia"><div class="dizer"><h1 tabindex="-1">Quebre a sequência.</h1><p>Faça uma destas coisas agora. Depois, se quiser, mais uma.</p></div><div class="pe folha"><div class="opcoes">${T.GESTOS.map((g, i) => marcar('g', i, g))}</div>${fim()}<div class="controles">${trocarPratica()}</div></div></section>`;
praticas.frase = () => { const f = e.frase ?? T.FRASES[0]; return h`<section class="cheia"><div class="dizer"><h1 class="lido" tabindex="-1">Uma frase pronta</h1><p>Diga uma vez, em voz baixa:</p><p class="grande" id="frase">“${f}”</p><p>Depois saia de perto por cinco minutos.</p></div><div class="pe folha"><div class="fichas">${T.FRASES.map(x => h`<button class="ficha" aria-pressed="${x === f}" data-faz="frase:${T.FRASES.indexOf(x)}">${x}</button>`)}</div>${fim('Já disse')}<div class="controles">${trocarPratica()}</div></div></section>`; };
praticas.emocao = () => h`<section class="cheia"><div class="dizer"><h1 tabindex="-1">${v.avulsa ? 'O que você está sentindo?' : 'O que está aqui, além da vontade?'}</h1><div id="em" role="status"></div></div><div class="pe folha"><div class="fichas">${T.EMOCOES.map(([n], i) => h`<button class="ficha" aria-pressed="false" data-faz="emocao:${i}">${n}</button>`)}</div>${fim()}<div class="controles">${trocarPratica()}<a class="liga" href="#/ajuda">Está pesado demais</a></div></div></section>`;
praticas.pensamento = () => h`<section class="cheia"><div class="dizer"><h1 tabindex="-1">Qual pensamento apareceu?</h1><div id="pe" role="status"></div></div><div class="pe folha"><div class="fichas">${T.PENSAMENTOS.map(([n], i) => h`<button class="ficha" aria-pressed="false" data-faz="pensamento:${i}">${n}</button>`)}</div>${fim()}<div class="controles">${trocarPratica()}</div></div></section>`;

const terminar = () => { if (v?.pratica === 'rajada' && !v.traco) guardarTraco(); voz.calar(); if (!v || v.avulsa) { const para = v?.volta ?? 'hoje'; v = null; avisar('Feito.'); ir(para); } else if (v.treino) { salvar({ ondas: [...e.ondas, { t: Date.now(), a: null, d: null, m: null, p: 'rajada', l: v.traco ?? null, tr: true }], feitos: { ...e.feitos, treino: dia() } }); ir('treinou'); } else ir('hoje'); };
telas.treinou = () => { const l = v?.traco ?? e.ondas.filter(o => o.l).map(o => o.l).at(-1), guiou = v?.guiou, para = v?.volta ?? 'hoje'; v = null; cena.soprar(.12); mostrarLinhas(true, l); return h`${ceu('É assim que se atravessa.', guiou ? 'Essa linha foi a sua mão que fez.' : 'Essa linha é o vento que passou.', 'alto')}<section class="chao folha"><p>Na hora da vontade, o caminho é o mesmo.</p><a class="acao" href="#/${para}">Continuar</a></section>`; };
function avaliacao(t, rever = false) {
  const o = episodios().find(x => x.t === t);
  if (!o) return '';
  const escolha = (k, texto) => h`<button class="ficha" type="button" aria-pressed="${k === 'adiei' ? !!o.adiado || o.relato === k : o.relato === k}" data-faz="relato:${k}">${texto}</button>`;
  const intensidade = (k, nome) => h`<label class="campo">${nome}<select name="${k}"><option value="">—</option>${Array.from({length:11},(_,i) => h`<option ${o[k] === i && cru('selected')}>${i}</option>`)}</select></label>`;
  return h`<details class="relato" data-t="${t}"><summary>${rever ? new Date(t).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}) : 'Como foi? (opcional)'}</summary>
    <p>${o.mista ? 'Práticas ou lembretes combinados' : T.PRATICAS[o.p]?.nome ?? 'SOS'} · Como ficou a vontade?</p>
    <div class="fichas">${escolha('aliviou','Diminuiu')}${escolha('igual','Igual')}${escolha('piorou','Aumentou')}</div>
    <div class="fichas">${escolha('adiei','Consegui adiar o uso')}</div>
    <p class="mini">Toque novamente para desfazer. O adiamento é independente do alívio.</p>
    <form class="notas-sos">
      <p>Se lembrar, dê notas de 0 (nenhuma vontade) a 10 (a mais forte).</p>
      <div class="dupla">${intensidade('a','Antes')}${intensidade('d','Depois')}</div>
      <label class="campo">O que estava acontecendo?<select name="gatilho"><option value="">Prefiro não dizer</option>${Object.entries(T.MOMENTOS).map(([k,x]) => h`<option value="${k}" ${o.gatilho === k && cru('selected')}>${x.nome}</option>`)}</select></label>
      <button class="segunda" type="submit">Guardar notas e situação</button>
    </form>
    <div class="plano-sos">${saidaSOS(o)}</div>
  </details>`;
}
function saidaSOS(o) {
  const g = T.MOMENTOS[o.gatilho];
  if (!g) return '';
  const plano = e.planos.find(x => x.m === o.gatilho);
  return h`<p class="nota">Se ${g.se}, ${plano ? meu(plano.entao) : g.entao[0]}. ${g.alcool && T.AVISO_ALCOOL}</p><a class="liga" href="#/planos">Ajustar meu plano</a>`;
}
function anotar(o, dados, b) {
  const novo = {...o,...dados};
  salvar({ondas:e.ondas.map(x => x === o ? novo : x)});
  const caixa = b.closest('details');
  for (const el of $$('button[data-faz]', caixa)) {
    const k = el.dataset.faz.split(':')[1];
    el.setAttribute('aria-pressed', String(novo.relato === k || (k === 'adiei' && !!novo.adiado)));
  }
  $('.plano-sos',caixa).innerHTML = saidaSOS(novo);
  avisar(E.guardou ? 'Relato atualizado.' : avisoDados());
}
telas.preferencias = () => {
  const f = contexto(null), s = K.sugestao(f);
  const razao = s.motivo === 'escolha' ? 'Foi sua escolha.' : s.motivo === 'relatos'
    ? `Você relatou alívio em ${s.ok} de ${s.n} registros com essa prática${s.recorte ? ' (' + s.recorte + ')' : ''}. A vontade também pode mudar sozinha.`
    : s.motivo === 'alternativa' ? 'Vamos variar depois dos seus últimos relatos.' : 'As práticas se alternam a cada episódio registrado.';
  return pagina('Meu SOS', 'Escolha como começar. Dá para trocar na hora.', h`
    <section class="nota"><h2>${T.PRATICAS[s.k].nome}</h2><p>${razao}</p>${f.insulina && h`<p>Antes, vamos checar sinais de açúcar baixo.</p>`}</section>
    <form id="pref">
      <label class="campo">Primeira ação<select name="fixa"><option value="">Deixar o Fôlego escolher</option>
      ${K.ABREM.filter(k => k !== 'rajada' || !f.semVoo).map(k => h`<option value="${k}" ${e.fixa === k && cru('selected')}>${T.PRATICAS[k].nome}</option>`)}</select></label>
      ${marcar('sentado','sim','Evitar esforço','Sem caminhada nem aperto de mão.',e.sentado)}
      ${marcar('registrar','sim','Guardar episódios de SOS','Apenas neste aparelho, ao encerrar o SOS.',e.registrar)}
      ${marcar('aprender','sim','Usar meus relatos para sugerir','Até 30 respostas dos últimos 90 dias. Com pelo menos 3 respostas por prática, considera a situação, a intensidade inicial e o horário, quando disponíveis. Sua escolha manual vem primeiro.',e.aprender)}
      <button class="acao" type="submit">Guardar preferências</button>
    </form>
    <button class="liga" data-faz="reiniciarSOS">Recomeçar sugestões sem apagar registros</button>
    ${f.historico.length > 0 && h`<section><h2>Rever os últimos episódios</h2>${f.historico.slice(-10).reverse().map(o=>avaliacao(o.t,true))}</section>`}
  `);
};
telas.passou = () => { if (!v?.fim) return telas.hoje(); queueMicrotask(() => voz.falar('Pronto. Guarde o celular. Apertou de novo, volte.')); mostrarLinhas(true, v.traco); cena.soprar(.12); const novo = fase().f === 'novo', hj = episodios().filter(o => dia(new Date(o.t)) === dia()).length, tel = matchMedia('(pointer:coarse)').matches && !instalado; return h`${ceu('Pronto. Guarde o celular.', (hj > 1 ? `Hoje você registrou ${hj} episódios. ` : v.traco && v.guiou ? 'Essa linha foi a sua mão. ' : '') + 'Apertou de novo, volte.')}<section class="chao folha">
    ${escala('fim','Vontade depois · opcional',episodios().find(o=>o.t===v.t)?.d ?? null)}
    <p class="mini" id="par-sos" role="status">${v.a != null ? `No início: ${v.a}/10.` : '0 = nenhuma · 10 = máxima'}</p>${novo ? h`<button class="acao" data-faz="comecar:quero">Quero parar de fumar</button>` : h`<a class="acao" href="#/hoje">Seguir meu dia</a>`}${e.registrar && avaliacao(v.t)}${!E.guardou && h`<p class="mini">${avisoDados()}</p>`}${tel ? convite ? h`<button class="segunda" data-faz="instalar">Deixar na tela do celular</button>` : h`<a class="segunda" href="#/instalar">Deixar na tela do celular</a>` : ''}${v.traco ? h`<button class="liga centro" data-faz="mostrar">Guardar meu desenho</button>` : ''}<a class="liga centro" href="#/fumei">Acabei fumando</a>${e.cuidado && !e.remedios.length || e.feitos.avisei ? '' : h`<p class="${e.remedios.length ? 'nota' : 'mini'}">${e.remedios.length ? 'Fumando menos? Avise quem receitou seu remédio.' : 'Toma clozapina, olanzapina, teofilina, varfarina ou insulina? Avise quem receitou antes de fumar menos ou parar.'}</p>`}</section>`; };
const mostrarLinhas = (vivas = false, destaque = null) => cena.mostrarAntigas(e.ondas.filter(o => o.l).map(o => o.l), vivas, destaque ?? null);

telas.fumei = () => pagina('Aconteceu. O que você construiu continua aqui.', null, h`<p>Afaste o cigarro ou o aparelho.</p><p class="nota">Se usa medicamento, avise a equipe. Não altere o tratamento por conta própria.</p>${qualProduto()}<button class="acao" data-faz="fumei:">Registrar uso</button><details><summary class="liga">O que deu vontade?</summary><div class="opcoes">${Object.entries(T.MOTIVOS).map(([k, m]) => h`<button class="opcao" data-faz="fumei:${k}">${sinal(k)}<span><b>${m.nome}</b><small>${m.pista}</small></span></button>`)}</div></details><section class="passo"><h2>Voltei a fumar todo dia</h2><p>Acontece com muita gente, e parar costuma levar mais de uma tentativa. Vale marcar outro dia e, desta vez, ir com o tratamento.</p>${e.remedios.length ? h`<p class="nota">Você marcou remédio que muda com o cigarro. Se voltou a fumar todo dia, avise quem receitou.</p>` : ''}<button class="segunda" data-faz="recomecar">Escolher outro dia</button></section>`);
telas.deslize = () => pagina('E se eu fumar um?', 'Decida agora, com calma. Fica mais fácil na hora.', h`<ol class="passos">${T.DESLIZE.map(x => h`<li>${x}</li>`)}</ol><p>Um cigarro não apaga o caminho.</p><a class="acao" href="#/hoje">Entendi</a><a class="segunda" href="#/planos">Rever meu plano</a>`);
const qualProduto = () => e.tipo === 'ambos' ? h`<label class="campo">O que você usou?<select id="produto"><option value="">Prefiro não dizer</option><option value="cigarro">Cigarro</option><option value="vape">Vape</option><option value="ambos">Os dois</option></select></label>` : '';
const produto = () => e.tipo === 'ambos' ? $('#produto')?.value || null : e.tipo;
const alvo = () => vape() ? 'vape' : e.tipo === 'ambos' ? 'cigarro ou vape' : 'cigarro';
telas.quais = (arg) => {
  const hoje = dia(), limite = e.data ? entre(e.data, hoje) : -1;
  if (limite < 0) return telas.progresso();
  const paginaAtual = Math.min(Math.floor(limite / 7), Math.max(0, Math.trunc(Number(arg)) || 0));
  const base = paginaAtual * 7, n = Math.min(6, limite - base);
  return pagina('Como foram seus dias?', 'Considere o uso de ' + alvo() + '. Só dias encerrados e confirmados entram no total. Deixe em branco se não lembrar.', h`
    <p class="mini">Hoje ainda está em andamento. Para corrigir uma marca de uso, apague a marca em <a href="#/mapa">Meu mapa</a> primeiro.</p>
    <form id="fv">${Array.from({ length: n + 1 }, (_, i) => somar(hoje, -base - i)).map((d, i) => h`
      <label class="campo">${!base && i === 0 ? 'Hoje' : !base && i === 1 ? 'Ontem' : porExtenso(d)}
        <select name="${d}" class="resposta-dia" ${(E.marcado(d) || (e.dias[d] === 'livre' && !E.compativel(d)) || (e.dias[d] === 'fumei' && !E.declarado(d))) && cru('disabled')}>
          <option value="">Não informado</option>
          ${d < hoje && h`<option value="livre" ${e.dias[d] === 'livre' && !E.marcado(d) && cru('selected')}>${E.compativel(d) ? 'Sem uso' : 'Outro produto'}</option>`}
          ${e.tipo === 'ambos' && ['cigarro','vape','cigarro+vape'].map(p=>h`<option value="${p}" ${!E.marcado(d) && e.dias[d] === 'fumei' && e.produtos[d] === p && cru('selected')}>${p === 'cigarro' ? 'Usei cigarro' : p === 'vape' ? 'Usei vape' : 'Usei os dois'}</option>`)}
          <option value="fumei" ${(E.marcado(d) || e.dias[d] === 'fumei' && (e.tipo !== 'ambos' || !e.produtos[d] || e.produtos[d] === 'ambos')) && cru('selected')}>${E.marcado(d) ? 'Uso no mapa' : e.dias[d] === 'fumei' && !E.declarado(d) ? 'Uso de outro produto' : e.tipo === 'ambos' ? 'Uso sem especificar' : 'Houve uso'}</option>
        </select>
      </label>`)}
      <button class="acao" type="submit">Guardar</button>
    </form><div class="fila">${base > 0 && h`<a class="liga" href="#/quais/${paginaAtual-1}">Mais recentes</a>`}${base+n < limite && h`<a class="liga" href="#/quais/${paginaAtual+1}">Dias anteriores</a>`}</div>`);
};
telas.acolher = () => pagina('Obrigado por contar.', 'Acontece com muita gente. O que você quer fazer agora?', h`<button class="acao" data-faz="comecar:quero">Quero parar</button><button class="segunda" data-faz="comecar:pensando">Só observar por enquanto</button><a class="liga" href="#/hoje">Agora não</a>`);
telas.retomar = () => pagina('Retomado.', 'Seus registros continuam aqui.', h`<section><h2>Onde você estava?</h2><p>Deixe uma saída pronta para a próxima vez.</p><div class="fichas">${Object.entries(T.MOMENTOS).map(([k, x]) => h`<button class="ficha" data-faz="onde:${k}">${x.nome}</button>`)}</div></section><a class="segunda" href="#/hoje">Seguir sem fumar</a>`);

// ---------- mapa ----------
let m = null;
telas.marcar = () => { m = { m: [], s: null }; return pagina(`Marcar ${alvo()}`, 'O que trouxe a vontade? Pode escolher mais de uma opção.', h`${qualProduto()}<div class="opcoes" id="mm">${Object.entries(T.MOTIVOS).map(([k, x]) => h`<button class="opcao" aria-pressed="false" data-faz="mm:${k}">${sinal(k)}<span><b>${x.nome}</b><small>${x.pista}</small></span></button>`)}</div><button class="acao" data-faz="marcou:1">Registrar uso</button><button class="segunda" data-faz="marcou:0">Tive vontade e não usei</button><section><h3>Se quiser, marque o momento</h3><div class="fichas" id="ms">${Object.entries(T.MOMENTOS).map(([k, x]) => h`<button class="ficha" aria-pressed="false" data-faz="ms:${k}">${x.nome}</button>`)}</div></section>`); };
const faixa = t => { const a = Math.floor(new Date(t).getHours() / 3) * 3; return `entre ${a}h e ${a + 3 === 24 ? 'meia-noite' : a + 3 + 'h'}`; };
const contarPor = (l, f) => { const c = {}; for (const x of l) for (const k of [f(x)].flat()) if (k) c[k] = (c[k] ?? 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]); };
function anel() {
  const hoje = dia(), dias = [...new Set(e.marcas.map(x => dia(new Date(x.t))))].filter(d => entre(d, hoje) >= 0).sort().slice(-7), C = 180, xy = (r, hh) => { const a = hh / 24 * Math.PI * 2 - Math.PI / 2; return [C + r * Math.cos(a), C + r * Math.sin(a)]; }; let s = '';
  for (let i = 0; i < 9; i++) { const r = 34 + i * 14.5, p = Array.from({ length: 49 }, (_, j) => { const h2 = j / 2, q = r + 1.8 * Math.sin(j * .78 + i) + 1.2 * Math.sin(j * .39 * 2 + i * 2) * (j && j < 48 ? 1 : 0); return xy(q, h2).map(n => n.toFixed(1)).join(' '); }); s += `<path d="M${p.join('L')}z" fill="none" stroke="var(--traco)" stroke-width="${i === 8 ? 3.5 : 1.1}"/>`; }
  for (const [hh, t] of [[0, 'meia-noite'], [6, '6h'], [12, 'meio-dia'], [18, '18h']]) { const [x, y] = xy(166, hh); s += `<text x="${x}" y="${y + 4}" text-anchor="middle">${t}</text>`; }
  e.marcas.forEach(x => { const d = new Date(x.t), i = dias.indexOf(dia(d)); if (i < 0) return; const [a, b] = xy(142 - (dias.length - 1 - i) * 16, d.getHours() + d.getMinutes() / 60), k = x.m[0] ?? 'nada'; s += `<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(.62) translate(-13 -13)" fill="${x.f ? `var(--${k},var(--tinta2))` : 'var(--papel)'}" stroke="var(--${k},var(--tinta2))" stroke-width="3">${FORMAS[k]}</g>`; });
  return cru(`<svg class="anel" viewBox="0 0 360 360" role="img" aria-label="Seu dia em forma de tronco cortado: cada volta é um dia e cada marca é um cigarro, no horário em que aconteceu">${s}</svg>`);
}
const leitura = () => { const l = e.marcas, n = l.length, q = contarPor(l, x => x.m), f = contarPor(l, x => faixa(x.t)), s = contarPor(l, x => x.s); return n < 5 ? h`<p class="apoio">Você tem ${plural(n, 'marca', 'marcas')}. Com cinco, o desenho começa a falar.</p>` : h`<p>De ${n} marcas, ${f[0][1]} foram ${f[0][0]}.${q[0] ? ` O que mais puxou foi ${T.MOTIVOS[q[0][0]]?.curto} (${plural(q[0][1], 'vez', 'vezes')}).` : ''}${s[0] && s[0][1] > 1 ? ` O momento mais marcado foi ${T.MOMENTOS[s[0][0]]?.nome}.` : ''}</p><p class="apoio">Isso descreve seus momentos, não você.</p>`; };
telas.mapa = arg => { const l = e.marcas, n = l.length, fim = Math.max(1, n - 10 * Math.min(Math.max(0,Math.trunc(+arg)||0), Math.floor((n-1)/10))); return pagina('Meu mapa', n ? 'Cada volta do tronco é um dia. Cada marca mostra uma vontade ou um uso registrado.' : 'Aqui seus dias viram um desenho.', h`<a class="acao" href="#/marcar">Marcar um cigarro</a>${anel()}<ul class="legenda">${Object.entries(T.MOTIVOS).map(([k, x]) => h`<li>${sinal(k)}${x.curto}</li>`)}</ul>${l.some(x => !x.f) && h`<p class="mini">Marca vazia: teve vontade e não fumou.</p>`}
  ${n ? h`<section class="passo"><h2>O que aparece até aqui</h2>${leitura()}${n >= 5 && h`<a class="segunda" href="#/planos">Montar saídas para eles</a>`}</section>` : h`<p class="apoio">Marque os cigarros de hoje na hora em que acontecem. Leva dois toques.</p>`}
  ${n > 0 && h`<section><h3>Minhas marcas</h3><ul class="lista">${l.slice(Math.max(0,fim-10),fim).reverse().map(x => h`<li class="linha"><span>${new Date(x.t).toLocaleString('pt-BR', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}<small data-meu>${[x.f ? (x.produto === 'ambos' ? 'cigarro e vape' : x.produto || 'uso') : 'só vontade', ...x.m.map(k => T.MOTIVOS[k]?.curto)].filter(Boolean).join(', ')}</small></span><button class="liga" data-faz="desmarcar:${x.t}" aria-label="Apagar esta marca">Apagar</button></li>`)}</ul><div class="fila">${fim<n && h`<a class="liga" href="#/mapa/${(n-fim)/10-1}">Mais recentes</a>`}${fim>10 && h`<a class="liga" href="#/mapa/${(n-fim)/10+1}">Anteriores</a>`}</div></section>`}`); };

// ---------- preparo ----------
telas.cuidado = () => pagina(fase().f === 'travessia' ? 'Sua segurança primeiro' : 'Antes do dia, sua segurança', 'Marque o que vale para você. Fica só neste aparelho.', h`<form novalidate id="fc"><fieldset class="opcoes"><legend><h2>Você usa algum destes?</h2></legend>${Object.entries(T.REMEDIOS).map(([k, x]) => marcar('rem', k, x.nome, null, e.remedios.includes(k)))}${marcar('rem', 'nenhum', 'Nenhum destes', null, e.cuidado && !e.remedios.length)}</fieldset><section><fieldset class="opcoes"><legend><h2>Alguma destas situações?</h2></legend>${Object.entries(T.SITUACOES).map(([k, x]) => marcar('sit', k, x.nome, null, e.situacoes.includes(k)))}${marcar('sit', 'nenhum', 'Nenhuma destas', null, e.cuidado && !e.situacoes.length)}</fieldset></section><section><fieldset class="opcoes"><legend><h2>Nos últimos dias, você pensou em morrer ou em se machucar?</h2></legend>${marcar('hum', 'nao', 'Não', null, false, 'radio')}${marcar('hum', 'sim', 'Sim', null, false, 'radio')}${marcar('hum', 'pular', 'Prefiro não responder', null, false, 'radio')}</fieldset></section><section><p id="erro" class="nota forte" role="alert" hidden></p><button class="acao" type="submit">Continuar</button></section></form>`);
telas.cuidados = () => { const R = e.remedios.map(k => T.REMEDIOS[k]).filter(Boolean), S = e.situacoes.map(k => T.SITUACOES[k]).filter(Boolean), ja = fase().f === 'travessia' && !rumoData, trava = e.remedios.includes('clozapina'), menor = e.situacoes.includes('menor'), conversa = h`<p class="mini">Risco imediato de se machucar? <a href="tel:192">Ligue 192, SAMU</a>. Para conversar, <a href="tel:188">CVV 188</a>. É de graça, dia e noite.</p>`; if (!R.length && !S.length) return pagina('Conte com a UBS.', 'Se tiver dúvidas de saúde, converse com a UBS.', h`<p class="apoio">Se começar um remédio novo, volte aqui. E, se algo preocupar você, a UBS é o lugar.</p>${conversa}<a class="acao" href="#/${ja || (e.data && !rumoData) ? 'hoje' : 'parada/data'}">${ja || (e.data && !rumoData) ? 'Continuar' : 'Escolher o dia'}</a>`);
  return pagina('Leia com calma', ja ? 'Se você já parou ou reduziu, leia isto hoje.' : 'Isto vem antes de marcar o dia.', h`${R.length > 0 && h`<p class="apoio" data-meu>Algumas interações vêm da fumaça do cigarro, não da nicotina. Avise a equipe ao reduzir, parar, voltar a fumar ou trocar pelo vape. Se usa só vape, não presuma o mesmo efeito.</p>`}${[...R, ...S].map(x => h`<section class="nota"><h3>${x.nome}</h3><p data-meu>${ja && x.ja ? x.ja : x.texto}</p></section>`)}${R.length ? h`<p class="nota forte"><b>Não mude a dose nem pare o remédio por conta própria.</b> ${ja ? 'Se aparecer' : 'Depois de parar, se aparecer'} sono fora do comum, confusão, desmaio, convulsão, sangramento ou coração disparado, ligue 192.</p>` : ''}${trava && !ja ? h`<label class="opcao"><input type="checkbox" id="falou" ${e.falou ? cru('checked') : ''}><span><b>Já falei com quem receitou a clozapina</b></span></label><p class="mini">Enquanto isso, você pode usar tudo no app, menos marcar o dia.</p>` : ''}${conversa}${menor ? h`<a class="acao" href="tel:136">Ligar 136</a>` : ''}<a class="${menor ? 'segunda' : 'acao'}" href="#/${ja || travado() || (e.data && !rumoData) ? 'hoje' : 'parada/data'}" id="seguir">${ja || (e.data && !rumoData && !travado()) ? 'Entendi' : travado() ? 'Voltar ao início por enquanto' : 'Entendi, escolher o dia'}</a>`); };
/** O dia só abre depois das perguntas de segurança. `rumoData`: a pessoa quer marcar um dia, mesmo que já tenha parado antes. */
let rumoData = false;
/** Quem abre uma tela de edição a partir de uma parada volta para a mesma parada ao terminar. */
let origem = null, telaAntes = null;
const desvio = (r, arg) => { if (r === 'parada' && arg !== 'chegada' && fase().f === 'novo') return 'inicio'; if (r !== 'data' && !(r === 'parada' && arg === 'data')) return null; rumoData = true; return !e.cuidado ? 'parada/cuidado' : travado() ? 'cuidados' : r === 'data' ? 'parada/data' : null; };
function marcarDia(cig) { const { data, menos } = enc.r; if (travado() || !e.cuidado || !E.dataValida(data)) return; inicio({ data, visto: dia(), quer: true, reduzir: !!menos, ...(menos ? { cig } : {}), feitos: { ...Object.fromEntries(Object.entries(e.feitos).filter(([k]) => !(fase().f === 'travessia' ? /^(t\d+|casa|avisei|lembrei|ubs|foiubs|naoubs|apertou|alarmes)$/ : /^(t\d+|casa|avisei|lembrei)$/).test(k))), data: dia() } }); }
function guardarCuidado(rem, sit, hum) { salvar({ remedios: rem, situacoes: sit, cuidado: hum !== 'sim', anda: e.anda === false ? null : e.anda, falou: rem.includes('clozapina') && e.falou, feitos: { ...e.feitos, cuidado: dia() } }); if (fase().f === 'preparo' && (hum === 'sim' || travado())) salvar({ data: null, reduzir: false }); ir(hum === 'sim' ? 'primeiro' : 'cuidados'); }
function guardarPlano(m, t) { const p = [...e.planos.filter(x => x.m !== m), { m, entao: t.trim().replace(/\.$/, '') }]; salvar({ planos: p }); }
let pl = null;
telas.planos = () => { const q = contarPor(e.marcas, x => x.s).map(x => x[0]), k = [...q, ...Object.keys(T.MOMENTOS).filter(x => !q.includes(x))]; return pagina('Três momentos, três saídas', 'Escolha um momento difícil e o que vai fazer nele.', h`${e.planos.length ? h`<ul class="lista">${e.planos.map((x, i) => h`<li class="linha"><span><b>Se ${T.MOMENTOS[x.m]?.se ?? 'a vontade vier'},</b> ${meu(x.entao)}. <a class="liga" href="#/ensaio/plano/${i}">Ensaiar</a> ${x.m !== 'volante' && h`<button class="liga" data-faz="sosMomento:${x.m}">SOS neste momento</button>`}</span><button class="liga" data-faz="tirar:${i}" aria-label="Apagar este plano">Apagar</button></li>`)}</ul>` : ''}${e.planos.length >= 3 ? h`<a class="acao" href="#/${origem ?? 'hoje'}">Pronto</a>` : ''}<section><h2>${e.planos.length ? 'Mais um momento' : 'Quando é mais difícil?'}</h2><div class="fichas">${k.map(x => h`<button class="ficha" aria-pressed="${pl === x}" data-faz="momento:${x}">${T.MOMENTOS[x].nome}</button>`)}</div></section>${pl && h`<section id="saida"><h2 tabindex="-1">Se ${T.MOMENTOS[pl].se}, então eu…</h2>${T.MOMENTOS[pl].alcool && h`<p class="nota forte">${T.AVISO_ALCOOL}</p>`}<div class="opcoes">${T.MOMENTOS[pl].entao.map((x, i) => h`<button class="opcao" data-faz="entao:${i}"><span>${x}</span></button>`)}</div><form novalidate id="fe"><label class="campo">Ou escreva do seu jeito<input name="entao" maxlength="140" autocomplete="off"></label><section><button class="segunda" type="submit">Usar a minha</button></section></form></section>`}`); };
telas.pessoa = () => pagina('Escolha uma pessoa', 'Alguém tranquilo, que não vá dar bronca.', h`<form novalidate id="fq"><label class="campo">Nome<input name="nome" maxlength="60" autocomplete="off" value="${e.pessoa?.nome}"></label><section><label class="campo">Telefone com DDD<input name="tel" type="tel" inputmode="tel" maxlength="20" autocomplete="off" value="${e.pessoa?.tel}"></label></section><section><p id="erro" class="nota forte" role="alert" hidden></p><button class="acao" type="submit">Guardar</button></section></form><p class="nota">Avise a pessoa: “Estou parando de fumar. Se eu te ligar, só conversa comigo por cinco minutos.”</p>${e.pessoa && h`<button class="liga" data-faz="semPessoa">Apagar esta pessoa</button>`}`);
// Os textos pessoais ficam na tela. A voz usa apenas o roteiro do condutor.
const fonteAtiva = () => e.mostrarForca ? e.forcas[0] : null;
function verFonte(q, noSOS=false) {
  return h`<div class="minha-forca" ${noSOS && cru('tabindex="0" role="region" aria-label="Minha força"')}>
    ${q.motivo && h`<strong>${meu(q.motivo)}</strong>`}
    ${q.objeto && h`<p>Meu lembrete · ${meu(q.objeto)}</p>`}
    ${q.se && q.entao && h`<p>Se ${meu(q.se)}, então ${meu(q.entao)}</p>`}
    ${q.frase && h`<p>${meu(q.frase)}</p>`}
  </div>`;
}
function listaForcas() {
  return h`<section>
    <h2>Meus lembretes</h2>
    <p>Um objeto, uma frase sua ou um plano para quando a vontade vier. Você escolhe se quer ver um deles no SOS.</p>
    ${e.forcas.map((q,i) => h`<article class="fonte">
      ${verFonte(q)}
      <div class="controles">
        <a class="liga" href="#/ensaio/${i}">Ensaiar</a>
        <a class="liga" href="#/fonte/${i}">Editar</a>
        <button class="liga" data-faz="excluirFonte:${i}">Apagar</button>
      </div>
      <button class="segunda" aria-pressed="${fonteAtiva() === q}" data-faz="usarFonte:${i}">${fonteAtiva() === q ? 'Retirar do SOS' : 'Usar no SOS'}</button>
    </article>`)}
    ${e.forcas.length < 20 && h`<a class="segunda" href="#/fonte">Criar um lembrete</a>`}
    <a class="liga" href="#/planos">Meus planos por situação</a>
  </section>`;
}
telas.fonte = arg => {
  const i = arg == null ? -1 : Number(arg);
  if (!Number.isInteger(i) || i !== -1 && !e.forcas[i]) return telas.motivos();
  const q = e.forcas[i] ?? {};
  return pagina('Minha fonte de força','Preencha só o que fizer sentido para você.',h`
    <form id="ff" autocomplete="off">
      <input type="hidden" name="indice" value="${i}">
      <label class="campo">O que quero proteger
        <input name="motivo" maxlength="120" placeholder="${e.razao.slice(0,120) || e.razoes[0] || 'Ex. Minhas manhãs com a família'}" value="${q.motivo}">
      </label>
      <label class="campo">Um objeto que me lembra disso
        <input name="objeto" maxlength="80" placeholder="Ex. A pulseira que ganhei" value="${q.objeto}">
      </label>
      <label class="campo">Palavras que me ajudam
        <small>Um valor, uma afirmação realista, um ensinamento, um versículo ou uma oração, se quiser.</small>
        <textarea name="frase" maxlength="400" placeholder="Posso escolher meu próximo passo.">${q.frase}</textarea>
      </label>
      <h2>Minha resposta</h2>
      <label class="campo">Se…
        <input name="se" maxlength="120" placeholder="eu sentir vontade depois do café" value="${q.se}">
      </label>
      <label class="campo">Então…
        <input name="entao" maxlength="200" placeholder="vou tocar na pulseira e pegar água" value="${q.entao}">
      </label>
      <button class="acao" type="submit">Guardar lembrete</button>
      <a class="liga centro" href="#/motivos">Cancelar</a>
    </form>`);
};
telas.ensaio = (arg, indice) => {
  const plano = arg === 'plano' && e.planos[+indice];
  const q = plano ? { se:T.MOMENTOS[plano.m].se, entao:plano.entao } : e.forcas[+arg];
  if (!q) return telas.motivos();
  return pagina('Ensaiar minha resposta','Faça isso em um lugar seguro, sem dirigir.',h`
    ${verFonte(q)}
    <section><h2>1 · Faça uma pausa</h2>
      <p>Deixe os ombros descansarem e respire no seu ritmo. ${q.objeto ? 'Se o objeto estiver perto, segure-o por um instante.' : 'Sinta o apoio dos pés ou das mãos.'}</p>
    </section>
    <section><h2>2 · Imagine uma cena</h2>
      <p>${q.se ? 'Pense na situação que você escolheu.' : 'Pense em um momento do dia em que costuma sentir vontade.'} Onde você está? O que gostaria de fazer a seguir?</p>
    </section>
    <section><h2>3 · Pratique o primeiro gesto</h2>
      <p>${q.entao ? h`Diga mentalmente “Se ${meu(q.se)}, então ${meu(q.entao)}”.` : 'Escolha uma ação pequena, como pegar água, e diga mentalmente quando vai fazê-la.'} Se for seguro, experimente o gesto agora.</p>
      <p>Imagine um detalhe de um dia em que essa escolha faz diferença para você.</p>
      <a class="acao" href="#/${plano ? 'planos' : 'motivos'}">Concluir ensaio</a>
    </section>`);
};
telas.motivos = () => pagina('Fontes de força', 'Lembre do que importa para você.', h`${listaForcas()}<section><h2>Por que eu quero parar</h2><form novalidate id="fm"><fieldset class="opcoes"><legend class="lido">Motivos</legend>${T.RAZOES.map(x => marcar('r', x, x, null, e.razoes.includes(x)))}</fieldset><section><label class="campo">Com as suas palavras, se quiser<small>Fica neste navegador. Quem usa o aparelho pode ler.</small><textarea name="razao" maxlength="300">${e.razao}</textarea></label></section><section><button class="acao" type="submit">Guardar</button></section></form></section>`);
telas.plano = () => { const a = fase(); return pagina('Meu plano', e.data ? (a.f === 'preparo' ? `Paro ${noDia(e.data)}.` : `Meu plano começou ${noDia(e.data)}.`) : 'Ainda sem dia marcado. Tudo bem começar pelo resto.', h`<ul class="lista">${item(a.f === 'travessia' ? 'cuidado' : 'data', a.f === 'travessia' ? 'Remédios e saúde' : e.data ? 'Mudar o dia' : 'Marcar o dia', a.f === 'travessia' ? 'Rever as perguntas de segurança' : null)}${item('planos', 'Momentos difíceis', e.planos.length ? plural(e.planos.length, 'saída pronta', 'saídas prontas') : 'Nenhuma saída ainda')}${item('motivos', 'Fontes de força', 'Motivos, palavras e ensaio')}${item('pessoa', 'Minha pessoa', e.pessoa?.nome ?? 'Escolher alguém')}${a.f !== 'travessia' && e.cuidado ? item('cuidado', 'Remédios e saúde', 'Rever as perguntas de segurança') : ''}</ul>${e.planos.length ? h`<section><h2>Minhas saídas</h2><ul class="lista">${e.planos.map(x => h`<li class="linha"><span><b>Se ${T.MOMENTOS[x.m]?.se ?? 'a vontade vier'},</b> ${meu(x.entao)}.</span></li>`)}</ul></section>` : ''}`); };

// ---------- tratamento ----------
const PRIMEIRO = { 5: 'Até 5 minutos', 30: 'De 6 a 30 minutos', 60: 'De 31 a 60 minutos', mais: 'Mais de 1 hora' };
const cartao = () => [['Uso', { cigarro: 'Cigarro', vape: 'Vape', ambos: 'Cigarro e vape' }[e.tipo]], ...(vape() ? [] : [['Cigarros por dia', e.cig ?? 'não informado']]), ['Primeiro cigarro depois de acordar', PRIMEIRO[e.primeiro] ?? 'não informado'], ['Anos fumando', e.anos ?? 'não informado'], ['Remédios a conferir', e.remedios.map(k => T.REMEDIOS[k]?.nome).filter(Boolean).join(', ') || (e.cuidado ? 'nenhum da lista' : 'não informado')], ['Saúde', e.situacoes.map(k => T.SITUACOES[k]?.nome).filter(Boolean).join(', ') || (e.cuidado ? 'nada da lista' : 'não informado')], ['Dia de parar', e.data ? porExtenso(e.data) : 'ainda não marcado']];
const PERGUNTAS = ['Aqui tem grupo ou tratamento para parar de fumar? Se não, onde tem?', 'Adesivo, goma ou outro remédio serve para mim?', 'Parar de fumar muda algum remédio que eu tomo?', 'Quando eu volto?'];
telas.tratamento = () => pagina('Tratamento gratuito', vape() ? 'Converse sobre seu uso de vape com a UBS.' : 'Pergunte sobre apoio para parar de fumar.', h`<p data-meu>${vape() ? 'O tratamento do vape precisa de avaliação própria. Conte quando e com que frequência usa, o que já tentou e o que sente ao ficar sem usar.' : 'Para parar de fumar, o SUS oferece apoio em grupo ou individual e, quando a equipe indica, medicamentos. Se também usa vape, conte à equipe.'} Comece pela UBS do seu bairro. Nem toda unidade tem; se a sua não tiver, pergunte qual tem.</p><a class="acao" href="tel:136">Ligar 136 e perguntar onde</a><p class="mini">${T.HORAS_136}</p><section><h2>Meu cartão para levar</h2><form novalidate id="ft"><fieldset class="opcoes"><legend class="lido">O que você usa</legend>${escolherTipo()}</fieldset><div class="dupla">${!vape() && h`<label class="campo">Cigarros por dia<input type="number" inputmode="numeric" min="0" max="200" name="cig" value="${e.cig}"></label>`}<label class="campo">Anos fumando<input type="number" inputmode="numeric" min="0" max="100" name="anos" value="${e.anos}"></label></div><label class="campo">Primeiro cigarro depois de acordar<select name="primeiro"><option value="">Escolher</option>${['5', '30', '60', 'mais'].map(k => h`<option value="${k}" ${e.primeiro === k ? cru('selected') : ''}>${PRIMEIRO[k]}</option>`)}</select></label></form></section><div class="cartao imprime" id="cartao">${corpoCartao()}</div><div class="dupla"><button class="segunda" data-faz="copiarCartao">Copiar</button><button class="segunda" data-faz="imprimir">Imprimir</button></div>${e.feitos.foiubs ? h`<p class="nota">Você marcou que já procurou a UBS.</p>` : h`<button class="segunda" data-faz="feito:foiubs">Já procurei a UBS</button>`}<p class="mini">O app não indica remédio nem dose. Quem decide isso é a equipe de saúde.</p>`);
const corpoCartao = () => h`<h2>${vape() ? 'Quero parar com o vape' : 'Quero parar de fumar'}</h2><dl>${cartao().map(([a, b]) => h`<div><dt>${a}</dt><dd>${b}</dd></div>`)}<div><dt>Quero perguntar</dt>${PERGUNTAS.map(x => h`<dd>${x}</dd>`)}</div></dl>`;

// ---------- travessia ----------
function semana() {
  const hoje = dia(), n = Math.min(7, entre(e.data, hoje));
  if (n <= 0) return '';
  return h`<div class="resumo-dias">
    <p>Até ontem · ${plural(n,'dia','dias')}</p>
    <ol>${Array.from({length:n},(_,i) => {
      const d = somar(hoje,i-n), estado = E.usou(d) ? 'uso' : e.dias[d] === 'livre' && E.compativel(d) ? 'livre' : 'lacuna';
      const [simbolo, texto] = {uso:['•','uso'],livre:['✓','sem uso'],lacuna:['–','sem informação']}[estado];
      return h`<li><small aria-hidden="true">${d.slice(-2)}</small><b aria-hidden="true" class="${estado}">${simbolo}</b><span class="lido">${porExtenso(d)}, ${texto}</span></li>`;
    })}</ol>
    <p class="mini">✓ Sem uso　• Uso　– Sem informação</p>
  </div>`;
}
telas.progresso = () => { const a = fase(), resumo = E.painel(), o = episodios(), l = e.ondas.filter(x => x.l), par = o.filter(x => x.a != null && x.d != null), med = k => Math.round(par.reduce((s, x) => s + x[k], 0) / par.length * 10) / 10, din = economia(); mostrarLinhas(true); return h`${ceu('Minha travessia', l.length ? 'Cada linha no céu é uma rajada que você acompanhou.' : 'As rajadas que você acompanhar vão virar linhas no céu.', 'alto')}<section class="chao folha"><div class="dado">${a.f === 'travessia' && h`<div><b>${livres()}</b>${livres() === 1 ? 'dia' : 'dias'} sem uso (total declarado)</div>`}<div><b>${o.length}</b>${o.length === 1 ? 'episódio registrado' : 'episódios registrados'}</div>${din != null && a.f === 'travessia' ? h`<div><b>${din.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 2 })}</b>de economia estimada com cigarros</div>` : ''}</div>${a.f === 'travessia' && h`${semana()}<a class="segunda" href="#/quais">Registrar meus dias</a>
    <p class="apoio">Sequência até ontem · ${plural(resumo.sequencia, 'dia', 'dias')} sem uso. Uma lacuna interrompe a sequência.</p>
    <p class="mini">Plano desde ${e.data.split('-').reverse().join('/')}. Dias com uso: ${resumo.uso}. Sem informação: ${resumo.faltam}. Hoje: ${E.usou(dia()) ? 'uso registrado' : 'em andamento'}.</p>`}${resumo.anteriores > 0 && h`<p class="nota">Em outro período ou para outro produto, você declarou ${plural(resumo.anteriores, 'dia', 'dias')} sem uso.</p>`}${o.length > 0 && h`<p class="mini">Relatos de alívio: ${o.filter(x => x.relato === 'aliviou').length}. Adiamento: ${o.filter(x => x.relato === 'adiei' || x.adiado).length}. Sem relato: ${o.filter(x => !x.relato && !x.adiado).length}. Episódios não comprovam abstinência.</p>`}${o.length > 0 && h`<a class="liga" href="#/preferencias">Rever meus relatos e o SOS</a>`}${par.length >= 3 && h`<p class="apoio">Nos ${par.length} pares de notas informadas, a média antes foi ${String(med('a')).replace('.', ',')} e depois foi ${String(med('d')).replace('.', ',')}.</p>`}${l.length ? h`<button class="segunda" data-faz="mostrar">Guardar ou mostrar meu desenho</button><p class="mini">A imagem leva só a mata e as linhas. Nada sobre cigarro.</p>` : h`<a class="segunda" href="#/treino">Treinar a rajada</a>`}
  ${a.f === 'travessia' && !vape() && h`<details class="guia-corpo" data-meu><summary>O que pode mudar ao parar de fumar</summary><p>Em geral, após parar o cigarro, a frequência cardíaca começa a cair em minutos. Em alguns dias, o monóxido de carbono no sangue pode chegar ao nível de quem não fuma. Tosse e falta de ar podem diminuir ao longo dos meses.</p><p>São estimativas populacionais do CDC. O tempo varia. O Fôlego não mede sua recuperação.</p></details>`}
  ${e.tipo !== 'cigarro' && h`<p class="nota" data-meu>Para o vape, observe situações de uso, como ter o aparelho sempre à mão. Experimente deixá-lo fora do alcance e planejar uma pausa. Não convertemos tragadas em cigarros. Converse com a UBS sobre apoio para parar.</p>`}
  <section class="passo" ${vape() ? cru('hidden') : ''}><h2>Gasto evitado com cigarro</h2><p class="mini">Estimativa com a média anterior e o preço atual de 20 cigarros, só em dias declarados sem uso no plano. Não inclui redução parcial nem gasto com vape.</p><form novalidate id="fg"><div class="dupla"><label class="campo">Cigarros por dia<input type="number" inputmode="numeric" min="1" max="200" name="cig" value="${e.cig}"></label><label class="campo">Preço do maço (R$)<input inputmode="decimal" name="preco" value="${e.preco ? String(e.preco).replace('.', ',') : ''}"></label></div><section><button class="segunda" type="submit">Calcular</button></section></form></section></section>`; };

// ---------- ajuda e mais ----------
telas.ajuda = () => { cena.soprar(.08); return pagina('Ajuda agora', null, h`<p class="nota">O Fôlego não monitora você nem chama socorro. Em emergência, ligue para o SAMU.</p><section><h2>Perigo</h2><p>Dor no peito, falta de ar forte, desmaio, convulsão, confusão ou risco de se machucar.</p><a class="acao viva" href="tel:192">Ligar 192, SAMU</a><p class="apoio">Se puder, fique com alguém. Não dirija.</p></section><section class="passo"><h2>Preciso conversar</h2><p>Se está pensando em morrer ou não aguenta mais, fale com o CVV. É de graça, dia e noite.</p><a class="acao" href="tel:188">Ligar 188, CVV</a>${e.pessoa?.tel ? h`<a class="segunda" href="tel:${e.pessoa.tel}">Ligar para ${e.pessoa.nome}</a>` : ''}</section><section class="passo"><h2>Tratamento para parar de fumar</h2><a class="segunda" href="tel:136">Ligar 136</a><p class="apoio">Ou procure a UBS do seu bairro. Para álcool e outras drogas, o CAPS AD atende sem encaminhamento.</p></section><section class="passo"><p>É só a vontade de fumar?</p><a class="segunda" href="#/socorro">Atravessar a vontade</a></section><p class="mini">Este app não tem ninguém do outro lado e não percebe se você está em perigo. Por isso, ligue.</p>`); };
telas.instalar = () => pagina('Guardar no celular', 'Abre direto, funciona sem internet.', iPhone ? h`<ol style="padding-left:1.3em"><li>Abra esta página no Safari.</li><li>Toque em Compartilhar, o quadrado com a seta para cima.</li><li>Escolha “Adicionar à Tela de Início”.</li><li>Abra pelo ícone novo e comece por ali.</li></ol><p class="nota">O app guardado começa vazio. Se já marcou coisas aqui, guarde uma cópia antes, em Mais, e restaure no app novo.</p>` : h`${convite ? h`<button class="acao" data-faz="instalar">Instalar</button>` : h`<p>No menu do navegador, os três pontinhos, toque em “Instalar app” ou “Adicionar à tela inicial”.</p>`}`);
const avisoDados = () => E.falha === 'ilegivel' ? 'Dados incompatíveis foram preservados. Em Mais, salve o arquivo original antes de restaurar uma cópia.' : E.falha === 'conflito' ? 'Outra aba mudou seus dados. Guarde uma cópia e reabra o app antes de continuar.' : 'As mudanças estão só nesta aba. Guarde uma cópia em Mais antes de fechar.';
telas.mais = () => pagina('Mais', null, h`${!E.guardou && h`<p class="nota forte">${avisoDados()}</p>`}<ul class="lista">${[['som', 'Som do vento'], ['voz', 'Ouvir as frases'], ['tremer', 'Vibração'], ...(matchMedia('(pointer:coarse)').matches && !parado ? [['giro', 'A mata acompanha o celular']] : [])].map(([k, t]) => h`<li><button class="item" data-faz="${k}" aria-pressed="${e[k]}"><b>${t}</b><span>${e[k] ? 'ligado' : 'desligado'}</span></button></li>`)}${!instalado && item('instalar', 'Guardar no celular', 'Abrir sem internet')}${item('preferencias', 'Meu SOS', 'Ajustar a primeira ação e os registros')}${item('motivos', 'Fontes de força', 'Meus motivos, lembretes e planos')}${item('jogos', 'Jogos para desestressar', 'Uma pausa no seu ritmo')}${item('apoiar', 'Apoie o Fôlego', 'Contribuição voluntária por Pix')}${item('sobre', 'Sobre, privacidade e fontes')}</ul><section><h2>Atualizações</h2><button class="segunda" type="button" id="verificar-versao">Verificar atualizações</button><p role="status" class="apoio"></p></section><section><h2>Meus dados</h2><p class="apoio">Ficam só neste aparelho. Quem usa este celular pode vê-los. Se trocar de celular ou limpar o navegador, eles somem.</p>${E.original() != null && h`<button class="acao" data-faz="original">Guardar arquivo original para recuperação</button>`}<button class="segunda" data-faz="copia">Guardar uma cópia${E.original() != null ? ' apenas desta sessão' : ''}</button><label class="segunda" style="cursor:pointer">Restaurar uma cópia<input class="lido" type="file" id="arquivo" accept=".json,application/json"></label><p class="mini">A cópia é um arquivo com informações íntimas. Guarde em lugar seu.</p><button class="liga" data-faz="apagarTudo">Apagar tudo deste aparelho</button></section><section><h2>Sair rápido</h2><p class="apoio">Troca esta tela pelo Google. Não apaga nada, e o botão voltar do navegador ainda pode trazer o app de volta.</p><button class="segunda" data-faz="sair">Sair agora</button></section>`);
telas.sobre = () => pagina('Sobre o Fôlego', 'Uma ferramenta gratuita do Universo Muriqui.', h`<p>Você pode reconhecer gatilhos, testar saídas para a vontade e buscar tratamento gratuito no SUS. Há pesquisas sobre essas estratégias. A eficácia do Fôlego ainda não foi avaliada em estudo clínico.</p><section><h2>O que ele não faz</h2><p>Não é tratamento, não dá diagnóstico, não indica remédio e não garante resultado.</p></section><section><h2>Seus dados</h2><p>Sem cadastro, sem anúncio, sem rastreador. Nada do que você marca é enviado para nós nem para ninguém.</p></section><section><h2>A voz</h2><p>As frases são ditas por uma voz criada por computador. Não é uma pessoa.</p></section><section><h2>De onde vem</h2><ul class="lista">${T.FONTES.map(([t, u]) => h`<li><a href="${u}" target="_blank" rel="noopener noreferrer"><span>${t}<span class="lido">, abre outra página</span></span></a></li>`)}</ul></section>`);

// ---------- paradas: o app conduz, uma tela por vez ----------
let enc = sessao('p');
const ic = k => cru(icone(k)), adiante = (t = 'Continuar') => h`<button class="acao" data-faz="adiante">${t}</button>`, depoisEu = (t = 'Agora não') => h`<button class="liga centro" data-faz="adiante">${t}</button>`;
const opc = (faz, k, t, d, desenho) => h`<button class="opcao" data-faz="${faz}:${k}">${desenho ?? ''}<span><b>${t}</b>${d && h`<small>${d}</small>`}</span></button>`;
const ERRO = cru('<p id="erro" class="nota forte" role="alert" hidden></p>');
const saidaDe = (k, faz) => h`<div class="opcoes">${T.MOMENTOS[k].entao.map((x, i) => opc(faz, i, x))}</div>${T.MOMENTOS[k].alcool && h`<p class="nota forte">${T.AVISO_ALCOOL}</p>`}<details><summary class="liga">Escrever do meu jeito</summary><form novalidate id="ps"><label class="campo">Então eu…<input name="entao" maxlength="140" autocomplete="off"></label><button class="acao" type="submit">Usar a minha</button></form></details>`;
const momentos = (t, p) => () => { const q = contarPor(e.marcas, x => x.s).map(x => x[0]), tem = e.planos.map(x => x.m), l = [...q, ...Object.keys(T.MOMENTOS).filter(x => !q.includes(x))].filter(x => !tem.includes(x)); return { t, p, c: h`<div class="fichas">${l.map(k => h`<button class="ficha" data-faz="mom:${k}">${T.MOMENTOS[k].nome}</button>`)}</div>${e.planos.length > 0 && h`<button class="liga centro" data-faz="basta">Já basta por hoje</button>`}` }; };
const saida = () => { const k = Object.hasOwn(T.MOMENTOS, enc.r.mom ?? '') ? enc.r.mom : 'cafe'; return { t: `Se ${T.MOMENTOS[k].se}, então eu…`, p: 'Escolha a que você faria mesmo num dia ruim. Depois, imagine a cena por um instante.', c: saidaDe(k, 'sai') }; };
const CURVA = cru('<svg class="curva" viewBox="0 0 320 120" role="img" aria-label="Uma linha que sobe, chega no alto e desce"><path class="chaoLinha" d="M8 108H312"/><path d="M8 100C70 98 96 18 150 18S236 92 312 98"/><circle cx="150" cy="18" r="7"/><text x="150" y="52" text-anchor="middle">aqui aperta</text><text x="316" y="58" text-anchor="end">aqui alivia</text></svg>');
const dados = () => h`<div class="dado"><div><b>${livres()}</b>${livres() === 1 ? 'dia' : 'dias'} sem uso (total declarado)</div><div><b>${episodios().length}</b>${episodios().length === 1 ? 'episódio registrado' : 'episódios registrados'}</div></div>`;

const cartoes = {
  chegada: () => { const r = enc.r; return [
    !r.fixo && (() => ({ t: 'E você, veio fazer o quê?', c: h`<div class="opcoes">${opc('chOnde', 'quero', 'Quero parar')}${opc('chOnde', 'parei', 'Já parei')}${opc('chOnde', 'pediram', 'Me pediram para parar')}${opc('chOnde', 'pensando', 'Só olhando')}</div>` })),
    () => ({ t: 'O que você usa?', c: h`<div class="opcoes" data-meu>${opc('chTipo', 'cigarro', 'Cigarro')}${opc('chTipo', 'vape', 'Vape')}${opc('chTipo', 'ambos', 'Os dois')}</div>` }),
    r.onde === 'parei' && (() => ({ t: `Quando foi o último uso de ${alvo()}?`, c: h`<div class="fichas">${[[0, 'Hoje'], [1, 'Ontem'], [2, 'Há 2 dias'], [3, 'Há 3 dias'], [4, 'Há 4 dias'], [7, 'Há uma semana'], [30, 'Há 30 dias']].map(([n, t]) => h`<button class="ficha" data-faz="chDia:${n}">${t}</button>`)}</div><details><summary class="liga">Foi outro dia</summary><form novalidate id="pq"><label class="campo">Último dia de uso<input type="date" name="dia" max="${dia()}"></label>${ERRO}<button class="acao" type="submit">Continuar</button></form></details>` })),
    r.onde === 'quero' && (() => ({ t: 'Toma algum destes?', p: 'Clozapina, olanzapina, teofilina, varfarina ou insulina.', c: h`<div class="opcoes">${opc('chRem', 'nao', 'Não')}${opc('chRem', 'sim', 'Sim ou não sei')}</div>` })),
  ]; },
  m1: () => [
    !enc.r.voou && (() => ({ t: 'A vontade cresce, chega no alto e costuma baixar.', p: 'Treine agora, sem vontade. Leva 1 minuto.', c: h`${CURVA}<button class="acao" data-faz="praticar:rajada">Jogar</button>${depoisEu('Fazer outra hora')}` })),
    () => ({ t: 'Este botão fica sempre com você.', p: 'Quando a vontade vier, toque nele antes de decidir qualquer coisa.', c: h`<p class="amostra" aria-hidden="true"><span>Estou com vontade</span></p>${adiante('Entendi')}` }),
  ],
  m2: () => { const k = Object.hasOwn(T.MOTIVOS, enc.r.gat ?? '') ? enc.r.gat : 'habito'; return [
    () => ({ t: 'Pense no último cigarro. O que deu vontade?', c: h`<div class="opcoes">${Object.entries(T.MOTIVOS).map(([q, m]) => opc('gat', q, m.nome, m.pista, sinal(q)))}</div>` }),
    () => ({ t: T.MOTIVOS[k].titulo, p: T.MOTIVOS[k].explica, c: h`<h2>O que costuma ajudar</h2><div class="opcoes">${T.SUGESTAO[k].filter(x => !['andar', 'segurar'].includes(x) || podeAndar()).slice(0, 2).map(x => opc('praticar', x, T.PRATICAS[x].nome, T.PRATICAS[x].texto, ic(x)))}</div>${adiante('Continuar')}` }),
    () => ({ t: 'Agora, uma missão simples.', p: 'Não precisa fumar menos. Só repare.', c: h`<p>A cada cigarro, abra o app e marque o que deu vontade. São dois toques. Com cinco marcas, eu te mostro o seu mapa.</p>${adiante('Combinado')}` }),
  ]; },
  m3: () => [
    () => { const l = e.marcas; return { t: l.length ? 'Este é o seu mapa.' : 'Seu mapa ainda está em branco.', p: l.length ? 'Cada volta do tronco é um dia. Cada marca, um cigarro.' : 'Tudo bem. Dá para seguir com o que você já sabe de si.', c: h`${l.length ? h`${anel()}${leitura()}` : ''}${adiante()}` }; },
    momentos('Qual é o momento mais difícil?', 'Comece por ele.'), saida,
  ],
  cuidado: () => [
    () => ({ t: 'Você toma algum destes remédios?', p: 'Alguns mudam de força quando a pessoa para de fumar.', c: h`<form novalidate id="p1"><fieldset class="opcoes"><legend class="lido">Remédios</legend>${Object.entries(T.REMEDIOS).map(([k, x]) => marcar('rem', k, x.nome, null, (enc.r.rem ?? e.remedios).includes(k)))}${marcar('rem', 'nenhum', 'Nenhum destes', null, enc.r.rem?.length === 0)}</fieldset>${ERRO}<button class="acao" type="submit">Continuar</button></form>` }),
    () => ({ t: 'Alguma destas situações é a sua?', c: h`<form novalidate id="p2"><fieldset class="opcoes"><legend class="lido">Situações</legend>${Object.entries(T.SITUACOES).map(([k, x]) => marcar('sit', k, x.nome, null, (enc.r.sit ?? e.situacoes).includes(k)))}${marcar('sit', 'nenhum', 'Nenhuma destas', null, enc.r.sit?.length === 0)}</fieldset>${ERRO}<button class="acao" type="submit">Continuar</button></form>` }),
    () => ({ t: 'Nos últimos dias, você pensou em morrer ou em se machucar?', p: 'Pergunto a todo mundo. A resposta não fica guardada.', c: h`<div class="opcoes">${opc('hum', 'nao', 'Não')}${opc('hum', 'sim', 'Sim')}${opc('hum', 'pular', 'Prefiro não responder')}</div>` }),
  ],
  data: () => { const h0 = dia(); return [
    () => ({ t: 'Quando vai ser o seu dia?', p: 'Pode ser hoje ou quando se sentir pronto. Se for usar medicamento, combine a data com a equipe.', c: h`<div class="opcoes">${[[0, 'Hoje'], [1, 'Amanhã'], [3, 'Em 3 dias'], [7, 'Em 1 semana'], [14, 'Em 2 semanas']].map(([n, t]) => opc('dia', n, t, porExtenso(somar(h0, n))))}</div><details><summary class="liga">Escolher outro dia</summary><form novalidate id="pd"><label class="campo">Nas próximas duas semanas<input type="date" name="dia" min="${h0}" max="${somar(h0, 14)}"></label>${ERRO}<button class="acao" type="submit">Continuar</button></form></details>` }),
    !vape() && (() => ({ t: 'Como você quer chegar até lá?', c: h`<div class="opcoes">${opc('modo', 'igual', 'Fumo como hoje e paro no dia', 'O caminho mais simples')}${opc('modo', 'menos', 'Vou diminuindo até o dia', 'Um pouco menos a cada dia')}</div>` })),
    !vape() && enc.r.menos && (() => ({ t: 'Quantos cigarros você fuma por dia hoje?', p: 'É daí que a conta começa a descer.', c: h`<form novalidate id="pn"><label class="campo">Cigarros por dia<input type="number" inputmode="numeric" name="cig" min="1" max="200" value="${e.cig}"></label>${ERRO}<button class="acao" type="submit">Marcar o dia</button></form>` })),
  ]; },
  planos: () => { const n = 3 - Math.min(2, enc.r.tinha ?? 0), l = []; for (let i = 0; i < n; i++) l.push(momentos(i ? 'E qual outro momento aperta?' : 'Qual momento mais aperta?', i ? `Você já tem ${plural((enc.r.tinha ?? 0) + i, 'saída pronta', 'saídas prontas')}.` : 'Vamos decidir a saída antes de precisar dela.'), saida); return l; },
  pessoa: () => [
    () => ({ t: 'Quem pode te atender num aperto?', p: 'Alguém tranquilo, que não vá dar bronca.', c: h`<form novalidate id="pp"><label class="campo">Nome<input name="nome" maxlength="60" autocomplete="off" value="${e.pessoa?.nome}"></label><label class="campo">Telefone com DDD<input name="tel" type="tel" inputmode="tel" maxlength="20" autocomplete="off" value="${e.pessoa?.tel}"></label>${ERRO}<button class="acao" type="submit">Guardar</button></form><button class="liga centro" data-faz="semNinguem">Não tenho ninguém agora</button>` }),
    () => e.pessoa ? { t: 'Quer avisar agora?', p: 'Assim a pessoa já sabe como ajudar.', c: h`<blockquote>${RECADO}</blockquote><button class="acao" data-faz="avisarPessoa">Enviar a mensagem</button>${depoisEu('Aviso depois')}` } : { t: 'Tudo bem.', p: 'Você continua tendo com quem falar.', c: h`<p>O CVV atende de graça, dia e noite, no 188. E os grupos da UBS juntam gente na mesma travessia.</p>${adiante('Entendi')}` },
  ],
  ubs: () => [
    () => ({ t: 'Você não precisa fazer isso só na força de vontade.', p: 'Procure a UBS para conversar sobre seu uso. Pergunte que apoio está disponível e se há indicação de tratamento.', c: h`<p>A equipe pode avaliar o que funciona para você. Vamos deixar pronto um cartão para você só entregar no posto.</p>${adiante('Montar meu cartão')}` }),
    () => ({ t: 'Depois de acordar, quanto tempo até o primeiro cigarro?', p: 'Isso ajuda a equipe a escolher o tratamento.', c: h`<div class="opcoes">${['5', '30', '60', 'mais'].map(k => opc('prim', k, PRIMEIRO[k]))}</div>` }),
    () => ({ t: 'Seu cartão está pronto.', p: 'Mostre na UBS do seu bairro. Nem toda unidade tem o tratamento; o 136 diz onde tem.', c: h`${['5', '30'].includes(e.primeiro) && h`<p class="nota">Fumar logo ao acordar é sinal de que o corpo pede mais apoio. Pergunte sobre remédio.</p>`}<div class="cartao">${corpoCartao()}</div><div class="dupla"><button class="segunda" data-faz="copiarCartao">Copiar</button><a class="segunda" href="tel:136">Ligar 136</a></div>${adiante('Vou levar à UBS')}` }),
  ],
  alarmes: () => [() => ({ t: 'Um lembrete ajudaria?', p: 'Você escolhe. O Fôlego não envia notificações.', c: h`<p>${e.marcas.length >= 5 ? 'Estes horários aparecem nas suas marcas.' : 'Pense em um momento difícil, como a pausa do café.'}</p>${e.marcas.length >= 5 && h`<ul class="horas">${horasFortes().map(x => h`<li><b>${x}h</b></li>`)}</ul>`}<p class="apoio">Se quiser, programe um alarme discreto no celular. Se incomodar, retire.</p>${adiante('Continuar')}` })],
  casa: () => [() => ({ t: 'Tire do caminho o que facilita voltar.', p: 'Longe da mão, a vontade tem mais tempo de passar.', c: h`<fieldset class="opcoes"><legend class="lido">O que tirar</legend>${[vape() ? 'Aparelho, refis e carregador de casa' : 'Cigarro, isqueiro e cinzeiro de casa', 'Os do carro ou da bolsa', 'Os do trabalho'].map((x, i) => marcar('casa', i, x))}</fieldset>${adiante('Caminho limpo')}` })],
};
const RECADO = 'Oi! Estou parando de fumar. Se eu te ligar num aperto, só conversa comigo por cinco minutos?';
/** Paradas da travessia: como foi, uma ideia, uma ação. */
const travessia = s => { const n = fase().n, [tipo, k] = s.ir.split('/'), feito = depoisEu(); const acao = () => {
  if (tipo === 'pratica' && (k !== 'andar' || podeAndar())) return h`<div class="ganho">${ic(k)}<span><b>${T.PRATICAS[k].nome}</b><small>${T.PRATICAS[k].texto} ${T.PRATICAS[k].tempo}.</small></span></div><button class="acao" data-faz="praticar:${k}">Fazer agora</button>${feito}`;
  if (tipo === 'pratica') return h`<button class="acao" data-faz="praticar:respirar">Soltar o ar</button>${feito}`;
  if (tipo === 'socorro' || tipo === 'treino') return h`<button class="acao" data-faz="praticar:rajada">Atravessar uma rajada</button>${feito}`;
  if (tipo === 'planos') return e.planos.length ? h`<ul class="cartoes">${e.planos.map(x => h`<li><b>Se ${T.MOMENTOS[x.m].se},</b> ${meu(x.entao)}.</li>`)}</ul>${adiante('Continuam servindo')}<a class="liga centro" href="#/planos">Trocar uma</a>` : h`<button class="acao" data-faz="parada:planos">Montar minhas saídas</button>${feito}`;
  if (tipo === 'motivos') { const l = [...e.razoes, e.razao].filter(Boolean); return l.length ? h`<blockquote>${meu(l.join('. '))}</blockquote>${adiante('Continua valendo')}<a class="liga centro" href="#/motivos">Mudar</a>` : h`<div class="fichas">${T.RAZOES.map((x, i) => h`<button class="ficha" aria-pressed="false" data-faz="razao:${i}">${x}</button>`)}</div>${adiante()}`; }
  if (tipo === 'tratamento') return h`${adiante('Vou seguir até o fim')}<a class="liga centro" href="#/tratamento">Ainda não procurei a UBS</a>`;
  if (tipo === 'deslize') return h`<ol class="passos">${T.DESLIZE.map(x => h`<li>${x}</li>`)}</ol>${adiante('Guardar comigo')}`;
  return h`${dados()}${adiante()}<a class="liga centro" href="#/progresso">Ver minha travessia</a>`; };
  return [n >= 1 && !enc.r.sem && (() => ({ t: 'Como foi desde a última vez?', p: 'Pode contar como foi mesmo.', c: h`<div class="opcoes">${opc('chk', 'bem', 'Sem fumar')}${opc('chk', 'duro', 'Foi difícil, mas atravessei')}${opc('chk', 'fumei', 'Fumei')}</div>` })), n <= 14 && enc.r.duro && (() => ({ t: 'Difícil assim, dá para ter mais apoio.', p: 'A UBS pode ajudar a rever o plano. Conte à equipe o que está difícil.', c: h`${adiante('Seguir')}<a class="liga centro" href="#/tratamento">Ver tratamento grátis</a>` })), () => ({ t: s.titulo, p: s.texto, c: acao() })]; };
const quando = n => n <= 0 ? 'quando quiser' : n === 1 ? 'amanhã' : `em ${n} dias`;
/** Fechamento: o que ganhou, onde ficou guardado e o que vem depois. */
const fechar = p => { const novo = !C.feita(p.id); if (novo || !e.feitos[p.id]) salvar({ feitos: { ...e.feitos, [p.id]: dia() } }); const { id, ja } = C.agora(), q = id && C.PARADAS[id], n = id ? C.falta(id) : 0, pode = q && (n === 0 || fase().f === 'mapa'), g = p.guarda && RECURSOS[p.guarda]; return { t: p.ganho ?? 'Parada feita.', p: 'Um ipê floresceu na sua mata.', c: h`${g && h`<div class="ganho">${ic(p.ic)}<span><small>Fica na sua mochila</small><b>${g[0]}</b></span></div>`}${q && h`<p class="proxima">${ja ? `Próxima parada, ${quando(n)}:` : 'Próxima parada:'} <b>${q.nome}</b></p>`}${!ja && pode ? h`<button class="acao" data-faz="parada:${id}">Seguir</button><a class="liga centro" href="#/hoje">Por hoje é só</a>` : h`<a class="acao" href="#/hoje">Por hoje é só</a>${pode ? h`<button class="liga centro" data-faz="parada:${id}">Quero adiantar a próxima</button>` : ''}`}` }; };
const lista = id => [...(id === 'chegada' ? cartoes.chegada() : cartoes[id] ? cartoes[id]() : travessia(C.PARADAS[id].passo)).filter(Boolean), ...(id === 'chegada' || id === 'cuidado' ? [] : [() => fechar(C.PARADAS[id])])];
const abrirEnc = id => { enc = { id, r: id === 'planos' ? { tinha: e.planos.length } : id === 'm1' ? { voou: e.ondas.some(o => o.l) } : {} }; };
telas.parada = (id, i) => { if (id !== 'chegada' && !Object.hasOwn(C.PARADAS, id ?? '')) return telas.hoje(); if (enc?.id !== id) abrirEnc(id); if (id === 'chegada' && !enc.r.onde) i = 0; const l = lista(id); const era = enc.i ?? 0; enc.i = Math.max(0, Math.min(l.length - 1, Math.floor(+i) || 0)); tela.style.setProperty('--lado', enc.i < era ? -1 : 1); const { t, p, c } = l[enc.i](), ultimo = id !== 'chegada' && id !== 'cuidado' && enc.i === l.length - 1; cena.soprar(ultimo ? .3 : .14); cena.andarAte?.(enc.i); return h`<section class="cheia parada"><div class="dizer"><div class="etapas"><button class="volta" data-faz="atras" aria-label="Voltar" ${enc.i ? '' : cru('hidden')}></button><span class="lido">Tela ${enc.i + 1} de ${l.length}</span>${l.map((_, j) => h`<i class="${j <= enc.i ? 'ja' : ''}"></i>`)}</div><h1 tabindex="-1">${t}</h1>${p && h`<p>${p}</p>`}</div><div class="pe folha">${c}</div></section>`; };

/** A chegada já é o app funcionando: a folha voa e a mão conduz. Os botões estão sempre ali. */
telas.inicio = () => { queueMicrotask(() => { const s = $('.chegada'); if (!s || !temCena || parado) return; let mexeu = false, disse = false; maos(s, () => { mexeu = true; }); aoSair(() => cena.largarTrilha()); const voar = () => { cena.comecarTrilha(40); contar(40, t => { cena.guiar(t); cena.soprar(Math.max(.25, rajada(t * 4.5) * .7)); if (mexeu && t > 14 && !disse) { disse = true; $('.dica').textContent = 'Essa linha é a sua mão.'; } }, voar); }; voar(); }); return h`<section class="cheia tocar chegada"><div class="dizer"><h1 tabindex="-1">Para a hora da vontade de fumar.</h1><p class="dica" role="status">${parado || !temCena ? 'Um passo por vez.' : 'Arraste a folha.'}</p></div><div class="pe"><a class="acao viva" href="#/socorro">Estou com vontade agora</a>${escala('abrir','Ou toque no nível da vontade')}<button class="segunda" data-faz="parada:chegada">Começar</button><p class="mini">Grátis, sem cadastro. Use em local seguro, nunca ao dirigir. Menor de 18? Procure a UBS.</p><a class="apoio-entrada" href="#/apoiar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C9 18 2 14 2 8a5.4 5.4 0 0 1 10-3 5.4 5.4 0 0 1 10 3c0 6-7 10-10 13Z"/></svg>Conheça o projeto e apoie por Pix</a></div></section>`; };

/** O quadro do início: sempre uma única coisa a fazer agora. */
const quadro = (rotulo, tempo, desenho, t, p, c) => h`<section class="agora"><p class="rotulo"><span>${rotulo}</span>${tempo && h`<span>${tempo}</span>`}</p><div class="cena-ic">${ic(desenho)}</div><h2>${t}</h2><p>${p}</p>${c}</section>`;
function agoraQuadro({ a, hoje, sumiu, tropeco, meta, marcasHoje }) {
  const fumou = marcasHoje.filter(m => m.f && ['cigarro','ambos'].includes(m.produto)).length, { id, ja, extra, espera } = C.agora(), p = id && C.PARADAS[id], n = id ? C.falta(id) : 0, F = a.f === 'travessia' ? h`<a class="liga centro" href="#/fumei">Fumei</a>` : '', M = h`<a class="liga centro" href="#/marcar">Marcar um cigarro</a>`;
  if (sumiu) return quadro('Agora', null, 'pessoa', 'Como foram estes dias?', 'Pode contar como foi mesmo.', h`<div class="opcoes"><a class="segunda" href="#/quais">Registrar por dia</a><button class="segunda" data-faz="volta:pular">Agora não</button><button class="segunda" data-faz="volta:voltei">Voltei a fumar</button></div>`);
  if (a.f === 'travessia' && seguidos() >= 3 && !(e.feitos.apertou && entre(e.feitos.apertou, hoje) < 3)) return quadro('Agora', null, 'ubs', 'Estes dias apertaram.', 'Quer tentar de novo, desta vez com tratamento?', h`<a class="acao viva" href="#/tratamento">Ver tratamento grátis</a><button class="segunda" data-faz="recomecar">Escolher outro dia</button><button class="liga centro" data-faz="adiar:apertou">Seguir assim</button>`);
  if (tropeco) return quadro('Agora', '2 min', 'saidas', 'Depois de um tropeço', 'Beba água, mude de lugar e tire o resto de perto. O que deu vontade desta vez pode virar uma saída pronta.', h`<a class="acao viva" href="#/planos">Ajustar meu plano</a><button class="liga centro" data-faz="praticar:rajada">Atravessar uma rajada</button>`);
  if (a.f === 'travessia' && a.n <= 7 && e.cuidado && e.remedios.length && !e.feitos.avisei && e.feitos.lembrei !== hoje) return quadro('Antes de tudo', null, 'cuidado', 'Já avisou quem receitou seu remédio?', 'Converse sobre o que você usa e qualquer mudança no consumo.', h`<button class="acao viva" data-faz="feito:avisei">Já avisei</button><button class="liga centro" data-faz="lembrar">Vou avisar hoje</button><a class="liga centro" href="#/cuidados">Ver o que fazer</a>`);
  if (e.feitos.ubs && !e.feitos.foiubs && a.f !== 'mapa' && entre(e.feitos.naoubs ?? e.feitos.ubs, hoje) >= 3) return quadro('Seu tratamento', null, 'ubs', 'Conseguiu ir à UBS?', 'Seu cartão já está pronto. O 136 diz onde tem tratamento perto de você.', h`<button class="acao viva" data-faz="feito:foiubs">Já fui</button><a class="segunda" href="tel:136">Ainda não: ligar 136</a><button class="liga centro" data-faz="adiar:naoubs">Perguntar outro dia</button>`);
  if (!ja && p) return quadro(a.f === 'travessia' ? 'Sua parada de hoje' : 'Sua próxima parada', `${p.min} min`, p.ic, p.nome, p.promessa, h`<button class="acao viva" data-faz="parada:${id}">Começar</button>${a.f === 'travessia' ? F : id === 'm1' || id === 'm2' ? '' : M}`);
  if (a.f === 'mapa') return id ? quadro('Missão de hoje', `${marcasHoje.length} ${marcasHoje.length === 1 ? 'marca' : 'marcas'}`, 'marcar', 'A cada cigarro, marque o que deu vontade', `Próxima parada, ${quando(n)}: ${p.nome}.`, h`${marcasHoje.length ? h`<p class="contas" aria-hidden="true">${marcasHoje.slice(-12).map(m => sinal(m.m[0] ?? 'nada', m.f))}</p>` : ''}<a class="acao viva" href="#/marcar">Marcar um cigarro</a><button class="liga centro" data-faz="parada:${id}">Quero adiantar a próxima</button>`)
    : quadro('Quando quiser', null, 'dia', 'Pronto para escolher um dia?', 'Não tem pressa. Você pode continuar só marcando.', h`<button class="acao viva" data-faz="querParar">Quero marcar o dia</button>${M}`);
  if (a.f === 'preparo') { const limite = meta != null ? `Meta de cigarros hoje: até ${meta}. Marcas de cigarro: ${fumou}. ` : ''; return quadro('Por hoje é só', null, meta != null ? 'marcar' : 'travessia', id || espera ? 'Você já fez a parada de hoje' : 'Está tudo preparado', limite + (id ? `A próxima é “${p.nome}”, quando quiser.` : espera ? `Falta “${C.PARADAS[espera].nome}”, ${quando(C.falta(espera))}.` : 'Agora é viver os dias até lá.'), h`${meta != null ? h`<a class="acao viva" href="#/marcar">Marcar um cigarro</a>` : id ? h`<button class="acao viva" data-faz="parada:${id}">Seguir mais uma</button>` : h`<button class="acao viva" data-faz="praticar:rajada">Treinar a rajada</button>`}${meta != null ? (id ? h`<button class="liga centro" data-faz="parada:${id}">Seguir mais uma parada</button>` : '') : M}`); }
  return quadro('Por hoje é só', null, 'travessia', 'Você já fez a parada de hoje', p ? `A próxima é “${p.nome}”, ${quando(n)}. Se a vontade vier, o botão está aqui embaixo.` : 'Você chegou ao fim do roteiro. Leve suas saídas para o dia a dia e volte se precisar.', h`${extra ? h`<button class="acao viva" data-faz="parada:${extra}">Enquanto isso: ${C.PARADAS[extra].nome}</button>` : h`<button class="acao viva" data-faz="praticar:rajada">Treinar a rajada</button>`}${F}`);
}
const desenhoCaminho = () => { const at = C.agora(), aqui = at.ja ? null : at.id, X = [0, 34, 56, 34, 0, 18, 40]; let k = 0, tot = C.trecho().reduce((s, g) => s + g[1].length, 0); return h`<details class="caminho"><summary class="liga">Ver meu caminho</summary><ol>${C.trecho().flatMap(([g, ids]) => ids.map((id, j) => { const p = C.PARADAS[id], ok = C.feita(id), x = X[k % 7], x2 = X[(k + 1) % 7], fim = ++k === tot, n = C.falta(id); return h`${j === 0 && h`<li class="grupo"><b>${g}</b></li>`}<li class="${ok ? 'ok' : id === aqui ? 'aqui' : ''}" style="--x:${x}px">${!fim && j < ids.length - 1 && h`<svg aria-hidden="true" width="120" height="104" viewBox="0 0 120 104"><path d="M${x + 30} 44C${x + 30} 84 ${x2 + 30} 84 ${x2 + 30} 128"/></svg>`}<button data-faz="${ok || n === 0 || id.startsWith('m') ? 'parada' : 'espia'}:${id}"><span class="no">${ic(p.ic)}</span><span><b>${p.nome}</b><small>${ok ? 'Feita' : id === aqui ? 'Você está aqui' : n > 0 ? (p.dia != null && fase().f !== 'travessia' ? (p.dia ? `${p.dia} dias depois de parar` : 'O seu dia') : id === 'casa' ? 'Na véspera do seu dia' : `Chega ${quando(n)}`) : fase().f === 'mapa' && !id.startsWith('m') ? 'Vem depois' : 'Quando quiser'}</small></span></button></li>`; }))}</ol></details>`; };
telas.hoje = () => {
  const a = fase(); if (a.f === 'novo') return telas.inicio(); const hoje = dia(), n = livres(), meta = metaDeHoje(), marcasHoje = e.marcas.filter(m => dia(new Date(m.t)) === hoje), sumiu = a.f === 'travessia' && e.visto && entre(e.visto, hoje) >= 2 && a.n >= 2, tropeco = a.f === 'travessia' && E.usou(hoje);
  const topo = sumiu ? h`<h1 tabindex="-1">Que bom te ver de novo.</h1>` : a.f === 'travessia' ? (a.n === 0 && !tropeco ? h`<h1 tabindex="-1">Hoje é o seu dia.</h1><p>Uma hora de cada vez.</p>` : n > 0 ? h`<h1 tabindex="-1"><span class="numero">${n}</span> ${n === 1 ? 'dia' : 'dias'}<br>sem uso no plano</h1><p>${tropeco ? 'E um tropeço hoje. Você já voltou.' : episodios().length ? `E ${plural(episodios().length, 'episódio registrado', 'episódios registrados')}.` : 'Um dia de cada vez.'}</p>` : h`<h1 tabindex="-1">Hoje continua valendo.</h1><p>A próxima escolha ainda é sua.</p>`)
    : a.f === 'preparo' ? h`<h1 tabindex="-1">${a.n === 1 ? 'Seu dia é amanhã.' : h`<span class="numero">${a.n}</span> dias<br>até o seu dia`}</h1><p>${porExtenso(e.data)}.${meta != null ? ` Hoje, no máximo ${plural(meta, 'cigarro', 'cigarros')}.` : ''}</p>`
      : h`<h1 tabindex="-1">${a.n === 0 ? 'Você começou.' : 'Conhecendo o que te puxa.'}</h1><p>${a.n < 3 ? `Dia ${a.n + 1} de 3.` : 'No seu tempo.'}</p>`;
  return h`<section class="ceu">${topo}</section><section class="chao folha">${escala('abrir','Iniciar SOS com uma nota de vontade')}${agoraQuadro({ a, hoje, sumiu, tropeco, meta, marcasHoje })}${a.f === 'travessia' && !sumiu && h`<a class="segunda" href="#/quais">Registrar meus dias</a>`}${a.f === 'travessia' && e.planos.length > 0 && (x => h`<p class="nota">Hoje, <b>se ${T.MOMENTOS[x.m].se}</b>, ${meu(x.entao)}.</p>`)(e.planos[a.n % e.planos.length])}<a class="j-atalho" href="#/jogos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h8c3 0 4 3 5 8s-1 7-4 4l-2-2H9l-2 2c-3 3-5 1-4-4s2-8 5-8Z"/><path d="M6 11h4M8 9v4m7-1h.3m2-2h.3"/></svg><span><b>Jogos para uma pausa</b><small>Respire, distraia a mente ou treine o foco.</small></span><span aria-hidden="true">→</span></a><a class="pesado" href="#/pratica/emocao">${ic('emocao')}<span>O dia está pesado? Vamos dar nome a isso.</span></a>${!E.guardou && h`<p class="nota forte">${avisoDados()}</p>`}${iPhone && !instalado && !e.avisoInstalar && e.feitos.m1 && h`<section class="nota"><p><b>No iPhone, guarde o app na Tela de Início.</b> Sem isso, o Safari pode apagar suas marcas depois de alguns dias.</p><div class="fila"><a class="liga" href="#/instalar">Ver como</a><button class="liga" data-faz="dispensar">Agora não</button></div></section>`}${desenhoCaminho()}${atalhoApoio()}</section>`;
};

// ---------- mochila: tudo o que existe, pela necessidade ----------
const RECURSOS = { ...Object.fromEntries(Object.entries(T.PRATICAS).map(([k, x]) => [k, [x.nome, x.tempo, 'pratica/' + k]])), marcar: ['Marcar um cigarro', 'O que deu vontade, em dois toques', 'marcar'], mapa: ['Meu mapa', 'Onde seus cigarros se juntam', 'mapa'], travessia: ['Minha travessia', 'Dias, vontades e o que muda no corpo', 'progresso'], saidas: ['Minhas saídas', 'O que fazer em cada momento difícil', 'planos'], dia: ['Meu dia', 'Marcar ou mudar', 'data'], motivos: ['Fontes de força', 'Motivos, palavras e ensaio', 'motivos'], pessoa: ['Minha pessoa', 'Para ligar num aperto', 'pessoa'], ubs: ['Tratamento gratuito', 'Cartão para levar ao posto', 'tratamento'], cuidado: ['Remédios e saúde', 'Rever as perguntas de segurança', 'cuidado'] };
const GRUPOS = [['Para a hora da vontade', ['rajada', 'segurar', 'onda', 'agua', 'respirar', 'andar', 'galhos', 'lugar', 'frase', 'pensamento', 'emocao']], ['Para se entender', ['marcar', 'mapa', 'travessia']], ['O que você preparou', ['saidas', 'dia', 'motivos', 'pessoa']], ['Ajuda de gente', ['ubs', 'cuidado']]];
telas.mochila = () => { const onde = k => Object.values(C.PARADAS).find(p => p.guarda === k), conhece = k => !onde(k) || Object.values(C.PARADAS).some(p => p.guarda === k && C.feita(p.id)) || e.ondas.some(o => o.p === k); return pagina('Sua mochila', 'Tudo o que o caminho te apresenta fica aqui.', h`${GRUPOS.map(([g, l]) => h`<section><h2>${g}</h2><div class="pecas">${l.filter(k => (k !== 'dia' || fase().f !== 'travessia') && (!['andar', 'segurar'].includes(k) || podeAndar())).map(k => { const [a, b, r] = RECURSOS[k]; return h`<a class="peca ${k === 'rajada' ? 'larga' : ''}" href="#/${r}">${ic(k === 'marcar' ? 'marcar' : k)}<b>${a}</b><small>${b}</small>${!conhece(k) && h`<em>Ainda não usou</em>`}</a>`; })}</div></section>`)}`); };

// ---------- ações ----------
const inicio = x => salvar({ inicio: e.inicio ?? dia(), ...x });
const faz = {
  usarFonte(k) {
    const q = e.forcas[+k];
    if (!q) return;
    const mostrarForca = fonteAtiva() !== q;
    salvar({mostrarForca, forcas:[q,...e.forcas.filter(x=>x!==q)]});
    mostrar(false);
    avisar(!E.guardou ? avisoDados() : mostrarForca ? 'Disponível em Minha força no SOS.' : 'Retirado do SOS.');
  },
  excluirFonte(k) {
    const q = e.forcas[+k];
    if (!q || !confirm('Apagar este lembrete do aparelho?')) return;
    salvar({forcas:e.forcas.filter(x=>x!==q),mostrarForca:e.mostrarForca && +k !== 0});
    mostrar(false);
    avisar(E.guardou ? 'Lembrete apagado.' : avisoDados());
  },
  sosMomento(k) { if (Object.hasOwn(T.MOMENTOS,k) && k !== 'volante') abrirSOS(null,k); },
  nivel(k,b) {
    const [quando,valor] = k.split('-'), n = Number(valor);
    if (!Number.isInteger(n) || n < 0 || n > 10) return;
    if (quando === 'abrir') return abrirSOS(n,null);
    if (!v) return;
    const nota = b.getAttribute('aria-pressed') === 'true' ? null : n;
    pressionarNota(b,nota);
    if (quando === 'inicio' && v.crise) {
      v.a = nota;
      lembrarV();
    } else if (quando === 'fim' && v.fim) {
      const o = episodios().find(x=>x.t===v.t);
      if (o && e.registrar) {
        salvar({ondas:e.ondas.map(x=>x===o ? {...x,d:nota,apos:nota!=null} : x)});
        const campo = $('.notas-sos [name=d]');
        if (campo) campo.value = nota ?? '';
        if (!E.guardou) avisar(avisoDados());
      }
      $('#par-sos').textContent = `Início: ${v.a ?? '—'} · Depois: ${nota ?? '—'}${!e.registrar ? ' · Sem guardar' : ''}`;
    }
  },
  relato(k, b) {
    const t = +b.closest('details').dataset.t;
    const o = episodios().find(x => x.t === t);
    if (!o) return;
    const atual = o.relato === 'adiei' ? null : o.relato;
    const adiado = !!o.adiado || o.relato === 'adiei';
    const dados = k === 'adiei' ? {adiado: !adiado, relato: atual} :
      {adiado, relato: k === atual ? null : k};
    anotar(o, dados, b);
  },
  reiniciarSOS() {
    salvar({desde: Date.now(), fixa:null});
    mostrar(false);
    avisar('Seu histórico foi mantido e saiu das sugestões.');
  },
  comecar(q) { v = null; enc = { id: 'chegada', r: { onde: q, fixo: true } }; ir('parada/chegada'); },
  async giro() { if (giro.ligado) { giro.desligar(); salvar({ giro: false }); } else if (await giro.ligar()) salvar({ giro: true }); else return avisar('O celular não liberou o movimento.'); mostrar(false); },
  parada(id) { v = null; abrirEnc(id); ir('parada/' + id); }, espia(id) { const p = C.PARADAS[id], n = C.falta(id); avisar(n < 900 ? `Esta parada chega ${quando(n)}.` : id === 'casa' ? 'Esta parada chega na véspera do seu dia.' : p.dia ? `Esta parada chega ${plural(p.dia, 'dia', 'dias')} depois de parar.` : 'Esta parada chega no seu dia.'); }, adiante() { ir(`parada/${enc.id}/${enc.i + 1}`); }, atras() { ir(`parada/${enc.id}/${Math.max(0, enc.i - 1)}`); }, basta() { ir(`parada/${enc.id}/${lista(enc.id).length - 1}`); },
  praticar(k) { v = { [k === 'rajada' ? 'treino' : 'avulsa']: true, ...(location.hash.startsWith('#/parada/') ? { ...(enc.id === 'm1' ? { dura: 60 } : {}), volta: `parada/${enc.id}/${enc.i + 1}` } : {}) }; ir('pratica/' + k); },
  chTipo(k) { salvar({ tipo: k, ...(k === 'vape' ? { reduzir: false } : {}) }); /^(pediram|pensando)$/.test(enc.r.onde) ? faz.chegou() : faz.adiante(); }, chOnde(k) { enc.r.onde = k; k === 'pensando' ? faz.chegou() : faz.adiante(); }, chRem(k) { enc.r.rem = k; faz.chegou(); }, chDia(n) { enc.r.data = somar(dia(), -n); faz.chegou(); },
  razao(i, b) { const x = T.RAZOES[i], l = e.razoes.includes(x) ? e.razoes.filter(y => y !== x) : [...e.razoes, x]; salvar({ razoes: l }); b.setAttribute('aria-pressed', l.includes(x)); },
  chegou() { const r = enc.r; if (r.onde === 'parei') { if (!r.data) return ir('parada/chegada'); salvar({ inicio: e.inicio ?? r.data, data: r.data, visto: dia(), quer: true,
      dias: { ...e.dias, [r.data]: 'fumei' }, produtos: { ...e.produtos, [r.data]: e.tipo } }); } else salvar({ inicio: e.inicio ?? dia(), quer: r.onde === 'quero' }); faz.parada(r.rem === 'sim' ? 'cuidado' : C.agora().id); },
  gat(k) { enc.r.gat = k; faz.adiante(); }, mom(k) { enc.r.mom = k; faz.adiante(); }, sai(i) { guardarPlano(enc.r.mom, pal(T.MOMENTOS[enc.r.mom].entao[i])); faz.adiante(); }, hum(k) { if (!enc.r.rem || !enc.r.sit) return ir('parada/cuidado'); guardarCuidado(enc.r.rem, enc.r.sit, k); },
  dia(n) {
    if (travado() || !e.cuidado) return ir('cuidado');
    enc.r.data = somar(dia(), +n);
    if (+n === 0) {
      enc.r.menos = false;
      marcarDia();
      enc = null;
      return ir('hoje');
    }
    if (vape()) marcarDia();
    faz.adiante(); }, modo(k) { if (!enc.r.data) return ir('parada/data'); enc.r.menos = k === 'menos'; if (!enc.r.menos) marcarDia(); faz.adiante(); }, prim(k) { inicio({ primeiro: k }); faz.adiante(); },
  semNinguem() { salvar({ pessoa: null }); faz.adiante(); }, async avisarPessoa() { try { if (navigator.share) await navigator.share({ text: pal(RECADO) }); else location.href = `sms:${e.pessoa.tel}?body=${encodeURIComponent(pal(RECADO))}`; } catch { return; } faz.adiante(); },
  chk(k) { if (k === 'fumei') return ir('quais'); enc.r.duro = k === 'duro'; faz.adiante(); }, onde(k) { const l = e.marcas.at(-1); if (l?.f && Date.now() - l.t < 36e5) salvar({ marcas: [...e.marcas.slice(0, -1), { ...l, s: k }] }); pl = k; ir('planos'); }, adiar(k) { salvar({ feitos: { ...e.feitos, [k]: dia() } }); mostrar(); }, lembrar() { salvar({ feitos: { ...e.feitos, lembrei: dia() } }); mostrar(); }, querParar() { salvar({ quer: true }); faz.parada(C.agora().id); },
  /** O segundo toque de um dedo que treme nunca responde à pergunta seguinte. */
  crise(r) { if (r !== 'mal' && !window.__rapido && performance.now() - trocou < 500) return; responde(r); if (e.som && !som.ligado && v?.crise && !['mal', 'volante'].includes(v.no)) som.ligar(); }, ouvir() { const on = !(e.som || e.voz); salvar({ som: on, voz: on }); voz.ligada = on; if (on) { voz.pedida(); som.ligar(); voz.falar($('.fala')?.textContent ?? ''); } else { som.desligar(); voz.calar(); } $('.fala')?.setAttribute('aria-live', on && voz.tem($('.fala')?.textContent) ? 'off' : 'polite'); const b = $('[data-faz=ouvir]'); if (b) b.textContent = on ? 'Sem som' : 'Som'; },
  terminar, som() { salvar({ som: !e.som }); e.som ? som.ligar() : som.desligar(); troca('som', e.som ? 'Desligar som' : 'Ligar som do vento'); }, voz() { salvar({ voz: !e.voz }); voz.ligada = e.voz; if (e.voz) { voz.pedida(); voz.falar($('.fala')?.textContent || 'Voz ligada.'); } else voz.calar(); troca('voz', e.voz ? 'Desligar voz' : 'Ouvir as frases'); }, tremer() { salvar({ tremer: !e.tremer }); if (e.tremer) tremer(30); troca('tremer'); },
  frase(i) { salvar({ frase: T.FRASES[i] }); $('#frase').textContent = `“${T.FRASES[i]}”`; $$('.ficha').forEach((b, j) => b.setAttribute('aria-pressed', j === +i)); }, emocao(i) { const [n, a, b] = T.EMOCOES[i].map(pal); $('#em').innerHTML = h`<p class="fala surge" style="min-height:0">Você escolheu ${n}.</p><p>${a}</p><p><b>${b}</b></p>${n === 'tristeza' && h`<p class="mini">Se está assim há muitos dias, a UBS ajuda. Se pensa em morrer, <a href="#/ajuda">fale com alguém agora</a>.</p>`}`; $$('.ficha').forEach((x, j) => x.setAttribute('aria-pressed', j === +i)); voz.falar(a, b); }, pensamento(i) { const [n, a, b] = T.PENSAMENTOS[i].map(pal); $('#pe').innerHTML = h`<p class="mini">Estou tendo o pensamento de que…</p><p class="fala surge" style="min-height:0">${n}</p><p>${a}</p><p class="nota"><b>${b}</b></p>`; $$('.ficha').forEach((x, j) => x.setAttribute('aria-pressed', j === +i)); voz.falar(a, b); },
  fumei(k) { const t = Date.now(), n = { marcas: [...e.marcas, { t, m: k ? [k] : [], s: null, f: true, produto:produto() }] }; const novo = fase().f === 'novo'; novo ? salvar(n) : inicio(n); v = null; ir(novo ? 'acolher' : fase().f === 'travessia' ? 'retomar' : 'hoje'); }, recomecar() { enc = null; ir('parada/data'); }, volta(k) { salvar({ visto: dia() }); if (k === 'pular') mostrar(); else faz.recomecar(); },
  mm(k, b) { m.m = m.m.includes(k) ? m.m.filter(x => x !== k) : [...m.m, k]; b.setAttribute('aria-pressed', m.m.includes(k)); }, ms(k, b) { m.s = m.s === k ? null : k; $$('#ms .ficha').forEach(x => x.setAttribute('aria-pressed', x === b && m.s === k)); }, marcou(f) { const x = { marcas: [...e.marcas, { t: Date.now(), ...m, f: f === '1', produto:f === '1' ? produto() : null }] }; inicio(x); avisar('Marcado.'); ir('mapa'); }, desmarcar(t) {
    // A anotação retrospectiva pertence ao calendário, não à marca do mapa.
    const marcas = [...e.marcas], indice = marcas.findLastIndex(q => q.t === +t);
    if (indice < 0) return;
    marcas.splice(indice,1);
    salvar({ marcas });
    avisar('Marca apagada.'); mostrar(); },
  momento(k) { pl = k; mostrar(false); $('#saida h2')?.focus(); $('#saida')?.scrollIntoView({ block: 'center', behavior: parado ? 'auto' : 'smooth' }); }, entao(i) { porPlano(pal(T.MOMENTOS[pl].entao[i])); }, tirar(i) { salvar({ planos: e.planos.filter((_, j) => j !== +i) }); mostrar(); }, semPessoa() { salvar({ pessoa: null }); avisar('Apagado.'); ir(origem ?? 'mochila'); },
  feito(id) { salvar({ feitos: { ...e.feitos, [id]: dia() } }); avisar('Anotado.'); mostrar(); }, dispensar() { salvar({ avisoInstalar: true }); mostrar(); }, tipo(k) { salvar({ tipo: k, ...(k === 'vape' ? { reduzir: false } : {}) }); mostrar(false); $(`[data-faz="tipo:${k}"]`)?.focus({ preventScroll: true }); },
  async copiarCartao() { const t = [vape() ? 'QUERO PARAR COM O VAPE' : 'QUERO PARAR DE FUMAR', ...cartao().map(x => x.join(': ')), 'Quero perguntar:', ...PERGUNTAS.map(x => '- ' + x)].join('\n'); try { await navigator.clipboard.writeText(t); avisar('Copiado.'); } catch { avisar('Não consegui copiar. Tente imprimir ou tirar foto da tela.'); } }, imprimir() { print(); },
  async mostrar() { const l = e.ondas.filter(o => o.l).map(o => o.l); if (v?.traco && !l.length) l.push(v.traco); const b = await cena.cartaz(l); if (!b) return avisar('Não consegui montar a imagem.'); const f = new File([b], 'folego.png', { type: 'image/png' }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (x) { if (x.name === 'AbortError') return; } } baixar(b, 'folego.png'); avisar('Imagem guardada.'); },
  original() {
    if (E.original() != null) baixar(new Blob([E.original()], {type:'application/json'}), `folego-original-${dia()}.json`);
  },
  copia() { baixar(new Blob([JSON.stringify(e)], { type: 'application/json' }), `folego-copia-${dia()}.json`); avisar('Cópia guardada nos seus arquivos.'); }, apagarTudo() { if (!confirm('Apagar tudo o que você marcou neste aparelho? Não dá para desfazer.')) return; if (!apagar()) return avisar('O navegador não permitiu apagar os dados.'); som.desligar(); voz.ligada = false; v = null; enc = null; mostrarLinhas(); avisar('Tudo apagado.'); ir('hoje'); }, sair() { v = null; lembrarV(); location.replace('https://www.google.com.br/'); }, async instalar() { await convite?.prompt(); convite = null; ir('hoje'); },
};
const troca = (k, t) => { const b = $(`[data-faz="${k}"]`); if (!b) return; b.setAttribute('aria-pressed', e[k]); const s = $('span', b); if (s) s.textContent = e[k] ? 'ligado' : 'desligado'; else if (t) b.textContent = t; };
const baixar = (b, n) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); };
const porPlano = t => { const p = [...e.planos.filter(x => x.m !== pl), { m: pl, entao: t.trim().replace(/\.$/, '') }]; pl = null; inicio({ planos: p, feitos: p.length >= 3 ? { ...e.feitos, planos: dia() } : e.feitos }); avisar('Guardado no seu plano.'); mostrar(); };
const escolherTipo = () => h`<div class="fichas">${[['cigarro', 'Cigarro'], ['vape', 'Vape'], ['ambos', 'Os dois']].map(([k, t]) => h`<button type="button" class="ficha" data-meu aria-pressed="${e.tipo === k}" data-faz="tipo:${k}">${t}</button>`)}</div>`;
const erro = t => { const p = $('#erro'); p.textContent = t; p.hidden = false; p.scrollIntoView({ block: 'center' }); return false; };
const formas = {
  ff(d) {
    const i = Number(d.get('indice')), forcas = [...e.forcas];
    if (!Number.isInteger(i) || (i === -1 ? forcas.length >= 20 : !forcas[i])) return avisar('Volte à lista e tente de novo.');
    const q = Object.fromEntries(['motivo','objeto','frase','se','entao'].map(k=>[k,String(d.get(k) ?? '').trim()]));
    if (!Object.values(q).some(Boolean)) return avisar('Escreva pelo menos um lembrete.');
    if (!!q.se !== !!q.entao) {
      $('#ff').elements[q.se ? 'entao' : 'se'].focus();
      return avisar('Complete as duas partes do plano ou deixe ambas em branco.');
    }
    if (i === -1) forcas.push(q);
    else forcas[i] = q;
    salvar({forcas});
    avisar(E.guardou ? 'Lembrete guardado.' : avisoDados());
    ir('motivos');
  },
  pref(d) {
    salvar({fixa:d.get('fixa') || null,aprender:d.has('aprender'),registrar:d.has('registrar'),sentado:d.has('sentado')});
    mostrar(); avisar(E.guardou ? 'Preferências guardadas.' : avisoDados());
  },
  p1(d) { const l = d.getAll('rem'); if (!l.length) return erro('Marque uma opção. Se não toma nenhum, marque “Nenhum destes”.'); enc.r.rem = l.filter(x => x !== 'nenhum'); faz.adiante(); }, p2(d) { const l = d.getAll('sit'); if (!l.length) return erro('Marque uma opção. Se nada vale para você, marque “Nenhuma destas”.'); enc.r.sit = l.filter(x => x !== 'nenhum'); faz.adiante(); },
  pd(d) { const x = d.get('dia'), n = x ? entre(dia(), x) : -1; if (!(n >= 0 && n <= 14)) return erro('Escolha um dia dentro das próximas duas semanas.'); faz.dia(n); }, pn(d) { const c = Number(d.get('cig')); if (!(c >= 1 && c <= 200)) return erro('Diga quantos cigarros você fuma por dia hoje.'); if (!enc.r.data) return ir('parada/data'); marcarDia(Math.round(c)); faz.adiante(); },
  pq(d) { const x = d.get('dia'); if (!E.dataValida(x) || entre(x, dia()) < 0) return erro('Escolha quando foi.'); enc.r.data = x; faz.chegou(); }, ps(d) { const t = String(d.get('entao')).trim(); if (t.length < 3) return avisar('Escreva o que vai fazer.'); guardarPlano(enc.r.mom, t); faz.adiante(); },
  pp(d) { const nome = String(d.get('nome')).trim(), tel = String(d.get('tel')).replace(/[^\d+]/g, ''); if (!nome) return erro('Escreva o nome.'); if (tel.length < 8) return erro('Confira o telefone.'); salvar({ pessoa: { nome, tel } }); faz.adiante(); },
  fc(d) { const rem = d.getAll('rem'), sit = d.getAll('sit'), hum = d.get('hum'); if (hum === 'sim' && (!rem.length || !sit.length)) return guardarCuidado(rem.length ? rem.filter(x => x !== 'nenhum') : e.remedios, sit.length ? sit.filter(x => x !== 'nenhum') : e.situacoes, hum); if (!rem.length || !sit.length || !hum) return erro('Falta uma resposta. Se nada vale para você, marque “nenhum”.'); guardarCuidado(rem.filter(x => x !== 'nenhum'), sit.filter(x => x !== 'nenhum'), hum); },
  fv(d) {
    const dias = { ...e.dias }, produtos = { ...e.produtos }, hoje = dia();
    let consumo = false;
    for (const [data, valor] of d) {
      if (E.marcado(data) || !e.data || data < e.data || data > hoje || !E.dataValida(data)) continue;
      if (!valor) { delete dias[data]; delete produtos[data]; continue; }
      if (valor === 'livre' && data < hoje) {
        if (dias[data] !== 'livre') produtos[data] = e.tipo;
        dias[data] = 'livre';
      } else if (['fumei','cigarro','vape','cigarro+vape'].includes(valor)) {
        consumo ||= dias[data] !== 'fumei';
        if (valor !== 'fumei' || dias[data] !== 'fumei' || e.tipo === 'ambos') produtos[data] = valor === 'fumei' ? e.tipo : valor;
        dias[data] = 'fumei';
      }
    }
    if (!salvar({ visto: hoje, dias, produtos })) avisar(avisoDados());
    ir(consumo ? 'retomar' : 'hoje');
  },
  fe(d) { const t = String(d.get('entao')).trim(); if (t.length < 3) return avisar('Escreva o que vai fazer.'); porPlano(t); }, fq(d) { const nome = String(d.get('nome')).trim(), tel = String(d.get('tel')).replace(/[^\d+]/g, ''); if (!nome) return erro('Escreva o nome.'); if (tel && tel.length < 8) return erro('Confira o telefone.'); inicio({ pessoa: { nome, tel }, feitos: { ...e.feitos, pessoa: dia() } }); avisar('Guardado.'); ir(origem ?? 'mochila'); },
  fm(d) { inicio({ razoes: d.getAll('r'), razao: String(d.get('razao')).trim() }); avisar('Guardado.'); ir(origem ?? 'mochila'); }, fg(d) { const c = Number(d.get('cig')), p = Number(String(d.get('preco')).replace(/[R$\s]/g, '').replace(',', '.')); if (!(c >= 1 && c <= 200 && p > 0 && p <= 1000)) return avisar('Confira os dois números.'); salvar({ cig: Math.round(c), preco: p }); mostrar(false); avisar(fase().f === 'travessia' ? 'Pronto.' : `Hoje são cerca de R$ ${Math.round(c / 20 * p * 30)} por mês.`); }, ft() { },
};
telas.primeiro = () => { cena.soprar(.06); const R = e.remedios.map(k => T.REMEDIOS[k]), ja = fase().f === 'travessia'; return pagina('Isso vem primeiro.', ja ? 'Obrigado por responder. Agora, o mais importante é você não ficar sozinho.' : 'Obrigado por responder. O dia de parar pode esperar.', h`<a class="acao viva" href="tel:192">Risco de se machucar agora? SAMU 192</a><a class="segunda" href="tel:188">Apoio emocional gratuito, CVV 188</a>${e.pessoa?.tel ? h`<a class="segunda" href="tel:${e.pessoa.tel}">Ligar para ${e.pessoa.nome}</a>` : ''}<p>Se puder, fique perto de alguém e longe do que possa te machucar. Um CAPS ou uma UBS também atende.</p><p class="apoio">Quando estiver acompanhado, o plano continua aqui.</p>${R.length ? h`<section class="passo"><h2>Sobre os seus remédios</h2>${R.map(x => h`<p><b>${x.nome}.</b> ${ja && x.ja ? x.ja : x.texto}</p>`)}<p>Não mude a dose nem pare o remédio por conta própria.</p></section>` : ''}<a class="liga" href="#/hoje">Voltar ao início</a>`); };

document.addEventListener('click', a => { if (e.tremer && a.target.closest('.acao,.opcao,.ficha,.escala button,.vontade,.caminho button')) tremer(8); const q = a.target.closest('[data-passo]'); if (q && /^t\d/.test(q.dataset.passo)) salvar({ feitos: { ...e.feitos, [q.dataset.passo]: dia() } }); const b = a.target.closest('[data-faz]'); if (!b) return; const s = b.dataset.faz, i = s.indexOf(':'); faz[i < 0 ? s : s.slice(0, i)](i < 0 ? undefined : s.slice(i + 1), b); });
document.addEventListener('click', a => { if (e.som && a.target.closest('a[href="#/socorro"],a[href^="#/pratica"],[data-faz^=praticar]')) som.ligar(); }, true);
document.addEventListener('visibilitychange', () => { if (!document.hidden && som.ligado && !['mal', 'volante'].includes(v?.no)) som.ligar(); });
document.addEventListener('submit', a => { a.preventDefault();
  if (a.target.matches('.notas-sos')) {
    const o = episodios().find(x => x.t === +a.target.closest('details').dataset.t);
    const d = new FormData(a.target), nota = k => d.get(k) === '' ? null : Number(d.get(k));
    if (o) {
      const a0 = nota('a'), d0 = nota('d');
      anotar(o, {a:a0,d:d0,durante:!!o.durante && a0===o.a,apos:!!o.apos && d0===o.d,gatilho:d.get('gatilho') || null},a.target);
      if (v?.fim && v.t === o.t && $('#par-sos')) {
        v.a = a0;
        pressionarNota($('.notas-toque button'),d0);
        $('#par-sos').textContent = `Início: ${a0 ?? '—'} · Depois: ${d0 ?? '—'}`;
      }
    }
    return;
  }
  formas[a.target.id]?.(new FormData(a.target)); });
document.addEventListener('change', a => { const t = a.target; if (t.id === 'arquivo') {
    const arquivo = t.files[0];
    t.value = '';
    if (!arquivo || arquivo.size > 6 * 1024 * 1024) return avisar('Escolha uma cópia de até 6 MB.');
    restaurando++;
    arquivo.text().then(x => { let j; try { j = JSON.parse(x); } catch { /* não é cópia */ } if (!j || !E.copiaValida(j)) return avisar('Cópia incompleta ou incompatível. Seus dados atuais foram mantidos.'); if (!confirm('Substituir todos os dados locais pela cópia? Guarde uma cópia atual primeiro se quiser conservar os dois históricos.')) return;
    if (!E.restaurar(j)) return avisar('Não foi possível restaurar. Os dados anteriores foram mantidos.');
    v = enc = null; lembrarV(); voz.ligada = e.voz; mostrarLinhas(); avisar('Cópia restaurada.'); ir('hoje'); }).catch(() => avisar('Não foi possível ler a cópia.')).finally(() => { restaurando--; repintarVersao?.(); }); return; }
  if (t.name === 'rem' || t.name === 'sit') { const g = $$(`input[name=${t.name}]`); if (t.checked) g.forEach(x => { if (t.value === 'nenhum' ? x !== t : x.value === 'nenhum') x.checked = false; }); } if (t.name === 'data') $('#outra').hidden = t.value !== 'outra'; if (t.name === 'modo') $('#quantos').hidden = t.value !== 'menos'; if (t.id === 'falou') { salvar({ falou: t.checked, ...(!t.checked && fase().f === 'preparo' ? { data: null, reduzir: false } : {}) }); mostrar(false); $('#falou')?.focus(); }
  if (t.form?.id === 'ft') { const d = new FormData(t.form), n = k => !d.has(k) ? e[k] : d.get(k) === '' ? null : Number(d.get(k)), x = { cig: n('cig'), anos: n('anos'), primeiro: d.get('primeiro') || null }; if (x.cig != null && !(x.cig >= 0 && x.cig <= 200)) x.cig = e.cig; if (x.anos != null && !(x.anos >= 0 && x.anos <= 100)) x.anos = e.anos; inicio(x); $('#cartao').innerHTML = corpoCartao(); } });

const emVape = r => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (!n.parentElement.closest('[data-meu],textarea,#cartao dd')) n.data = T.paraVape(n.data); };
/** Conta à cena onde o texto termina, para o horizonte ficar abaixo dele. */
/** Celular deitado: céu de um lado, papel do outro. */
const deitado = () => innerWidth > innerHeight && innerHeight <= 520;
const rolou = () => { const p = $('.folha', tela); cena.rolar(deitado() ? 0 : Math.max(0, scrollY), !!p && innerWidth <= 680 && p.getBoundingClientRect().top < -30); };
addEventListener('scroll', rolou, { passive: true });
// o dedo e o mouse mexem na mata; no papel, na barra e nos botões, não
{ let antes = null; const solta = () => { antes = null; }; addEventListener('pointermove', a => { if (a.pointerType === 'mouse') cena.olharPara(a.clientX / innerWidth * 2 - 1, a.clientY / innerHeight * 2 - 1); if (a.target.closest?.('.folha,#abas,#topo,button,a')) return solta(); if (antes != null) cena.tocar(a.clientX, a.clientY, a.clientX - antes); antes = a.clientX; }, { passive: true }); addEventListener('pointerdown', a => { if (a.target.closest?.('.folha,#abas,#topo,button,a')) return; antes = a.clientX; cena.tocar(a.clientX, a.clientY, 40); }, { passive: true }); for (const x of ['pointerup', 'pointercancel']) addEventListener(x, solta); }
// inclinar o celular dá profundidade à mata. No iPhone, só depois de a pessoa ligar em Mais.
const pedeGiro = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function' && /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent);
const giro = { ligado: false, meio: null, ouvir(a) { if (a.gamma == null) return; const [x, y] = Math.abs(screen.orientation?.angle ?? window.orientation ?? 0) % 180 === 90 ? [a.beta, a.gamma] : [a.gamma, a.beta], m = giro.meio ??= [x, y]; m[0] += (x - m[0]) * .01; m[1] += (y - m[1]) * .01; const k = q => Math.max(-1, Math.min(1, q / 16)); cena.olharPara(k(x - m[0]), k(y - m[1])); }, async ligar() { if (giro.ligado || parado) return true; if (pedeGiro) { try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') return false; } catch { return false; } } giro.ligado = true; addEventListener('deviceorientation', giro.ouvir); return true; }, desligar() { giro.ligado = false; giro.meio = null; removeEventListener('deviceorientation', giro.ouvir); cena.olharPara(0, 0); } };
if (!pedeGiro) { if (matchMedia('(pointer:coarse)').matches && e.giro) giro.ligar(); } else if (e.giro) addEventListener('click', () => { if (e.giro) giro.ligar(); }, { once: true });
const enquadrar = () => { const c = $('.ceu', tela), base = c ?? $('.dizer', tela) ?? tela, l = $$('h1:not(.lido),p,.fala', base).filter(x => !c ? !x.closest('.pe') : true).map(x => x.getBoundingClientRect().bottom + scrollY), pe = !c && $('.pe.folha', tela), fim = c ? c.getBoundingClientRect().bottom + scrollY : pe ? pe.getBoundingClientRect().top + scrollY + 20 : 0; cena.enquadrar({ aberta: !c && !pe, texto: Math.max(120, ...l), fim: deitado() && !c ? innerHeight : fim, alto: c?.classList.contains('alto'), lado: deitado() && (c || pe), piso: $('.tocar>.pe', tela)?.getBoundingClientRect().top }); rolou(); };
addEventListener('resize', () => setTimeout(enquadrar, 200)); document.fonts?.ready.then(() => enquadrar());
const CHEIAS = ['parada', 'socorro', 'pratica', 'treino'], CAMINHO = ['hoje'], MOCHILA = ['mochila', 'mapa', 'marcar', 'plano', 'planos', 'pessoa', 'motivos', 'fonte', 'ensaio', 'cuidado', 'cuidados', 'tratamento', 'progresso'];
let repintarVersao, restaurando = 0;
function mostrar(topo = true) {
  for (const f of limpeza.splice(0)) try { f(); } catch { /* segue */ } voz.calar(); const [r, arg, passo] = (location.hash.slice(2) || 'hoje').split('/'), d = desvio(r, arg); if (d) { history.replaceState(null, '', '#/' + d); return mostrar(topo); } const nome = Object.hasOwn(telas, r) ? r : 'hoje', cheia = CHEIAS.includes(nome); if (!cheia) { cena.soprar(.12); som.pausar(); } if (['hoje', 'parada', 'mochila', 'plano', 'mapa', 'progresso', 'mais'].includes(nome)) { v = null; if (nome !== 'parada') rumoData = false; } if (nome !== 'progresso' && nome !== 'passou' && nome !== 'treinou') cena.mostrarAntigas(nome === 'hoje' ? e.ondas.filter(o => o.l).map(o => o.l).slice(-5) : []);
  document.body.dataset.tela = nome;
  tela.innerHTML = (origem = nome === 'parada' || !['motivos', 'fonte', 'ensaio', 'planos', 'tratamento', 'pessoa', 'deslize', 'progresso'].includes(nome) ? null : origem ?? (telaAntes?.startsWith('parada/') ? telaAntes : null), telaAntes = location.hash.slice(2), telas[nome](arg, passo)); if (vape() && !['cuidado', 'cuidados', 'ajuda', 'primeiro', 'sobre', 'inicio', 'jogos', 'apoiar'].includes(nome)) emVape(tela); enquadrar(); $('#abas').hidden = cheia || fase().f === 'novo'; for (const a of $$('#abas a')) (a.hash === '#/hoje' ? CAMINHO : a.hash === '#/mochila' ? MOCHILA : []).includes(nome) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  document.body.className = ['amanhecer', 'dia', 'tarde'].includes(luzDaHora(new Date().getHours() + new Date().getMinutes() / 60)) ? 'claro' : 'escuro'; $('meta[name=theme-color]').content = { noite: '#070e18', madrugada: '#091320', amanhecer: '#1d2e4a', dia: '#123c50', tarde: '#1b2f50' }[luzDaHora(new Date().getHours() + new Date().getMinutes() / 60)]; document.body.classList.toggle('em-parada', nome === 'parada'); { const x = $('#topo nav a:last-child'); x.hidden = nome === 'socorro'; x.textContent = nome === 'parada' ? 'Sair' : 'Mais'; x.hash = nome === 'parada' ? '#/hoje' : '#/mais'; const j = $('#topo .atalho-jogos'); j.hidden = cheia; if (nome === 'jogos') j.setAttribute('aria-current','page'); else j.removeAttribute('aria-current'); const a = $('#topo .atalho-apoiar'); a.hidden = cheia; if (nome === 'apoiar') a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); } cena.florir(C.feitas()); if (cheia && nome !== 'parada' && e.som && !som.ligado) som.ligar(); if (nome === 'hoje' && e.data && !$('[data-faz^=volta]')) { if (e.visto !== dia()) salvar({ visto: dia() }); }
  if (topo) { scrollTo(0, 0); if (mostrar.ja) $('h1', tela)?.focus({ preventScroll: true }); } mostrar.ja = true; lembrarV(); mostrar.dia = dia(); repintarVersao?.();
}
/** Voltar ao app, virar a meia-noite ou mexer em outra aba: a tela mostra o que vale agora, sem interromper uma prática nem um formulário. */
const conferir = () => { const n = (location.hash.slice(2) || 'hoje').split('/')[0]; if (['hoje', 'mochila', 'plano', 'mapa', 'progresso'].includes(n)) mostrar(false); };
addEventListener('storage', a => { if (a.key === E.CHAVE || a.key === null) {
    if (a.newValue === null) {
      v = enc = null; lembrarV(); voz.calar(); som.desligar();
      E.reler(true); ir('inicio'); return;
    }
    E.reler();
    if (location.hash.startsWith('#/quais')) mostrar(false);
    else if (v?.crise && ['andar','segurar'].includes(v.no) && !podeAndar()) {
      if (v.avulsa) terminar(); else responde('outra');
    }
    else conferir();
  } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { som.pausar(); voz.calar(); voz.esquecer(); return; } E.reler(); if (mostrar.dia !== dia()) conferir(); if (e.som && !['mal', 'volante'].includes(v?.no) && CHEIAS.includes(location.hash.slice(2).split('/')[0])) som.ligar(); });
setInterval(() => { if (!document.hidden && mostrar.dia !== dia()) conferir(); }, 20000);
addEventListener('hashchange', () => { if (location.hash !== '#tela') { if (location.hash !== '#/planos') pl = null; mostrar(); } });
voz.ligada = e.voz; if (!window.__teste && (e.voz || !navigator.connection?.saveData)) setTimeout(() => voz.guardar(), e.voz ? 0 : 4000); mostrar(); if (window.__teste) window.__app = { cena, voz, som, get v() { return v; } };
// URLs de versões anteriores podem incluir um identificador de atualização.
if (location.search.includes('v=')) history.replaceState(null, '', location.pathname + location.hash);
function podeAtualizar() {
  const rota = location.hash.slice(2) || 'hoje';
  if (!['inicio', 'hoje', 'mais', 'mochila'].includes(rota) || rota !== document.body.dataset.tela ||
      v || pl !== null || restaurando || !E.guardou || E.falha || voz.ocupada ||
      window.speechSynthesis?.speaking || window.speechSynthesis?.pending ||
      $('form, textarea, select, input:not(#arquivo), [contenteditable]', tela)) return false;
  // Ao sair de uma parada, só aceitar se o rascunho estiver guardado nesta aba.
  try { return !enc || sessionStorage.getItem(E.SESSAO + '.p') === JSON.stringify(enc); }
  catch { return false; }
}
if (!window.__teste) repintarVersao = iniciarAtualizacoes(podeAtualizar, avisar);
