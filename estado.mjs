// Tudo fica neste aparelho. Nenhum dado sai daqui, a não ser pela cópia que a própria pessoa guarda.
import { MOMENTOS, MOTIVOS, REMEDIOS, SITUACOES, PRATICAS } from './conteudo.mjs';
export const CHAVE = 'folego.1', SESSAO = 'folego';
const DIA = /^\d{4}-\d\d-\d\d$/;
const vazio = () => ({ v: 1, inicio: null, quer: true, tipo: 'cigarro', cig: null, primeiro: null, anos: null, preco: null, data: null, reduzir: false, remedios: [], situacoes: [], cuidado: false, falou: false, planos: [], razoes: [], razao: '', pessoa: null, marcas: [], ondas: [], notas: {}, dias: {}, feitos: {}, visto: null, anda: null, andaEm: null, frase: null, som: false, voz: false, tremer: true, giro: !/iP(hone|ad|od)/.test(globalThis.navigator?.userAgent ?? ''), avisoInstalar: false });
export let e = ler(); export let guardou = true;
function ler() { try { return limpar(JSON.parse(localStorage.getItem(CHAVE))) ?? vazio(); } catch { return vazio(); } }
/** Aceita só o formato conhecido. Uma cópia estragada ou alterada nunca entra. */
export function limpar(x) {
  if (!x || typeof x !== 'object' || Array.isArray(x) || x.v !== 1) return null; const r = vazio(), t = (s, n = 200) => typeof s === 'string' ? s.slice(0, n) : '', num = (n, a, b) => Number.isFinite(n) && n >= a && n <= b ? n : null, lista = (l, f, n) => (Array.isArray(l) ? l : []).map(f).filter(q => q != null && q !== '').slice(-n), de = o => s => typeof s === 'string' && Object.hasOwn(o, s) ? s : null, chaves = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.entries(o) : [];
  r.inicio = DIA.test(x.inicio) ? x.inicio : null; r.data = DIA.test(x.data) ? x.data : null; r.visto = DIA.test(x.visto) ? x.visto : null; r.anda = typeof x.anda === 'boolean' ? x.anda : null; r.andaEm = DIA.test(x.andaEm) ? x.andaEm : null; r.tipo = ['cigarro', 'vape', 'ambos'].includes(x.tipo) ? x.tipo : 'cigarro'; r.cig = num(x.cig, 0, 200); r.anos = num(x.anos, 0, 100); r.preco = num(x.preco, 0, 1000); r.primeiro = ['5', '30', '60', 'mais'].includes(x.primeiro) ? x.primeiro : null;
  for (const k of ['reduzir', 'cuidado', 'falou', 'som', 'voz', 'avisoInstalar']) r[k] = x[k] === true; r.tremer = x.tremer !== false; if (typeof x.giro === 'boolean') r.giro = x.giro; r.quer = x.quer !== false; r.remedios = lista(x.remedios, de(REMEDIOS), 10); r.situacoes = lista(x.situacoes, de(SITUACOES), 10); r.razoes = lista(x.razoes, s => t(s, 60), 10); r.razao = t(x.razao, 300); r.frase = t(x.frase, 120) || null;
  r.pessoa = x.pessoa && t(x.pessoa.nome, 60) ? { nome: t(x.pessoa.nome, 60), tel: t(x.pessoa.tel, 24).replace(/[^\d+]/g, '') } : null; r.planos = lista(x.planos, q => q && de(MOMENTOS)(q.m) && t(q.entao) ? { m: q.m, entao: t(q.entao) } : null, 9);
  r.marcas = lista(x.marcas, q => q && num(q.t, 1e12, 9e12) ? { t: q.t, m: lista(q.m, de(MOTIVOS), 4), s: de(MOMENTOS)(q.s), f: q.f === true } : null, 4000); r.ondas = lista(x.ondas, q => q && num(q.t, 1e12, 9e12) ? { t: q.t, a: num(q.a, 0, 10), d: num(q.d, 0, 10), m: de(MOTIVOS)(q.m), p: de(PRATICAS)(q.p), l: Array.isArray(q.l) && q.l.length === 60 && q.l.every(n => Number.isFinite(n) && Math.abs(n) < 200) ? q.l : null, tr: q.tr === true, relato: ['aliviou', 'adiei'].includes(q.relato) ? q.relato : null } : null, 1500);
  for (const [k, v] of chaves(x.notas)) if (['rajada', 'segurar', 'agua', 'onda', 'galhos', 'respirar', 'andar'].includes(k) && Array.isArray(v) && Number.isInteger(v[0]) && Number.isInteger(v[1]) && v[1] >= 0 && v[1] <= v[0] && v[0] < 1e5) r.notas[k] = [v[0], v[1]];
  for (const [k, v] of chaves(x.dias)) if (DIA.test(k) && ['livre', 'fumei'].includes(v)) r.dias[k] = v; for (const [k, v] of chaves(x.feitos)) if (/^[a-z0-9]{2,8}$/.test(k) && DIA.test(v)) r.feitos[k] = v; if (travado(r) && r.data && r.data > dia()) Object.assign(r, { data: null, reduzir: false }); return r;
}
/** Outra aba gravou ou apagou: vale o que está guardado, não a cópia velha desta aba. */
export function reler() { if (guardou) e = ler(); }
export function salvar(m) { Object.assign(e, m); try { localStorage.setItem(CHAVE, JSON.stringify(e)); guardou = true; if (!salvar.pediu) { salvar.pediu = true; navigator.storage?.persist?.().catch(() => { }); } } catch { guardou = false; } }
export function trocar(x) { const n = limpar(x); if (!n) return false; e = n; salvar({}); return true; }
export function apagar() { try { for (const k of [CHAVE, 'folego.demo', 'folego.parecer']) localStorage.removeItem(k); } catch { /* sem armazenamento */ } e = vazio(); }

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
// Só dias encerrados e declarados. Ausência de chave significa não informado.
export function resumo(h = dia()) {
  let total = 0, sequencia = 0;
  if (e.data && e.data < h) {
    for (const [d, valor] of Object.entries(e.dias)) {
      if (valor === 'livre' && d >= e.data && d < h && somar(d, 0) === d) total++;
    }
    for (let d = somar(h, -1); d >= e.data && e.dias[d] === 'livre'; d = somar(d, -1)) sequencia++;
  }
  return { total, sequencia };
}
export const livres = () => resumo().total;
/** Quantos dias seguidos com cigarro, até hoje ou ontem. */
export function seguidos() { let d = dia(), n = 0; if (e.dias[d] !== 'fumei') d = somar(d, -1); while (e.dias[d] === 'fumei') { n++; d = somar(d, -1); } return n; }
export const episodios = () => e.ondas.filter(o => !o.tr);
export const economia = () => e.tipo !== 'vape' && e.preco && e.cig && livres() ? livres() * e.cig / 20 * e.preco : null;
/** Redução com fim marcado: desce um pouco por dia até o dia escolhido. */
export function metaDeHoje() { const a = fase(); if (!e.reduzir || a.f !== 'preparo' || !e.cig) return null; const total = Math.max(a.n, 1, e.feitos.data ? entre(e.feitos.data, e.data) : a.n); return Math.max(1, Math.round(e.cig * a.n / (total + 1))); }
