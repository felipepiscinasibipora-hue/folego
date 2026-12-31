// Tudo fica neste aparelho. Nenhum dado sai daqui, a não ser pela cópia que a própria pessoa guarda.
import { MOMENTOS, MOTIVOS, REMEDIOS, SITUACOES, PRATICAS } from './conteudo.mjs';
export const CHAVE = 'folego.1', SESSAO = 'folego';
const DIA = /^\d{4}-\d\d-\d\d$/;
const tipos = ['cigarro', 'vape', 'ambos'];
// Também rejeita arrays que RegExp.test converteria em uma string.
export function dataValida(s) {
  return typeof s === 'string' && DIA.test(s) && s >= '1900-01-01' &&
    dia(new Date(s + 'T12:00:00')) === s;
}
const vazio = () => ({ v: 1, inicio: null, quer: true, tipo: 'cigarro', cig: null, primeiro: null, anos: null, preco: null, data: null, reduzir: false, remedios: [], situacoes: [], cuidado: false, falou: false, planos: [], razoes: [], razao: '', forcas: [], mostrarForca: false, pessoa: null, marcas: [], ondas: [], notas: {}, aprender: false, fixa: null, desde: 0, sentado: false, registrar: true, dias: {}, produtos: {}, feitos: {}, visto: null, anda: null, andaEm: null, frase: null, som: false, voz: false, tremer: true, giro: !/iP(hone|ad|od)/.test(globalThis.navigator?.userAgent ?? ''), avisoInstalar: false });
let versaoLocal = null;
export let falha = null, guardou = true, e = ler();
function ler() {
  try {
    versaoLocal = localStorage.getItem(CHAVE);
    if (versaoLocal === null) { falha = null; return vazio(); }
    const x = JSON.parse(versaoLocal), novo = limpar(x);
    if (!novo || !integra(x,novo)) throw new Error();
    falha = null;
    return novo;
  } catch {
    falha = versaoLocal == null ? 'indisponivel' : 'ilegivel';
    guardou = false;
    return vazio();
  }
}
// Em caso de incompatibilidade, a pessoa pode guardar o arquivo intacto.
export function original() { return falha === 'ilegivel' ? versaoLocal : null; }
export function limpar(x) {
  if (!x || typeof x !== 'object' || Array.isArray(x) || x.v !== 1) return null; const r = vazio(), t = (s, n = 200) => typeof s === 'string' ? s.slice(0, n) : '', num = (n, a, b) => Number.isFinite(n) && n >= a && n <= b ? n : null, lista = (l, f, n) => (Array.isArray(l) ? l : []).map(f).filter(q => q != null && q !== '').slice(-n), de = o => s => typeof s === 'string' && Object.hasOwn(o, s) ? s : null, chaves = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.entries(o) : [];
  r.inicio = dataValida(x.inicio) ? x.inicio : null; r.data = dataValida(x.data) ? x.data : null; r.visto = dataValida(x.visto) ? x.visto : null; r.anda = typeof x.anda === 'boolean' ? x.anda : null; r.andaEm = dataValida(x.andaEm) ? x.andaEm : null; r.tipo = ['cigarro', 'vape', 'ambos'].includes(x.tipo) ? x.tipo : 'cigarro'; r.cig = num(x.cig, 0, 200); r.anos = num(x.anos, 0, 100); r.preco = num(x.preco, 0, 1000); r.primeiro = ['5', '30', '60', 'mais'].includes(x.primeiro) ? x.primeiro : null;
  for (const k of ['reduzir', 'cuidado', 'falou', 'som', 'voz', 'avisoInstalar']) r[k] = x[k] === true; r.tremer = x.tremer !== false; if (typeof x.giro === 'boolean') r.giro = x.giro; r.quer = x.quer !== false; r.remedios = lista(x.remedios, de(REMEDIOS), 10); r.situacoes = lista(x.situacoes, de(SITUACOES), 10); r.razoes = lista(x.razoes, s => t(s, 60), 10); r.razao = t(x.razao, 300); r.frase = t(x.frase, 120) || null;
  r.pessoa = x.pessoa && t(x.pessoa.nome, 60) ? { nome: t(x.pessoa.nome, 60), tel: t(x.pessoa.tel, 24).replace(/[^\d+]/g, '') } : null; r.planos = lista(x.planos, q => q && de(MOMENTOS)(q.m) && t(q.entao) ? { m: q.m, entao: t(q.entao) } : null, 9);
  r.forcas = lista(x.forcas, q => {
    if (!q || typeof q !== 'object') return null;
    const item = { motivo:t(q.motivo,120), objeto:t(q.objeto,80), frase:t(q.frase,400),
      se:t(q.se,120), entao:t(q.entao,200) };
    return Object.values(item).some(Boolean) ? item : null;
  }, 20);
  r.mostrarForca = x.mostrarForca === true;
  r.aprender = x.aprender === true;
  r.registrar = x.registrar !== false;
  r.sentado = x.sentado === true;
  r.fixa = ['onda','galhos','rajada','respirar'].includes(x.fixa) ? x.fixa : null;
  r.desde = num(x.desde,0,9e12) ?? 0;
  r.marcas = lista(x.marcas, q => q && num(q.t, 1e12, 9e12) ? { t: q.t, m: lista(q.m, de(MOTIVOS), 4), s: de(MOMENTOS)(q.s), produto: tipos.includes(q.produto) ? q.produto : null, f: q.f === true } : null, 50000); r.ondas = lista(x.ondas, q => q && num(q.t, 1e12, 9e12) ? { t: q.t, a: num(q.a, 0, 10), d: num(q.d, 0, 10), m: de(MOTIVOS)(q.m), p: de(PRATICAS)(q.p), l: Array.isArray(q.l) && q.l.length === 60 && q.l.every(n => Number.isFinite(n) && Math.abs(n) < 200) ? q.l : null, tr: q.tr === true,
    durante: q.durante === true && q.a != null, apos: q.apos === true && q.d != null,
    mista: q.mista === true, adiado: q.adiado === true,
    gatilho: de(MOMENTOS)(q.gatilho),
    passos: lista(q.passos, z => z && de(PRATICAS)(z.p) && ['concluiu','trocou','saiu','interrompeu'].includes(z.fim) ? { p:z.p, fim:z.fim } : null, 20),
    relato: ['aliviou', 'adiei', 'igual', 'piorou'].includes(q.relato) ? q.relato : null } : null, 12000);
  for (const [k, v] of chaves(x.notas)) if (['rajada', 'segurar', 'agua', 'onda', 'galhos', 'respirar', 'andar'].includes(k) && Array.isArray(v) && Number.isInteger(v[0]) && Number.isInteger(v[1]) && v[1] >= 0 && v[1] <= v[0] && v[0] < 1e5) r.notas[k] = [v[0], v[1]];
  for (const [k, v] of chaves(x.dias)) if (dataValida(k) && k <= dia() && !(k === dia() && v === 'livre') && ['livre', 'fumei'].includes(v)) r.dias[k] = v;
  // No calendário antigo, "ambos" descrevia o perfil, sem identificar o produto usado.
  for (const k of Object.keys(r.dias)) {
    const p = x.produtos?.[k];
    r.produtos[k] = tipos.includes(p) || (r.dias[k] === 'fumei' && p === 'cigarro+vape') ? p : r.tipo;
  }
  for (const [k, v] of chaves(x.feitos)) if (/^[a-z0-9]{1,32}$/.test(k) && dataValida(v)) r.feitos[k] = v; if (travado(r) && r.data && r.data > dia()) Object.assign(r, { data: null, reduzir: false }); return r;
}
/** Outra aba gravou ou apagou: vale o que está guardado, não a cópia velha desta aba. */
export function reler(excluido = false) {
  if (guardou || excluido) { guardou = true; e = ler(); }
}
function gravar(n, substituir = false) {
  try {
    if (falha === 'ilegivel' && !substituir) return false;
    if (localStorage.getItem(CHAVE) !== versaoLocal) {
      falha = 'conflito';
      return false;
    }
    const texto = JSON.stringify(n);
    localStorage.setItem(CHAVE, texto);
    versaoLocal = texto;
    falha = null;
    return true;
  } catch {
    falha = 'indisponivel';
    return false;
  }
}
export function salvar(m) {
  Object.assign(e, m);
  guardou = gravar(e);
  if (guardou && !salvar.pediu) {
    salvar.pediu = true;
    globalThis.navigator?.storage?.persist?.().catch(() => {});
  }
  return guardou;
}
export function trocar(x) {
  const n = limpar(x);
  if (!n) return false;
  e = n;
  salvar({});
  return true;
}
// A leitura local tolera campos opcionais ausentes. Na importação,
// exigimos uma cópia completa e rejeitamos perdas por normalização.
export function copiaValida(x) { return integra(x, limpar(x)); }
function integra(x,n) {
  if (!n || !['inicio', 'data', 'tipo', 'marcas', 'ondas', 'dias', 'feitos',
    'situacoes', 'remedios', 'planos', 'notas', 'razoes', 'cuidado'].every(k => Object.hasOwn(x, k))) return false;
  function preserva(a, b) {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) !== Array.isArray(b) || Array.isArray(a) && a.length !== b.length) return false;
    return Object.keys(a).every(k => Object.hasOwn(b,k) && preserva(a[k], b[k]));
  }
  // Versões anteriores deixavam o produto órfão ao apagar a última marca.
  // Uma etiqueta isolada não declara consumo nem um dia livre.
  if (x.produtos && typeof x.produtos === 'object' && !Array.isArray(x.produtos)) {
    const produtos = { ...x.produtos };
    for (const [d,p] of Object.entries(produtos)) {
      if (!Object.hasOwn(n.dias,d) && !Object.hasOwn(x.dias ?? {},d) && dataValida(d) && tipos.includes(p)) delete produtos[d];
    }
    x = { ...x, produtos };
  }
  return preserva(x,n);
}
export function restaurar(x) {
  if (!copiaValida(x)) return false;
  const n = limpar(x);
  if (!gravar(n, true)) return false;
  e = n;
  guardou = true;
  return true;
}
export function apagar() {
  try {
    for (const k of [CHAVE, 'folego.demo', 'folego.parecer']) localStorage.removeItem(k);
    versaoLocal = null;
    falha = null;
    guardou = true;
    e = vazio();
    return true;
  } catch { return false; }
}

function dois(n) { return String(n).padStart(2, '0'); }
/** Função declarada, e não constante: a leitura dos dados guardados já precisa dela enquanto este arquivo abre. */
export function dia(d = new Date()) { return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`; }
const meioDia = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
export const somar = (s, n) => { const d = meioDia(s); d.setDate(d.getDate() + n); return dia(d); };
export const entre = (a, b) => Math.round((meioDia(b) - meioDia(a)) / 864e5);
export const porExtenso = s => meioDia(s).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).replace('-', '-\u2060');
export const noDia = s => `${/^(sáb|dom)/.test(porExtenso(s)) ? 'no' : 'na'} ${porExtenso(s)}`;

/** Sem conversar com quem receitou a clozapina, ou antes dos 18 anos, o app não marca dia nem redução. */
export function travado(x = e) { return (x.remedios.includes('clozapina') && !x.falou) || x.situacoes.includes('menor'); }
/** novo → mapa → preparo → travessia */
export function fase() { const h = dia(); if (e.data) return entre(e.data, h) >= 0 ? { f: 'travessia', n: entre(e.data, h) } : { f: 'preparo', n: entre(h, e.data) }; return e.inicio ? { f: 'mapa', n: entre(e.inicio, h) } : { f: 'novo', n: 0 }; }
// A marca de consumo tem precedência sobre uma declaração contraditória.
// O mapa também contém marcas de vontade sem consumo (f=false).
const corresponde = p => !p || p === 'ambos' || p === 'cigarro+vape' || e.tipo === 'ambos' || p === e.tipo;
export const marcado = d => e.marcas.some(q => q.f && corresponde(q.produto) && dia(new Date(q.t)) === d);
export const compativel = d => !e.produtos[d] || e.produtos[d] === e.tipo || e.produtos[d] === 'ambos';
export const declarado = d => e.dias[d] === 'fumei' && corresponde(e.produtos[d]);
export const usou = d => declarado(d) || marcado(d);
function consumos() {
  const dias = new Set();
  for (const q of e.marcas) if (q.f && corresponde(q.produto)) dias.add(dia(new Date(q.t)));
  for (const d of Object.keys(e.dias)) if (declarado(d)) dias.add(d);
  return dias;
}
export function painel(h = dia()) {
  const marcas = consumos(), inicio = e.data ?? h;
  let anteriores = 0, total = 0, sequencia = 0;
  const livre = d => e.dias[d] === 'livre' && !marcas.has(d);
  for (const d of Object.keys(e.dias)) {
    if (d >= h || !dataValida(d) || !livre(d)) continue;
    if (d < inicio || !compativel(d)) anteriores++;
    else total++;
  }
  for (let d = somar(h, -1); d >= inicio && livre(d) && compativel(d); d = somar(d, -1)) sequencia++;
  const uso = [...marcas].filter(d => d >= inicio && d < h).length;
  return { anteriores, total, sequencia, uso, faltam: Math.max(0, entre(inicio,h) - uso - total) };
}
export function resumo(h) { const { total, sequencia } = painel(h); return { total, sequencia }; }
export const livres = () => resumo().total;
// Até hoje, ou até ontem se hoje ainda não há uso. Uma lacuna encerra a busca.
export function seguidos() {
  const marcas = consumos(), uso = d => marcas.has(d);
  let d = dia(), n = 0;
  if (!uso(d)) d = somar(d, -1);
  while (e.data && d >= e.data && uso(d)) { n++; d = somar(d, -1); }
  return n;
}
export const episodios = () => e.ondas.filter(o => !o.tr);
export function economia() {
  if (e.tipo === 'vape' || !e.preco || !e.cig) return null;
  const n = livres();
  return n ? Math.round(n * e.cig * Math.round(e.preco * 100) / 20) / 100 : null;
}
/** Redução com fim marcado: desce um pouco por dia até o dia escolhido. */
export function metaDeHoje() { const a = fase(); if (e.tipo === 'vape' || travado() || !e.reduzir || a.f !== 'preparo' || !e.cig) return null; const total = Math.max(a.n, 1, e.feitos.data ? entre(e.feitos.data, e.data) : a.n); return Math.max(1, Math.round(e.cig * a.n / (total + 1))); }
