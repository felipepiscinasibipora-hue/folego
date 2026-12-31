// O condutor da crise: decide a próxima coisa e diz uma frase por vez. Sem tela e sem dados guardados aqui: dá para testar sozinho.
// Regras: ação antes de pergunta; nunca uma lista; silêncio nunca vira caminhada; "não sei" conta como não andar; perto do fim, gente.

/** Ações que o condutor sabe conduzir e quanto cada uma dura, em segundos. */
export const DURA = { rajada: 60, segurar: 56, agua: 0, onda: 50, galhos: 0, respirar: 60, andar: 180 };
/** A ordem alterna o que se usa: olhos, músculos, boca, atenção ao corpo, raciocínio, ar. */
const CALMAS = ['rajada', 'segurar', 'agua', 'onda', 'galhos', 'respirar'];
/** As que já começam na mão, sem buscar nada: servem para abrir. */
const ABREM = ['rajada', 'segurar', 'onda', 'galhos'];
const pode = f => k => !(k === 'rajada' && f.semVoo) && !(k === 'segurar' && f.semForca);

/** f: { podeAndar, semForca, motivo, sabeEsforco, insulina, noite, semVoo, vezes, ultima, notas } */
export function comecar(f) {
  const v = { crise: true, no: 'entra', feitas: [], fortes: 0, trocas: 0 };
  if (f.insulina) { v.no = 'acucar'; return v; } // tremor pode ser açúcar baixo: vem antes de tudo
  return abrir(v, f);
}
function abrir(v, f) {
  v.no = 'entra';
  // no desespero, nada de pergunta: a primeira tela já é algo para fazer. O que mais ajudou esta pessoa vem primeiro; a cada três vezes, tenta-se outra coisa
  const boa = f.vezes % 3 && melhor(f); if (boa === 'andar') { v.andei = true; return v; } if (boa) return ir(v, boa);
  const l = ABREM.filter(pode(f)), i = (f.vezes ?? 0) % l.length; return ir(v, l[i] === f.ultima ? l[(i + 1) % l.length] : l[i]);
}
/** A ação que mais vezes deixou a pessoa seguir, com pelo menos três usos. Uma lembrança, não uma prova: a vontade também cai sozinha. */
export function melhor(f) { const l = Object.entries(f.notas ?? {}).filter(([k, [n, ok]]) => DURA[k] != null && n >= 3 && ok * 2 > n && pode(f)(k) && (k !== 'andar' || f.podeAndar)); return l.sort((a, b) => (b[1][1] + 1) / (b[1][0] + 2) - (a[1][1] + 1) / (a[1][0] + 2))[0]?.[0] ?? null; }
function ir(v, no) { if (DURA[no] != null && no !== v.no) v.feitas.push(no); v.no = no; return v; }
/** A primeira que ainda não foi usada; depois, a que foi usada há mais tempo. */
export function proxima(v, f) { const l = CALMAS.filter(pode(f)); return l.find(k => !v.feitas.includes(k)) ?? [...l].sort((a, b) => v.feitas.lastIndexOf(a) - v.feitas.lastIndexOf(b))[0]; }

/** Recebe a resposta da pessoa e leva ao próximo passo. Devolve o que o app precisa guardar, se houver. */
export function responder(v, r, f) {
  const convida = () => f.podeAndar && !v.andei && (v.andei = true), segue = () => { if (v.fortes >= 3) return ir(v, 'gente'); if (!v.longe && (v.piorou || v.fortes >= 2)) { v.longe = true; return ir(v, 'longe'); } ir(v, convida() ? 'entra' : proxima(v, f)); };
  if (r === 'mal') { v.sentiu = false; ir(v, 'mal'); return {}; }
  if (r === 'dirigindo') { ir(v, 'volante'); return {}; }
  if (r === 'baixou') { ir(v, 'fim'); return { fim: 'baixou' }; }
  if (r === 'outra') { if (++v.trocas % 3) ir(v, v.trocas === 2 && convida() ? 'entra' : proxima(v, f)); else { v.fortes = Math.max(2, v.fortes); ir(v, 'pergunta'); } return {}; }
  if (r === 'acabou') { ir(v, 'pergunta'); return {}; }
  switch (v.no) {
    case 'entra': if (r === 'sim') ir(v, f.podeAndar ? 'dor' : proxima(v, f)); else if (r === 'nao') ir(v, proxima(v, f)); return {};
    case 'volante': if (r === 'parei') { v.andei = true; ir(v, proxima(v, f)); } return {}; // na beira da estrada não se anda
    case 'dor': if (r === 'nao') ir(v, f.sabeEsforco ? 'andar' : 'corpo'); else { v.sentiu = true; ir(v, 'mal'); } return {};
    case 'acucar': if (r === 'nao') abrir(v, f); else ir(v, 'mal'); return {};
    case 'corpo': if (r === 'nao') { ir(v, 'andar'); return { esforco: true }; } ir(v, proxima(v, f)); return { esforco: false };
    case 'pergunta': v.fortes++; if (r === 'piorou') ir(v, 'checar'); else segue(); return { nota: r };
    case 'longe': ir(v, f.motivo ? 'motivo' : proxima(v, f)); return {};
    case 'motivo': ir(v, proxima(v, f)); return {};
    case 'checar': if (r === 'vontade') { v.piorou = true; segue(); } else ir(v, 'mal'); return {};
    case 'gente': v.fortes = 2; ir(v, proxima(v, f)); return {};
    case 'mal': v.andei = true; ir(v, proxima(v, f)); return {}; // "nada disso": volta ao que é calmo, nunca à caminhada
  }
  return {};
}

/** O que a voz diz depois da frase da tela, para quem não está lendo. */
export const PARE = 'Dor, falta de ar ou tontura: pare.';
export const cuidado = f => ['Na dúvida, ligue 192. Não dirija.', ...(f.insulina ? ['Confusão, desmaio ou dificuldade para engolir: nada pela boca. Ligue 192. Se estiver alerta e puder engolir, confira a glicemia e siga o plano da sua equipe para hipoglicemia.'] : [])];

/** O que aparece em cada passo: uma frase e as respostas. */
export function mostrar(v, f) {
  const N = {
    entra: { fala: melhor(f) === 'andar' || f.vezes >= 3 && f.ultima === 'andar' ? 'Da outra vez, andar ajudou. Consegue agora?' : 'Estou aqui. Consegue andar agora?', botoes: [['sim', 'Consigo'], ['nao', 'Fico aqui']] },
    volante: { fala: 'Largue o celular. Pare num lugar seguro.', botoes: [['parei', 'Já parei o carro']] },
    dor: { fala: 'Agora: dor no peito, falta de ar ou tontura?', botoes: [['nao', 'Não, nada disso'], ['sim', 'Sim ou não sei']] },
    acucar: { fala: 'Tremendo ou suando frio?', botoes: [['nao', 'Não'], ['sim', 'Sim ou não sei']] },
    corpo: { fala: 'Problema no coração, pressão descontrolada ou repouso médico?', botoes: [['nao', 'Não, nada disso'], ['sim', 'Sim ou não sei']] },
    andar: { botoes: [['baixou', 'Dá para seguir'], ['outra', 'Outra coisa']] },
    rajada: { botoes: [['baixou', 'Dá para seguir'], ['outra', 'Outra coisa']] },
    segurar: { fala: 'Segure a tela e feche a outra mão.', botoes: [['baixou', 'Dá para seguir'], ['outra', 'Outra coisa']] },
    onda: { fala: 'Onde a vontade aperta? Toque ali.', botoes: [['baixou', 'Dá para seguir'], ['outra', 'Outra coisa']] },
    agua: { fala: 'Pegue um copo de água.', botoes: [['baixou', 'Dá para seguir'], ['outra', 'Outra coisa']] },
    longe: { fala: 'O que você fuma está perto? Deixe longe de você.', botoes: [['feito', 'Deixei longe'], ['nao', 'Não está aqui']] },
    motivo: { fala: 'Leia em voz alta o que importa para você.', botoes: [['li', 'Já li']] },
    galhos: { fala: 'Toque nas peças e ligue os galhos.', botoes: [['baixou', 'Dá para seguir'], ['outra', 'Outra coisa']] },
    respirar: { fala: 'Puxe o ar.', botoes: [['baixou', 'Dá para seguir'], ['outra', 'Outra coisa']] },
    pergunta: { fala: 'E a vontade?', botoes: [['baixou', 'Dá para seguir'], ['igual', 'Igual'], ['piorou', 'Aumentou']] },
    checar: { fala: 'É vontade ou você está passando mal?', botoes: [['vontade', 'É vontade'], ['naosei', 'Passando mal ou não sei']] },
    gente: { fala: 'Não fique só com isso. Quem a gente chama?', botoes: [['continuar', 'Continuar aqui']] },
    mal: v.sentiu ? { fala: 'Pare e sente. Ainda sente isso?', botoes: [['nada', 'Não, passou']] } : { fala: 'Dor no peito, falta de ar, desmaio, confusão, tontura ou tremor forte?', botoes: [['nada', 'Nada disso']] },
    fim: { fala: '', botoes: [] },
  };
  return N[v.no];
}

/** O que se ouve durante cada exercício novo. */
export const APERTO = { firme: 'Firme. Sem prender o ar.', solte: 'Agora, solte tudo.', sinta: 'Sinta a mão descansar.', denovo: 'De novo. Feche a mão.' };
export const ONDA = [[0, 'Suba ou desça o dedo junto com a vontade.'], [13, 'Só observe. Não precisa brigar com ela.'], [32, 'Ela muda. Você continua aqui.']];
export const GOLE = ['Beba um gole, bem devagar.', 'Mais um gole, sem pressa.'];

const COISAS = ['três coisas verdes', 'uma coisa redonda', 'uma coisa azul', 'duas coisas de madeira', 'uma letra A', 'uma coisa mais velha que você', 'algo com cheiro bom', 'uma coisa feita de vidro', 'três coisas com quatro cantos', 'uma sombra', 'uma coisa amarela', 'algo que veio da natureza', 'uma coisa menor que o seu dedo', 'dois números', 'uma coisa macia', 'algo que alguém fez à mão', 'uma coisa vermelha', 'uma textura áspera', 'três tons de branco', 'uma coisa que brilha', 'algo que você nunca tinha reparado', 'uma linha torta', 'uma coisa listrada', 'algo bem pesado'];
/** Pedidos da caminhada, em ordem sorteada: só coisas paradas e próximas. */
export function pedidos(n, sorte = Math.random) { const l = COISAS.map((_, i) => i); const r = []; while (r.length < n && l.length) r.push(l.splice(Math.floor(sorte() * l.length), 1)[0]); return r; }
export const pedido = i => `Ache ${COISAS[i]}.`;

/** As falas de cada ação, em segundos. Com o uso, o app se cala: na 4ª vez só a instrução; na 11ª, quase nada. */
export function falas(no, f) {
  const n = f.vezes ?? 0;
  if (no === 'andar') return [[0, f.noite ? 'Acenda a luz. Vamos andar pela casa.' : 'Vem. Saia de perto do que dá vontade.'], ...(n < 10 ? [[10, 'Passo firme, que dê para conversar.']] : []), [16, 'Olho no caminho.'], [172, 'Pode ir parando.']];
  if (no === 'rajada') return [[0, 'Estou aqui. Leve a folha até as luzes.'], [10, 'A vontade pode ficar aí. Você não precisa obedecer.'], ...(n < 3 ? [[24, 'Solte o ar devagar, se quiser.'], [40, 'Só isso. Um pouco de cada vez.']] : [])];
  return [];
}
