// O condutor da crise: decide a próxima coisa e diz uma frase por vez. Sem tela e sem dados guardados aqui: dá para testar sozinho.
// Regras: ação antes de pergunta; nunca uma lista; silêncio nunca vira caminhada; "não sei" conta como não andar; perto do fim, gente.

/** Ações que o condutor sabe conduzir e quanto cada uma dura, em segundos. */
export const DURA = { rajada: 60, segurar: 56, agua: 0, onda: 50, galhos: 0, respirar: 60, andar: 180 };
/** A ordem alterna o que se usa: olhos, músculos, boca, atenção ao corpo, raciocínio, ar. */
const CALMAS = ['rajada', 'onda', 'respirar', 'galhos', 'agua', 'segurar'];
/** As que já começam na mão, sem buscar nada: servem para abrir. */
export const ABREM = ['onda', 'rajada', 'respirar', 'galhos'];
const pode = f => k => !(k === 'rajada' && f.semVoo) && !(k === 'segurar' && f.semForca) && !(k === 'andar' && !f.podeAndar);

export function comecar(f) {
  const v = { crise: true, no: 'entra', feitas: [], fortes: 0, trocas: 0 };
  if (f.insulina) { v.no = 'acucar'; return v; }
  return abrir(v, f);
}
const periodo = t => Math.floor(new Date(t).getHours() / 6);
// Só compara declarações explícitas sobre uma única prática. A nota é
// uma preferência suavizada, não uma probabilidade clínica.
export function sugestao(f, agora = Date.now()) {
  const candidatas = ABREM.filter(pode(f));
  if (candidatas.includes(f.fixa)) return { k: f.fixa, motivo: 'escolha' };
  const recentes = f.aprender ? (f.historico ?? []).filter(o =>
    !o.tr && !o.mista && o.t <= agora && o.t > Math.max(f.desde ?? 0, agora - 90 * 864e5)
    && ['aliviou','igual','piorou'].includes(o.relato) && candidatas.includes(o.p)
  ).slice(-30) : [];
  const lista = candidatas.map(k => {
    const geral = recentes.filter(o => o.p === k);
    const gatilho = o => f.gatilho && o.gatilho === f.gatilho;
    const proximaNota = o => Number.isFinite(f.intensidade) && Number.isFinite(o.a) &&
      o.durante && Math.abs(o.a - f.intensidade) <= 2;
    const grupos = [
      ['situação e intensidade parecidas', geral.filter(o => gatilho(o) && proximaNota(o))],
      ['mesma situação', geral.filter(gatilho)],
      ['intensidade parecida', geral.filter(proximaNota)],
      ['mesmo período do dia', geral.filter(o => periodo(o.t) === periodo(agora))]
    ];
    const [recorte,l] = grupos.find(([,grupo]) => grupo.length >= 3) ?? ['',geral];
    const horario = recorte === 'mesmo período do dia';
    const n = l.length, ok = l.filter(o => o.relato === 'aliviou').length;
    const evitar = recentes.filter(o => o.p === k).at(-1)?.relato === 'piorou' || n >= 3 && ok * 2 <= n;
    return { k, n, ok, horario, recorte, evitar, valor: (ok + 1) / (n + 2), motivo: 'relatos' };
  });
  const melhor = lista.filter(x => !x.evitar && x.n >= 3 && x.valor > .5)
    .sort((a,b) => b.valor - a.valor)[0];
  if (melhor) return melhor;
  const opcoes = lista.filter(x => !x.evitar);
  if (!opcoes.length) return {k:'agua',motivo:'alternativa'};
  const i = (f.vezes ?? 0) % opcoes.length;
  return { k: opcoes[i].k, motivo: 'alternar' };
}
function abrir(v, f) { return ir(v, sugestao(f).k); }
function ir(v, no) { if (DURA[no] != null && no !== v.no) v.feitas.push(no); v.no = no; return v; }
/** A primeira que ainda não foi usada; depois, a que foi usada há mais tempo. */
export function proxima(v, f) {
  const l = CALMAS.filter(pode(f));
  if (f.aprender && (f.gatilho || f.intensidade != null)) {
    const s = sugestao({ ...f, fixa:null, historico:f.historico?.filter(o => !v.feitas.includes(o.p)) });
    if (s.motivo === 'relatos' && !v.feitas.includes(s.k)) return s.k;
  }
  return l.find(k => !v.feitas.includes(k)) ?? [...l].sort((a,b) => v.feitas.lastIndexOf(a) - v.feitas.lastIndexOf(b))[0];
}

/** Recebe a resposta da pessoa e leva ao próximo passo. Devolve o que o app precisa guardar, se houver. */
export function responder(v, r, f) {
  const convida = () => f.podeAndar && !v.andei && (v.andei = true), segue = () => { if (v.fortes >= 3) return ir(v, 'gente'); if (!v.longe && (v.piorou || v.fortes >= 2)) { v.longe = true; return ir(v, 'longe'); } ir(v, convida() ? 'entra' : proxima(v, f)); };
  if (r === 'forca' && f.motivo && Object.hasOwn(DURA,v.no)) { ir(v,'motivo'); return {}; }
  if (r === 'mal') { v.sentiu = false; ir(v, 'mal'); return {}; }
  if (r === 'dirigindo') { ir(v, 'volante'); return {}; }
  if (r === 'baixou') { ir(v, 'fim'); return { fim: 'baixou' }; }
  if (r === 'outra') { if (++v.trocas % 3) ir(v, v.trocas === 2 && convida() ? 'entra' : proxima(v, f)); else { v.fortes = Math.max(2, v.fortes); ir(v, 'pergunta'); } return {}; }
  if (r === 'acabou') { ir(v, 'pergunta'); return {}; }
  switch (v.no) {
    case 'entra': if (r === 'sim') ir(v, f.podeAndar ? 'dor' : proxima(v, f)); else if (r === 'nao') ir(v, proxima(v, f)); return {};
    case 'volante': if (r === 'parei') { v.andei = true; ir(v, proxima(v, f)); } return {}; // na beira da estrada não se anda
    case 'dor': if (r === 'nao') ir(v, f.podeAndar ? 'corpo' : proxima(v, f)); else { v.sentiu = true; ir(v, 'mal'); } return {};
    case 'acucar': if (r === 'nao') abrir(v, f); else ir(v, 'mal'); return {};
    case 'corpo': if (r === 'nao' && f.podeAndar) { ir(v, 'andar'); return { esforco: true }; } ir(v, proxima(v, f)); return { esforco: false };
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
    entra: { fala: 'Em lugar seguro, quer caminhar um pouco?', botoes: [['sim', 'Consigo'], ['nao', 'Fico aqui']] },
    volante: { fala: 'Guarde o celular. Só volte depois de parar em segurança.', botoes: [['parei', 'Já parei o carro']] },
    dor: { fala: 'Agora: dor no peito, falta de ar ou tontura?', botoes: [['nao', 'Não, nada disso'], ['sim', 'Sim ou não sei']] },
    acucar: { fala: 'Tremendo ou suando frio?', botoes: [['nao', 'Não'], ['sim', 'Sim ou não sei']] },
    corpo: { fala: 'Problema no coração, pressão descontrolada ou repouso médico?', botoes: [['nao', 'Não, nada disso'], ['sim', 'Sim ou não sei']] },
    andar: { botoes: [['baixou', 'Dá para seguir'], ['outra', 'Outra coisa']] },
    rajada: { botoes: [['baixou', 'Dá para seguir'], ['outra', 'Outra coisa']] },
    segurar: { fala: 'Feche a mão de leve, sem prender o ar.', botoes: [['baixou', 'Dá para seguir'], ['outra', 'Outra coisa']] },
    onda: { fala: 'Se quiser, toque onde percebe a vontade.', botoes: [['baixou', 'Dá para seguir'], ['outra', 'Outra coisa']] },
    agua: { fala: 'Pegue um copo de água.', botoes: [['baixou', 'Dá para seguir'], ['outra', 'Outra coisa']] },
    longe: { fala: 'Se puder, deixe o produto longe de você.', botoes: [['feito', 'Deixei longe'], ['nao', 'Não está aqui']] },
    motivo: { fala: 'Lembre do que importa para você.', botoes: [['li', 'Outra prática'], ['baixou', 'Dá para seguir']] },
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
export const APERTO = { firme: 'De leve. Respire normalmente.', solte: 'Agora, solte tudo.', sinta: 'Sinta a mão descansar.', denovo: 'De novo. Feche a mão.' };
export const ONDA = [[0, 'Suba ou desça o dedo junto com a vontade.'], [13, 'Só observe. Não precisa brigar com ela.'], [32, 'Perceba como você se sente agora.']];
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
