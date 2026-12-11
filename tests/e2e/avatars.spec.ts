import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { memberTest } from "./member-test";

memberTest("Galeria oficial filtra sem acentos, seleciona por teclado e preserva a escolha", async ({ page }) => {
  await page.goto("/configuracoes");
  await page.getByRole("button", { name: "Alterar avatar", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Escolha seu avatar" });
  const search = dialog.getByRole("searchbox", { name: "Buscar avatar" });
  await search.fill("Sao Bento");
  const bento = dialog.getByRole("button", { name: /São Bento/ });
  await expect(bento).toBeVisible();
  await bento.focus();
  await page.keyboard.press("Enter");
  await expect(bento).toHaveAttribute("aria-pressed", "true");
  await expect(dialog.getByText("Prévia")).toBeVisible();
  await dialog.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.locator('header img[src*="sao-bento"]')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('header img[src*="sao-bento"]')).toHaveCount(1);
});

memberTest("Avatar pessoal tem prévia, recorte, cancelamento, persistência e remoção", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const image = await sharp({
    create: { width: 480, height: 320, channels: 3, background: "#733e47" },
  }).png().toBuffer();
  const file = { name: "avatar-teste.png", mimeType: "image/png", buffer: image };

  await page.goto("/configuracoes");
  const open = page.getByRole("button", { name: "Alterar avatar", exact: true });
  await open.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Escolha seu avatar" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Santas", exact: true }).click();
  await expect(dialog.getByRole("button", { name: "Santas", exact: true })).toHaveAttribute("aria-pressed", "true");

  const input = dialog.getByLabel("Arquivo do avatar");
  await input.setInputFiles({
    name: "arquivo-falso.png", mimeType: "image/png", buffer: Buffer.from("<svg>arquivo falso</svg>"),
  });
  await expect(dialog.getByRole("alert")).toContainText("PNG, JPEG ou WebP válido");
  await input.setInputFiles(file);
  await expect(dialog.getByRole("img", { name: "Prévia do recorte quadrado" })).toBeVisible();
  await dialog.getByRole("slider", { name: "Zoom" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("slider", { name: "Zoom" })).toHaveValue("101");
  await dialog.getByRole("button", { name: "Cancelar" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('header img[src^="/api/avatars/me/image"]')).toHaveCount(0);

  await open.click();
  await input.setInputFiles(file);
  await dialog.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Avatar salvo." })).toBeVisible();
  const avatar = page.locator('header img[src^="/api/avatars/me/image"]').first();
  await expect(page.locator('header img[src^="/api/avatars/me/image"]')).toHaveCount(1);
  await page.goto("/minha-colecao");
  await expect(page.locator('header img[src^="/api/avatars/me/image"]')).toHaveCount(2);
  await expect(page.locator('main img[src^="/api/avatars/me/image"]')).toHaveCount(1);

  await page.goto("/configuracoes");
  await open.click();
  await dialog.getByRole("button", { name: "Remover imagem personalizada" }).click();
  await dialog.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(avatar).toHaveCount(0);
  await page.reload();
  await expect(avatar).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Configurações", level: 1 })).toBeVisible();
});

test("Operações de conta e administração recusam visitante", async ({ request }) => {
  expect((await request.put("/api/avatars/me", { multipart: { kind: "default" } })).status()).toBe(401);
  expect((await request.get("/api/avatars/me/image")).status()).toBe(401);
  expect((await request.get("/api/avatars/admin")).status()).toBe(403);
  expect((await request.put("/api/avatars/admin")).status()).toBe(403);
});
