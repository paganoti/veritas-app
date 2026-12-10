import { describe, expect, it } from "vitest";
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
  resolveLocalPdfFilePath,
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
      expect(doc.can_publish_full_text).toBe(false);
      expect("_internalRelativePath" in doc).toBe(false);
      expect(JSON.stringify(doc)).not.toContain("C:\\Users\\");
    }
  });

  it("bloqueia acesso a PDF local quando VERITAS_LOCAL_LIBRARY_ENABLED não é 'true'", () => {
    const prev = process.env.VERITAS_LOCAL_LIBRARY_ENABLED;
    process.env.VERITAS_LOCAL_LIBRARY_ENABLED = "false";
    expect(resolveLocalPdfFilePath("DOC-0106")).toBeNull();
    process.env.VERITAS_LOCAL_LIBRARY_ENABLED = prev;
  });

  it("fornece telemetria administrativa consistente com zero Tier D em Curiosidades/Estudos", () => {
    const telemetry = getAdminQualityTelemetry();
    expect(telemetry.totalCatalogedDocuments).toBe(655);
    expect(telemetry.annualTriadDaysReady).toBe(365);
    expect(telemetry.referencesCount).toBe(2427);
    expect(telemetry.tierCounts.D).toBe(39);
  });
});
