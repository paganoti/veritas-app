import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

test("cadastro confirmado, sessão, logout e recuperação com Supabase real", async ({ page, request }) => {
  test.skip(process.env.PLAYWRIGHT_SUPABASE_REAL !== "1", "Exige autorização para usar uma conta descartável no projeto Supabase.");
  test.setTimeout(90_000);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) throw new Error("Configure as credenciais do projeto de teste Supabase.");

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const email = `veritas-landing-${randomUUID()}@example.com`;
  const password = randomUUID();
  const newPassword = randomUUID();
  let userId: string | undefined;
  let signupToken: string | undefined;
  let recoveryToken: string | undefined;

  try {
    // Gera o mesmo token que o Supabase enviaria por e-mail, sem entregar mensagens.
    await page.route("**/auth/v1/signup**", async (route) => {
      const submitted = route.request().postDataJSON();
      const redirectTo = new URL(route.request().url()).searchParams.get("redirect_to");
      if (submitted.email !== email || !redirectTo?.endsWith("/auth/callback")) {
        return route.fulfill({ status: 400, json: { message: "Cadastro de teste inválido." } });
      }
      const generated = await admin.auth.admin.generateLink({
        type: "signup",
        email,
        password: submitted.password,
        options: { data: submitted.data },
      });
      if (generated.error) return route.fulfill({ status: 400, json: { code: generated.error.code } });
      signupToken = generated.data.properties.hashed_token;
      userId = generated.data.user.id;
      return route.fulfill({ json: { user: generated.data.user } });
    });

    await page.goto("/auth/cadastro");
    await page.getByLabel("Nome de exibição").fill("Veritas Verificação");
    await page.getByLabel("E-mail").fill(email);
    await page.getByLabel("Senha", { exact: true }).fill(password);
    await page.getByLabel("Confirmação de senha").fill(password);
    await page.getByRole("button", { name: "Criar conta", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Confira seu e-mail");
    expect(signupToken).toBeTruthy();
    await page.goto(`/auth/callback?type=signup&token_hash=${encodeURIComponent(signupToken!)}`);
    await expect(page).toHaveURL(/\/inicio$/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

    await page.goto("/");
    await expect(page).toHaveURL(/\/inicio$/);
    await page.reload();
    await expect(page).toHaveURL(/\/inicio$/);
    await page.goto("/configuracoes");
    await page.getByRole("button", { name: "Sair da conta" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { name: /Formação católica diária/ })).toBeVisible();

    async function login(secret: string) {
      await page.goto("/auth/login");
      await page.getByLabel("E-mail").fill(email);
      await page.getByLabel("Senha", { exact: true }).fill(secret);
      await page.getByRole("button", { name: "Entrar", exact: true }).click();
      await expect(page).toHaveURL(/\/inicio$/);
    }

    await login(password);
    expect((await page.request.get("/api/search?q=Rosário")).ok()).toBeTruthy();
    await page.goto("/configuracoes");
    await page.getByRole("button", { name: "Sair da conta" }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.route("**/auth/v1/recover**", async (route) => {
      const submitted = route.request().postDataJSON();
      const redirectTo = new URL(route.request().url()).searchParams.get("redirect_to");
      if (submitted.email !== email || !redirectTo?.endsWith("/auth/callback")) {
        return route.fulfill({ status: 400, json: { message: "Recuperação de teste inválida." } });
      }
      const generated = await admin.auth.admin.generateLink({ type: "recovery", email });
      if (generated.error) return route.fulfill({ status: 400, json: { code: generated.error.code } });
      recoveryToken = generated.data.properties.hashed_token;
      return route.fulfill({ json: {} });
    });

    await page.goto("/auth/recuperar-senha");
    await page.getByLabel("E-mail").fill(email);
    await page.getByRole("button", { name: "Enviar link de recuperação" }).click();
    await expect(page.getByRole("status")).toContainText("link de recuperação");
    expect(recoveryToken).toBeTruthy();
    await page.goto(`/auth/callback?type=recovery&token_hash=${encodeURIComponent(recoveryToken!)}`);
    await expect(page).toHaveURL(/\/auth\/nova-senha$/);
    await page.getByLabel("Nova senha", { exact: true }).fill(newPassword);
    await page.getByLabel("Confirmação de senha").fill(newPassword);
    await page.getByRole("button", { name: "Salvar nova senha" }).click();
    await expect(page).toHaveURL(/\/inicio$/);
    await page.goto("/configuracoes");
    await page.getByRole("button", { name: "Sair da conta" }).click();
    await expect(page).toHaveURL(/\/$/);
    await login(newPassword);
    expect((await request.get("/inicio", { maxRedirects: 0 })).status()).toBe(307);
  } finally {
    if (userId) {
      const cleanup = await admin.auth.admin.deleteUser(userId);
      expect(cleanup.error?.code).toBeUndefined();
    }
  }
});
