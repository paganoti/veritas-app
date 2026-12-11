import { expect } from "@playwright/test";
import { memberTest as test } from "./member-test";

test("biblioteca abre PDFs do Storage no leitor e mantém edições não liberadas fechadas", async ({ page }) => {
  await page.goto("/biblioteca");
  await page.getByRole("button", { name: "PDF online", exact: true }).click();
  await expect(page).toHaveURL(/online=1/);
  await page.getByRole("searchbox", { name: "Buscar obras na Biblioteca" }).fill("São Boaventura");
  await page.getByRole("button", { name: "Buscar", exact: true }).click();
  await expect(page).toHaveURL(/[?&]q=/);
  await page.getByRole("link", { name: /São Boaventura/ }).click();
  await expect(page).toHaveURL(/DOC-0083/);
  await expect(page.getByText(/PDF integral disponível · CC BY 4.0/)).toBeVisible();

  const storageRead = page.waitForResponse((response) =>
    response.url().includes("/storage/v1/object/sign/veritas-library-pdfs/") && response.ok()
  );
  await page.getByRole("button", { name: /Abrir leitor integrado/ }).click();
  await storageRead;
  const canvas = page.locator("canvas[aria-label^='Página ']");
  await expect(canvas).toBeVisible({ timeout: 20_000 });
  await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => element.width)).toBeGreaterThan(300);
  await expect(canvas).toHaveAttribute("aria-label", /Página 1 de 268/);
  await page.getByRole("button", { name: "Próxima página" }).click();
  await expect(canvas).toHaveAttribute("aria-label", /Página 2 de 268/);

  const download = await page.request.get("/api/library/DOC-0083/file", { maxRedirects: 0 });
  expect(download.status()).toBe(307);
  const bytes = await page.request.get(download.headers().location, { headers: { Range: "bytes=0-4" } });
  expect(bytes.status()).toBe(206);
  expect(await bytes.text()).toBe("%PDF-");

  await page.goto("/biblioteca/DOC-0109");
  await expect(page.getByText("PDF integral disponível · Distribuição autorizada")).toBeVisible();
  const batchFile = await page.request.get("/api/library/DOC-0109/file", { maxRedirects: 0 });
  expect(batchFile.status()).toBe(307);
  expect(new URL(batchFile.headers().location).pathname).toContain("/veritas-library-pdfs/editions/");
  await page.getByRole("button", { name: /Abrir leitor integrado/ }).click();
  await expect(canvas).toHaveAttribute("aria-label", /Página 1 de \d+/, { timeout: 20_000 });

  await page.goto("/biblioteca/DOC-0511");
  await expect(page.getByRole("heading", { name: "PDF integral indisponível" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Abrir leitor integrado/ })).toHaveCount(0);
  expect((await page.request.get("/api/library/DOC-0511/file")).status()).toBe(403);
});
