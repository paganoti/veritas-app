/**
 * Tipos centrais do banco estruturado do Exame de Consciência (Veritas).
 *
 * Contempla todos os metadados exigidos para rastreabilidade documental,
 * reutilização entre modalidades, adaptação contextual e revisão editorial.
 * Nenhuma estrutura aqui armazena respostas pessoais de usuários.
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
  | "jovens"
  | "completo"
  | "mandamentos"
  | "adultos-aprofundado"
  | "bem-aventurancas";

export type LifeStageId =
  | "jovem"
  | "adulto"
  | "estudante"
  | "solteiro"
  | "casado"
  | "nao-informar";

export type ResponseScaleKind = "yes_no" | "frequency" | "constancy";

export type ExaminationReviewStatus =
  | "verificado"
  | "revisao_editorial_recomendada";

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
  isExtended?: boolean;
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

export interface ExaminationBankQuestion {
  id: string;
  title: string;
  prompt: string;
  category: string;
  sectionId: string;
  sectionTitle: string;
  relatedCommandment: string;
  compatibleModalities: ExaminationModalityId[];
  compatibleProfiles: LifeStageId[];
  contextNote: string;
  examples: string[];
  scriptureRef: string;
  catechismRef: string;
  sourceDocId: string;
  sourceDocumentTitle: string;
  sourcePages: string;
  doctrinalTeaching: string;
  responseType: ResponseScaleKind;
  order: number;
  reviewStatus: ExaminationReviewStatus;
  updatedAt: string;
  foundationId: string;
  veritasLinks: VeritasIntegrationLink[];
  profileAdaptations?: Partial<Record<LifeStageId, ProfileAdaptation>>;
}

export interface ResolvedExaminationQuestion {
  id: string;
  title: string;
  sectionId: string;
  sectionTitle: string;
  category: string;
  relatedCommandment: string;
  scaleKind: ResponseScaleKind;
  prompt: string;
  contextNote: string;
  examples: string[];
  scriptureRef: string;
  catechismRef: string;
  doctrinalTeaching: string;
  sourceDocId: string;
  sourceLabel: string;
  sourcePages: string;
  foundationId: string;
  reviewStatus: ExaminationReviewStatus;
  veritasLinks: VeritasIntegrationLink[];
}
