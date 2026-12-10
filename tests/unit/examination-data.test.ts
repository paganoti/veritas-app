import { describe, expect, it } from "vitest";
import {
  CLOSING_ACT_OF_CONTRITION,
  CONFESSION_GUIDE_STEPS,
  EXAMINATION_QUESTION_BANK,
  INTENTION_OPTIONS,
  LIFE_STAGE_OPTIONS,
  MODALITY_OPTIONS,
  MORTAL_VENIAL_DOCTRINE,
  NEUTRAL_RESPONSE_OPTIONS,
  PREPARATORY_PRAYER,
  PRIMARY_RESPONSE_OPTIONS,
  QUESTIONS_BY_MODALITY,
  VERITAS_DEEPENING_LINKS,
  getModalityQuestionCount,
  getNextSectionIndex,
  getQuestionsForSession,
  type ExaminationModalityId,
} from "@/features/examination/examination-data";
import {
  getDocumentByCode,
  getExaminationFoundations,
} from "@/repositories/research-repository";

describe("Exame de Consciência — Banco Ampliado (6 Modalidades) e Integridade Documental", () => {
  it("disponibiliza as 6 intenções, 6 modalidades e 6 momentos de vida", () => {
    expect(INTENTION_OPTIONS).toHaveLength(6);
    expect(INTENTION_OPTIONS.map((i) => i.label)).toContain(
      "Prefiro apenas escolher o tipo de exame."
    );

    expect(MODALITY_OPTIONS.map((m) => m.id)).toEqual([
      "rapido",
      "jovens",
      "completo",
      "mandamentos",
      "adultos-aprofundado",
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

  it("atinge todas as metas de cobertura por modalidade sem repetição artificial", () => {
    expect(EXAMINATION_QUESTION_BANK.length).toBeGreaterThanOrEqual(120);

    expect(getModalityQuestionCount("rapido")).toBeGreaterThanOrEqual(10);
    expect(getModalityQuestionCount("rapido")).toBeLessThanOrEqual(15);

    expect(getModalityQuestionCount("jovens")).toBeGreaterThanOrEqual(25);
    expect(getModalityQuestionCount("jovens")).toBeLessThanOrEqual(35);

    expect(getModalityQuestionCount("completo")).toBeGreaterThanOrEqual(50);
    expect(getModalityQuestionCount("completo")).toBeLessThanOrEqual(60);

    expect(getModalityQuestionCount("mandamentos")).toBeGreaterThanOrEqual(60);
    expect(getModalityQuestionCount("mandamentos")).toBeLessThanOrEqual(80);

    expect(
      getModalityQuestionCount("adultos-aprofundado")
    ).toBeGreaterThanOrEqual(80);
    expect(
      getModalityQuestionCount("adultos-aprofundado")
    ).toBeLessThanOrEqual(100);

    expect(getModalityQuestionCount("bem-aventurancas")).toBeGreaterThanOrEqual(
      20
    );
    expect(getModalityQuestionCount("bem-aventurancas")).toBeLessThanOrEqual(
      30
    );
  });

  it("oferece escalas adaptadas (Sim/Não, frequência, constância) e alternativas neutras", () => {
    expect(PRIMARY_RESPONSE_OPTIONS.yes_no).toEqual(["Sim", "Não"]);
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

  it("não duplica IDs nem enunciados e mantém seções contíguas em todas as 6 modalidades", () => {
    const bankIds = new Set(EXAMINATION_QUESTION_BANK.map((q) => q.id));
    expect(bankIds.size).toBe(EXAMINATION_QUESTION_BANK.length);

    const bankPrompts = new Set(
      EXAMINATION_QUESTION_BANK.map((q) => q.prompt.trim().toLowerCase())
    );
    expect(bankPrompts.size).toBe(EXAMINATION_QUESTION_BANK.length);

    const allModalities: ExaminationModalityId[] = [
      "rapido",
      "jovens",
      "completo",
      "mandamentos",
      "adultos-aprofundado",
      "bem-aventurancas",
    ];

    for (const mod of allModalities) {
      const list = QUESTIONS_BY_MODALITY[mod];
      const seenClosedSections = new Set<string>();
      let activeSection: string | null = null;
      for (const q of list) {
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

  it("adapta suavemente contexto para Estudante e Casado e protege linguagem para Jovens", () => {
    const baseRapido = getQuestionsForSession("rapido", "nao-informar");
    const estudanteRapido = getQuestionsForSession("rapido", "estudante");
    const casadoRapido = getQuestionsForSession("rapido", "casado");

    expect(estudanteRapido[0].examples.join(" ").toLowerCase()).toContain(
      "estudos"
    );
    const q4Base = baseRapido.find((q) => q.id === "EXQ-031");
    const q4Casado = casadoRapido.find((q) => q.id === "EXQ-031");
    expect(q4Casado?.prompt).not.toBe(q4Base?.prompt);
    expect(q4Casado?.prompt.toLowerCase()).toContain("cônjuge");

    const jovens = getQuestionsForSession("jovens", "jovem");
    const forbidden = ["pornografia", "adultério", "masturbação", "estupro", "fornicação"];
    for (const q of jovens) {
      const txt = `${q.prompt} ${q.examples.join(" ")}`.toLowerCase();
      for (const word of forbidden) {
        expect(txt).not.toContain(word);
      }
    }
  });

  it("calcula corretamente o avanço ao pular seção e expõe doutrina CIC §§1854–1864", () => {
    const completo = getQuestionsForSession("completo", "nao-informar");
    const nextIdx = getNextSectionIndex(completo, 0);
    expect(nextIdx).not.toBeNull();
    expect(completo[nextIdx!].sectionId).not.toBe(completo[0].sectionId);
    expect(getNextSectionIndex(completo, completo.length - 1)).toBeNull();

    expect(MORTAL_VENIAL_DOCTRINE.reference).toContain("1854");
    expect(MORTAL_VENIAL_DOCTRINE.conditions).toHaveLength(3);
  });

  it("vincula 100% das 132 perguntas a documentos e fundações verificados em veritas-research/", () => {
    const foundations = getExaminationFoundations();
    const foundationIds = new Set(foundations.map((f) => f.foundation_id));

    for (const q of EXAMINATION_QUESTION_BANK) {
      expect(foundationIds.has(q.foundationId)).toBe(true);
      expect(
        getDocumentByCode(q.sourceDocId),
        `Documento ${q.sourceDocId} ausente no catálogo`
      ).toBeTruthy();
      expect(q.scriptureRef.length).toBeGreaterThan(2);
      expect(q.catechismRef.length).toBeGreaterThan(2);
      expect(q.sourceDocumentTitle.length).toBeGreaterThan(3);
      expect(q.doctrinalTeaching.length).toBeGreaterThan(20);
    }

    expect(PREPARATORY_PRAYER.paragraphs.length).toBeGreaterThanOrEqual(2);
    expect(CLOSING_ACT_OF_CONTRITION.paragraphs.length).toBeGreaterThanOrEqual(2);
    expect(CONFESSION_GUIDE_STEPS).toHaveLength(4);
    expect(VERITAS_DEEPENING_LINKS.length).toBeGreaterThanOrEqual(8);
  });
});
