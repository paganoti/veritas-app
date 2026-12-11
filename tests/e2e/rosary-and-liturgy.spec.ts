import { expect } from "@playwright/test";
import { memberTest as test } from "./member-test";

test.describe("Santo Rosário, Arte Sacra Mensal e Liturgia Diária — E2E Real", () => {
  test("Rosário exibe os 4 conjuntos com pinturas, galeria de 5 mistérios, modal com contas interativas e oração guiada", async ({
    page,
  }) => {
    await page.goto("/rosario");
    const main = page.getByRole("main");

    await expect(
      main.getByRole("heading", { level: 1, name: /Santo Rosário/i })
    ).toBeVisible();

    // Testa seleção dos 4 conjuntos e atualização das pinturas
    const setNames = [
      { short: /Gozosos/i, full: "Mistérios Gozosos" },
      { short: /Luminosos/i, full: "Mistérios Luminosos" },
      { short: /Dolorosos/i, full: "Mistérios Dolorosos" },
      { short: /Gloriosos/i, full: "Mistérios Gloriosos" },
    ];

    for (const item of setNames) {
      await main.getByRole("radio", { name: item.short }).click();
      await expect(
        main.getByRole("heading", { level: 2, name: item.full })
      ).toBeVisible();
    }

    // Verifica que todas as pinturas renderizadas carregaram com naturalWidth > 0
    const brokenImages = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll("main img")) as HTMLImageElement[];
      return imgs
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.src);
    });
    expect(brokenImages).toEqual([]);

    // Abre o modal do 1º Mistério Glorioso e testa contador de 10 Ave-Marias
    await main.getByRole("button", { name: /1º Mistério:/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(/Pai Nosso/i).first()).toBeVisible();
    await dialog.getByRole("button", { name: "Marcar 3ª Ave-Maria" }).click();
    await expect(dialog.getByText("3 de 10")).toBeVisible();
    await dialog.getByRole("button", { name: /Fechar meditação do mistério/i }).click();
    await expect(dialog).toHaveCount(0);

    // Inicia oração guiada, testa avançar, retornar, pausar, retomar e encerrar
    await main
      .getByRole("button", { name: /Iniciar Santo Rosário Guiado/i })
      .click();
    await expect(
      main.getByRole("button", { name: /Avançar oração/i })
    ).toBeVisible();
    await main.getByRole("button", { name: /Avançar oração/i }).click();
    await expect(
      main.getByRole("button", { name: /Retornar oração/i })
    ).toBeEnabled();

    await main.getByRole("button", { name: /^Pausar$/i }).click();
    await expect(main.getByText(/Oração em Pausa/i)).toBeVisible();
    await main.getByRole("button", { name: /Retomar oração/i }).click();
    await expect(
      main.getByRole("button", { name: /Avançar oração/i })
    ).toBeVisible();

    await main.getByRole("button", { name: /^Encerrar$/i }).click();
    await expect(
      main.getByRole("heading", { level: 1, name: /Santo Rosário/i })
    ).toBeVisible();

    // Verifica seção educativa de Arte Sacra Mensal presente sem gamificação
    await expect(main.getByText(/Devoção Tradicional da Igreja/i)).toBeVisible();
  });

  test("Início abre a liturgia completa com leituras, salmo e reflexão e permite trocar de data", async ({
    page,
  }) => {
    await page.goto("/inicio?data=2026-12-10");
    const main = page.getByRole("main");

    // 3 Pilares continuam preservados como funcionalidade principal
    await expect(main.getByRole("heading", { level: 2, name: /Os Três Pilares/ })).toBeVisible();
    // Bloco compacto de Liturgia do Dia presente
    await expect(main.getByText("Liturgia do dia")).toBeVisible();
    await expect(main.getByText("Is 41,13-20")).toBeVisible();
    await expect(main.getByText("Mt 11,11-15")).toBeVisible();
    await expect(main.getByRole("heading", { name: "Nossa Senhora de Loreto" })).toBeVisible();
    await expect(main.getByText(/Santa Casa da Encarnação/)).toBeVisible();

    // Navega para a página completa da liturgia
    await main.getByRole("link", { name: /Ver a liturgia completa/i }).click();
    await expect(page).toHaveURL(/\/liturgia\?data=2026-12-10/);

    await expect(
      main.getByRole("heading", { level: 1, name: /Leituras da missa/i })
    ).toBeVisible();
    await expect(
      main.getByRole("heading", { level: 2, name: "2ª Semana do Advento" })
    ).toBeVisible();

    await expect(main.getByRole("region", { name: "Primeira leitura" })).toContainText("Is 41,13-20");
    await expect(main.getByRole("region", { name: "Salmo responsorial" })).toContainText("144");
    await expect(main.getByRole("region", { name: "Evangelho" })).toContainText("Mt 11,11-15");
    await expect(main.getByRole("link", { name: "edição litúrgica da CNBB" })).toBeVisible();

    await main.getByRole("link", { name: "Ver as leituras de amanhã" }).click();
    await expect(page).toHaveURL(/\/liturgia\?data=2026-12-11/);
    await expect(main.getByRole("region", { name: "Primeira leitura" })).toContainText("Santo de Israel");
    await expect(main.getByRole("region", { name: "Salmo responsorial" })).toContainText("correntes de águas");
    await expect(main.getByRole("region", { name: "Evangelho" })).toContainText("crianças sentadas");
    await expect(main.getByRole("region", { name: "Homilia e reflexão" })).toContainText("João Batista chamou à conversão");

    await page.goto("/liturgia?data=2026-12-13");
    await expect(main.getByRole("region", { name: "Salmo responsorial" })).toContainText("minha alma engrandece");
    await expect(main.getByRole("region", { name: "Segunda leitura" })).toContainText("1Ts 5,16-24");

    await page.goto("/liturgia?data=2026-07-19");
    await expect(main.getByRole("region", { name: "Primeira leitura" })).toContainText("que cuidas de todos");
    await expect(main.getByRole("region", { name: "Salmo responsorial" })).toContainText("pronto a perdoar");
    await expect(main.getByRole("region", { name: "Segunda leitura" })).toContainText("Rm 8,26-27");
    await expect(main.getByRole("region", { name: "Homilia e reflexão" })).toContainText("Papa Bento XVI");

    // Responsividade sem overflow
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth + 1
      );
      expect(overflow, `Overflow horizontal na liturgia em ${width}px`).toBe(false);
    }
  });
});
