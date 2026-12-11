import fs from "fs";
import path from "path";
import { describe, expect, it, vi } from "vitest";
import {
  ROSARY_MYSTERY_ARTWORK,
  ROSARY_SET_COVER_ARTWORK,
} from "@/config/rosary-artwork";
import { getMonthlySacredArt } from "@/services/monthly-sacred-art";
import { resolveDailyLiturgy } from "@/services/daily-liturgy";
import { loadLiturgyReader, parseVaticanExcerpt } from "@/services/liturgy-reader";
import { getScriptureParagraphs } from "@/services/liturgy-scripture";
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

describe("Liturgia Diária", () => {
  it("resolve a 2ª Semana do Advento (10/12/2026) com as referências do dia", () => {
    const bundle = resolveDailyLiturgy("2026-12-10", "America/Fortaleza");
    expect(bundle.liturgicalWeekLabel).toBe("2ª Semana do Advento");
    expect(bundle.liturgy.colorKey).toBe("roxo");
    expect(bundle.readings.primeira.reference).toBe("Is 41,13-20");
    expect(bundle.readings.salmo.reference).toContain("144");
    expect(bundle.readings.evangelho.reference).toBe("Mt 11,11-15");
    expect(bundle.readings.segunda).toBeNull();
    expect(bundle.officialSources.length).toBeGreaterThanOrEqual(3);
  });

  it("exibe o conteúdo da primeira leitura, do salmo e do Evangelho mesmo sem a API no dia coberto localmente", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    try {
      const day = await loadLiturgyReader("2026-12-11", "America/Fortaleza");
      expect(day.readings.map(({ id }) => id)).toEqual(["primeira", "salmo", "evangelho"]);
      expect(day.readings[0].passages[0].paragraphs?.[0]).toContain("Santo de Israel");
      expect(day.readings[1].passages[0].paragraphs).toHaveLength(4);
      expect(day.readings[2].passages[0].paragraphs?.[0]).toContain("crianças sentadas");
      expect(day.reflection).toContain("João Batista");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("usa o calendário remoto e resolve a segunda leitura e o cântico do terceiro domingo do Advento", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
      data: "13/12/2026",
      leituras: {
        primeiraLeitura: [{ referencia: "Is 61,1-2.10-11" }],
        salmo: [{ referencia: "Sl Lc 1" }],
        segundaLeitura: [{ referencia: "1Ts 5,16-24" }],
        evangelho: [{ referencia: "Jo 1,6-8.19-28" }],
      },
    })));
    try {
      const day = await loadLiturgyReader("2026-12-13", "America/Fortaleza");
      expect(day.readings[1].passages[0].paragraphs?.[0]).toContain("minha alma engrandece");
      expect(day.readings[2].passages[0].paragraphs?.[0]).toContain("Alegrem-se");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("resolve o salmo com dupla numeração e uma leitura que atravessa dois capítulos", async () => {
    expect((await getScriptureParagraphs("Sl 97(98),1.2-3ab.3cd-4"))?.[0]).toContain("cântico novo");
    const gospel = await getScriptureParagraphs("Mt 9,35–10,1.6-8");
    expect(gospel?.[0]).toContain("doze discípulos");
    expect(gospel?.[1]).toContain("ovelhas perdidas");
    expect(await getScriptureParagraphs("Mt 250,1")).toBeNull();
  });

  it("apresenta um trecho breve e atribuído apenas quando o Evangelho coincide", () => {
    const html = `<section><h2>Evangelho do Dia</h2><p>Segundo Mateus</p><p>11,16-19</p></section>
      <section class="section section--evidence"><div><h2>As palavras dos Papas</h2></div><div>
        <p>Primeiro trecho de teste que inclui uma express&atilde;o em portugu&ecirc;s com acentos para verificar a conversão e o limite de palavras do comentário atribuído.</p>
        <p>(<i>Papa Francisco, homilia de teste</i>)</p></div></section>`;
    const commentary = parseVaticanExcerpt(html, "Mt 11,16-19");
    expect(commentary?.attribution).toBe("Papa Francisco");
    expect(commentary?.excerpt).toContain("expressão em português");
    expect(commentary?.excerpt.split(" ").length).toBeLessThanOrEqual(20);
    expect(parseVaticanExcerpt(html, "Mt 11,11-15")).toBeNull();
    const inlineByline = html.replace("</p>\n        <p>(", " (");
    expect(parseVaticanExcerpt(inlineByline, "Mt 11,16-19")?.attribution).toBe("Papa Francisco");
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
