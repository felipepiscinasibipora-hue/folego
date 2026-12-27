// Demonstração para especialistas: o app de verdade à esquerda; à direita, a técnica do passo em que ele está. Os dados são fictícios e ficam em outra gaveta (folego.demo).
import { MOMENTOS, PASSOS, PROVAS, INTRO, LIMITES, PERGUNTAS, pessoa } from './evidencia.mjs';
const $ = s => document.querySelector(s), app = $('#app'), lado = $('#lado'), el = (t, p = {}, ...f) => { const x = Object.assign(document.createElement(t), p); x.append(...f.filter(y => y != null)); return x; };
const fonte = (t, u) => el('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, t);
/** Os links das fontes, separados como numa frase. */
const fontes = l => (l ?? []).flatMap(([t, u], k) => [k ? (k === l.length - 1 ? " e " : ", ") : " ", fonte(t, u)]).concat(l?.length ? ["."] : []);
let i = 0, serie = 0, visto = null, no = null;

/** Prepara a pessoa fictícia e abre o app no momento escolhido. */
function abrir(n) {
  i = (n + MOMENTOS.length) % MOMENTOS.length; const m = MOMENTOS[i]; visto = null; no = null;
  const dentro = () => { app.removeEventListener('load', dentro); for (const k of ['folego.demo', 'folego.demo.v', 'folego.demo.p']) { localStorage.removeItem(k); sessionStorage.removeItem(k); } if (m.dados) localStorage.setItem('folego.demo', JSON.stringify(pessoa(m.dados))); app.contentWindow.location.replace(`./?demo=${++serie}#/${m.rota}`); };
  app.addEventListener('load', dentro); app.contentWindow.location.replace('about:blank');
  document.querySelectorAll('#momentos button').forEach((b, k) => b.setAttribute('aria-current', k === i)); const b = $('#momentos').children[i]; $('#momentos').scrollTo({ left: b.offsetLeft - 40 }); contar(m.passo);
}
/** Troca a explicação quando a pessoa muda de passo dentro do app. */
function contar(k) {
  if (k === visto || !PASSOS[k]) return; visto = k; const p = PASSOS[k], f = $('#fala'); $('#agora').textContent = p.nome;
  const linhas = [['Por que aqui', p.porque], ['O que se sabe', p.achado], ['Limite', p.limite], ['Regra do app', p.regra]].filter(x => x[1]);
  f.replaceChildren(el('h1', {}, p.nome), el('p', { className: 'tecnica' }, p.tecnica), el('dl', {}, ...linhas.flatMap(([t, x]) => [el('dt', {}, t), el('dd', {}, x, ...(t === 'O que se sabe' ? fontes(p.fontes) : []))])));
  f.scrollTop = 0; f.classList.remove('muda'); void f.offsetWidth; f.classList.add('muda');
}
const ROTAS = { inicio: 'chegada', marcar: 'marcar', mapa: 'mapa', planos: 'planos', tratamento: 'tratamento', cuidado: 'seguranca', cuidados: 'seguranca', fumei: 'lapso', retomar: 'retomar', quais: 'lapso', progresso: 'progresso', passou: 'fim', ajuda: 'mal' }, PRATICAS = { pensamento: 'pensamento', emocao: 'emocao', rajada: 'treino', respirar: 'respirar', galhos: 'galhos', andar: 'andar', frase: 'frase', lugar: 'frase' }, PARADAS = { m1: 'treino', m2: 'marcar', m3: 'mapa', cuidado: 'seguranca', planos: 'planos', ubs: 'tratamento', chegada: 'chegada' };
setInterval(() => {
  let d, h; try { d = app.contentDocument; h = app.contentWindow.location.hash; } catch { return; } if (!d || !h.startsWith('#/')) return;
  const c = d.querySelector('.crise'), [r, a] = h.slice(2).split('/'); no = c ? /passo-(\w+)/.exec(c.className)?.[1] : null;
  const k = c ? no : r === 'treino' ? 'treino' : r === 'pratica' ? PRATICAS[a] : r === 'parada' ? PARADAS[a] : ROTAS[r]; if (k) contar(k);
  const conta = !!d.querySelector('.andamento'); $('#adiantar').hidden = !conta; if (!conta) app.contentWindow.__pressa = 1;
}, 200);

const folha = sim => { lado.classList.toggle('aberto', sim); $('#ver').setAttribute('aria-expanded', sim); document.querySelector('.fone').inert = sim; (sim ? $('#fala') : $('#ver')).focus({ preventScroll: true }); };
$('#momentos').append(...MOMENTOS.map((m, k) => el('li', {}, el('button', { type: 'button', onclick: () => abrir(k) }, m.nome))));
$('#prox').onclick = () => abrir(i + 1); $('#prox2').onclick = () => abrir(i + 1);
$('#adiantar').onclick = () => { app.contentWindow.__pressa = 20; if (lado.classList.contains('aberto')) folha(false); };
$('#ver').onclick = () => folha(true); $('#usar').onclick = () => folha(false);
for (const a of document.querySelectorAll('.topo nav a')) a.addEventListener('click', () => { if (lado.classList.contains('aberto')) folha(false); });
addEventListener('keydown', a => { if (a.key === 'Escape' && lado.classList.contains('aberto')) folha(false); });
matchMedia('(min-width:901px)').addEventListener('change', () => { lado.classList.remove('aberto'); document.querySelector('.fone').inert = false; });

$('#intro').textContent = INTRO;
$('#provas').append(el('div', { className: 'prova cab' }, el('span', {}, 'No app'), el('span', {}, 'O que a pesquisa encontrou'), el('span', {}, 'O que ela não autoriza dizer')), ...PROVAS.map(p => el('div', { className: 'prova' }, el('h3', {}, p.nome), el('p', {}, p.achado, ...fontes(p.fontes)), el('p', {}, p.limite))));
$('#duas').append(...LIMITES.map(([t, l]) => el('div', {}, el('h3', {}, t), el('ul', {}, ...l.map(x => el('li', {}, x))))));

const G = 'folego.parecer'; let r = {}; try { r = JSON.parse(localStorage.getItem(G)) ?? {}; } catch { /* sem rascunho */ }
const ficha = $('#ficha'), texto = () => ['Parecer sobre o Fôlego', new Date().toLocaleDateString('pt-BR'), r.quem ? 'Por: ' + r.quem : '', '', ...PERGUNTAS.flatMap((q, k) => [q.t, r['q' + k] || 'Sem resposta', ''])].filter((x, k) => x || k > 2).join('\n');
ficha.append(...PERGUNTAS.map((q, k) => q.o ? el('fieldset', {}, el('legend', {}, q.t), el('div', { className: 'notas' }, ...q.o.map(o => el('label', {}, el('input', { type: 'radio', name: 'q' + k, value: o, checked: r['q' + k] === o }), el('span', {}, o))))) : el('fieldset', {}, el('label', {}, el('b', {}, q.t), el('textarea', { name: 'q' + k, value: r['q' + k] ?? '', maxLength: 2000 })))),
  el('fieldset', {}, el('label', {}, el('b', {}, 'Nome, profissão e registro, se quiser'), el('input', { type: 'text', name: 'quem', value: r.quem ?? '', maxLength: 200, autocomplete: 'off' }))),
  el('div', { className: 'pes' }, el('button', { type: 'button', className: 'acao', id: 'copiar' }, 'Copiar parecer'), el('button', { type: 'button', className: 'leve', id: 'baixar' }, 'Baixar parecer')), el('p', { className: 'mini', id: 'dito', role: 'status' }, 'O rascunho fica só neste aparelho.'));
ficha.addEventListener('input', () => { r = Object.fromEntries(new FormData(ficha)); try { localStorage.setItem(G, JSON.stringify(r)); } catch { /* sem armazenamento */ } });
ficha.addEventListener('submit', a => a.preventDefault());
const baixar = () => { const a = el('a', { href: URL.createObjectURL(new Blob([texto()], { type: 'text/plain;charset=utf-8' })), download: 'parecer-folego.txt' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); $('#dito').textContent = 'Parecer baixado neste aparelho.'; };
$('#baixar').onclick = baixar; $('#copiar').onclick = async () => { try { await navigator.clipboard.writeText(texto()); $('#dito').textContent = 'Parecer copiado. Agora é só colar na mensagem.'; } catch { baixar(); } };
abrir(0);
