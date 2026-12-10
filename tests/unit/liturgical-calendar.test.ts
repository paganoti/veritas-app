import { describe, expect, it } from "vitest";
import {
  computeEasterSundayUtc,
  computeFirstSundayOfAdventUtc,
  resolveLiturgicalDay,
} from "@/services/liturgical-calendar";

describe("Calendário Litúrgico Inteligente", () => {
  it("calcula corretamente o Domingo de Páscoa para múltiplos anos", () => {
    expect(computeEasterSundayUtc(2025).toISOString().slice(0, 10)).toBe("2025-04-20");
    expect(computeEasterSundayUtc(2026).toISOString().slice(0, 10)).toBe("2026-04-05");
    expect(computeEasterSundayUtc(2027).toISOString().slice(0, 10)).toBe("2027-03-28");
  });

  it("calcula corretamente o 1º Domingo do Advento", () => {
    expect(computeFirstSundayOfAdventUtc(2026).toISOString().slice(0, 10)).toBe("2026-11-29");
  });

  it("identifica Advento (roxo), 3º Domingo Gaudete (rosa) e Natal (branco)", () => {
    const advent = resolveLiturgicalDay("2026-12-09");
    expect(advent.seasonKey).toBe("advento");
    expect(advent.colorKey).toBe("roxo");
    expect(advent.heroArtwork.title).toBe("A Anunciação");

    const gaudete = resolveLiturgicalDay("2026-12-13");
    expect(gaudete.seasonKey).toBe("advento");
    expect(gaudete.colorKey).toBe("rosa");

    const christmas = resolveLiturgicalDay("2026-12-25");
    expect(christmas.seasonKey).toBe("natal");
    expect(christmas.colorKey).toBe("branco");
    expect(christmas.celebrationName).toContain("Natal");
    expect(christmas.heroArtwork.title).toBe("Adoração dos Pastores");
  });

  it("identifica Quaresma, Sexta-feira Santa, Páscoa e Pentecostes como Solenidade (não período separado)", () => {
    const ashWed = resolveLiturgicalDay("2026-02-18");
    expect(ashWed.seasonKey).toBe("quaresma");
    expect(ashWed.colorKey).toBe("roxo");
    expect(ashWed.heroArtwork.title).toBe("Cristo no deserto");

    const goodFriday = resolveLiturgicalDay("2026-04-03");
    expect(goodFriday.seasonKey).toBe("triduo-pascal");
    expect(goodFriday.colorKey).toBe("vermelho");
    expect(goodFriday.heroArtwork.title).toBe("Cristo Crucificado");

    const easter = resolveLiturgicalDay("2026-04-05");
    expect(easter.seasonKey).toBe("tempo-pascal");
    expect(easter.colorKey).toBe("branco");
    expect(easter.heroArtwork.title).toBe("A Ressurreição");

    const pentecost = resolveLiturgicalDay("2026-05-24");
    expect(pentecost.seasonKey).toBe("tempo-pascal");
    expect(pentecost.isPentecost).toBe(true);
    expect(pentecost.colorKey).toBe("vermelho");
    expect(pentecost.celebrationRank).toBe("Solenidade");
    expect(pentecost.heroArtwork.title).toBe("Pentecostes");
  });

  it("reconhece solenidades do Calendário Próprio do Brasil (CNBB) e Tempo Comum", () => {
    const aparecida = resolveLiturgicalDay("2026-10-12");
    expect(aparecida.celebrationName).toContain("Aparecida");
    expect(aparecida.celebrationRank).toBe("Solenidade");
    expect(aparecida.colorKey).toBe("branco");

    const ordinary = resolveLiturgicalDay("2026-07-14");
    expect(ordinary.seasonKey).toBe("tempo-comum");
    expect(ordinary.colorKey).toBe("verde");
  });

  it("seleciona pinturas de festas, memórias e domingos conforme o calendário", () => {
    expect(resolveLiturgicalDay("2026-01-11").heroArtwork.title).toBe("O Batismo de Cristo");
    expect(resolveLiturgicalDay("2026-03-29").heroArtwork.title).toBe("A entrada de Cristo em Jerusalém");
    expect(resolveLiturgicalDay("2026-05-17").heroArtwork.title).toBe("A Ascensão de Cristo");
    expect(resolveLiturgicalDay("2026-08-06").heroArtwork.title).toBe("A Transfiguração");
    expect(resolveLiturgicalDay("2026-10-04").heroArtwork.title).toBe("São Francisco no deserto");
    expect(resolveLiturgicalDay("2026-12-08").heroArtwork.title).toBe("A Imaculada Conceição do Escorial");
    expect(resolveLiturgicalDay("2026-12-10").heroArtwork.title).toBe("Nossa Senhora de Loreto");
    expect(resolveLiturgicalDay("2028-12-10").heroArtwork.title).toBe("A Anunciação");
  });
});
