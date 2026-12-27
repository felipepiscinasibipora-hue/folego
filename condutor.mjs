// O condutor da crise: decide a próxima coisa e diz uma frase por vez. Sem tela e sem dados guardados aqui: dá para testar sozinho.
// Regras: ação antes de pergunta; nunca uma lista; silêncio nunca vira caminhada; "não sei" conta como não andar; perto do fim, gente.

/** Ações que o condutor sabe conduzir e quanto cada uma dura, em segundos. */
export const DURA = { rajada: 60, galhos: 0, respirar: 60, andar: 180 };
const CALMAS = ['rajada', 'galhos', 'respirar'];

/** f: { podeAndar, sabeEsforco, insulina, noite, semVoo, vezes, ultima, pessoa } */
export function comecar(f) {
  const v = { crise: true, no: 'entra', feitas: [], fortes: 0, vez: f.vezes ?? 0 }, u = f.ultima;
  // quem já tem um caminho que terminou bem não responde de novo: a ação abre direto
  if (f.vezes >= 3 && u === 'andar' && f.podeAndar) return ir(v, 'dor', f);
  if (f.vezes >= 3 && CALMAS.includes(u) && !(u === 'rajada' && f.semVoo)) return ir(v, u, f);
  return f.podeAndar ? v : ir(v, proxima(v, f), f);
}
function ir(v, no) { if (DURA[no] != null && no !== v.no) v.feitas.push(no); v.no = no; return v; }
/** A primeira que ainda não foi usada; depois, a que foi usada há mais tempo. */
export function proxima(v, f) { const l = CALMAS.filter(k => !(k === 'rajada' && f.semVoo)); return l.find(k => !v.feitas.includes(k)) ?? [...l].sort((a, b) => v.feitas.lastIndexOf(a) - v.feitas.lastIndexOf(b))[0]; }

/** Recebe a resposta da pessoa e leva ao próximo passo. Devolve o que o app precisa guardar, se houver. */
export function responder(v, r, f) {
  const segue = () => { ir(v, v.fortes >= 3 ? 'gente' : proxima(v, f), f); };
  if (r === 'mal') { v.antesMal = v.no; ir(v, 'mal'); return {}; }
  if (r === 'dirigindo') { ir(v, 'volante'); return {}; }
  if (r === 'baixou') { ir(v, 'fim'); return { fim: 'baixou' }; }
  if (r === 'outra') { segue(); return {}; }
  if (r === 'acabou') { ir(v, 'pergunta'); return {}; }
  switch (v.no) {
    case 'entra': if (r === 'sim') ir(v, f.podeAndar ? 'dor' : proxima(v, f)); else if (r === 'nao') ir(v, proxima(v, f)); return {};
    case 'volante': if (r === 'parei') ir(v, f.podeAndar ? 'entra' : proxima(v, f)); return {};
    case 'dor': if (r === 'nao') ir(v, f.insulina ? 'acucar' : f.sabeEsforco ? 'andar' : 'corpo'); else ir(v, 'mal'); return {};
    case 'acucar': ir(v, r === 'medi' ? (f.sabeEsforco ? 'andar' : 'corpo') : proxima(v, f)); return {};
    case 'corpo': if (r === 'nao') { ir(v, 'andar'); return { esforco: true }; } v.sentado = true; ir(v, proxima(v, f)); return { esforco: false };
    case 'pergunta': v.fortes++; if (r === 'piorou') ir(v, 'checar'); else segue(); return { nota: r };
    case 'checar': if (r === 'vontade') segue(); else { v.antesMal = 'checar'; ir(v, 'mal'); } return {};
    case 'gente': v.fortes = 2; ir(v, proxima(v, f)); return {};
    case 'mal': v.quieto = true; ir(v, proxima(v, f)); return {}; // "nada disso": volta ao que é calmo, nunca à caminhada
  }
  return {};
}

/** O que aparece em cada passo: uma frase e as respostas. */
export function mostrar(v, f) {
  const N = {
    entra: { fala: 'Estou aqui. Consegue andar agora?', botoes: [['sim', 'Consigo'], ['nao', 'Fico aqui']] },
    volante: { fala: 'Largue o celular. Pare num lugar seguro.', botoes: [['parei', 'Já parei o carro']] },
    dor: { fala: v.feitas.length || v.vez < 3 ? 'Agora: dor no peito, falta de ar ou tontura?' : 'Vamos andar de novo? Alguma dor no peito, falta de ar ou tontura?', botoes: [['nao', 'Não'], ['sim', 'Sim ou não sei']] },
    acucar: { fala: 'Tremendo ou suando frio? Meça o açúcar primeiro.', botoes: [['medi', 'Medi, está bem'], ['medir', 'Vou medir']] },
    corpo: { fala: 'Problema no coração, pressão descontrolada ou repouso médico?', botoes: [['nao', 'Não'], ['sim', 'Sim ou não sei']] },
    andar: { botoes: [['baixou', 'Já baixou'], ['outra', 'Outra coisa']] },
    rajada: { botoes: [['baixou', 'Já baixou'], ['outra', 'Outra coisa']] },
    galhos: { fala: 'Gire até ligar tudo.', botoes: [['baixou', 'Já baixou'], ['outra', 'Outra coisa']] },
    respirar: { fala: 'Puxe o ar.', botoes: [['baixou', 'Já baixou'], ['outra', 'Outra coisa']] },
    pergunta: { fala: 'E a vontade?', botoes: [['baixou', 'Baixou'], ['igual', 'Igual'], ['piorou', 'Piorou']] },
    checar: { fala: 'É vontade ou você está passando mal?', botoes: [['vontade', 'É vontade'], ['naosei', 'Passando mal ou não sei']] },
    gente: { fala: 'Não fique só com isso. Quem a gente chama?', botoes: [['continuar', 'Continuar aqui']] },
    mal: { fala: 'Dor no peito, falta de ar, suor frio, desmaio ou confusão?', botoes: [['nada', 'Nada disso']] },
    fim: { fala: '', botoes: [] },
  };
  return N[v.no];
}

const COISAS = ['três coisas verdes', 'uma coisa redonda', 'uma coisa azul', 'duas coisas de madeira', 'uma letra A', 'uma coisa mais velha que você', 'algo com cheiro bom', 'uma coisa feita de vidro', 'três coisas com quatro cantos', 'uma sombra', 'uma coisa amarela', 'algo que veio da natureza', 'uma coisa menor que o seu dedo', 'dois números', 'uma coisa macia', 'algo que alguém fez à mão', 'uma coisa vermelha', 'uma textura áspera', 'três tons de branco', 'uma coisa que brilha', 'algo que você nunca tinha reparado', 'uma linha torta', 'uma coisa listrada', 'algo bem pesado'];
/** Pedidos da caminhada: só coisas paradas e próximas, sem repetir as da última vez. */
export function pedidos(n, usados = [], sorte = Math.random) { const l = COISAS.map((_, i) => i).filter(i => !usados.includes(i)); const r = []; while (r.length < n && l.length) r.push(l.splice(Math.floor(sorte() * l.length), 1)[0]); return r; }
export const pedido = i => `Ache ${COISAS[i]}.`;

/** As falas de cada ação, em segundos. Com o uso, o app se cala: na 4ª vez só a instrução; na 11ª, quase nada. */
export function falas(no, f, lista = []) {
  const n = f.vezes ?? 0;
  if (no === 'andar') return [[0, f.noite ? 'Acenda a luz. Vamos andar pela casa.' : 'Vem. Saia de perto do que dá vontade.'], ...(n < 10 ? [[8, 'Passo firme, que dê para conversar.']] : []), [16, 'Celular baixo. Olho no caminho.'], ...lista.map((q, i) => [28 + i * 25, pedido(q)]), [172, 'Pode ir parando.']];
  if (no === 'rajada') return [[0, 'Leve a folha até as luzes.'], ...(n < 3 ? [[24, 'Solte o ar devagar, se quiser.'], [40, 'Só isso. Um pouco de cada vez.']] : [])];
  return [];
}
