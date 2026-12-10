/**
 * Base estruturada e centralizada do Exame de Consciência (Veritas).
 *
 * Princípios obrigatórios:
 *  - Banco centralizado de 132 perguntas originais e distintas, compartilhadas
 *    entre 6 modalidades com metas de cobertura reais e verificadas.
 *  - Todas as referências bíblicas, magisteriais e documentais correspondem
 *    aos 4 PDFs consultados e aos registros verificados em veritas-research/.
 *  - Separação explícita entre ensinamento oficial da Igreja e exemplos editoriais.
 *  - Fundamentação sobre pecado mortal e venial (CIC §§1854–1864) sem jamais
 *    classificar automaticamente respostas do usuário nem pontuar culpa moral.
 *  - Perguntas destinadas a jovens são sempre adequadas à faixa etária.
 */

import { MANDAMENTOS_BANK_QUESTIONS } from "@/features/examination/examination-bank-mandamentos";
import { VIRTUDES_AND_BEATITUDES_BANK_QUESTIONS } from "@/features/examination/examination-bank-virtudes";
import type {
  ExaminationBankQuestion,
  ExaminationIntentionId,
  ExaminationModalityId,
  IntentionOption,
  LifeStageId,
  LifeStageOption,
  ModalityOption,
  ResolvedExaminationQuestion,
  ResponseScaleKind,
  VeritasIntegrationLink,
} from "@/features/examination/examination-types";

export type {
  ExaminationBankQuestion,
  ExaminationIntentionId,
  ExaminationModalityId,
  IntentionOption,
  LifeStageId,
  LifeStageOption,
  ModalityOption,
  ResolvedExaminationQuestion,
  ResponseScaleKind,
  VeritasIntegrationLink,
};

export const EXAMINATION_QUESTION_BANK: ExaminationBankQuestion[] = [
  ...MANDAMENTOS_BANK_QUESTIONS,
  ...VIRTUDES_AND_BEATITUDES_BANK_QUESTIONS,
].sort((a, b) => a.order - b.order);

export const INTENTION_OPTIONS: IntentionOption[] = [
  {
    id: "aproximar-deus",
    label: "Quero me aproximar mais de Deus.",
    caption:
      "Rever a vida de oração, a escuta da Palavra e o lugar de Deus no cotidiano.",
    recommendedModality: "rapido",
    guidanceNote:
      "Sugerimos o Exame Rápido ou as Bem-aventuranças para um recolhimento sereno, mas você pode escolher livremente qualquer modalidade.",
  },
  {
    id: "perdoar",
    label: "Estou com dificuldade para perdoar.",
    caption:
      "Refletir com mansidão sobre mágoas, reconciliação e misericórdia.",
    recommendedModality: "bem-aventurancas",
    guidanceNote:
      "As Bem-aventuranças oferecem um caminho contemplativo para meditar sobre a mansidão e a misericórdia, sem pressa nem rigorismo.",
  },
  {
    id: "relacionamentos",
    label: "Quero refletir sobre meus relacionamentos.",
    caption:
      "Considerar a caridade, a verdade e o respeito na família, nas amizades e no trabalho.",
    recommendedModality: "completo",
    guidanceNote:
      "O Exame Completo percorre família, proximidade, justiça e caridade — ou escolha o Exame para Jovens ou Aprofundado conforme seu momento.",
  },
  {
    id: "exame-completo",
    label: "Quero fazer um exame completo.",
    caption:
      "Percorrer com calma e profundidade as diversas áreas da vida cristã.",
    recommendedModality: "completo",
    guidanceNote:
      "O Exame Completo reúne cobertura equilibrada de mandamentos, vida sacramental, virtudes, justiça e omissões.",
  },
  {
    id: "preparar-confissao",
    label: "Quero me preparar para a Confissão.",
    caption:
      "Dispor o coração para o Sacramento da Reconciliação com clareza e paz.",
    recommendedModality: "mandamentos",
    guidanceNote:
      "O Exame pelos Dez Mandamentos e o Exame Aprofundado para Adultos oferecem a estrutura clássica adotada pelo Catecismo para preparar a Confissão sacramental.",
  },
  {
    id: "apenas-modalidade",
    label: "Prefiro apenas escolher o tipo de exame.",
    caption: "Seguir diretamente para as seis modalidades disponíveis.",
    recommendedModality: null,
    guidanceNote:
      "Escolha livremente a modalidade que melhor acompanha seu momento de oração. Modalidades mais extensas são opcionais e não são espiritualmente superiores.",
  },
];

export const MODALITY_OPTIONS: ModalityOption[] = [
  {
    id: "rapido",
    numeral: "I",
    title: "Exame Rápido",
    description:
      "Uma reflexão breve e objetiva, reunindo questões essenciais da vida cristã.",
    estimatedMinutes: "4 a 6 min",
    foundationNote:
      "Síntese essencial fundamentada no CIC, Arautos do Evangelho e Devocionário.",
  },
  {
    id: "jovens",
    numeral: "II",
    title: "Exame para Jovens",
    description:
      "Perguntas adequadas ao cotidiano da juventude, aos estudos, à família, às amizades e à convivência digital.",
    estimatedMinutes: "8 a 12 min",
    foundationNote:
      "Linguagem serena, não explícita e apropriada à faixa etária.",
  },
  {
    id: "completo",
    numeral: "III",
    title: "Exame Completo",
    description:
      "Cobertura equilibrada dos Dez Mandamentos, vida sacramental, virtudes, justiça, responsabilidades e omissões.",
    estimatedMinutes: "15 a 22 min",
    foundationNote:
      "Fundamentado no CIC, Arautos do Evangelho, A Confissão (P&R) e Pe. Chiavarino.",
  },
  {
    id: "mandamentos",
    numeral: "IV",
    title: "Exame pelos Dez Mandamentos",
    description:
      "Jornada estruturada por cada um dos Dez Mandamentos, preparação sacramental e Preceitos da Igreja.",
    estimatedMinutes: "18 a 25 min",
    foundationNote:
      "Estruturado segundo Ex 20,1-17, CIC §§2083–2557, Arautos e Catecismo Romano.",
  },
  {
    id: "adultos-aprofundado",
    numeral: "V",
    title: "Exame Aprofundado para Adultos",
    description:
      "Modalidade opcional mais abrangente, incluindo responsabilidades familiares, profissionais, sociais e deveres de estado.",
    estimatedMinutes: "25 a 35 min",
    foundationNote:
      "Opcional — referenciado no CIC, Pe. Daniel Pinheiro, A Confissão (P&R) e Pe. Chiavarino.",
    isExtended: true,
  },
  {
    id: "bem-aventurancas",
    numeral: "VI",
    title: "Exame pelas Bem-aventuranças",
    description:
      "Reflexão contemplativa inspirada nas oito Bem-aventuranças proclamadas por Jesus no Sermão da Montanha.",
    estimatedMinutes: "10 a 14 min",
    foundationNote:
      "Inspirado em Mt 5,3-12, CIC §§1716–1729 e Dives in Misericordia.",
  },
];

export const LIFE_STAGE_OPTIONS: LifeStageOption[] = [
  {
    id: "jovem",
    label: "Jovem",
    description:
      "Contexto de juventude, amizades, convivência familiar e discernimento.",
  },
  {
    id: "adulto",
    label: "Adulto",
    description:
      "Contexto de responsabilidades cotidianas, trabalho e vida comunitária.",
  },
  {
    id: "estudante",
    label: "Estudante",
    description:
      "Contexto de estudos, dedicação intelectual e convivência acadêmica.",
  },
  {
    id: "solteiro",
    label: "Solteiro",
    description:
      "Contexto de autonomia, amizades, serviço e discernimento de vocação.",
  },
  {
    id: "casado",
    label: "Casado",
    description:
      "Contexto de vida conjugal, fidelidade, diálogo e cuidado com o lar.",
  },
  {
    id: "nao-informar",
    label: "Prefiro não informar",
    description:
      "Manter a formulação geral das perguntas, sem personalização de contexto.",
  },
];

export const PRIMARY_RESPONSE_OPTIONS: Record<ResponseScaleKind, string[]> = {
  yes_no: ["Sim", "Não"],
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

/**
 * Mapeamento dinâmico de perguntas por modalidade a partir do banco centralizado.
 */
export const QUESTIONS_BY_MODALITY: Record<
  ExaminationModalityId,
  ExaminationBankQuestion[]
> = {
  rapido: EXAMINATION_QUESTION_BANK.filter((q) =>
    q.compatibleModalities.includes("rapido")
  ),
  jovens: EXAMINATION_QUESTION_BANK.filter((q) =>
    q.compatibleModalities.includes("jovens")
  ),
  completo: EXAMINATION_QUESTION_BANK.filter((q) =>
    q.compatibleModalities.includes("completo")
  ),
  mandamentos: EXAMINATION_QUESTION_BANK.filter((q) =>
    q.compatibleModalities.includes("mandamentos")
  ),
  "adultos-aprofundado": EXAMINATION_QUESTION_BANK.filter((q) =>
    q.compatibleModalities.includes("adultos-aprofundado")
  ),
  "bem-aventurancas": EXAMINATION_QUESTION_BANK.filter((q) =>
    q.compatibleModalities.includes("bem-aventurancas")
  ),
};

export function getModalityQuestionCount(
  modality: ExaminationModalityId
): number {
  return QUESTIONS_BY_MODALITY[modality]?.length ?? 0;
}

/**
 * Resolve as perguntas de uma modalidade aplicando adaptação contextual suave
 * conforme o momento de vida escolhido — nunca presumindo comportamentos.
 */
export function getQuestionsForSession(
  modality: ExaminationModalityId,
  lifeStage: LifeStageId
): ResolvedExaminationQuestion[] {
  const baseList = QUESTIONS_BY_MODALITY[modality] ?? QUESTIONS_BY_MODALITY.rapido;
  return baseList.map((q) => {
    const adaptation =
      lifeStage !== "nao-informar"
        ? q.profileAdaptations?.[lifeStage]
        : undefined;
    return {
      id: q.id,
      title: q.title,
      sectionId: q.sectionId,
      sectionTitle: q.sectionTitle,
      category: q.category,
      relatedCommandment: q.relatedCommandment,
      scaleKind: q.responseType,
      prompt: adaptation?.prompt ?? q.prompt,
      contextNote: q.contextNote,
      examples: adaptation?.examples ?? q.examples,
      scriptureRef: q.scriptureRef,
      catechismRef: q.catechismRef,
      doctrinalTeaching: q.doctrinalTeaching,
      sourceDocId: q.sourceDocId,
      sourceLabel: q.sourceDocumentTitle,
      sourcePages: q.sourcePages,
      foundationId: q.foundationId,
      reviewStatus: q.reviewStatus,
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
 * Fundamentação doutrinária sobre pecado mortal e venial (CIC §§1854–1864).
 * Apresentada como subsídio educativo — o Veritas JAMAIS classifica respostas do usuário.
 */
export const MORTAL_VENIAL_DOCTRINE = {
  title: "Distinção entre pecado mortal e pecado venial",
  reference: "Catecismo da Igreja Católica, §§1854–1864",
  intro:
    "A tradição da Igreja distingue os pecados segundo sua gravidade, sempre levando em conta a liberdade real e o discernimento pessoal — nunca por julgamento automático.",
  conditionsHeading:
    "Para que um pecado seja mortal, exigem-se simultaneamente três condições (CIC §1857):",
  conditions: [
    {
      label: "Matéria grave",
      detail:
        "Refere-se a ações que ferem seriamente a lei de Deus, especificadas pelos Dez Mandamentos (CIC §1858).",
    },
    {
      label: "Pleno conhecimento",
      detail:
        "Pressupõe consciência real do caráter gravemente contrário da ação; a ignorância involuntária diminui ou exclui a imputabilidade (CIC §§1859–1860).",
    },
    {
      label: "Consentimento deliberado",
      detail:
        "Exige escolha suficientemente livre e pessoal; pressões intensas, fatores psicológicos ou hábitos arraigados podem reduzir a liberdade (CIC §§1735, 1859–1860).",
    },
  ],
  venialNote:
    "Comete-se pecado venial quando falta matéria grave ou quando, mesmo em matéria grave, não houve pleno conhecimento ou consentimento deliberado (CIC §1862).",
  pastoralDisclaimer:
    "O Veritas apresenta apenas o assunto doutrinário de cada pergunta. Nenhuma resposta é pontuada ou classificada automaticamente como mortal ou venial. Em caso de dúvida, converse serenamente com um sacerdote.",
};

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
    reference: "Ritual da Penitência · CIC §§1455–1458 · A Confissão, p. 17",
  },
  {
    numeral: "II",
    title: "Confissão simples, sincera e objetiva",
    description:
      "Apresente suas faltas com simplicidade e clareza, sem justificativas longas nem relatos sobre terceiros. O sacerdote está ali como ministro da misericórdia de Cristo, sob sigilo sacramental absoluto (cân. 983).",
    reference: "Código de Direito Canônico, cân. 983 e 988 · Chiavarino, pp. 23–26",
  },
  {
    numeral: "III",
    title: "Escuta pastoral e propósito de emenda",
    description:
      "Ouça com docilidade o conselho do confessor e acolha a penitência proposta como gesto de reparação e recomeço. Se tiver dúvidas sobre gravidade ou discernimento, pergunte livremente ao sacerdote.",
    reference: "CIC §§1459–1460 · Confessai-vos bem (DOC-0570)",
  },
  {
    numeral: "IV",
    title: "Ato de Contrição e Absolvição Sacramental",
    description:
      "Reze o Ato de Contrição com o coração sincero e receba em paz a absolvição em nome do Pai, do Filho e do Espírito Santo. Saia em gratidão, sem ceder a escrúpulos nem revisões ansiosas.",
    reference: "Jo 20,22-23 · CIC §§1449 e 1496 · Arautos, pp. 10–11",
  },
];

export const VERITAS_DEEPENING_LINKS: VeritasIntegrationLink[] = [
  { label: "Central de Orações e Devoções", href: "/oracoes", area: "Orações" },
  { label: "Central de Catecismos", href: "/catecismos", area: "Catecismos" },
  {
    label: "Doutrina sobre os Sacramentos",
    href: "/conhecimento/KNOW-DOC-007",
    area: "Conhecimento",
  },
  {
    label: "Moral Cristã e Dez Mandamentos",
    href: "/conhecimento/KNOW-DOC-009",
    area: "Conhecimento",
  },
  {
    label: "Virtudes e Graça",
    href: "/conhecimento/KNOW-DOC-010",
    area: "Conhecimento",
  },
  {
    label: "Confessai-vos bem (Pe. Chiavarino)",
    href: "/biblioteca/DOC-0570",
    area: "Biblioteca",
  },
  {
    label: "A Confissão — Perguntas e Respostas",
    href: "/biblioteca/DOC-0567",
    area: "Biblioteca",
  },
  {
    label: "Dives in Misericordia (João Paulo II)",
    href: "/biblioteca/DOC-0147",
    area: "Biblioteca",
  },
  {
    label: "São João Maria Vianney (Cura d'Ars)",
    href: "/santos/SNT-052",
    area: "Santos",
  },
  {
    label: "Santo Afonso Maria de Ligório",
    href: "/santos/SNT-049",
    area: "Santos",
  },
];
