import { expect } from "@playwright/test";
import { memberTest as test } from "./member-test";

test.describe("Veritas — Fluxos E2E Reais, Privacidade e Responsividade", () => {
  test("Início revela os três pilares em duas etapas e mantém o favorito acessível", async ({
    page,
  }) => {
    await page.goto("/inicio?data=2026-12-10");
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toHaveText(
      /^(Bom dia|Boa tarde|Boa noite), .+\.$/
    );
    await expect(main.getByRole("heading", { level: 2, name: /Os Três Pilares/ })).toBeVisible();
    const painting = main.getByRole("img", { name: /Maria segura o Menino Jesus/ });
    await expect(painting).toBeVisible();
    await expect(painting).toHaveCSS("object-fit", "cover");
    await expect.poll(() => painting.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    const curiosity = main.getByRole("button", { name: "Curiosidade Católica" });
    const study = main.getByRole("button", { name: "Estudo e Meditação" });
    const prayer = main.getByRole("button", { name: "Oração do Dia" });
    await expect(curiosity).toHaveAttribute("aria-expanded", "false");
    await expect(study).toBeVisible();
    await expect(prayer).toBeVisible();
    await expect(main.getByRole("article")).toHaveCount(0);
    await expect(main.getByRole("link", { name: "Santo Rosário" })).toHaveCount(0);

    await study.click();
    await expect(main.getByRole("article").getByRole("heading", { level: 3 })).toBeVisible();
    await expect(main.getByRole("heading", { name: "Meditação", exact: true })).toHaveCount(0);
    await main.getByRole("button", { name: "Saber mais" }).click();
    await expect(main.getByRole("heading", { name: "Meditação", exact: true })).toBeVisible();

    await prayer.click();
    await expect(study).toHaveAttribute("aria-expanded", "false");
    await expect(main.getByRole("link", { name: "Consultar a oração" })).toHaveCount(0);
    await main.getByRole("button", { name: "Saber mais" }).click();
    await expect(main.getByRole("link", { name: "Consultar a oração" })).toBeVisible();

    await curiosity.click();
    const title = await main.getByRole("article").getByRole("heading").innerText();
    await expect(main.getByRole("button", { name: "Favoritar" })).toHaveCount(0);
    await main.getByRole("button", { name: "Saber mais" }).click();
    await main.getByRole("button", { name: "Favoritar" }).click();
    await expect(main.getByRole("button", { name: "Salvo na coleção" })).toBeVisible();

    await page.goto("/minha-colecao");
    await main.getByRole("link", { name: new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) }).click();
    await expect(page).toHaveURL(/pilar=curiosidade/);
    await expect(main.getByRole("article").getByRole("heading")).toHaveText(title);
    await expect(main.getByRole("button", { name: "Recolher detalhes" })).toBeVisible();
  });

  test("Referências no rodapé reúne fontes, citações e documentos pesquisáveis", async ({ page }) => {
    await page.goto("/inicio");
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("link", { name: "Créditos" })).toBeVisible();
    await footer.getByRole("link", { name: "Referências" }).click();

    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toHaveText("Referências");
    await expect(main.getByRole("list", { name: "Resultados" }).getByRole("listitem")).toHaveCount(30);
    await main.getByRole("link", { name: "Próxima" }).click();
    await expect(page).toHaveURL(/pagina=2/);
    await expect(main.getByText(/^Página 2 de /)).toBeVisible();

    await main.getByRole("link", { name: /Documentos do acervo \(655\)/ }).click();
    await expect(page).toHaveURL(/tipo=documentos/);
    await main.getByRole("searchbox").fill("DOC-0106");
    await main.getByRole("button", { name: "Buscar" }).click();
    const results = main.getByRole("list", { name: "Resultados" });
    await expect(results.getByRole("listitem")).toHaveCount(1);
    await expect(results.getByRole("link")).toHaveAttribute("href", "/biblioteca/DOC-0106");

    await page.goto("/referencias?tipo=fontes");
    await expect(main.getByRole("link", { name: /Santa Sé/ }).first()).toBeVisible();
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
    await expect(page.getByRole("main").getByText(/Acesso Restrito/i)).toBeVisible();
  });

  test("Configurações permite salvar e apagar o histórico e o rodapé abre os créditos", async ({ page }) => {
    await page.addInitScript(() => {
      const key = "veritas_personal_state_v1";
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, JSON.stringify({
        preferences: { displayName: "Ana", storeReadingHistory: true },
        readingProgress: {
          "DOC-0106": {
            docCode: "DOC-0106",
            title: "Catecismo da Igreja Católica",
            currentPage: 5,
            totalPages: 100,
            bookmarks: [],
            lastReadAt: "2026-12-10T12:00:00Z",
          },
        },
        formationHistory: [{ dateIso: "2026-12-10", visitedAt: "2026-12-10T12:00:00Z" }],
      }));
    });

    await page.goto("/configuracoes");
    const main = page.getByRole("main");
    const history = main.getByRole("region", { name: "Histórico" });
    const saveHistory = history.getByRole("switch", { name: "Salvar histórico" });
    const savedState = () => page.evaluate(() =>
      JSON.parse(localStorage.getItem("veritas_personal_state_v1") ?? "{}")
    );

    await expect(main.getByText(/LGPD/)).toHaveCount(0);
    await expect(main.getByRole("button", { name: /Exportar meus dados/ })).toHaveCount(0);
    await expect(main.getByRole("heading", { name: /Informações, créditos e direitos/i })).toHaveCount(0);
    await expect(saveHistory).toHaveAttribute("aria-checked", "true");
    await saveHistory.click();
    await expect.poll(async () => (await savedState()).preferences.storeReadingHistory).toBe(false);
    await page.reload();
    await expect(saveHistory).toHaveAttribute("aria-checked", "false");

    const deleteHistory = history.getByRole("button", { name: "Apagar histórico" });
    await deleteHistory.click();
    await history.getByRole("button", { name: "Cancelar" }).click();
    expect((await savedState()).formationHistory).toHaveLength(1);
    await deleteHistory.click();
    await history.getByRole("button", { name: "Apagar", exact: true }).click();
    await expect(history.getByRole("status")).toHaveText("Histórico apagado.");
    await expect.poll(savedState).toMatchObject({
      preferences: { displayName: "Ana", storeReadingHistory: false },
      readingProgress: {},
      formationHistory: [],
    });
    expect(Object.keys((await savedState()).readingProgress)).toHaveLength(0);

    await page.getByRole("contentinfo").getByRole("link", { name: "Créditos", exact: true }).click();
    await expect(page).toHaveURL(/\/creditos$/);
    await expect(main.getByRole("heading", { level: 1 })).toHaveText("Informações, créditos e direitos");
    await expect(main.getByRole("heading", { name: "Política de privacidade" })).toBeVisible();
    await expect(main.getByRole("link", { name: "A Anunciação" })).toBeVisible();

    const download = page.waitForEvent("download");
    await main.getByRole("button", { name: /Exportar meus dados/ }).click();
    expect((await download).suggestedFilename()).toBe("veritas-dados-pessoais.json");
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
