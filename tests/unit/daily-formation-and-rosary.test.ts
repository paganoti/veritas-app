import { describe, expect, it } from "vitest";
import { resolveDailyFormation } from "@/services/daily-formation";
import { buildRosarySteps, getRecommendedRosarySetId } from "@/services/rosary";
import { getRosarySets } from "@/repositories/research-repository";

describe("Formação Diária Determinística (365/365/365)", () => {
  it("resolve deterministicamente o mesmo conteúdo para a mesma data", () => {
    const a = resolveDailyFormation("2026-12-09", "America/Fortaleza");
    const b = resolveDailyFormation("2026-12-09", "America/Fortaleza");

    expect(a.curiosity.curiosity_id).toBe(b.curiosity.curiosity_id);
    expect(a.study.study_id).toBe(b.study.study_id);
    expect(a.dailyPrayer.daily_prayer_id).toBe(b.dailyPrayer.daily_prayer_id);
    expect(a.totalAvailableDays).toBe(365);
  });

  it("não repete itens em dias consecutivos e mantém autoridade A/B/C nos estudos", () => {
    const d1 = resolveDailyFormation("2026-06-10");
    const d2 = resolveDailyFormation("2026-06-11");

    expect(d1.curiosity.curiosity_id).not.toBe(d2.curiosity.curiosity_id);
    expect(d1.study.study_id).not.toBe(d2.study.study_id);
    expect(["A", "B", "C"]).toContain(d1.study.primary_source_authority_tier);
    expect(["A", "B", "C"]).toContain(d2.study.primary_source_authority_tier);
  });
});

describe("Santo Rosário Interativo e Meditado", () => {
  it("segue a distribuição semanal habitual (Rosarium Virginis Mariae)", () => {
    expect(getRecommendedRosarySetId(1)).toBe("ROS-GOZ"); // Segunda
    expect(getRecommendedRosarySetId(2)).toBe("ROS-DOL"); // Terça
    expect(getRecommendedRosarySetId(3)).toBe("ROS-GLO"); // Quarta
    expect(getRecommendedRosarySetId(4)).toBe("ROS-LUM"); // Quinta
    expect(getRecommendedRosarySetId(5)).toBe("ROS-DOL"); // Sexta
    expect(getRecommendedRosarySetId(6)).toBe("ROS-GOZ"); // Sábado
    expect(getRecommendedRosarySetId(0)).toBe("ROS-GLO"); // Domingo
  });

  it("gera todos os passos de abertura, 5 dezenas e encerramento", () => {
    const sets = getRosarySets();
    expect(sets).toHaveLength(4);
    const steps = buildRosarySteps(sets[0]);
    // 6 abertura + 5 * (1 Pai Nosso + 10 Ave-Marias + 1 Glória) + 1 encerramento = 67
    expect(steps).toHaveLength(67);
    expect(steps.filter((s) => s.hailMaryIndex !== undefined)).toHaveLength(50);
  });
});
