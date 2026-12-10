import { expect, test } from "@playwright/test";

test.describe("Exame de Consciência (Confessio → Veritas) — Fluxo Completo, Privacidade e Responsividade", () => {
  test("percorre as 8 etapas com Modo de Concentração, adaptação contextual, pulo de pergunta/seção, revisão opcional e privacidade de rede", async ({
    page,
    viewport,
  }) => {
    const capturedRequests: Array<{ url: string; method: string; postData: string | null }> = [];
    page.on("request", (req) => {
      capturedRequests.push({
        url: req.url(),
        method: req.method(),
        postData: req.postData(),
      });
    });

    await page.goto("/exame-de-consciencia");
    const main = page.getByRole("main");

    // Etapa 1 — Escolha da intenção
    await expect(main.getByRole("heading", { level: 1 })).toContainText(
      "Exame de Consciência"
    );
    await expect(
      main.getByText("O que você gostaria de refletir hoje?")
    ).toBeVisible();
    await expect(
      main.getByRole("button", { name: /Prefiro apenas escolher o tipo de exame/i })
    ).toBeVisible();

    await main
      .getByRole("button", { name: /Quero me preparar para a Confissão/i })
      .click();

    // Etapa 2 — Escolha da modalidade (todas as 5 presentes, recomendação discreta para Dez Mandamentos)
    await expect(
      main.getByRole("heading", { level: 1, name: /Escolha o tipo de exame/i })
    ).toBeVisible();
    await expect(
      main.getByRole("heading", { name: "Exame Rápido" })
    ).toBeVisible();
    await expect(
      main.getByRole("heading", { name: "Exame Completo" })
    ).toBeVisible();
    await expect(
      main.getByRole("heading", { name: "Exame para Jovens" })
    ).toBeVisible();
    await expect(
      main.getByRole("heading", { name: "Exame pelos Dez Mandamentos" })
    ).toBeVisible();
    await expect(
      main.getByRole("heading", { name: "Exame pelas Bem-aventuranças" })
    ).toBeVisible();
    await expect(main.getByText(/Sugerida/i)).toBeVisible();

    // Seleciona Exame Rápido (independente da recomendação)
    await main.getByRole("button", { name: /Exame Rápido/i }).click();

    // Etapa 3 — Momento de vida opcional (testa adaptação contextual para Estudante)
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
      await expect(page.locator("aside[aria-label='Navegação principal']")).toHaveCount(0);
    }

    const progressbar = main.getByRole("progressbar", {
      name: /Progresso de navegação do exame/i,
    });
    await expect(progressbar).toHaveAttribute("aria-valuenow", "1");
    await expect(progressbar).toHaveAttribute("aria-valuemax", "6");

    // Verifica adaptação de exemplo para Estudante na pergunta 1
    await expect(
      main.getByText(/Oferecer os estudos a Deus antes de começar/i)
    ).toBeVisible();

    // Seleciona resposta e testa "Limpar resposta" e nova seleção
    await main.getByRole("radio", { name: "Com fidelidade" }).click();
    await expect(main.getByRole("button", { name: /Limpar resposta/i })).toBeVisible();
    await main.getByRole("button", { name: /Limpar resposta/i }).click();
    await expect(main.getByRole("button", { name: /Limpar resposta/i })).toHaveCount(0);

    await main.getByRole("radio", { name: "Na maioria das vezes" }).click();

    // Expande fundamentação doutrinária e verifica links reais do Veritas
    await main
      .getByRole("button", { name: /Fundamentação doutrinária e aprofundamento/i })
      .click();
    await expect(main.getByText(/Ensinamento oficial da Igreja/i)).toBeVisible();
    await expect(main.getByRole("link", { name: /Central de Orações/i })).toBeVisible();

    // Avança para pergunta 2 e verifica preservação ao voltar
    await main.getByRole("button", { name: /Próxima pergunta/i }).click();
    await expect(progressbar).toHaveAttribute("aria-valuenow", "2");

    await main.getByRole("button", { name: /^Voltar$/i }).click();
    await expect(progressbar).toHaveAttribute("aria-valuenow", "1");
    await expect(
      main.getByRole("radio", { name: "Na maioria das vezes" })
    ).toHaveAttribute("aria-checked", "true");

    // Avança para pergunta 2, pula pergunta 2, marca neutra na 3, pula seção da 3 para 4
    await main.getByRole("button", { name: /Próxima pergunta/i }).click();
    await main.getByRole("button", { name: /Pular pergunta/i }).click();
    await expect(progressbar).toHaveAttribute("aria-valuenow", "3");

    await main.getByRole("button", { name: "Não se aplica" }).click();
    await main.getByRole("button", { name: /Pular seção/i }).click();
    await expect(progressbar).toHaveAttribute("aria-valuenow", "4");

    // Vai para a pergunta 5 e verifica prompt adaptado para Estudante
    await main.getByRole("button", { name: /Próxima pergunta/i }).click();
    await expect(progressbar).toHaveAttribute("aria-valuenow", "5");
    await expect(main.getByRole("heading", { level: 1 })).toContainText(
      /estudos e compromissos acadêmicos/i
    );
    await main.getByRole("radio", { name: "Poucas vezes" }).click();

    // Pergunta 6 -> Concluir perguntas
    await main.getByRole("button", { name: /Próxima pergunta/i }).click();
    await expect(progressbar).toHaveAttribute("aria-valuenow", "6");
    await main.getByRole("button", { name: /Concluir perguntas/i }).click();

    // Etapa 6 — Revisão opcional (sem diagnósticos ou listas de pecados)
    await expect(
      main.getByRole("heading", { level: 1, name: /Revisão das suas reflexões/i })
    ).toBeVisible();
    await main
      .getByRole("button", { name: /Ver minhas reflexões desta sessão \(3\)/i })
      .click();
    await expect(main.getByText("Na maioria das vezes")).toBeVisible();
    await expect(main.getByText("Poucas vezes")).toBeVisible();

    // Segue para Etapa 7 — Encerramento (limpa automaticamente a memória volátil)
    await main.getByRole("button", { name: /Seguir para o encerramento/i }).click();
    await expect(
      main.getByRole("heading", { level: 1, name: /Concluído em paz/i })
    ).toBeVisible();
    await expect(main.getByText(/Ato de Contrição/i)).toBeVisible();
    await expect(main.getByText(/Fontes Verificadas deste Exame/i)).toBeVisible();

    // Aciona botão explícito de apagar todas as respostas
    await main.getByRole("button", { name: /Apagar todas as respostas/i }).click();
    await expect(
      main.getByText(/Todas as respostas desta sessão foram apagadas/i)
    ).toBeVisible();

    // Etapa 8 — Orientações para a Confissão (base documental foundations.jsonl)
    await main
      .getByRole("button", { name: /Orientações para a Confissão/i })
      .click();
    await expect(
      main.getByRole("heading", {
        level: 1,
        name: /Orientações para a Confissão/i,
      })
    ).toBeVisible();
    await expect(main.getByText(/Saudação e Sinal da Cruz/i)).toBeVisible();
    await expect(
      main.getByText(/Fundamentos doutrinários e pastorais/i)
    ).toBeVisible();

    // Auditoria de Privacidade: zero persistência em localStorage, sessionStorage, cookies, URL e rede
    const privacyAudit = await page.evaluate(() => ({
      localStorage: JSON.stringify(localStorage),
      sessionStorage: JSON.stringify(sessionStorage),
      cookies: document.cookie,
      url: window.location.href,
    }));

    const sensitiveTokens = [
      "Na maioria das vezes",
      "Poucas vezes",
      "Não se aplica",
      "rap-1",
      "rap-5",
      "preparar-confissao",
    ];
    for (const token of sensitiveTokens) {
      expect(privacyAudit.localStorage).not.toContain(token);
      expect(privacyAudit.sessionStorage).not.toContain(token);
      expect(privacyAudit.cookies).not.toContain(token);
      expect(privacyAudit.url).not.toContain(token);
    }

    for (const req of capturedRequests) {
      const payload = `${req.url} ${req.postData ?? ""}`;
      for (const token of sensitiveTokens) {
        expect(
          payload,
          `Dado sensível do exame transmitido em requisição: ${req.url}`
        ).not.toContain(token);
      }
      expect(req.method).not.toBe("POST");
    }
  });

  test("permite alternar todas as 5 modalidades, reiniciar exame e respeita tema escuro, cor litúrgica e responsividade sem overflow", async ({
    page,
  }) => {
    await page.goto("/exame-de-consciencia");
    const main = page.getByRole("main");

    // Testa seleção de Exame para Jovens e Exame pelas Bem-aventuranças via Alterar modalidade
    await main
      .getByRole("button", { name: /Prefiro apenas escolher o tipo de exame/i })
      .click();
    await main.getByRole("button", { name: /Exame para Jovens/i }).click();
    await main.getByRole("button", { name: /Jovem/i }).click();
    await main.getByRole("button", { name: /Pular oração e iniciar exame/i }).click();

    await expect(main.getByText("Exame para Jovens")).toBeVisible();
    await main.getByRole("button", { name: /Alterar modalidade/i }).click();
    await expect(
      main.getByRole("heading", { level: 1, name: /Escolha o tipo de exame/i })
    ).toBeVisible();

    await main
      .getByRole("button", { name: /Exame pelas Bem-aventuranças/i })
      .click();
    await main.getByRole("button", { name: /Pular esta etapa/i }).click();
    await main.getByRole("button", { name: /^Iniciar exame$/i }).click();
    await expect(main.getByRole("heading", { level: 1 })).toContainText(
      /Bem-aventurados os pobres em espírito/i
    );

    // Testa alternância Tema Escuro no cabeçalho reduzido durante o Modo de Concentração
    const themeToggle = page.getByRole("button", {
      name: /Mudar para tema escuro|Mudar para tema claro/i,
    });
    await themeToggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await themeToggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    // Verifica adaptação litúrgica ativa no documento
    await expect(page.locator("html")).toHaveAttribute(
      "data-liturgical-adapt",
      "true"
    );
    await expect(page.locator("html")).toHaveAttribute(
      "data-liturgical-color",
      /roxo|branco|verde|vermelho|rosa/
    );

    // Testa Reiniciar exame
    await main.getByRole("button", { name: /^Reiniciar$/i }).click();
    await expect(
      main.getByText("O que você gostaria de refletir hoje?")
    ).toBeVisible();

    // Testa responsividade em múltiplos viewports sem overflow horizontal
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
