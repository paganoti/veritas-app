/**
 * Base estruturada do Exame de Consciência (Veritas · inspirado no Confessio).
 *
 * Princípios obrigatórios:
 *  - Todas as referências bíblicas, magisteriais e documentais correspondem
 *    exclusivamente aos registros verificados em veritas-research/.
 *  - Separação explícita entre ensinamento oficial da Igreja e exemplos editoriais.
 *  - Nenhuma pontuação moral, classificação de gravidade ou diagnóstico espiritual.
 *  - Perguntas destinadas a jovens são sempre adequadas à faixa etária, sem
 *    conteúdo sexual explícito nem questionamentos invasivos.
 */

export type ExaminationIntentionId =
  | "aproximar-deus"
  | "perdoar"
  | "relacionamentos"
  | "exame-completo"
  | "preparar-confissao"
  | "apenas-modalidade";

export type ExaminationModalityId =
  | "rapido"
  | "completo"
  | "jovens"
  | "mandamentos"
  | "bem-aventurancas";

export type LifeStageId =
  | "jovem"
  | "adulto"
  | "estudante"
  | "solteiro"
  | "casado"
  | "nao-informar";

export type ResponseScaleKind = "frequency" | "constancy";

export interface IntentionOption {
  id: ExaminationIntentionId;
  label: string;
  caption: string;
  recommendedModality: ExaminationModalityId | null;
  guidanceNote: string;
}

export interface ModalityOption {
  id: ExaminationModalityId;
  numeral: string;
  title: string;
  description: string;
  estimatedMinutes: string;
  foundationNote: string;
}

export interface LifeStageOption {
  id: LifeStageId;
  label: string;
  description: string;
}

export interface VeritasIntegrationLink {
  label: string;
  href: string;
  area: "Orações" | "Catecismos" | "Biblioteca" | "Conhecimento" | "Santos";
}

export interface ProfileAdaptation {
  prompt?: string;
  examples?: string[];
}

export interface ExaminationQuestionItem {
  id: string;
  sectionId: string;
  sectionTitle: string;
  scaleKind: ResponseScaleKind;
  prompt: string;
  examples: string[];
  scriptureRef: string;
  catechismRef: string;
  doctrinalTeaching: string;
  sourceDocId: string;
  sourceLabel: string;
  foundationId: string;
  profileAdaptations?: Partial<Record<LifeStageId, ProfileAdaptation>>;
  veritasLinks: VeritasIntegrationLink[];
}

export interface ResolvedExaminationQuestion {
  id: string;
  sectionId: string;
  sectionTitle: string;
  scaleKind: ResponseScaleKind;
  prompt: string;
  examples: string[];
  scriptureRef: string;
  catechismRef: string;
  doctrinalTeaching: string;
  sourceDocId: string;
  sourceLabel: string;
  foundationId: string;
  veritasLinks: VeritasIntegrationLink[];
}

export const INTENTION_OPTIONS: IntentionOption[] = [
  {
    id: "aproximar-deus",
    label: "Quero me aproximar mais de Deus.",
    caption: "Rever a vida de oração, a escuta da Palavra e o lugar de Deus no cotidiano.",
    recommendedModality: "rapido",
    guidanceNote:
      "Sugerimos o Exame Rápido ou as Bem-aventuranças para um recolhimento sereno, mas você pode escolher livremente qualquer modalidade.",
  },
  {
    id: "perdoar",
    label: "Estou com dificuldade para perdoar.",
    caption: "Refletir com mansidão sobre mágoas, reconciliação e misericórdia.",
    recommendedModality: "bem-aventurancas",
    guidanceNote:
      "As Bem-aventuranças oferecem um caminho contemplativo para meditar sobre a mansidão e a misericórdia, sem pressa nem rigorismo.",
  },
  {
    id: "relacionamentos",
    label: "Quero refletir sobre meus relacionamentos.",
    caption: "Considerar a caridade, a verdade e o respeito na família, nas amizades e no trabalho.",
    recommendedModality: "completo",
    guidanceNote:
      "O Exame Completo percorre família, proximidade, justiça e caridade — ou escolha o Exame para Jovens se preferir esse contexto.",
  },
  {
    id: "exame-completo",
    label: "Quero fazer um exame completo.",
    caption: "Percorrer com calma as diversas áreas da vida cristã.",
    recommendedModality: "completo",
    guidanceNote:
      "O Exame Completo reúne seis áreas complementares da vida cristã, sem repetições entre seções.",
  },
  {
    id: "preparar-confissao",
    label: "Quero me preparar para a Confissão.",
    caption: "Dispor o coração para o Sacramento da Reconciliação com clareza e paz.",
    recommendedModality: "mandamentos",
    guidanceNote:
      "O Exame pelos Dez Mandamentos é a estrutura clássica adotada pelo Catecismo da Igreja Católica para preparar a Confissão sacramental.",
  },
  {
    id: "apenas-modalidade",
    label: "Prefiro apenas escolher o tipo de exame.",
    caption: "Seguir diretamente para as cinco modalidades disponíveis.",
    recommendedModality: null,
    guidanceNote:
      "Escolha livremente a modalidade que melhor acompanha seu momento de oração.",
  },
];

export const MODALITY_OPTIONS: ModalityOption[] = [
  {
    id: "rapido",
    numeral: "I",
    title: "Exame Rápido",
    description: "Uma reflexão breve, com perguntas essenciais.",
    estimatedMinutes: "3 a 5 min",
    foundationNote: "Síntese diária inspirada no CIC Parte III e em Fórmulas de Doutrina Católica.",
  },
  {
    id: "completo",
    numeral: "II",
    title: "Exame Completo",
    description: "Uma reflexão abrangente, organizada por diferentes áreas da vida cristã.",
    estimatedMinutes: "10 a 15 min",
    foundationNote: "Fundamentado no CIC, nas Obras de Misericórdia e em guias pastorais clássicos.",
  },
  {
    id: "jovens",
    numeral: "III",
    title: "Exame para Jovens",
    description:
      "Perguntas adequadas ao cotidiano da juventude, aos estudos, à convivência familiar e aos relacionamentos.",
    estimatedMinutes: "6 a 10 min",
    foundationNote: "Linguagem serena e apropriada à juventude, focada em virtudes, verdade e caridade.",
  },
  {
    id: "mandamentos",
    numeral: "IV",
    title: "Exame pelos Dez Mandamentos",
    description:
      "Exame organizado conforme os ensinamentos e fundamentos doutrinários dos Dez Mandamentos.",
    estimatedMinutes: "8 a 12 min",
    foundationNote: "Estruturado segundo Ex 20,1-17, CIC §§2083–2557 e Catecismo Romano.",
  },
  {
    id: "bem-aventurancas",
    numeral: "V",
    title: "Exame pelas Bem-aventuranças",
    description:
      "Reflexão inspirada nas Bem-aventuranças proclamadas por Jesus no Sermão da Montanha.",
    estimatedMinutes: "7 a 10 min",
    foundationNote: "Inspirado em Mt 5,3-12 e CIC §§1716–1729 sobre a vocação à bem-aventurança.",
  },
];

export const LIFE_STAGE_OPTIONS: LifeStageOption[] = [
  {
    id: "jovem",
    label: "Jovem",
    description: "Contexto de juventude, amizades, convivência familiar e discernimento.",
  },
  {
    id: "adulto",
    label: "Adulto",
    description: "Contexto de responsabilidades cotidianas, trabalho e vida comunitária.",
  },
  {
    id: "estudante",
    label: "Estudante",
    description: "Contexto de estudos, dedicação intelectual e convivência acadêmica.",
  },
  {
    id: "solteiro",
    label: "Solteiro",
    description: "Contexto de autonomia, amizades, serviço e discernimento de vocação.",
  },
  {
    id: "casado",
    label: "Casado",
    description: "Contexto de vida conjugal, fidelidade, diálogo e cuidado com o lar.",
  },
  {
    id: "nao-informar",
    label: "Prefiro não informar",
    description: "Manter a formulação geral das perguntas, sem personalização de contexto.",
  },
];

export const PRIMARY_RESPONSE_OPTIONS: Record<ResponseScaleKind, string[]> = {
  frequency: [
    "Nunca",
    "Uma vez",
    "Poucas vezes",
    "Muitas vezes",
    "Tenho esse hábito",
  ],
  constancy: [
    "Com fidelidade",
    "Na maioria das vezes",
    "Com pouca constância",
    "Raramente",
    "Quase nunca",
  ],
};

export const NEUTRAL_RESPONSE_OPTIONS: string[] = [
  "Não se aplica",
  "Não tenho certeza",
  "Prefiro não responder",
];

// ============================================================================
// PERGUNTAS POR MODALIDADE (SEM DUPLICAÇÃO ENTRE SEÇÕES)
// ============================================================================

const RAPIDO_QUESTIONS: ExaminationQuestionItem[] = [
  {
    id: "rap-1",
    sectionId: "relacao-deus",
    sectionTitle: "Relação com Deus",
    scaleKind: "constancy",
    prompt: "Tenho reservado tempo sincero para Deus na oração e na escuta de sua Palavra?",
    examples: [
      "Começar ou encerrar o dia em breve oração de gratidão e entrega.",
      "Deixar que a pressa ou as distrações digitais substituam qualquer momento de silêncio.",
    ],
    scriptureRef: "Mt 22,37-38",
    catechismRef: "CIC §§2095–2098; 2558–2565",
    doctrinalTeaching:
      "A adoração e a oração reconhecem Deus como Criador e Pai, colocando todas as demais atividades em sua justa ordem.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), Parte III e IV",
    foundationId: "EXM-003",
    profileAdaptations: {
      estudante: {
        examples: [
          "Oferecer os estudos a Deus antes de começar as aulas ou leituras.",
          "Deixar a oração sempre para depois das tarefas e acabar esquecendo.",
        ],
      },
      casado: {
        examples: [
          "Cultivar momentos de oração pessoal e, quando possível, em família.",
          "Permitir que o cansaço da rotina apague o diálogo simples com Deus.",
        ],
      },
    },
    veritasLinks: [
      { label: "Central de Orações", href: "/oracoes", area: "Orações" },
      { label: "Vida de Oração e Contemplação", href: "/conhecimento/KNOW-ESP-001", area: "Conhecimento" },
    ],
  },
  {
    id: "rap-2",
    sectionId: "dia-senhor",
    sectionTitle: "O Dia do Senhor e os Sacramentos",
    scaleKind: "constancy",
    prompt: "Tenho buscado viver o domingo com reverência, participando da Santa Missa e cuidando do descanso digno?",
    examples: [
      "Aproximar-se da Eucaristia com atenção interior e preparo.",
      "Tratar o domingo apenas como extensão das tarefas da semana sem motivo sério.",
    ],
    scriptureRef: "Ex 20,8-11; Mc 2,27",
    catechismRef: "CIC §§2180–2188",
    doctrinalTeaching:
      "O domingo é o centro da semana cristã, dedicado ao culto a Deus, à comunhão eclesial, à família e ao repouso que restaura o espírito.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), Art. 3º Mandamento",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Sacramentos na Árvore do Conhecimento", href: "/conhecimento/KNOW-DOC-007", area: "Conhecimento" },
      { label: "Catecismo da Igreja Católica", href: "/biblioteca/DOC-0106", area: "Biblioteca" },
    ],
  },
  {
    id: "rap-3",
    sectionId: "caridade-proximo",
    sectionTitle: "Relação com o Próximo",
    scaleKind: "frequency",
    prompt: "Guardei ressentimentos, respondi com aspereza ou deixei de oferecer perdão quando isso estava ao meu alcance?",
    examples: [
      "Alimentar mágoas silenciosas ou desejar o mal a quem me contrariou.",
      "Tratar com impaciência quem convive comigo diariamente.",
    ],
    scriptureRef: "Mt 6,14-15; Ef 4,31-32",
    catechismRef: "CIC §§2842–2845",
    doctrinalTeaching:
      "O perdão cristão não nega a dor sofrida nem exige ignorar a justiça, mas recusa o ódio e confia o coração à misericórdia de Deus.",
    sourceDocId: "DOC-0147",
    sourceLabel: "Dives in Misericordia — São João Paulo II",
    foundationId: "EXM-005",
    profileAdaptations: {
      casado: {
        examples: [
          "Guardar silêncio hostil ou palavras ríspidas dentro de casa após um desacordo.",
          "Adiar um pedido sincero de desculpas ao cônjuge ou aos familiares.",
        ],
      },
      jovem: {
        examples: [
          "Tratar colegas ou familiares com ironia dura ou excluir alguém do convívio.",
          "Demorar a dar o primeiro passo para restaurar uma amizade ferida.",
        ],
      },
    },
    veritasLinks: [
      { label: "Dives in Misericordia", href: "/biblioteca/DOC-0147", area: "Biblioteca" },
      { label: "São Francisco de Sales", href: "/santos/SNT-042", area: "Santos" },
    ],
  },
  {
    id: "rap-4",
    sectionId: "honestidade",
    sectionTitle: "Verdade e Honestidade",
    scaleKind: "frequency",
    prompt: "Faltei com a verdade, falei mal de alguém ausente ou fiz juízos apressados sobre a intenção dos outros?",
    examples: [
      "Comentar defeitos alheios sem necessidade real ou por hábito de conversa.",
      "Omitir a verdade por conveniência, medo de contrariar ou vaidade.",
    ],
    scriptureRef: "Ef 4,25; Pr 12,22",
    catechismRef: "CIC §§2475–2487",
    doctrinalTeaching:
      "O oitavo mandamento protege a verdade e a boa fama do próximo, convidando à fala reta, prudente e caridosa.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), p. 321",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Moral Cristã e Dez Mandamentos", href: "/conhecimento/KNOW-DOC-009", area: "Conhecimento" },
    ],
  },
  {
    id: "rap-5",
    sectionId: "responsabilidades",
    sectionTitle: "Responsabilidades Pessoais",
    scaleKind: "frequency",
    prompt: "Negligenciei meus deveres de estado por preguiça, dispersão ou falta de cuidado com o que me foi confiado?",
    examples: [
      "Adiar compromissos importantes sem motivo justo, sobrecarregando outras pessoas.",
      "Desperdiçar tempo e dons em excessos ou distrações que esvaziam o coração.",
    ],
    scriptureRef: "Cl 3,23; Lc 16,10",
    catechismRef: "CIC §§2427–2428; 1809",
    doctrinalTeaching:
      "A fidelidade nas pequenas responsabilidades cotidianas é expressão concreta da temperança, da justiça e do amor ao próximo.",
    sourceDocId: "DOC-0572",
    sourceLabel: "Exame de Consciência para Adultos — Pe. Daniel Pinheiro",
    foundationId: "EXM-006",
    profileAdaptations: {
      estudante: {
        prompt: "Negligenciei meus estudos e compromissos acadêmicos por dispersão, desânimo ou falta de honestidade nas tarefas?",
        examples: [
          "Deixar de cumprir prazos ou copiar trabalhos sem esforço próprio.",
          "Desperdiçar horas de estudo em distrações e depois descontar a ansiedade nos outros.",
        ],
      },
      jovem: {
        prompt: "Deixei de cumprir minhas responsabilidades em casa ou nos estudos por desânimo ou excesso de distrações?",
        examples: [
          "Ignorar tarefas combinadas em família enquanto fico absorvido em telas.",
          "Prometer ajuda ou dedicação e desistir diante da primeira dificuldade.",
        ],
      },
    },
    veritasLinks: [
      { label: "Virtudes e Graça", href: "/conhecimento/KNOW-DOC-010", area: "Conhecimento" },
      { label: "Exame de Consciência para Adultos", href: "/biblioteca/DOC-0572", area: "Biblioteca" },
    ],
  },
  {
    id: "rap-6",
    sectionId: "caridade-omissao",
    sectionTitle: "Caridade e Omissões",
    scaleKind: "frequency",
    prompt: "Fechei os olhos a alguém que precisava de escuta, consolo ou ajuda concreta quando eu podia ajudar?",
    examples: [
      "Ignorar a solidão de um familiar, amigo ou colega por comodismo.",
      "Deixar de praticar a generosidade conforme minhas possibilidades reais.",
    ],
    scriptureRef: "Mt 25,35-40; Tg 2,14-17",
    catechismRef: "CIC §§2443–2449",
    doctrinalTeaching:
      "As obras de misericórdia corporais e espirituais traduzem o amor a Deus em atenção concreta às necessidades do próximo.",
    sourceDocId: "DOC-0507",
    sourceLabel: "Orações — Devocionário (Opus Dei), p. 87",
    foundationId: "EXM-005",
    veritasLinks: [
      { label: "Central de Catecismos", href: "/catecismos", area: "Catecismos" },
      { label: "Santo Agostinho de Hipona", href: "/santos/SNT-018", area: "Santos" },
    ],
  },
];

const COMPLETO_QUESTIONS: ExaminationQuestionItem[] = [
  // Seção 1: Relação com Deus e Vida de Oração
  {
    id: "cmp-1",
    sectionId: "relacao-deus",
    sectionTitle: "Relação com Deus e Vida de Oração",
    scaleKind: "frequency",
    prompt: "Coloquei bens, opiniões alheias, superstições ou o próprio orgulho acima da confiança em Deus?",
    examples: [
      "Buscar segurança espiritual em práticas supersticiosas em vez da providência divina.",
      "Afastar-se da fé ou envergonhar-se dela por respeito humano.",
    ],
    scriptureRef: "Dt 6,5; Mt 6,24",
    catechismRef: "CIC §§2083–2117",
    doctrinalTeaching:
      "O primeiro mandamento chama à fé, à esperança e à caridade, rejeitando toda forma de idolatria ou superstição.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), Art. 1º Mandamento",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Catecismo da Igreja Católica", href: "/catecismos/CAT-001", area: "Catecismos" },
      { label: "Moral Cristã e Dez Mandamentos", href: "/conhecimento/KNOW-DOC-009", area: "Conhecimento" },
    ],
  },
  {
    id: "cmp-2",
    sectionId: "relacao-deus",
    sectionTitle: "Relação com Deus e Vida de Oração",
    scaleKind: "constancy",
    prompt: "Tenho cultivado uma vida de oração sincera, buscando conhecer melhor a fé católica?",
    examples: [
      "Rezar apenas quando surge uma urgência, esquecendo a gratidão cotidiana.",
      "Deixar de alimentar a fé com leitura espiritual ou meditação da Escritura.",
    ],
    scriptureRef: "1Ts 5,17; Lc 18,1",
    catechismRef: "CIC §§2742–2745",
    doctrinalTeaching:
      "A oração é relação viva e pessoal dos filhos de Deus com o Pai infinitamente bom, com seu Filho Jesus Cristo e com o Espírito Santo.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), Parte IV",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Central de Orações", href: "/oracoes", area: "Orações" },
      { label: "Vida de Oração e Contemplação", href: "/conhecimento/KNOW-ESP-001", area: "Conhecimento" },
    ],
  },
  // Seção 2: O Dia do Senhor e os Sacramentos
  {
    id: "cmp-3",
    sectionId: "dia-senhor-sacramentos",
    sectionTitle: "O Dia do Senhor e os Sacramentos",
    scaleKind: "frequency",
    prompt: "Faltei à Santa Missa aos domingos ou dias santos de guarda sem motivo grave, ou participei com descuido deliberado?",
    examples: [
      "Chegar habitualmente atrasado sem razão ou permanecer distraído voluntariamente durante a celebração.",
      "Deixar a Missa de lado por simples comodidade quando era possível participar.",
    ],
    scriptureRef: "Ex 20,8; At 2,42",
    catechismRef: "CIC §§2180–2185",
    doctrinalTeaching:
      "A participação dominical na Eucaristia é testemunho de pertença e fidelidade a Cristo e à sua Igreja.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), §§2180–2185",
    foundationId: "EXM-001",
    veritasLinks: [
      { label: "Sacramentos", href: "/conhecimento/KNOW-DOC-007", area: "Conhecimento" },
    ],
  },
  {
    id: "cmp-4",
    sectionId: "dia-senhor-sacramentos",
    sectionTitle: "O Dia do Senhor e os Sacramentos",
    scaleKind: "constancy",
    prompt: "Tenho me aproximado da Eucaristia e da Reconciliação com respeito, sinceridade e desejo de conversão?",
    examples: [
      "Adiar longamente a Confissão por acomodação ou receio infundado da misericórdia de Deus.",
      "Receber os sacramentos de forma mecânica, sem breve preparação e ação de graças.",
    ],
    scriptureRef: "1Cor 11,27-29; Jo 20,22-23",
    catechismRef: "CIC §§1385; 1455–1458",
    doctrinalTeaching:
      "A Igreja convida os fiéis a prepararem o coração antes da comunhão e a recorrerem com confiança ao sacramento da Penitência.",
    sourceDocId: "DOC-0139",
    sourceLabel: "Código de Direito Canônico (1983), cân. 959–997",
    foundationId: "EXM-001",
    veritasLinks: [
      { label: "Código de Direito Canônico", href: "/biblioteca/DOC-0139", area: "Biblioteca" },
      { label: "São João Maria Vianney", href: "/santos/SNT-052", area: "Santos" },
    ],
  },
  // Seção 3: Vida Familiar
  {
    id: "cmp-5",
    sectionId: "vida-familiar",
    sectionTitle: "Vida Familiar",
    scaleKind: "frequency",
    prompt: "Faltei com respeito, paciência, gratidão ou solicitude no convívio com minha família?",
    examples: [
      "Responder com rispidez ou indiferença aos pais, irmãos ou pessoas da casa.",
      "Negligenciar a escuta e a presença afetiva junto aos familiares, especialmente os idosos ou enfermos.",
    ],
    scriptureRef: "Ef 6,1-4; Cl 3,12-14",
    catechismRef: "CIC §§2214–2231",
    doctrinalTeaching:
      "O quarto mandamento ilumina a família como igreja doméstica, fundada na honra mútua, no cuidado e na caridade paciente.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), p. 291",
    foundationId: "EXM-003",
    profileAdaptations: {
      casado: {
        prompt: "Faltei com paciência, diálogo sincero, fidelidade afetiva ou corresponsabilidade junto ao meu cônjuge e à minha família?",
        examples: [
          "Deixar de escutar o cônjuge com atenção ou usar palavras que ferem em momentos de cansaço.",
          "Negligenciar o cuidado conjunto do lar ou a formação humana e espiritual dos filhos, se os tiver.",
        ],
      },
      jovem: {
        prompt: "Faltei com respeito, colaboração ou gratidão para com meus pais, responsáveis ou irmãos?",
        examples: [
          "Responder com impaciência quando orientado em casa.",
          "Evitar ajudar nas tarefas comuns da família mesmo tendo tempo disponível.",
        ],
      },
    },
    veritasLinks: [
      { label: "Catecismo Romano (Trento)", href: "/catecismos/CAT-003", area: "Catecismos" },
    ],
  },
  // Seção 4: Relação com o Próximo e Caridade
  {
    id: "cmp-6",
    sectionId: "proximo-caridade",
    sectionTitle: "Relação com o Próximo e Caridade",
    scaleKind: "frequency",
    prompt: "Alimentei ira, rancor, inveja ou dureza de coração contra alguém?",
    examples: [
      "Entristecer-se com o bem ou a conquista de outra pessoa.",
      "Recusar-se a perdoar ou cultivar pensamentos de vingança.",
    ],
    scriptureRef: "Mt 5,22-24; 1Cor 13,4-7",
    catechismRef: "CIC §§2302–2303; 2538–2540",
    doctrinalTeaching:
      "A caridade deseja o bem verdadeiro do próximo e vence o ressentimento pela mansidão e pelo perdão.",
    sourceDocId: "DOC-0507",
    sourceLabel: "Orações — Devocionário (Opus Dei), pp. 86–87",
    foundationId: "EXM-004",
    veritasLinks: [
      { label: "Dives in Misericordia", href: "/biblioteca/DOC-0147", area: "Biblioteca" },
      { label: "São Francisco de Sales", href: "/santos/SNT-042", area: "Santos" },
    ],
  },
  {
    id: "cmp-7",
    sectionId: "proximo-caridade",
    sectionTitle: "Relação com o Próximo e Caridade",
    scaleKind: "frequency",
    prompt: "Tratei alguém com desprezo, preconceito ou indiferença diante de uma necessidade concreta?",
    examples: [
      "Passar ao largo de quem precisava de uma palavra amiga, acolhida ou auxílio material.",
      "Reduzir outra pessoa a um rótulo ou julgá-la sem conhecer sua história.",
    ],
    scriptureRef: "Lc 10,29-37; Tg 2,1-9",
    catechismRef: "CIC §§1931–1933; 2447",
    doctrinalTeaching:
      "Cada ser humano traz em si a imagem de Deus e merece respeito incondicional e caridade ativa.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), §§1931–1933",
    foundationId: "EXM-005",
    veritasLinks: [
      { label: "Virtudes e Graça", href: "/conhecimento/KNOW-DOC-010", area: "Conhecimento" },
    ],
  },
  // Seção 5: Justiça e Honestidade
  {
    id: "cmp-8",
    sectionId: "justica-honestidade",
    sectionTitle: "Justiça e Honestidade",
    scaleKind: "frequency",
    prompt: "Fui desonesto em bens materiais, acordos, compromissos profissionais ou no respeito ao que pertence aos outros?",
    examples: [
      "Apropriar-se de algo indevido, deixar de devolver o que pegou emprestado ou descumprir palavra dada.",
      "Agir com falta de integridade no trabalho, nas finanças ou nas obrigações comunitárias.",
    ],
    scriptureRef: "Ex 20,15; Lc 19,8",
    catechismRef: "CIC §§2401–2414",
    doctrinalTeaching:
      "A justiça consiste na vontade constante e firme de dar a Deus e ao próximo o que lhes é devido.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), p. 314",
    foundationId: "EXM-003",
    profileAdaptations: {
      estudante: {
        prompt: "Fui desonesto nos estudos, em provas, trabalhos acadêmicos ou no uso dos bens compartilhados?",
        examples: [
          "Plagiar trabalhos, colar em avaliações ou atribuir a si o esforço de colegas.",
          "Descuidar de livros, materiais ou espaços de estudo usados por todos.",
        ],
      },
    },
    veritasLinks: [
      { label: "Moral Cristã e Dez Mandamentos", href: "/conhecimento/KNOW-DOC-009", area: "Conhecimento" },
    ],
  },
  {
    id: "cmp-9",
    sectionId: "justica-honestidade",
    sectionTitle: "Justiça e Honestidade",
    scaleKind: "frequency",
    prompt: "Prejudiquei a boa fama de alguém por maledicência, fofoca, exagero ou mentira?",
    examples: [
      "Divulgar falhas alheias sem necessidade ou repetir boatos sem verificar.",
      "Distorções da verdade para se justificar ou parecer superior.",
    ],
    scriptureRef: "Ex 20,16; Tg 3,5-10",
    catechismRef: "CIC §§2477–2485",
    doctrinalTeaching:
      "O respeito pela reputação alheia proíbe juízos temerários, maledicência e calúnia, pedindo reparação quando houve dano.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), p. 321",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Catecismo da Igreja Católica", href: "/biblioteca/DOC-0106", area: "Biblioteca" },
    ],
  },
  // Seção 6: Responsabilidades Pessoais e Virtudes Cristãs
  {
    id: "cmp-10",
    sectionId: "virtudes-responsabilidades",
    sectionTitle: "Responsabilidades Pessoais e Virtudes Cristãs",
    scaleKind: "frequency",
    prompt: "Faltei com a temperança e a sobriedade no cuidado com o corpo, com o olhar, com os pensamentos ou com os meios digitais?",
    examples: [
      "Consumir conteúdos que ferem a dignidade humana ou alimentam a superficialidade e a inquietação.",
      "Ceder a excessos na alimentação, no consumo ou no uso desordenado do tempo.",
    ],
    scriptureRef: "Mt 5,8; 1Cor 6,19-20",
    catechismRef: "CIC §§1809; 2337–2347; 2517–2520",
    doctrinalTeaching:
      "A temperança e a pureza de coração ordenam os afetos e os sentidos para amar as pessoas em sua dignidade, com liberdade interior.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), pp. 255, 306 e 327",
    foundationId: "EXM-004",
    profileAdaptations: {
      jovem: {
        prompt: "Tenho cuidado da minha mente, do meu tempo e do meu respeito pelas pessoas no convívio e na internet?",
        examples: [
          "Passar tempo excessivo em redes sociais ou conteúdos que tiram a paz e o respeito pelos outros.",
          "Tratar amizades ou afetos de forma superficial ou egoísta.",
        ],
      },
      solteiro: {
        examples: [
          "Cultivar amizades e afetos com clareza, respeito e retidão de intenção.",
          "Evitar hábitos digitais ou excessos que enfraquecem a liberdade interior.",
        ],
      },
    },
    veritasLinks: [
      { label: "Virtudes e Graça", href: "/conhecimento/KNOW-DOC-010", area: "Conhecimento" },
    ],
  },
  {
    id: "cmp-11",
    sectionId: "virtudes-responsabilidades",
    sectionTitle: "Responsabilidades Pessoais e Virtudes Cristãs",
    scaleKind: "frequency",
    prompt: "Cedi à vaidade, à autossuficiência ou à busca excessiva de aprovação, esquecendo a humildade cristã?",
    examples: [
      "Ter dificuldade em reconhecer os próprios erros ou aceitar correções fraternas.",
      "Comparar-se constantemente com os outros para se sentir superior ou desanimado.",
    ],
    scriptureRef: "Fp 2,3-5; Lc 14,11",
    catechismRef: "CIC §§1866; 2559",
    doctrinalTeaching:
      "A humildade é o fundamento da oração e das virtudes: reconhecer a verdade sobre si diante de Deus, sem soberba nem autopiedade.",
    sourceDocId: "DOC-0570",
    sourceLabel: "Confessai-vos bem — Pe. Luiz Chiavarino",
    foundationId: "EXM-006",
    veritasLinks: [
      { label: "Confessai-vos bem", href: "/biblioteca/DOC-0570", area: "Biblioteca" },
      { label: "Santo Afonso Maria de Ligório", href: "/santos/SNT-049", area: "Santos" },
    ],
  },
];

const JOVENS_QUESTIONS: ExaminationQuestionItem[] = [
  {
    id: "jov-1",
    sectionId: "fe-oracao-jovem",
    sectionTitle: "Relação com Deus",
    scaleKind: "constancy",
    prompt: "Tenho conversado com Deus com sinceridade no dia a dia e buscado viver minha fé sem vergonha?",
    examples: [
      "Fazer uma oração breve ao acordar, antes de dormir ou antes de uma prova importante.",
      "Esconder o que acredito apenas para ser aceito em um grupo.",
    ],
    scriptureRef: "1Tm 4,12; Mt 10,32",
    catechismRef: "CIC §§2087; 2559",
    doctrinalTeaching:
      "Deus chama cada jovem a uma amizade verdadeira e pessoal com Cristo, vivida com autenticidade e coragem serena.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC)",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Central de Orações", href: "/oracoes", area: "Orações" },
    ],
  },
  {
    id: "jov-2",
    sectionId: "familia-jovem",
    sectionTitle: "Convivência Familiar",
    scaleKind: "frequency",
    prompt: "Fui impaciente, desrespeitoso ou pouco colaborativo com meus pais, responsáveis ou irmãos?",
    examples: [
      "Responder em tom ríspido quando corrigido ou quando me pedem ajuda em casa.",
      "Isolar-me no quarto e nas telas, deixando de conversar com quem cuida de mim.",
    ],
    scriptureRef: "Ef 6,1-3; Pr 1,8",
    catechismRef: "CIC §§2214–2220",
    doctrinalTeaching:
      "Honrar pai e mãe manifesta-se na gratidão, no respeito, na escuta e na colaboração alegre dentro de casa.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), p. 291",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Moral Cristã e Dez Mandamentos", href: "/conhecimento/KNOW-DOC-009", area: "Conhecimento" },
    ],
  },
  {
    id: "jov-3",
    sectionId: "estudos-jovem",
    sectionTitle: "Estudos e Responsabilidades",
    scaleKind: "frequency",
    prompt: "Descuidei dos meus estudos, procrastinei tarefas importantes ou faltei com honestidade em provas e trabalhos?",
    examples: [
      "Deixar tudo para a última hora por distração com jogos ou redes sociais.",
      "Copiar atividades ou deixar de fazer minha parte em um trabalho em grupo.",
    ],
    scriptureRef: "Cl 3,23; Pr 10,4",
    catechismRef: "CIC §§2409; 2427",
    doctrinalTeaching:
      "Estudar com dedicação e honestidade é a forma concreta de cultivar os talentos recebidos de Deus e servir bem no futuro.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), §§2427–2428",
    foundationId: "EXM-005",
    veritasLinks: [
      { label: "Virtudes e Graça", href: "/conhecimento/KNOW-DOC-010", area: "Conhecimento" },
    ],
  },
  {
    id: "jov-4",
    sectionId: "amizades-jovem",
    sectionTitle: "Amizades e Relacionamentos",
    scaleKind: "frequency",
    prompt: "Excluí alguém, fiz piadas que ferem, falei mal de colegas ou tratei minhas amizades com egoísmo?",
    examples: [
      "Participar de zombarias em grupos de mensagens ou ignorar colegas mais tímidos.",
      "Procurar os amigos apenas quando preciso de algo.",
    ],
    scriptureRef: "Jo 15,12-15; Pr 17,17",
    catechismRef: "CIC §§1931; 2477–2479",
    doctrinalTeaching:
      "A amizade verdadeira busca o bem do outro, defende sua dignidade e recusa qualquer forma de humilhação ou falsidade.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), §§2477–2479",
    foundationId: "EXM-005",
    veritasLinks: [
      { label: "São Francisco de Sales", href: "/santos/SNT-042", area: "Santos" },
    ],
  },
  {
    id: "jov-5",
    sectionId: "verdade-respeito-jovem",
    sectionTitle: "Verdade, Respeito e Vida Digital",
    scaleKind: "frequency",
    prompt: "Menti para escapar de responsabilidades ou usei a internet e o celular de modo que prejudicou minha paz ou o respeito pelos outros?",
    examples: [
      "Inventar desculpas em casa ou na escola para esconder um erro simples.",
      "Consumir conteúdos que desrespeitam a dignidade das pessoas ou alimentam comparações e ansiedade.",
    ],
    scriptureRef: "Ef 4,25; Fp 4,8",
    catechismRef: "CIC §§1809; 2483–2485; 2517",
    doctrinalTeaching:
      "A sobriedade e a verdade guardam a liberdade do coração e orientam o olhar para tudo o que é verdadeiro, nobre e puro.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), pp. 321 e 327",
    foundationId: "EXM-004",
    veritasLinks: [
      { label: "Catecismo da Igreja Católica", href: "/biblioteca/DOC-0106", area: "Biblioteca" },
    ],
  },
  {
    id: "jov-6",
    sectionId: "caridade-perdao-jovem",
    sectionTitle: "Perdão, Humildade e Serviço",
    scaleKind: "frequency",
    prompt: "Guardei mágoa, recusei pedir desculpas quando errei ou deixei de ajudar alguém que precisava de mim?",
    examples: [
      "Insistir no orgulho em vez de reconhecer com simplicidade que falhei.",
      "Ver alguém triste ou sobrecarregado e fingir que não percebi.",
    ],
    scriptureRef: "Cl 3,13; Gl 5,13",
    catechismRef: "CIC §§2842–2845",
    doctrinalTeaching:
      "A grandeza cristã cresce na humildade de pedir perdão, perdoar de coração e colocar-se a serviço dos outros.",
    sourceDocId: "DOC-0147",
    sourceLabel: "Dives in Misericordia — São João Paulo II",
    foundationId: "EXM-005",
    veritasLinks: [
      { label: "Dives in Misericordia", href: "/biblioteca/DOC-0147", area: "Biblioteca" },
    ],
  },
];

const MANDAMENTOS_QUESTIONS: ExaminationQuestionItem[] = [
  {
    id: "mnd-1",
    sectionId: "mand-1-3",
    sectionTitle: "Amor a Deus (1º ao 3º Mandamento)",
    scaleKind: "frequency",
    prompt: "1º Mandamento — Coloquei outras coisas acima de Deus, duvidei voluntariamente da fé ou recorri a superstições?",
    examples: [
      "Buscar respostas em horóscopos, adivinhações ou práticas contrárias à confiança em Deus.",
      "Deixar que sucesso, bens ou aprovação alheia ocupem o centro da vida.",
    ],
    scriptureRef: "Ex 20,2-6; Dt 6,5",
    catechismRef: "CIC §§2083–2139",
    doctrinalTeaching:
      "Amar a Deus sobre todas as coisas implica adoração, oração, fidelidade às promessas e rejeição da idolatria.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC) · Catecismo Romano, p. 713",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Catecismo Romano (Trento)", href: "/biblioteca/DOC-0111", area: "Biblioteca" },
    ],
  },
  {
    id: "mnd-2",
    sectionId: "mand-1-3",
    sectionTitle: "Amor a Deus (1º ao 3º Mandamento)",
    scaleKind: "frequency",
    prompt: "2º Mandamento — Usei o santo nome de Deus, de Jesus, de Nossa Senhora ou dos santos sem reverência ou em juramentos levianos?",
    examples: [
      "Pronunciar o nome de Deus em momentos de irritação ou brincadeiras desrespeitosas.",
      "Fazer promessas ou votos sem seriedade.",
    ],
    scriptureRef: "Ex 20,7; Mt 5,33-37",
    catechismRef: "CIC §§2142–2159",
    doctrinalTeaching:
      "O nome do Senhor é santo; o cristão é chamado a bendizê-lo e a dar testemunho dele com palavra sóbria e verdadeira.",
    sourceDocId: "DOC-0111",
    sourceLabel: "Catecismo Romano (Concílio de Trento), p. 714",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Moral Cristã e Dez Mandamentos", href: "/conhecimento/KNOW-DOC-009", area: "Conhecimento" },
    ],
  },
  {
    id: "mnd-3",
    sectionId: "mand-1-3",
    sectionTitle: "Amor a Deus (1º ao 3º Mandamento)",
    scaleKind: "frequency",
    prompt: "3º Mandamento — Deixei de guardar os domingos e festas de guarda pela participação na Santa Missa e pelo descanso digno?",
    examples: [
      "Faltar à Missa dominical sem impedimento grave (doença, cuidado indispensável de alguém).",
      "Realizar trabalhos desnecessários que impedem o culto a Deus e a convivência familiar.",
    ],
    scriptureRef: "Ex 20,8-11; Hb 10,25",
    catechismRef: "CIC §§2168–2195",
    doctrinalTeaching:
      "Guardar o Dia do Senhor renova a aliança com Deus e protege o tempo devido à família, à caridade e ao repouso.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), §§2168–2195",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Sacramentos", href: "/conhecimento/KNOW-DOC-007", area: "Conhecimento" },
    ],
  },
  {
    id: "mnd-4",
    sectionId: "mand-4-5",
    sectionTitle: "Família e Dignidade da Vida (4º e 5º Mandamento)",
    scaleKind: "frequency",
    prompt: "4º Mandamento — Faltei com honra, gratidão, cuidado ou respeito para com meus pais, família ou legítimas autoridades?",
    examples: [
      "Tratar os pais com impaciência ou descuidar de suas necessidades.",
      "Desrespeitar normas justas de convivência no lar, na escola ou no trabalho.",
    ],
    scriptureRef: "Ex 20,12; Ef 6,1-3",
    catechismRef: "CIC §§2197–2251",
    doctrinalTeaching:
      "O quarto mandamento funda a harmonia familiar e social no respeito mútuo e na solicitude concreta pelos nossos.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), p. 291",
    foundationId: "EXM-003",
    profileAdaptations: {
      casado: {
        prompt: "4º Mandamento — Faltei com cuidado, diálogo e dedicação ao meu cônjuge, aos pais ou à educação cristã da família?",
      },
    },
    veritasLinks: [
      { label: "Catecismo da Igreja Católica", href: "/catecismos/CAT-001", area: "Catecismos" },
    ],
  },
  {
    id: "mnd-5",
    sectionId: "mand-4-5",
    sectionTitle: "Família e Dignidade da Vida (4º e 5º Mandamento)",
    scaleKind: "frequency",
    prompt: "5º Mandamento — Feri a dignidade, a paz ou a saúde minha ou de outros por ira, rancor, agressividade, escândalo ou imprudência?",
    examples: [
      "Guardar ódio, desejar mal a alguém ou proferir insultos em momentos de raiva.",
      "Descuidar imprudentemente da própria saúde ou induzir outra pessoa ao erro.",
    ],
    scriptureRef: "Ex 20,13; Mt 5,21-24",
    catechismRef: "CIC §§2258–2330",
    doctrinalTeaching:
      "A vida humana é sagrada desde a concepção até seu fim natural; o quinto mandamento protege também a paz do coração e a integridade alheia.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), p. 298",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Dives in Misericordia", href: "/biblioteca/DOC-0147", area: "Biblioteca" },
    ],
  },
  {
    id: "mnd-6",
    sectionId: "mand-6-9",
    sectionTitle: "Pureza de Coração e Fidelidade (6º e 9º Mandamento)",
    scaleKind: "frequency",
    prompt: "6º e 9º Mandamentos — Faltei com a castidade segundo meu estado de vida ou com a guarda respeitosa do olhar e do coração?",
    examples: [
      "Alimentar pensamentos, conversas ou conteúdos que reduzem pessoas a objetos.",
      "Descuidar da fidelidade afetiva e da modéstia nas palavras e atitudes.",
    ],
    scriptureRef: "Ex 20,14.17; Mt 5,8",
    catechismRef: "CIC §§2331–2391; 2514–2533",
    doctrinalTeaching:
      "A castidade integra a afetividade na vocação ao amor verdadeiro, protegendo a dignidade de cada pessoa segundo o próprio estado de vida.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), pp. 306 e 327",
    foundationId: "EXM-003",
    profileAdaptations: {
      jovem: {
        prompt: "6º e 9º Mandamentos — Faltei com o respeito pela minha dignidade e pela dignidade dos outros no modo de olhar, falar ou escolher conteúdos?",
        examples: [
          "Acompanhar conteúdos digitais ou conversas que desrespeitam a dignidade das pessoas.",
          "Brincar com os sentimentos de alguém sem respeito e sinceridade.",
        ],
      },
      casado: {
        prompt: "6º e 9º Mandamentos — Faltei com a fidelidade de coração, o respeito mútuo ou a delicadeza afetiva na vida conjugal?",
        examples: [
          "Alimentar comparações, olhares ou conversas que enfraquecem a fidelidade ao cônjuge.",
          "Tratar a intimidade conjugal sem diálogo, ternura e respeito mútuo.",
        ],
      },
    },
    veritasLinks: [
      { label: "Virtudes e Graça", href: "/conhecimento/KNOW-DOC-010", area: "Conhecimento" },
    ],
  },
  {
    id: "mnd-7",
    sectionId: "mand-7",
    sectionTitle: "Justiça e Bens (7º Mandamento)",
    scaleKind: "frequency",
    prompt: "7º Mandamento — Apropriei-me do que não me pertence, fui injusto em negócios ou trabalho, ou deixei de restituir um dano causado?",
    examples: [
      "Não devolver objetos emprestados ou desperdiçar recursos confiados à minha responsabilidade.",
      "Deixar de cumprir com retidão um serviço combinado ou pagar o que é justo.",
    ],
    scriptureRef: "Ex 20,15; Ef 4,28",
    catechismRef: "CIC §§2401–2449",
    doctrinalTeaching:
      "O sétimo mandamento ordena a justiça, a honestidade nos contratos, o cuidado com a criação e a solidariedade com os pobres.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), p. 314",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Exame de Consciência para Adultos", href: "/biblioteca/DOC-0572", area: "Biblioteca" },
    ],
  },
  {
    id: "mnd-8",
    sectionId: "mand-8",
    sectionTitle: "Verdade e Boa Fama (8º Mandamento)",
    scaleKind: "frequency",
    prompt: "8º Mandamento — Menti, fiz juízos precipitados, pratiquei maledicência ou revelei segredos que deveria guardar?",
    examples: [
      "Falar de erros alheios sem motivo justo ou exagerar fatos para ganhar razão.",
      "Quebrar a confiança de alguém divulgando uma confidência.",
    ],
    scriptureRef: "Ex 20,16; Ef 4,25",
    catechismRef: "CIC §§2464–2503",
    doctrinalTeaching:
      "Viver na verdade exige honestidade nas palavras, discrição e caridade no cuidado com a reputação do próximo.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), p. 321",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Catecismo Romano (Trento)", href: "/biblioteca/DOC-0111", area: "Biblioteca" },
    ],
  },
  {
    id: "mnd-9",
    sectionId: "mand-10",
    sectionTitle: "Desprendimento e Gratidão (10º Mandamento)",
    scaleKind: "frequency",
    prompt: "10º Mandamento — Deixei a cobiça, a inveja ou o apego desordenado aos bens materiais roubar minha gratidão e generosidade?",
    examples: [
      "Comparar constantemente o que tenho com o que os outros possuem, cultivando insatisfação.",
      "Acumular sem necessidade enquanto ignoro oportunidades concretas de partilha.",
    ],
    scriptureRef: "Ex 20,17; Lc 12,15",
    catechismRef: "CIC §§2534–2550",
    doctrinalTeaching:
      "O décimo mandamento educa o coração para o desprendimento, a gratidão pelos dons recebidos e a confiança na Providência.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), p. 329",
    foundationId: "EXM-003",
    veritasLinks: [
      { label: "Central de Catecismos", href: "/catecismos", area: "Catecismos" },
    ],
  },
];

const BEM_AVENTURANCAS_QUESTIONS: ExaminationQuestionItem[] = [
  {
    id: "bem-1",
    sectionId: "bem-pobres",
    sectionTitle: "Pobreza de Espírito e Confiança",
    scaleKind: "frequency",
    prompt: "“Bem-aventurados os pobres em espírito” — Tenho me apoiado mais em bens, controle e orgulho do que na confiança filial em Deus?",
    examples: [
      "Achar que tudo depende apenas da minha força, sem pedir auxílio a Deus.",
      "Apegar-me excessivamente ao conforto ou ao prestígio.",
    ],
    scriptureRef: "Mt 5,3",
    catechismRef: "CIC §§1716–1724; 2544–2547",
    doctrinalTeaching:
      "A pobreza de espírito é a abertura humilde do coração que reconhece Deus como seu verdadeiro tesouro.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), §§1716–1729",
    foundationId: "EXM-004",
    veritasLinks: [
      { label: "Virtudes e Graça", href: "/conhecimento/KNOW-DOC-010", area: "Conhecimento" },
    ],
  },
  {
    id: "bem-2",
    sectionId: "bem-mansidao",
    sectionTitle: "Compaixão e Mansidão",
    scaleKind: "frequency",
    prompt: "“Bem-aventurados os aflitos” — Tenho sido indiferente ao sofrimento dos outros ou fechado meu coração à consolação de Deus nas provações?",
    examples: [
      "Minimizar a dor de quem chora ou evitar estar próximo de quem passa por luto ou dificuldade.",
      "Entregar-me ao desânimo amargo em vez de apresentar minhas dores a Cristo.",
    ],
    scriptureRef: "Mt 5,4; 2Cor 1,3-4",
    catechismRef: "CIC §§1716–1718",
    doctrinalTeaching:
      "A fé não suprime o sofrimento, mas o ilumina com a presença compassiva de Cristo e abre o coração para consolar os irmãos.",
    sourceDocId: "DOC-0147",
    sourceLabel: "Dives in Misericordia — São João Paulo II",
    foundationId: "EXM-004",
    veritasLinks: [
      { label: "Dives in Misericordia", href: "/biblioteca/DOC-0147", area: "Biblioteca" },
    ],
  },
  {
    id: "bem-3",
    sectionId: "bem-mansidao",
    sectionTitle: "Compaixão e Mansidão",
    scaleKind: "frequency",
    prompt: "“Bem-aventurados os mansos” — Reagi com impaciência, irritação ou desejo de impor minha vontade em vez de responder com serenidade?",
    examples: [
      "Elevar o tom de voz ou ser sarcástico diante de pequenos contratempos.",
      "Insistir em ter a última palavra em discussões familiares ou profissionais.",
    ],
    scriptureRef: "Mt 5,5; Mt 11,29",
    catechismRef: "CIC §§1716; 1832",
    doctrinalTeaching:
      "A mansidão é força interior governada pela caridade: domínio de si que desarma a agressividade sem renunciar à verdade.",
    sourceDocId: "DOC-0507",
    sourceLabel: "Orações — Devocionário (Opus Dei), p. 88",
    foundationId: "EXM-004",
    veritasLinks: [
      { label: "São Francisco de Sales", href: "/santos/SNT-042", area: "Santos" },
    ],
  },
  {
    id: "bem-4",
    sectionId: "bem-justica",
    sectionTitle: "Fome de Justiça e Misericórdia",
    scaleKind: "constancy",
    prompt: "“Bem-aventurados os que têm fome e sede de justiça” — Tenho buscado fazer o que é reto mesmo quando ninguém está vendo?",
    examples: [
      "Acomodar-se a pequenas injustiças cotidianas por conveniência.",
      "Desejar que os outros sejam justos comigo, mas ser indulgente com as próprias falhas.",
    ],
    scriptureRef: "Mt 5,6; Mq 6,8",
    catechismRef: "CIC §§1807; 1716",
    doctrinalTeaching:
      "A justiça evangélica une a retidão nas ações ao desejo sincero de conformar a vida à vontade de Deus.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), §1807",
    foundationId: "EXM-004",
    veritasLinks: [
      { label: "Moral Cristã e Dez Mandamentos", href: "/conhecimento/KNOW-DOC-009", area: "Conhecimento" },
    ],
  },
  {
    id: "bem-5",
    sectionId: "bem-justica",
    sectionTitle: "Fome de Justiça e Misericórdia",
    scaleKind: "frequency",
    prompt: "“Bem-aventurados os misericordiosos” — Tenho julgado os outros com severidade ou recusado perdoar como peço a Deus que me perdoe?",
    examples: [
      "Lembrar repetidamente erros antigos de alguém que já pediu desculpas.",
      "Olhar para as fragilidades alheias sem compaixão nem oração por essa pessoa.",
    ],
    scriptureRef: "Mt 5,7; Lc 6,36",
    catechismRef: "CIC §§2447; 2842–2845",
    doctrinalTeaching:
      "A misericórdia reflete o próprio rosto de Deus e dispõe o coração para acolher o perdão sacramental.",
    sourceDocId: "DOC-0147",
    sourceLabel: "Dives in Misericordia — São João Paulo II",
    foundationId: "EXM-002",
    veritasLinks: [
      { label: "Dives in Misericordia", href: "/biblioteca/DOC-0147", area: "Biblioteca" },
    ],
  },
  {
    id: "bem-6",
    sectionId: "bem-pureza-paz",
    sectionTitle: "Pureza de Coração e Construção da Paz",
    scaleKind: "frequency",
    prompt: "“Bem-aventurados os puros de coração” — Agi com segundas intenções, duplicidade ou descuido na retidão dos meus pensamentos e afetos?",
    examples: [
      "Fazer o bem apenas para ser elogiado ou visto pelos outros.",
      "Alimentar pensamentos que dividem o coração e afastam da limpidez diante de Deus.",
    ],
    scriptureRef: "Mt 5,8; Sl 51(50),12",
    catechismRef: "CIC §§2517–2519",
    doctrinalTeaching:
      "A pureza de coração permite ver segundo Deus, acolher o próximo com respeito e amar sem duplicidade.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), §§2517–2519",
    foundationId: "EXM-004",
    veritasLinks: [
      { label: "Vida de Oração e Contemplação", href: "/conhecimento/KNOW-ESP-001", area: "Conhecimento" },
    ],
  },
  {
    id: "bem-7",
    sectionId: "bem-pureza-paz",
    sectionTitle: "Pureza de Coração e Construção da Paz",
    scaleKind: "frequency",
    prompt: "“Bem-aventurados os promotores da paz” — Alimentei divisões, intrigas ou discórdias em vez de ser instrumento de concórdia?",
    examples: [
      "Levar comentários de um lado para outro aumentando tensões entre pessoas.",
      "Deixar de procurar uma conversa respeitosa que poderia dissipar um mal-entendido.",
    ],
    scriptureRef: "Mt 5,9; Rm 12,18",
    catechismRef: "CIC §§2304–2305",
    doctrinalTeaching:
      "A paz é obra da justiça e efeito da caridade; o cristão é chamado a semear reconciliação nos ambientes onde vive.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), §§2304–2305",
    foundationId: "EXM-005",
    veritasLinks: [
      { label: "Santo Agostinho de Hipona", href: "/santos/SNT-018", area: "Santos" },
    ],
  },
  {
    id: "bem-8",
    sectionId: "bem-pureza-paz",
    sectionTitle: "Pureza de Coração e Construção da Paz",
    scaleKind: "constancy",
    prompt: "“Bem-aventurados os perseguidos por causa da justiça” — Tenho permanecido fiel à consciência reta mesmo quando isso traz incompreensão?",
    examples: [
      "Ceder à pressão de um grupo para aprovar algo que sei ser injusto.",
      "Responder à incompreensão com amargura em vez de firmeza serena.",
    ],
    scriptureRef: "Mt 5,10; 1Pd 3,14-16",
    catechismRef: "CIC §§1716; 1808",
    doctrinalTeaching:
      "A fortaleza cristã sustenta a fidelidade ao bem nas contrariedades, sempre unida à caridade e à mansidão.",
    sourceDocId: "DOC-0106",
    sourceLabel: "Catecismo da Igreja Católica (CIC), §§1716 e 1808",
    foundationId: "EXM-004",
    veritasLinks: [
      { label: "Central de Catecismos", href: "/catecismos", area: "Catecismos" },
    ],
  },
];

export const QUESTIONS_BY_MODALITY: Record<
  ExaminationModalityId,
  ExaminationQuestionItem[]
> = {
  rapido: RAPIDO_QUESTIONS,
  completo: COMPLETO_QUESTIONS,
  jovens: JOVENS_QUESTIONS,
  mandamentos: MANDAMENTOS_QUESTIONS,
  "bem-aventurancas": BEM_AVENTURANCAS_QUESTIONS,
};

/**
 * Resolve as perguntas de uma modalidade aplicando adaptação contextual suave
 * conforme o momento de vida escolhido — nunca presumindo comportamentos.
 */
export function getQuestionsForSession(
  modality: ExaminationModalityId,
  lifeStage: LifeStageId
): ResolvedExaminationQuestion[] {
  const baseList = QUESTIONS_BY_MODALITY[modality] ?? RAPIDO_QUESTIONS;
  return baseList.map((q) => {
    const adaptation =
      lifeStage !== "nao-informar" ? q.profileAdaptations?.[lifeStage] : undefined;
    return {
      id: q.id,
      sectionId: q.sectionId,
      sectionTitle: q.sectionTitle,
      scaleKind: q.scaleKind,
      prompt: adaptation?.prompt ?? q.prompt,
      examples: adaptation?.examples ?? q.examples,
      scriptureRef: q.scriptureRef,
      catechismRef: q.catechismRef,
      doctrinalTeaching: q.doctrinalTeaching,
      sourceDocId: q.sourceDocId,
      sourceLabel: q.sourceLabel,
      foundationId: q.foundationId,
      veritasLinks: q.veritasLinks,
    };
  });
}

/**
 * Retorna o índice da primeira pergunta da próxima seção distinta,
 * ou `null` quando o usuário já está na última seção da modalidade.
 */
export function getNextSectionIndex(
  questions: ResolvedExaminationQuestion[],
  currentIndex: number
): number | null {
  const current = questions[currentIndex];
  if (!current) return null;
  for (let i = currentIndex + 1; i < questions.length; i++) {
    if (questions[i].sectionId !== current.sectionId) {
      return i;
    }
  }
  return null;
}

/**
 * Fórmulas tradicionais clássicas em domínio público histórico da Igreja.
 */
export const PREPARATORY_PRAYER = {
  title: "Invocação ao Espírito Santo",
  subtitle: "Fórmula tradicional da Igreja em domínio público histórico",
  paragraphs: [
    "Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor. Enviai o vosso Espírito e tudo será criado, e renovareis a face da terra.",
    "Oremos: Ó Deus, que instruístes os corações dos vossos fiéis com a luz do Espírito Santo, fazei que apreciemos retamente todas as coisas segundo o mesmo Espírito e gozemos sempre da sua consolação. Por Cristo, Senhor nosso. Amém.",
  ],
};

export const CLOSING_ACT_OF_CONTRITION = {
  title: "Ato de Contrição",
  subtitle: "Fórmula tradicional da Igreja em domínio público histórico",
  paragraphs: [
    "Meu Deus, eu me arrependo de todo o coração de vos ter ofendido, porque sois infinitamente bom e amável, e o pecado vos desagrada.",
    "Proponho firmemente, com o auxílio da vossa graça, emendar-me e evitar as ocasiões próximas de pecado. Meu Jesus, misericórdia. Amém.",
  ],
};

export const CONFESSION_GUIDE_STEPS = [
  {
    numeral: "I",
    title: "Saudação e Sinal da Cruz",
    description:
      "Ao aproximar-se do sacerdote, faça o Sinal da Cruz com serenidade. Pode dizer: “Abençoai-me, padre, porque pequei” e informar aproximadamente há quanto tempo foi sua última confissão.",
    reference: "Ritual da Penitência · CIC §§1455–1458",
  },
  {
    numeral: "II",
    title: "Confissão simples, sincera e objetiva",
    description:
      "Apresente suas faltas com simplicidade e clareza, sem justificativas longas nem relatos sobre terceiros. O sacerdote está ali como ministro da misericórdia de Cristo, sob sigilo sacramental absoluto (cân. 983).",
    reference: "Código de Direito Canônico, cân. 983 e 988",
  },
  {
    numeral: "III",
    title: "Escuta pastoral e propósito de emenda",
    description:
      "Ouça com docilidade o conselho do confessor e acolha a penitência proposta como gesto de reparação e recomeço. Se tiver dúvidas, sinta-se livre para perguntar ao próprio sacerdote.",
    reference: "CIC §§1459–1460 · Confessai-vos bem (DOC-0570)",
  },
  {
    numeral: "IV",
    title: "Ato de Contrição e Absolvição Sacramental",
    description:
      "Reze o Ato de Contrição com o coração sincero e receba em paz a absolvição em nome do Pai, do Filho e do Espírito Santo. Saia em gratidão, sem ceder a escrúpulos nem revisões ansiosas.",
    reference: "Jo 20,22-23 · CIC §§1449 e 1496",
  },
];

export const VERITAS_DEEPENING_LINKS: VeritasIntegrationLink[] = [
  { label: "Central de Orações e Devoções", href: "/oracoes", area: "Orações" },
  { label: "Central de Catecismos", href: "/catecismos", area: "Catecismos" },
  { label: "Doutrina sobre os Sacramentos", href: "/conhecimento/KNOW-DOC-007", area: "Conhecimento" },
  { label: "Moral Cristã e Dez Mandamentos", href: "/conhecimento/KNOW-DOC-009", area: "Conhecimento" },
  { label: "Virtudes e Graça", href: "/conhecimento/KNOW-DOC-010", area: "Conhecimento" },
  { label: "Confessai-vos bem (Pe. Chiavarino)", href: "/biblioteca/DOC-0570", area: "Biblioteca" },
  { label: "Dives in Misericordia (João Paulo II)", href: "/biblioteca/DOC-0147", area: "Biblioteca" },
  { label: "São João Maria Vianney (Cura d'Ars)", href: "/santos/SNT-052", area: "Santos" },
  { label: "Santo Afonso Maria de Ligório", href: "/santos/SNT-049", area: "Santos" },
];
