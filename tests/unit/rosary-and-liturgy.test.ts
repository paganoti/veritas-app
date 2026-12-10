import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import {
  ROSARY_MYSTERY_ARTWORK,
  ROSARY_SET_COVER_ARTWORK,
} from "@/config/rosary-artwork";
import { getMonthlySacredArt } from "@/services/monthly-sacred-art";
import { resolveDailyLiturgy } from "@/services/daily-liturgy";
import type { RosarySetCode } from "@/services/rosary";

describe("Santo Rosário — 20 Pinturas Clássicas de Domínio Público", () => {
  it("possui 20 arquivos locais distintos e válidos em public/images/rosary/", () => {
    const sets: RosarySetCode[] = ["ROS-GOZ", "ROS-LUM", "ROS-DOL", "ROS-GLO"];
    const uniqueFiles = new Set<string>();

    for (const setCode of sets) {
      expect(ROSARY_SET_COVER_ARTWORK[setCode]).toBeDefined();
      for (let pos = 1; pos <= 5; pos++) {
        const art = ROSARY_MYSTERY_ARTWORK[setCode][pos];
        expect(art).toBeDefined();
        expect(uniqueFiles.has(art.src)).toBe(false);
        uniqueFiles.add(art.src);

        const absPath = path.join(process.cwd(), "public", art.src);
        expect(fs.existsSync(absPath), `Arquivo ausente: ${art.src}`).toBe(true);
        expect(fs.statSync(absPath).size).toBeGreaterThan(10_000);
        expect(art.artist.length).toBeGreaterThan(3);
        expect(art.license.toLowerCase()).toContain("domínio público");
      }
    }

    expect(uniqueFiles.size).toBe(20);
  });
});

describe("Arte Sacra Mensal e Litúrgica (12 meses)", () => {
  it("resolve todos os 12 meses com medalha, pintura, contexto histórico e aprofundamento", () => {
    for (let month = 1; month <= 12; month++) {
      const m = getMonthlySacredArt(month);
      expect(m.month).toBe(month);
      expect(m.devotionTitle.length).toBeGreaterThan(4);
      expect(m.medalMonogram.length).toBeGreaterThan(0);
      expect(m.historicalContext.length).toBeGreaterThan(30);
      expect(m.deepeningLinks.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("Liturgia Diária (Calendário CNBB e transparência de direitos autorais)", () => {
  it("resolve corretamente 2ª Semana do Advento (10/12/2026) com referências oficiais e sem inventar texto integral", () => {
    const bundle = resolveDailyLiturgy("2026-12-10", "America/Fortaleza");
    expect(bundle.liturgicalWeekLabel).toBe("2ª Semana do Advento");
    expect(bundle.liturgy.colorKey).toBe("roxo");
    expect(bundle.readings.primeira.reference).toBe("Is 41,13-20");
    expect(bundle.readings.salmo.reference).toContain("144");
    expect(bundle.readings.evangelho.reference).toBe("Mt 11,11-15");
    expect(bundle.readings.segunda).toBeNull();
    expect(bundle.readings.primeira.fullTextAuthorized).toBe(false);
    expect(bundle.homilyStatus.available).toBe(false);
    expect(bundle.officialSources.length).toBeGreaterThanOrEqual(3);
  });

  it("inclui 2ª leitura em Solenidades (Imaculada Conceição 08/12 e Aparecida 12/10) e Domingos", () => {
    const imaculada = resolveDailyLiturgy("2026-12-08");
    expect(imaculada.hasSecondReading).toBe(true);
    expect(imaculada.readings.segunda?.reference).toBe("Ef 1,3-6.11-12");
    expect(imaculada.liturgy.colorKey).toBe("branco");

    const aparecida = resolveDailyLiturgy("2026-10-12");
    expect(aparecida.hasSecondReading).toBe(true);
    expect(aparecida.readings.evangelho.reference).toBe("Jo 2,1-11");

    const sunday = resolveDailyLiturgy("2026-07-19");
    expect(sunday.hasSecondReading).toBe(true);
    expect(sunday.readings.segunda).not.toBeNull();
  });
});
