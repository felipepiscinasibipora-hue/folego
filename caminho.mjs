// O caminho: em que ordem o app conduz a pessoa, o que cada parada entrega e qual é a de agora. Método: docs/programas/01b-cigarro-experiencia.md
import { PASSOS_TRAVESSIA } from './conteudo.mjs';
import { e, dia, fase } from './estado.mjs';

/** nome: o que a pessoa lê no caminho. promessa: o que ela leva. ganho: o que o fechamento reconhece. guarda: recurso que passa a conhecer na mochila. */
const P = (id, nome, min, ic, promessa, ganho, guarda) => ({ id, nome, min, ic, promessa, ganho, guarda });
export const PARADAS = {
  m1: P('m1', 'A vontade passa', 4, 'rajada', 'Você treina, com calma, o que fazer quando a vontade apertar.', 'Você já sabe o que fazer quando a vontade vier.', 'rajada'),
  m2: P('m2', 'O que puxa o cigarro', 2, 'marcar', 'Você descobre os quatro tipos de vontade e o que ajuda em cada um.', 'Agora você sabe reconhecer o que puxa.', 'marcar'),
  m3: P('m3', 'O seu mapa', 3, 'mapa', 'Suas marcas viram um desenho e mostram onde está o momento mais difícil.', 'Você achou seu momento mais difícil e já tem uma saída para ele.', 'mapa'),
  cuidado: P('cuidado', 'Sua segurança', 1, 'cuidado', 'Três perguntas rápidas. Alguns remédios mudam de força quando a pessoa para de fumar.', 'Reveja as respostas se algo mudar.', 'cuidado'),
  data: P('data', 'O seu dia', 1, 'dia', 'Você escolhe o dia de parar e como chegar até ele.', 'Seu dia está marcado.', 'dia'),
  planos: P('planos', 'Três saídas prontas', 3, 'saidas', 'Você decide hoje o que fazer nos três momentos mais difíceis.', 'Na hora difícil, você já sabe por onde sair.', 'saidas'),
  pessoa: P('pessoa', 'Alguém por perto', 1, 'pessoa', 'Você escolhe uma pessoa para ligar na hora do aperto.', 'Você não está só nisso.', 'pessoa'),
  ubs: P('ubs', 'O tratamento gratuito', 3, 'ubs', 'Você sai com um cartão pronto para levar ao posto de saúde.', 'Seu cartão está pronto. Leve à UBS.', 'ubs'),
  alarmes: P('alarmes', 'Lembrete opcional', 1, 'alarmes', 'Decida se quer um lembrete para um momento difícil.', 'Você pode rever essa escolha.', null),
  casa: P('casa', 'A véspera', 2, 'casa', 'Você tira do caminho o que facilita voltar a fumar.', 'O caminho está limpo para amanhã.', null),
};
const IC = { treino: 'rajada', socorro: 'rajada', planos: 'saidas', progresso: 'travessia', motivos: 'motivos', tratamento: 'ubs', deslize: 'saidas' };
for (const [d, s] of PASSOS_TRAVESSIA) PARADAS[s.id] = { ...P(s.id, s.titulo, s.ir.startsWith('pratica') ? 3 : 2, s.ir.startsWith('pratica/') ? s.ir.slice(8) : IC[s.ir] ?? 'travessia', s.texto, null, s.ir.startsWith('pratica/') ? s.ir.slice(8) : null), dia: d, passo: s };
/** Quem tem problema no coração não recebe caminhada: a prática vira respiração. */
for (const p of Object.values(PARADAS)) if (p.guarda === 'andar') { const peito = () => (e.sentado || e.situacoes.includes('coracao') || e.anda === false); Object.defineProperties(p, { ic: { get: () => peito() ? 'respirar' : 'andar' }, guarda: { get: () => peito() ? 'respirar' : 'andar' } }); }
export const CONHECER = ['m1', 'm2', 'm3'], PREPARAR = ['cuidado', 'data', 'ubs', 'planos', 'pessoa', 'alarmes', 'casa'];

export const feita = id => id === 'cuidado' ? e.cuidado : id === 'data' ? !!e.data : !!e.feitos[id] || (id === 'planos' && e.planos.length >= 3) || (id === 'pessoa' && !!e.pessoa);
const hojeFez = () => Object.entries(e.feitos).some(([k, v]) => PARADAS[k] && v === dia());
/** Dias que faltam para uma parada chegar. 0: já pode. */
export function falta(id) { const a = fase(); if (a.f === 'mapa') return PARADAS[id].dia != null || id === 'casa' ? 999 : Math.max(0, ({ m2: 1, m3: 2 }[id] ?? 0) - a.n); if (id === 'casa') return a.f === 'preparo' ? Math.max(0, a.n - 1) : 0; const p = PARADAS[id]; return p.dia == null ? 0 : a.f === 'travessia' ? Math.max(0, p.dia - a.n) : p.dia + a.n; }

/** A parada de agora. `ja`: hoje a pessoa já fez a parte dela, e a próxima pode esperar. */
export function agora() {
  const a = fase(); if (a.f === 'novo') return { id: 'chegada', ja: false };
  if (a.f === 'mapa') { const ordem = e.quer === false && !e.cuidado ? CONHECER : [...CONHECER, 'cuidado', 'data'], id = ordem.find(x => !feita(x)) ?? null; return { id, ja: !id || falta(id) > 0 || (!id.startsWith('m') && hojeFez() && !e.feitos.cuidado) }; }
  if (a.f === 'preparo') { const l = PREPARAR.filter(x => !feita(x)), id = l.find(x => falta(x) === 0) ?? null, sobra = l.filter(x => x !== 'casa').length; return { id, ja: !id || (id !== 'cuidado' && hojeFez() && sobra <= a.n - 1), espera: l[0] ?? null }; }
  if (!e.cuidado) return { id: 'cuidado', ja: false };
  const s = PASSOS_TRAVESSIA.filter(([d]) => d <= a.n).at(-1)[1].id, prox = PASSOS_TRAVESSIA.find(([d]) => d > a.n)?.[1].id ?? null; if (!e.feitos[s]) return { id: s, ja: false };
  return { id: prox, ja: true, extra: ['ubs', 'planos', 'pessoa'].find(x => !feita(x)) ?? null };
}
/** O desenho do caminho: [grupo, paradas]. Na travessia mostra o trecho em volta da pessoa e os marcos adiante. */
export function trecho() {
  const a = fase(); if (a.f !== 'travessia') return [['Conhecer', CONHECER], ['Preparar', PREPARAR], ['Atravessar', ['t0', 't7', 't30', 't90']]];
  const t = PASSOS_TRAVESSIA.map(x => x[1].id), i = PASSOS_TRAVESSIA.filter(([d]) => d <= a.n).length - 1, marcos = ['t7', 't30', 't90'].filter(x => t.indexOf(x) > i + 3); return [['Atravessar', [...t.slice(Math.max(0, i - 2), i + 4), ...marcos]]];
}
export const feitas = () => Object.keys(PARADAS).filter(id => (e.inicio || id === 'm1') && feita(id)).length;
/** Horários em que a pessoa mais marca cigarro, para sugerir os alarmes. */
export function horasFortes() { const c = {}; for (const m of e.marcas) { const h = new Date(m.t).getHours(); c[h] = (c[h] ?? 0) + 1; } const l = Object.entries(c).sort((x, y) => y[1] - x[1]).map(x => +x[0]), r = []; for (const h of [...l, 8, 13, 19]) if (r.length < 3 && r.every(x => Math.abs(x - h) >= 3)) r.push(h); return r.sort((x, y) => x - y); }
