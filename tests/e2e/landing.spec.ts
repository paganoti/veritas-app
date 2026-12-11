import { expect, test } from "@playwright/test";

test("landing pública, seções, tema e caminhos de autenticação", async ({ page }) => {
  const resources: string[] = [];
  page.on("request", (request) => resources.push(request.url()));

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("Veritas — Fé, Conhecimento e Tradição");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Formação católica diária\s*ao alcance de todos\./);
  await expect(page.getByRole("complementary")).toHaveCount(0);
  await expect(page.getByRole("img", { name: /Nossa Senhora de cabeça inclinada/ })).toBeVisible();
  expect(resources.some((url) => /\.pdf(?:\?|$)|\/api\/avatars|\/api\/search|\/api\/library/.test(url))).toBe(false);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /compartilhar\.webp$/);
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(canonical && new URL(canonical).pathname).toBe("/");

  await page.getByRole("link", { name: "Conhecer os recursos" }).click();
  await expect(page).toHaveURL(/#recursos$/);
  await page.getByText("Todos os recursos", { exact: true }).click();
  await expect(page.getByText("Personalização de perfil")).toBeVisible();

  const theme = page.locator("#veritas-public");
  await expect(theme).toHaveAttribute("data-public-theme", "dark");
  await page.getByRole("button", { name: "Ativar tema claro" }).click();
  await expect(theme).toHaveAttribute("data-public-theme", "light");
  await page.reload();
  await expect(theme).toHaveAttribute("data-public-theme", "light");

  await page.getByRole("link", { name: "Começar agora" }).click();
  await expect(page).toHaveURL(/\/auth\/cadastro$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Comece sua jornada");
  await expect(theme).toHaveAttribute("data-public-theme", "light");
  for (const name of ["Nome de exibição", "E-mail", "Senha", "Confirmação de senha"]) {
    await expect(page.getByLabel(name, { exact: true })).toBeVisible();
  }
  await page.getByRole("link", { name: "Já tenho conta" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bem-vindo ao Veritas");
  await page.getByRole("link", { name: "Esqueci minha senha" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Recuperar senha");
});

test("proteção de páginas e APIs antes do login", async ({ request }) => {
  for (const path of ["/inicio", "/exame-de-consciencia", "/configuracoes", "/biblioteca/DOC-0106", "/admin"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(307);
    expect(response.headers().location).toMatch(/\/auth\/login$/);
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
  }

  for (const path of ["/api/search?q=Rosário", "/api/library/DOC-0106/file", "/api/avatars/me/image"]) {
    expect((await request.get(path)).status(), path).toBe(401);
  }

  const expired = await request.get("/auth/callback?next=/auth/nova-senha", { maxRedirects: 0 });
  expect(expired.headers().location).toContain("/auth/recuperar-senha?erro=link");
  const injection = await request.get("/auth/callback?next=//example.com", { maxRedirects: 0 });
  expect(injection.headers().location).toMatch(/\/auth\/login\?erro=link$/);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/referencias");
  expect(sitemap).not.toContain("/configuracoes");
});

test("larguras, teclado e integração litúrgica", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(hasOverflow, `overflow em ${width}px`).toBe(false);
    await expect(page.getByRole("link", { name: "Criar conta gratuita" })).toBeVisible();
  }

  const primary = page.getByRole("link", { name: "Criar conta gratuita" });
  const site = page.locator("#veritas-public");
  const colors = ["roxo", "branco", "verde", "vermelho", "rosa"];
  const current = await page.locator("html").getAttribute("data-liturgical-color");
  expect(colors).toContain(current);
  await expect(site).toHaveAttribute("data-liturgical-color", current!);
  const readPalette = () => site.evaluate((element, liturgicalColors) => {
    const button = element.querySelector<HTMLElement>(".public-hero .public-button-primary")!;
    const editorial = element.querySelectorAll(".public-hero-eyebrow, #landing-title em, #pillars-title");
    button.style.transitionProperty = "none";
    return liturgicalColors.map((color) => {
      element.setAttribute("data-liturgical-color", color);
      const buttonStyle = getComputedStyle(button);
      return {
        action: buttonStyle.backgroundColor,
        foreground: buttonStyle.color,
        surface: getComputedStyle(element).backgroundColor,
        editorial: Array.from(editorial, (text) => getComputedStyle(text).color),
      };
    });
  }, colors);

  const dark = await readPalette();
  await page.getByRole("button", { name: "Ativar tema claro" }).click();
  await expect(site).toHaveAttribute("data-public-theme", "light");
  const light = await readPalette();
  for (const palette of [dark, light]) {
    expect(new Set(palette.map(({ action }) => action)).size).toBe(colors.length);
    expect(new Set(palette.map(({ surface }) => surface)).size).toBe(1);
    for (const { action, editorial } of palette) {
      expect(editorial).toEqual([action, action, action]);
    }
  }
  for (const [index, entry] of dark.entries()) {
    expect(entry.action).not.toBe(light[index].action);
    expect(entry.foreground).not.toBe(light[index].foreground);
  }
  await expect(primary).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(site).toHaveAttribute("data-liturgical-color", current!);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Pular para o conteúdo" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.getByLabel("Menu", { exact: true }).focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("navigation", { name: "Menu móvel" });
  await expect(menu).toBeVisible();
  await menu.getByRole("link", { name: "Conteúdos" }).click();
  await expect(page).toHaveURL(/#conteudos$/);
});
