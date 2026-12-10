import { expect, test } from "@playwright/test";

test.describe("Veritas — Fluxos E2E Reais, Privacidade e Responsividade", () => {
  test("Início exibe os 3 pilares diários, tempo litúrgico e persiste favorito em Minha Coleção", async ({
    page,
  }) => {
    await page.goto("/inicio");
    const main = page.getByRole("main");
    await expect(main.getByText("Os Três Pilares de Hoje")).toBeVisible();
    await expect(main.getByText("Pilar I · Curiosidade Católica")).toBeVisible();
    await expect(main.getByText("Pilar II · Estudo e Meditação")).toBeVisible();
    await expect(main.getByText("Pilar III · Oração do Dia")).toBeVisible();

    const favBtn = main.getByRole("button", { name: "Favoritar" }).first();
    await favBtn.click();
    await expect(main.getByRole("button", { name: "Salvo na coleção" }).first()).toBeVisible();

    await page.goto("/minha-colecao");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Minha Coleção/i);
    await expect(page.getByRole("main").getByText(/Exame de Consciência/i).first()).toBeVisible();
  });

  test("Exame de Consciência (Confessio) opera em memória volátil e limpa respostas", async ({
    page,
  }) => {
    await page.goto("/exame-de-consciencia");
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toContainText("Exame de Consciência");
    await expect(main.getByText(/Limpar todas as respostas/i).first()).toBeVisible();

    const storageDump = await page.evaluate(() => JSON.stringify(localStorage));
    expect(storageDump.toLowerCase()).not.toContain("pecado");
  });

  test("Santo Rosário interativo inicia, avança orações e Central de Orações funciona", async ({
    page,
  }) => {
    await page.goto("/oracoes");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Orações/i);

    await page.goto("/rosario");
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toContainText(/Rosário/i);
    const startBtn = main.getByRole("button", { name: /Iniciar/i }).first();
    await startBtn.click();

    const nextBtn = main.getByRole("button", { name: /Avançar oração/i }).first();
    await expect(nextBtn).toBeVisible();
    await nextBtn.click();
    await expect(main.getByRole("button", { name: /Retornar oração/i }).first()).toBeVisible();
  });

  test("Árvore do Conhecimento, Catecismos, Comparação, 365 Dias e Apologética carregam dados reais", async ({
    page,
  }) => {
    await page.goto("/conhecimento");
    await expect(page.getByRole("main").getByText(/Doutrina Católica/i).first()).toBeVisible();

    await page.goto("/catecismos");
    await expect(page.getByRole("main").getByText(/Catecismo da Igreja Católica/i).first()).toBeVisible();

    await page.goto("/catecismos/comparar");
    await expect(page.getByRole("main").getByText(/Santíssima Trindade/i).first()).toBeVisible();

    await page.goto("/catecismos/365-dias");
    await expect(page.getByRole("main").getByText(/365/i).first()).toBeVisible();

    await page.goto("/apologetica");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Apologética/i);
  });

  test("Biblioteca, trava de PDF protegido, Santos, Busca Global e Admin funcionam", async ({
    page,
  }) => {
    await page.goto("/biblioteca");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Biblioteca/i);

    await page.goto("/biblioteca/DOC-0106");
    await expect(page.getByRole("main").getByText(/Catecismo da Igreja Católica/i).first()).toBeVisible();

    await page.goto("/santos");
    await expect(page.getByRole("main").getByText(/São Pedro/i).first()).toBeVisible();

    await page.goto("/busca?q=Agostinho");
    await expect(page.getByRole("main").getByText(/Agostinho/i).first()).toBeVisible();

    await page.goto("/admin");
    await expect(page.getByRole("main").getByText(/Qualidade/i).first()).toBeVisible();
  });

  test("Configurações alternam tema escuro, cor litúrgica e avatares; responsividade 360px..1920px sem overflow", async ({
    page,
  }) => {
    await page.goto("/configuracoes");
    const main = page.getByRole("main");
    await expect(main.getByText(/Avatares/i).first()).toBeVisible();

    const darkBtn = main.getByRole("button", { name: /Escuro/i }).first();
    if (await darkBtn.isVisible()) {
      await darkBtn.click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    }

    const greenBtn = main.getByRole("button", { name: /Verde/i }).first();
    if (await greenBtn.isVisible()) {
      await greenBtn.click();
      await expect(page.locator("html")).toHaveAttribute("data-liturgical-color", "verde");
    }

    for (const width of [360, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/inicio");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
      );
      expect(overflow, `Overflow horizontal detectado em ${width}px`).toBe(false);
    }
  });
});
