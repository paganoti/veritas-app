import { expect } from "@playwright/test";
import { memberTest as test } from "./member-test";

test.describe("Exame de Consciência — 6 Modalidades, Botões WCAG, Privacidade e Modo Foco", () => {
  test("percorre as 8 etapas com 6 modalidades ampliadas, CIC §§1854–1864, adaptação contextual e privacidade de rede", async ({
    page,
    viewport,
  }) => {
    const capturedRequests: Array<{
      url: string;
      method: string;
      postData: string | null;
    }> = [];
    page.on("request", (req) => {
      capturedRequests.push({
        url: req.url(),
        method: req.method(),
        postData: req.postData(),
      });
    });

    await page.goto("/exame-de-consciencia");
    const main = page.getByRole("main");

    // Etapa 1 — Escolha da intenção + nota CIC §§1854–1864
    await expect(main.getByRole("heading", { level: 1 })).toContainText(
      "Exame de Consciência"
    );
    await expect(
      main.getByText("O que você gostaria de refletir hoje?")
    ).toBeVisible();

    await main
      .getByRole("button", { name: /Distinção entre pecado mortal e pecado venial/i })
      .click();
    await expect(main.getByText("Matéria grave:")).toBeVisible();
    await expect(main.getByText("Pleno conhecimento:")).toBeVisible();
    await expect(main.getByText("Consentimento deliberado:")).toBeVisible();

    await main
      .getByRole("button", { name: /Quero me preparar para a Confissão/i })
      .click();

    // Etapa 2 — Todas as 6 modalidades com contagens ampliadas reais
    await expect(
      main.getByRole("heading", { level: 1, name: /Escolha o tipo de exame/i })
    ).toBeVisible();
    await expect(main.getByRole("button", { name: /Exame Rápido.*15 perguntas/i })).toBeVisible();
    await expect(main.getByRole("button", { name: /Exame para Jovens.*32 perguntas/i })).toBeVisible();
    await expect(main.getByRole("button", { name: /Exame Completo.*56 perguntas/i })).toBeVisible();
    await expect(main.getByRole("button", { name: /Exame pelos Dez Mandamentos.*77 perguntas/i })).toBeVisible();
    await expect(main.getByRole("button", { name: /Exame Aprofundado para Adultos.*98 perguntas/i })).toBeVisible();
    await expect(main.getByRole("button", { name: /Exame pelas Bem-aventuranças.*24 perguntas/i })).toBeVisible();

    // Seleciona Exame Rápido (15 perguntas)
    await main.getByRole("button", { name: /Exame Rápido/i }).click();

    // Etapa 3 — Momento de vida opcional (Estudante)
    await expect(
      main.getByRole("heading", {
        level: 1,
        name: /Qual é o seu momento de vida\?/i,
      })
    ).toBeVisible();
    await main.getByRole("button", { name: /Estudante/i }).click();

    // Etapa 4 — Oração preparatória opcional
    await expect(
      main.getByRole("heading", { level: 1, name: /Invocação ao Espírito Santo/i })
    ).toBeVisible();
    await main.getByRole("button", { name: /^Iniciar exame$/i }).click();

    // Etapa 5 — Exame guiado + Modo de Concentração
    await expect(page.getByText(/Modo de Concentração/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /Sair do exame/i })).toBeVisible();
    if ((viewport?.width ?? 1440) >= 1024) {
      await expect(
        page.locator("aside[aria-label='Navegação principal']")
      ).toHaveCount(0);
    }

    const progressbar = main.getByRole("progressbar", {
      name: /Progresso de navegação do exame/i,
    });
    await expect(progressbar).toHaveAttribute("aria-valuenow", "1");
    await expect(progressbar).toHaveAttribute("aria-valuemax", "15");

    // Verifica adaptação contextual para Estudante
    await expect(
      main.getByText(/Oferecer os estudos a Deus antes de iniciar/i)
    ).toBeVisible();

    // Seleciona resposta, testa Limpar resposta e seleciona novamente
    await main.getByRole("radio", { name: "Com fidelidade" }).click();
    await expect(
      main.getByRole("button", { name: /Limpar resposta/i })
    ).toBeVisible();
    await main.getByRole("button", { name: /Limpar resposta/i }).click();
    await expect(
      main.getByRole("button", { name: /Limpar resposta/i })
    ).toHaveCount(0);

    await main.getByRole("radio", { name: "Na maioria das vezes" }).click();

    // Fundamentação doutrinária expansível
    await main
      .getByRole("button", { name: /Fundamentação doutrinária e aprofundamento/i })
      .click();
    await expect(main.getByText(/Ensinamento oficial da Igreja/i)).toBeVisible();

    // Avança e testa retorno preservando resposta
    await main.getByRole("button", { name: /Próxima pergunta/i }).click();
    await expect(progressbar).toHaveAttribute("aria-valuenow", "2");
    await main.getByRole("button", { name: /^Voltar$/i }).click();
    await expect(
      main.getByRole("radio", { name: "Na maioria das vezes" })
    ).toHaveAttribute("aria-checked", "true");

    // Testa Pular seção (1º Mandamento -> 2º Mandamento)
    await main.getByRole("button", { name: /Pular seção/i }).click();
    await expect(progressbar).toHaveAttribute("aria-valuenow", "3");
    await main.getByRole("button", { name: "Não se aplica" }).click();

    // Encerra para Revisão opcional
    await main.getByRole("button", { name: /Encerrar exame/i }).click();
    await expect(
      main.getByRole("heading", { level: 1, name: /Revisão das suas reflexões/i })
    ).toBeVisible();
    await main
      .getByRole("button", { name: /Ver minhas reflexões desta sessão \(2\)/i })
      .click();
    await expect(main.getByText("Na maioria das vezes")).toBeVisible();

    // Etapa 7 — Encerramento
    await main
      .getByRole("button", { name: /Seguir para o encerramento/i })
      .click();
    await expect(
      main.getByRole("heading", { level: 1, name: /Concluído em paz/i })
    ).toBeVisible();
    await main
      .getByRole("button", { name: /Apagar todas as respostas/i })
      .click();
    await expect(
      main.getByText(/Todas as respostas desta sessão foram apagadas/i)
    ).toBeVisible();

    // Etapa 8 — Orientações para a Confissão
    await main
      .getByRole("button", { name: /Orientações para a Confissão/i })
      .click();
    await expect(
      main.getByRole("heading", {
        level: 1,
        name: /Orientações para a Confissão/i,
      })
    ).toBeVisible();

    // Auditoria estrita de privacidade
    const audit = await page.evaluate(() => ({
      localStorage: JSON.stringify(localStorage),
      sessionStorage: JSON.stringify(sessionStorage),
      cookies: document.cookie,
      url: window.location.href,
    }));

    for (const token of [
      "Na maioria das vezes",
      "Não se aplica",
      "EXQ-006",
      "preparar-confissao",
    ]) {
      expect(audit.localStorage).not.toContain(token);
      expect(audit.sessionStorage).not.toContain(token);
      expect(audit.cookies).not.toContain(token);
      expect(audit.url).not.toContain(token);
      for (const req of capturedRequests) {
        expect(`${req.url} ${req.postData ?? ""}`).not.toContain(token);
      }
    }
    for (const req of capturedRequests) {
      expect(req.method).not.toBe("POST");
    }
  });

  test("alterna entre Exame Aprofundado e Bem-aventuranças, tema escuro, cor litúrgica e responsividade", async ({
    page,
  }) => {
    await page.goto("/exame-de-consciencia");
    const main = page.getByRole("main");

    await main
      .getByRole("button", { name: /Prefiro apenas escolher o tipo de exame/i })
      .click();
    await main
      .getByRole("button", { name: /Exame Aprofundado para Adultos/i })
      .click();
    await main.getByRole("button", { name: /Adulto/i }).click();
    await main.getByRole("button", { name: /Pular oração e iniciar exame/i }).click();

    const progressbar = main.getByRole("progressbar", {
      name: /Progresso de navegação do exame/i,
    });
    await expect(progressbar).toHaveAttribute("aria-valuemax", "98");

    await main.getByRole("button", { name: /Alterar modalidade/i }).click();
    await main
      .getByRole("button", { name: /Exame pelas Bem-aventuranças/i })
      .click();
    await main.getByRole("button", { name: /Pular esta etapa/i }).click();
    await main.getByRole("button", { name: /^Iniciar exame$/i }).click();
    await expect(progressbar).toHaveAttribute("aria-valuemax", "24");

    const themeToggle = page.getByRole("button", {
      name: /Mudar para tema escuro|Mudar para tema claro/i,
    });
    await themeToggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await themeToggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await expect(page.locator("html")).toHaveAttribute(
      "data-liturgical-adapt",
      "true"
    );

    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth + 1
      );
      expect(overflow, `Overflow horizontal no exame em ${width}px`).toBe(false);
    }
  });
});
