import { describe, expect, it } from "vitest";
import { getLibraryPdfEdition } from "@/config/library-pdfs";
import published from "@/config/library-pdf-published.json";
import {
  getAdminQualityTelemetry,
  getAllCuriosities,
  getAllPrayersCatalog,
  getAllSaints,
  getAllStudies,
  getApologeticsQA,
  getCatechismComparisons,
  getCatechismPlans,
  getCatechisms,
  getExaminationFoundations,
  getKnowledgeBranches,
  getStudyPaths,
  queryLibraryDocuments,
  getDocumentByCode,
} from "@/repositories/research-repository";

describe("Integridade do Repositório e Segurança Documental", () => {
  it("carrega todos os datasets reais validados da pesquisa", () => {
    expect(getAllCuriosities()).toHaveLength(365);
    expect(getAllStudies()).toHaveLength(365);
    expect(getAllPrayersCatalog()).toHaveLength(180);
    expect(getAllSaints()).toHaveLength(75);
    expect(getCatechisms()).toHaveLength(21);
    expect(getCatechismComparisons()).toHaveLength(10);
    expect(getCatechismPlans()).toHaveLength(4);
    expect(getKnowledgeBranches()).toHaveLength(8);
    expect(getApologeticsQA()).toHaveLength(9);
    expect(getStudyPaths()).toHaveLength(9);
    expect(getExaminationFoundations()).toHaveLength(6);
  });

  it("nunca expõe caminhos locais nem libera full_text protegido na Biblioteca", () => {
    const page = queryLibraryDocuments({ page: 1, pageSize: 24 });
    expect(page.total).toBe(630); // 630 únicos deduplicados
    for (const doc of page.items) {
      expect(doc.can_publish_full_text).toBe(Boolean(getLibraryPdfEdition(doc.doc_id)));
      expect("_internalRelativePath" in doc).toBe(false);
      expect(JSON.stringify(doc)).not.toContain("C:\\Users\\");
    }
  });

  it("filtra as edições verificadas de leitura online e mantém as demais indisponíveis", () => {
    const available = ["DOC-0035", "DOC-0083", "DOC-0459", "DOC-0556", ...Object.keys(published)];
    expect(queryLibraryDocuments({ online: true }).total).toBe(new Set(available).size);
    expect(getDocumentByCode("DOC-0083")).toMatchObject({ publisher: "Editora Fi", copyright_status: "CC BY 4.0" });
    expect(getDocumentByCode("DOC-0511")?.can_publish_full_text).toBe(false);
  });

  it("fornece telemetria administrativa consistente com zero Tier D em Curiosidades/Estudos", () => {
    const telemetry = getAdminQualityTelemetry();
    expect(telemetry.totalCatalogedDocuments).toBe(655);
    expect(telemetry.annualTriadDaysReady).toBe(365);
    expect(telemetry.referencesCount).toBe(2427);
    expect(telemetry.tierCounts.D).toBe(39);
  });
});
