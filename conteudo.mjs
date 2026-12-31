// Tudo o que a pessoa lê. Regras: frase curta, sem culpa, sem promessa, sem rótulo. Base: docs/programas/00-decisao.md e 01-cigarro.md.

export const MOTIVOS = {
  corpo: { nome: 'O corpo pediu', pista: 'Ao acordar ou depois de horas sem fumar', curto: 'corpo', titulo: 'Foi o corpo pedindo.', explica: 'Já fazia tempo desde o último, e o corpo sente falta da nicotina.' },
  habito: { nome: 'Foi automático', pista: 'Café, comida, volante, mãos vazias', curto: 'hábito', titulo: 'Foi o hábito.', explica: 'A mão foi sozinha. Esse momento e o cigarro andaram juntos por muito tempo.' },
  gente: { nome: 'Tinha gente fumando', pista: 'Amigos, bar, pausa do trabalho', curto: 'companhia', titulo: 'Foi a companhia.', explica: 'Ver alguém fumar chama. Dá para ficar perto das pessoas sem acompanhar.' },
  fuga: { nome: 'Foi para aliviar', pista: 'Raiva, ansiedade, tristeza, tédio', curto: 'alívio', titulo: 'Foi um jeito de aliviar.', explica: 'Um sentimento apertou, e o cigarro entrou no lugar de outra coisa.' },
};

/** Situações do dia. As opções de plano já vêm prontas: escolher é mais fácil do que inventar. */
export const MOMENTOS = {
  acordar: { nome: 'ao acordar', se: 'eu acordar', entao: ['bebo água e vou direto para o banho', 'abro a janela e saio do quarto antes de qualquer coisa'] },
  cafe: { nome: 'com o café', se: 'eu tomar café', entao: ['tomo em outro lugar, com a outra mão ocupada', 'levanto assim que a xícara acabar'] },
  comer: { nome: 'depois de comer', se: 'eu terminar de comer', entao: ['escovo os dentes na hora', 'levanto e lavo a louça'] },
  volante: { nome: 'no volante', se: 'eu entrar no carro', entao: ['ponho uma música e mantenho o carro sem cigarro', 'levo água e bala no lugar do maço'] },
  pausa: { nome: 'na pausa do trabalho', se: 'chegar a pausa', entao: ['ando 3 minutos com alguém que não fuma', 'faço a pausa longe de onde se fuma'] },
  amigos: { nome: 'com quem fuma', se: 'alguém fumar perto de mim', entao: ['digo “hoje não” e fico do lado de quem não fuma', 'vou buscar uma água e volto depois'] },
  bebida: { nome: 'com bebida alcoólica', se: 'aparecer um convite para beber', entao: ['escolho um lugar onde não se fuma', 'combino a hora de ir embora antes de sair de casa'], alcool: true },
  nervoso: { nome: 'quando fico nervoso', se: 'eu ficar nervoso', entao: ['atravesso a rajada antes de decidir qualquer coisa', 'saio de perto e solto o ar devagar por 2 minutos'] },
  tedio: { nome: 'sem nada para fazer', se: 'bater o tédio', entao: ['abro os galhos por 2 minutos', 'ligo para alguém ou arrumo uma gaveta'] },
};

export const FALAS_RAJADA = [
  [0, 'Deslize o dedo pela tela. A folha acompanha você.'],
  [9, 'Leve a folha até as luzes. Não tem como errar.'],
  [18, 'Continue acompanhando a folha. Sem pressa.'],
  [26, 'Perceba como você se sente agora. Sem precisar mudar nada.'],
  [38, 'O que você sente não precisa decidir o que você faz.'],
  [50, 'Respire naturalmente. Continue acompanhando a folha.'],
  [64, 'Se estiver confortável, relaxe os ombros.'],
  [74, 'Solte o ar devagar. Sem forçar.'],
  [88, 'O vento muda. Continue no seu ritmo.'],
  [102, 'Perceba como você se sente agora.'],
  [118, 'Você não precisa decidir nada neste momento.'],
  [130, 'O vento está ficando mais tranquilo.'],
  [144, 'Cada sensação tem seu próprio tempo.'],
  [162, 'Você dedicou este momento a cuidar de si.'],
];
export const RAJADA_MOUSE = 'A folha acompanha você.';
// O treino curto usa o começo do roteiro, sem acelerar a voz.
// No modo estático, evitamos instruções que dependem de ver a folha em movimento.
export function roteiroRajada(dura, estatica = false, mouse = false) {
  const falas = FALAS_RAJADA.filter(([t]) => (dura === 180 || t <= 45) &&
    !(estatica && [9,18,50].includes(t)));
  if (estatica) falas[0] = [0, 'Acompanhe com calma. Aqui a mata fica parada e as frases conduzem.'];
  else if (mouse) falas[0] = [0, RAJADA_MOUSE];
  return falas;
}

export const PRATICAS = {
  rajada: { nome: 'Atravessar a rajada', tempo: '3 minutos', texto: 'Leve uma folha pelo vento com o dedo. Ele sobe, chega no alto e desce, como a vontade.' },
  segurar: { nome: 'Apertar e soltar', tempo: '1 minuto', texto: 'Feche a mão de leve e solte. Dá trabalho ao corpo enquanto a vontade muda.' },
  onda: { nome: 'Acompanhar a vontade', tempo: '1 minuto', texto: 'Veja onde ela aperta no corpo e siga com o dedo, sem brigar.' },
  agua: { nome: 'Um copo de água', tempo: '1 minuto', texto: 'Cinco goles devagar. Ocupa a boca e as mãos.' },
  respirar: { nome: 'Soltar o ar', tempo: '2 minutos', texto: 'Respiração lenta, com a saída do ar mais comprida.' },
  andar: { nome: 'Andar agora', tempo: '3 minutos', texto: 'Um corpo em movimento costuma sentir menos vontade na hora.' },
  galhos: { nome: 'Ligar os galhos', tempo: '2 minutos', texto: 'Gire as peças e abra um caminho na mata. Ocupa os olhos e as mãos.' },
  lugar: { nome: 'Quebrar a sequência', tempo: '1 minuto', texto: 'Mude de lugar e de gesto. O hábito perde o trilho.' },
  frase: { nome: 'Uma frase pronta', tempo: '1 minuto', texto: 'Para recusar sem dar explicação.' },
  emocao: { nome: 'Dar nome ao que sinto', tempo: '2 minutos', texto: 'Às vezes o cigarro entra no lugar de outra coisa.' },
  pensamento: { nome: 'Olhar o pensamento', tempo: '1 minuto', texto: '“Só um não faz mal.” É um pensamento, não uma ordem.' },
};
export const SUGESTAO = {
  forte: ['onda', 'rajada', 'respirar'], corpo: ['segurar', 'rajada', 'andar'], habito: ['agua', 'lugar', 'galhos'], gente: ['frase', 'lugar', 'rajada'],
  fuga: ['emocao', 'respirar', 'andar'], nada: ['rajada', 'andar', 'galhos'],
};

export const PENSAMENTOS = [
  ['Só um não faz mal', 'Um costuma chamar o próximo. O que você quer agora é este cigarro ou que a vontade passe? Ela pode passar sem ele.', 'Não preciso decidir a vida inteira. Só os próximos minutos.'],
  ['Preciso fumar para me acalmar', 'Parte dessa calma pode ser só o fim da falta de nicotina. É uma hipótese: observe se acontece com você.', 'Estou com um problema. Fumando, eu teria o problema e o cigarro.'],
  ['Eu mereço um', 'Você merece um descanso, sim. Qual seria bom de verdade agora?', 'Mereço uma pausa. A pausa não precisa de cigarro.'],
  ['Já estraguei tudo', 'Um cigarro não apaga o que você já fez. A próxima escolha ainda é sua.', 'Posso retomar agora, sem esperar segunda-feira.'],
  ['Nunca consegui parar', 'Muita gente tenta várias vezes antes de parar. As tentativas mostram onde o caminho aperta. Desta vez, o tratamento gratuito pode ir junto.', 'Posso pensar no que aprendi e pedir apoio.'],
  ['Vou engordar', 'Pode acontecer, e varia de pessoa para pessoa. Dá para cuidar disso com calma, com ajuda da UBS.', 'Uma coisa de cada vez. Primeiro, o cigarro.'],
];

export const EMOCOES = [
  ['raiva', 'Se quiser, reconheça a raiva antes de escolher o que fazer.', 'Afaste-se por alguns minutos antes de responder a alguém.'],
  ['ansiedade', 'Perceba o que está à sua volta.', 'Sinta os pés no chão. Diga em voz baixa três coisas que você está vendo.'],
  ['tristeza', 'Gostaria de conversar com alguém?', 'Mande uma mensagem simples para alguém: “Hoje está difícil. Pode falar?”'],
  ['tédio', 'Que atividade breve faria sentido agora?', 'Escolha uma coisa de cinco minutos e comece pela parte mais fácil.'],
  ['cansaço', 'O cansaço pode se confundir com vontade de fumar.', 'Se puder, faça uma pausa em um lugar seguro.'],
  ['solidão', 'Sentir falta de gente é humano.', 'Vá para perto de pessoas ou ligue para alguém, nem que seja por dois minutos.'],
];

export const FRASES = ['Hoje não, obrigado.', 'Estou sem fumar. Me ajuda não oferecendo?', 'Vou pegar uma água e já volto.', 'Não estou podendo. Fico aqui com vocês mesmo assim.'];
export const GESTOS = ['Levante de onde está', 'Vá para outro cômodo ou para fora da roda', 'Beba água, aos poucos', 'Lave o rosto ou escove os dentes', 'Ponha algo nas mãos'];
export const RAZOES = ['Minha saúde', 'Meus filhos ou minha família', 'O dinheiro', 'Respirar melhor', 'Não depender disso', 'O cheiro'];

/** Remédios cujo nível no corpo pode mudar quando a fumaça para. Fontes: MHRA e SPS, do governo e do sistema de saúde britânicos. `ja` é o texto para quem já parou. Insulina: orientação de cautela, a confirmar na revisão médica. */
export const REMEDIOS = {
  clozapina: { nome: 'Clozapina', trava: true, texto: 'Parar ou diminuir o cigarro pode fazer a clozapina subir no sangue e fazer mal. A dose pode precisar mudar. Fale com quem receitou antes de mudar quanto você fuma.', ja: 'Sem o cigarro, a clozapina pode subir no sangue e fazer mal. Fale ainda hoje com quem receitou. Se não conseguir, procure uma UPA.' },
  olanzapina: { nome: 'Olanzapina', texto: 'Ao parar de fumar, a olanzapina pode subir no sangue. Fale com quem receitou antes do dia.', ja: 'Sem o cigarro, a olanzapina pode subir no sangue. Fale ainda hoje com quem receitou. Se não conseguir, procure uma UPA.' },
  teofilina: { nome: 'Teofilina ou aminofilina', texto: 'Parar ou diminuir o cigarro pode fazer a teofilina subir no sangue. Fale com quem receitou antes do dia.', ja: 'Sem o cigarro, a teofilina pode subir no sangue. Fale ainda hoje com quem receitou. Se não conseguir, procure uma UPA.' },
  varfarina: { nome: 'Varfarina (Marevan, Coumadin)', texto: 'Ao parar de fumar, o efeito da varfarina pode aumentar. Avise quem acompanha seu exame de coagulação antes do dia.', ja: 'Sem o cigarro, o efeito da varfarina pode aumentar. Avise ainda hoje quem acompanha seu exame de coagulação. Se não conseguir, procure uma UPA.' },
  insulina: { nome: 'Insulina', texto: 'Parar de fumar pode mudar o açúcar no sangue. Combine com sua equipe de saúde como medir nos primeiros dias. Tremor, suor frio ou fome forte podem ser açúcar baixo: meça e não espere.' },
  outros: { nome: 'Haloperidol, clorpromazina, fluvoxamina, metadona, erlotinibe ou pirfenidona', texto: 'Parar de fumar pode mudar a força deste remédio. Fale com quem receitou antes do dia.', ja: 'Sem o cigarro, a força deste remédio pode mudar. Fale ainda hoje com quem receitou. Se não conseguir, procure uma UPA.' },
  naosei: { nome: 'Tomo outro remédio e não sei se muda', texto: 'Leve as caixas à UBS ou à farmácia e pergunte: “parar de fumar muda a dose deste remédio?”' },
};
export const SITUACOES = {
  gravidez: { nome: 'Gravidez ou amamentação', texto: 'Parar é bom para você e para o bebê. Quanto antes, melhor: não precisa esperar um dia marcado. Conte no pré-natal ou na UBS e não use adesivo, goma ou remédio sem orientação.' },
  coracao: { nome: 'Infarto, angina ou arritmia', texto: 'Parar ajuda o coração. Fale com seu médico antes de usar remédio para parar e antes de fazer exercício.' },
  epilepsia: { nome: 'Epilepsia ou convulsão', texto: 'Conte isso na UBS. Um dos remédios usados para parar de fumar não serve para quem tem convulsão.' },
  mental: { nome: 'Tratamento de depressão, ansiedade ou outro', texto: 'Continue o tratamento. Conte a quem cuida de você que vai parar de fumar, para acompanharem juntos o seu humor.', ja: 'Continue o tratamento. Conte a quem cuida de você que parou de fumar, para acompanharem juntos o seu humor.' },
  alcool: { nome: 'Bebo muito, quase todo dia', texto: 'Não corte o álcool de repente por conta própria: para quem bebe muito, isso pode causar convulsão. Procure um CAPS AD ou uma UBS para cuidar dos dois.' },
  menor: { nome: 'Tenho menos de 18 anos', texto: 'Este programa foi feito para adultos. Você também tem direito a ajuda gratuita: fale com um adulto de confiança e procure a UBS ou ligue 136.' },
};
export const AVISO_ALCOOL = 'Se você bebe muito quase todo dia, não corte o álcool de repente. Isso pode causar convulsão. Procure um CAPS AD ou uma UBS.';

const p = (id, titulo, texto, botao, ir) => ({ id, titulo, texto, botao, ir });
export const DESLIZE = ['Apague e jogue o resto fora.', 'Beba água e saia de onde está.', 'Toque em “Fumei”, no início. Seus dias continuam contando.', 'Atravesse a próxima vontade. Ela é a que importa.'];
/** [dia, passo]. Vale o último passo cujo dia já chegou. Maior intensidade nos primeiros oito dias, quando a recaída é mais comum. */
export const PASSOS_TRAVESSIA = [
  [0, p('t0', 'Hoje é o dia', 'Pense só na próxima hora. Tenha água por perto. Quando a vontade vier, abra a rajada antes de decidir qualquer coisa.', 'Estou com vontade agora', 'socorro')],
  [1, p('t1', 'O corpo está se ajustando', 'Irritação, fome, sono ruim e cabeça lenta são comuns nos primeiros dias e costumam diminuir. Se algo preocupar, procure a UBS.', 'Soltar o ar', 'pratica/respirar')],
  [2, p('t2', 'Mude a cena de sempre', 'Café e fim de refeição puxam cigarro porque andaram juntos por muito tempo. Hoje, mude o lugar ou a ordem.', 'Rever meu plano', 'planos')],
  [3, p('t3', 'Quando a cabeça negocia', '“Só um” é um dos pensamentos mais comuns de quem está parando. Dá para ouvir sem obedecer.', 'Olhar um pensamento', 'pratica/pensamento')],
  [4, p('t4', 'O que o cigarro cobria', 'Ao mudar o hábito, alguma emoção pode aparecer mais. Ela pode ficar um pouco, e você também. Tristeza quase o dia todo? Procure a UBS. Risco imediato? SAMU 192. Para conversar, CVV 188.', 'Dar nome ao que sinto', 'pratica/emocao')],
  [5, p('t5', 'Bebida e festa', 'O álcool abre a porta para o cigarro. Se puder, evite nas primeiras semanas. ' + AVISO_ALCOOL, 'Rever meu plano', 'planos')],
  [6, p('t6', 'Mãos ocupadas', 'Uma parte da falta é do gesto. Dê outra coisa para as mãos fazerem.', 'Ligar os galhos', 'pratica/galhos')],
  [7, p('t7', 'Uma semana de plano', 'Veja seus registros no plano. A primeira semana costuma ser a mais dura.', 'Ver minha travessia', 'progresso')],
  [9, p('t9', 'Alguém vai oferecer', 'Tenha uma frase pronta, curta e sem explicação.', 'Escolher uma frase', 'pratica/frase')],
  [12, p('t12', 'Café e sono', 'O café pode lembrar o hábito. Experimente mudar o horário ou o lugar.', 'Soltar o ar', 'pratica/respirar')],
  [15, p('t15', 'Fome ou vontade?', 'As duas se parecem. Se usa insulina e suspeita de açúcar baixo, siga já o plano da equipe. E o humor? Se a tristeza não sai, procure a UBS. Risco imediato? SAMU 192. Para conversar, CVV 188.', 'Andar um pouco', 'pratica/andar')],
  [18, p('t18', 'Um dia ruim', 'Ele vai chegar. Decida hoje o que fará nesse dia, enquanto está tranquilo.', 'Rever meu plano', 'planos')],
  [21, p('t21', 'E se eu fumar um?', 'Acontece com muita gente. O que mais importa é o que vem logo depois: apagar, jogar o resto fora e retomar.', 'Ver o que fazer', 'deslize')],
  [24, p('t24', 'Seu motivo ainda é este?', 'Releia o que você escreveu. Mude, se a vida mudou.', 'Ver meus motivos', 'motivos')],
  [27, p('t27', 'Ainda em tratamento?', 'Se usa adesivo, goma ou remédio, siga até a data combinada com a equipe, mesmo que esteja bem.', 'Ver tratamento', 'tratamento')],
  [30, p('t30', 'Um mês de plano', 'Como tem sido para você? Mesmo depois de um tempo, a vontade pode surpreender.', 'Ver minha travessia', 'progresso')],
  [37, p('t37', 'A vontade fora de hora', 'Um cheiro, uma música, um lugar antigo. Ela pode aparecer forte e do nada. Continua sendo só uma rajada.', 'Treinar de novo', 'treino')],
  [44, p('t44', 'Ajuste o plano', 'Os momentos difíceis de hoje são os mesmos do começo?', 'Rever meu plano', 'planos')],
  [51, p('t51', 'Cansaço e briga', 'São portas de volta muito comuns. Cuide do descanso como parte do plano.', 'Dar nome ao que sinto', 'pratica/emocao')],
  [60, p('t60', '“Já posso fumar só um”', 'A confiança cresce e esse pensamento volta mais bonito. É o mesmo de antes.', 'Olhar um pensamento', 'pratica/pensamento')],
  [72, p('t72', 'O que entrou no lugar', 'Que coisa boa ocupa hoje o tempo que era do cigarro? Se ainda nada, escolha uma.', 'Ver minha travessia', 'progresso')],
  [90, p('t90', 'Três meses de plano', 'O que já funciona sem o celular? Leve isso com você. Volte quando precisar.', 'Ver minha travessia', 'progresso')],
];

/** Fonte: Organização Mundial da Saúde, "Tobacco: Health benefits of smoking cessation". [horas desde a parada, texto] */
/** Quem usa só vape lê estas palavras no lugar das do cigarro. Vale a primeira que casar. */
const VAPE = [['cigarro, isqueiro e cinzeiro', 'vape, refil e carregador'], ['no lugar do maço', 'no lugar do vape'], ['Apague e jogue o resto fora', 'Largue e tire o vape de perto'], ['Apague, jogue o resto fora', 'Largue, tire o vape de perto'], ['apagar, jogar o resto fora', 'largar, tirar o vape de perto'], ['cada cigarro', 'cada uso'], ['seus cigarros', 'seus usos'], ['os cigarros', 'os usos'], ['Um cigarro', 'Um uso'], ['um cigarro', 'um uso'], ['Primeiro cigarro', 'Primeiro uso'], ['próximo cigarro', 'próximo uso'], ['este cigarro', 'este uso'], ['cigarros', 'usos'], ['cigarro', 'vape'], ['quem fuma', 'quem usa'], ['fumarem', 'usarem'], ['fumar', 'usar'], ['Fumar', 'Usar'], ['fumando', 'usando'], ['Fumando', 'Usando'], ['fumei', 'usei'], ['Fumei', 'Usei'], ['fumou', 'usou'], ['fumam', 'usam'], ['Fumo ', 'Uso '], ['fuma', 'usa']];
const RV = new RegExp(VAPE.map(x => x[0]).join('|') + '(?!ç)', 'g'), MV = Object.fromEntries(VAPE);
export const paraVape = s => s === PENSAMENTOS[0][1]
  ? 'Um uso pode levar a outro. Posso fazer uma pausa antes de decidir.'
  : s.replace(/fumaça/g, '\u0001').replace(RV, x => MV[x]).replace(/\u0001/g, 'fumaça');

/** O 136 é a ouvidoria do SUS e tem horário. De madrugada, mandar ligar para lá deixaria a pessoa sozinha. Fonte: gov.br/saude, OuvSUS. */
export const HORAS_136 = 'O 136 atende de segunda a sexta, das 8h às 20h, e no sábado, das 8h às 18h, no horário de Brasília.';
export const aberto136 = (d = new Date()) => { const local = new Intl.DateTimeFormat('en-US', {timeZone:'America/Sao_Paulo',weekday:'short',hour:'2-digit',hourCycle:'h23'}).formatToParts(d);
  const s = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(local.find(x=>x.type==='weekday').value), h = +local.find(x=>x.type==='hour').value; return s > 0 && h >= 8 && h < (s === 6 ? 18 : 20); };
export const FONTES = [
  ['Ministério da Saúde e INCA, Protocolo do Tabagismo', 'https://ninho.inca.gov.br/jspui/bitstream/123456789/4842/1/Protocolo%20Cl%c3%adnico%20e%20Diretrizes%20Terap%c3%aauticas%20do%20Tabagismo.pdf'],
  ['OMS, benefícios de parar de fumar', 'https://www.who.int/news-room/q-a-detail/health-benefits-of-smoking-cessation'],
  ['Cochrane, remédios para parar de fumar', 'https://www.cochrane.org/CD015226/TOBACCO_how-effective-are-medications-and-e-cigarettes-quitting-smoking-and-what-works-best'],
  ['Haasova e colegas, exercício curto e vontade de fumar', 'https://pubmed.ncbi.nlm.nih.gov/22861822/'],
  ['Governo britânico, cigarro e interação com remédios', 'https://www.gov.uk/drug-safety-update/smoking-and-smoking-cessation-clinically-significant-interactions-with-commonly-used-medicines'],
  ['Sistema de saúde britânico, remédios e cigarro', 'https://sps.nhs.uk/articles/managing-specific-interactions-with-smoking/'],
  ['Ussher e colegas, contrair os músculos e observar o corpo na vontade de fumar', 'https://dspace.stir.ac.uk/handle/1893/28821'],
  ['INCA, manual de quem quer parar de fumar', 'https://ninho.inca.gov.br/jspui/bitstream/123456789/18241/1/Manual%20do%20participante_2%c2%aaedi%c3%a7%c3%a3o_web.pdf'],
  ['iCanQuit, terapia de aceitação em aplicativo', 'https://contextualscience.org/publications/efficacy_smartphone_applications_smoking_cessation'],
];
