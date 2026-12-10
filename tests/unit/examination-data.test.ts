import { describe, expect, it } from "vitest";
import {
  CLOSING_ACT_OF_CONTRITION,
  CONFESSION_GUIDE_STEPS,
  INTENTION_OPTIONS,
  LIFE_STAGE_OPTIONS,
  MODALITY_OPTIONS,
  NEUTRAL_RESPONSE_OPTIONS,
  PREPARATORY_PRAYER,
  PRIMARY_RESPONSE_OPTIONS,
  QUESTIONS_BY_MODALITY,
  VERITAS_DEEPENING_LINKS,
  getNextSectionIndex,
  getQuestionsForSession,
  type ExaminationModalityId,
} from "@/features/examination/examination-data";
import {
  getDocumentByCode,
  getExaminationFoundations,
} from "@/repositories/research-repository";

describe("Exame de Consciência (Confessio → Veritas) — Base Estruturada e Integridade Documental", () => {
  it("disponibiliza as 6 intenções, 5 modalidades e 6 momentos de vida obrigatórios", () => {
    expect(INTENTION_OPTIONS).toHaveLength(6);
    expect(INTENTION_OPTIONS.map((i) => i.label)).toContain(
      "Prefiro apenas escolher o tipo de exame."
    );

    const modalityIds = MODALITY_OPTIONS.map((m) => m.id);
    expect(modalityIds).toEqual([
      "rapido",
      "completo",
      "jovens",
      "mandamentos",
      "bem-aventurancas",
    ]);

    expect(LIFE_STAGE_OPTIONS.map((l) => l.id)).toEqual([
      "jovem",
      "adulto",
      "estudante",
      "solteiro",
      "casado",
      "nao-informar",
    ]);
  });

  it("oferece escalas adequadas de resposta e alternativas neutras sem pontuação moral", () => {
    expect(PRIMARY_RESPONSE_OPTIONS.frequency).toEqual([
      "Nunca",
      "Uma vez",
      "Poucas vezes",
      "Muitas vezes",
      "Tenho esse hábito",
    ]);
    expect(PRIMARY_RESPONSE_OPTIONS.constancy).toHaveLength(5);
    expect(NEUTRAL_RESPONSE_OPTIONS).toEqual([
      "Não se aplica",
      "Não tenho certeza",
      "Prefiro não responder",
    ]);
  });

  it("não duplica perguntas nem IDs e mantém seções contíguas em todas as 5 modalidades", () => {
    const allIds = new Set<string>();
    const allModalities: ExaminationModalityId[] = [
      "rapido",
      "completo",
      "jovens",
      "mandamentos",
      "bem-aventurancas",
    ];

    for (const mod of allModalities) {
      const list = QUESTIONS_BY_MODALITY[mod];
      expect(list.length).toBeGreaterThanOrEqual(6);

      const promptsInModality = new Set<string>();
      const seenClosedSections = new Set<string>();
      let activeSection: string | null = null;

      for (const q of list) {
        expect(allIds.has(q.id)).toBe(false);
        allIds.add(q.id);

        expect(promptsInModality.has(q.prompt)).toBe(false);
        promptsInModality.add(q.prompt);

        if (activeSection !== q.sectionId) {
          expect(
            seenClosedSections.has(q.sectionId),
            `Seção não contígua "${q.sectionId}" na modalidade "${mod}"`
          ).toBe(false);
          if (activeSection) seenClosedSections.add(activeSection);
          activeSection = q.sectionId;
        }
      }
    }
  });

  it("adapta suavemente perguntas e exemplos ao momento de vida sem presumir comportamentos", () => {
    const baseRapido = getQuestionsForSession("rapido", "nao-informar");
    const estudanteRapido = getQuestionsForSession("rapido", "estudante");
    const casadoCompleto = getQuestionsForSession("completo", "casado");
    const baseCompleto = getQuestionsForSession("completo", "nao-informar");

    const qBase = baseRapido.find((q) => q.id === "rap-5");
    const qEst = estudanteRapido.find((q) => q.id === "rap-5");
    expect(qBase?.prompt).not.toBe(qEst?.prompt);
    expect(qEst?.prompt.toLowerCase()).toContain("estudos");

    const qFamBase = baseCompleto.find((q) => q.id === "cmp-5");
    const qFamCasado = casadoCompleto.find((q) => q.id === "cmp-5");
    expect(qFamCasado?.prompt).not.toBe(qFamBase?.prompt);
    expect(qFamCasado?.prompt.toLowerCase()).toContain("cônjuge");
  });

  it("mantém linguagem apropriada à faixa etária no Exame para Jovens", () => {
    const jovens = getQuestionsForSession("jovens", "jovem");
    expect(jovens.length).toBeGreaterThanOrEqual(6);
    const forbiddenTerms = ["pornografia", "adultério", "masturbação", "sexual"];
    for (const q of jovens) {
      const combined = `${q.prompt} ${q.examples.join(" ")}`.toLowerCase();
      for (const term of forbiddenTerms) {
        expect(combined).not.toContain(term);
      }
    }
  });

  it("calcula corretamente o avanço ao pular seção (getNextSectionIndex)", () => {
    const completo = getQuestionsForSession("completo", "nao-informar");
    // cmp-1 e cmp-2 pertencem à seção "relacao-deus"; índice 2 inicia "dia-senhor-sacramentos"
    expect(getNextSectionIndex(completo, 0)).toBe(2);
    expect(getNextSectionIndex(completo, 1)).toBe(2);
    // Na última seção, retorna null para encaminhar à revisão opcional
    expect(getNextSectionIndex(completo, completo.length - 1)).toBeNull();
  });

  it("vincula 100% das perguntas a documentos e fundações verificados em veritas-research/", () => {
    const foundations = getExaminationFoundations();
    const foundationIds = new Set(foundations.map((f) => f.foundation_id));
    expect(foundations.length).toBeGreaterThanOrEqual(6);

    for (const list of Object.values(QUESTIONS_BY_MODALITY)) {
      for (const q of list) {
        expect(foundationIds.has(q.foundationId)).toBe(true);
        const doc = getDocumentByCode(q.sourceDocId);
        expect(
          doc,
          `Documento ${q.sourceDocId} ausente no catálogo verificado`
        ).toBeTruthy();
        expect(q.scriptureRef.trim().length).toBeGreaterThan(2);
        expect(q.catechismRef.trim().length).toBeGreaterThan(2);
        expect(q.doctrinalTeaching.trim().length).toBeGreaterThan(20);
      }
    }

    expect(PREPARATORY_PRAYER.paragraphs.length).toBeGreaterThanOrEqual(2);
    expect(CLOSING_ACT_OF_CONTRITION.paragraphs.length).toBeGreaterThanOrEqual(2);
    expect(CONFESSION_GUIDE_STEPS).toHaveLength(4);
    expect(VERITAS_DEEPENING_LINKS.length).toBeGreaterThanOrEqual(5);
  });
});
