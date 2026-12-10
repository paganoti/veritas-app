import { describe, expect, it } from "vitest";
import { normalizeText } from "@/lib/utils";
import { globalSearch } from "@/repositories/research-repository";
import {
  avatarFileSchema,
  customStudyPathSchema,
  loginSchema,
  registerSchema,
} from "@/schemas/veritas";

describe("Normalização e Busca Global", () => {
  it("normaliza acentos e pontuação em português", () => {
    expect(normalizeText("São Tomás de Aquino — Fé e Razão!")).toBe(
      "sao tomas de aquino fe e razao"
    );
  });

  it("encontra conteúdos reais em múltiplas categorias sem acentuação exata", () => {
    const res = globalSearch({ q: "eucaristia", pageSize: 20 });
    expect(res.total).toBeGreaterThan(10);
    expect(res.results.length).toBeGreaterThan(0);
    expect(Object.keys(res.countsByType).length).toBeGreaterThan(2);
  });

  it("encontra santos brasileiros por nome", () => {
    const res = globalSearch({ q: "anchieta", type: "saint" });
    expect(res.total).toBeGreaterThanOrEqual(1);
    expect(res.results[0]?.title.toLowerCase()).toContain("anchieta");
  });
});

describe("Validação de Schemas (Zod)", () => {
  it("valida login, cadastro, trilha personalizada e upload de avatar", () => {
    expect(loginSchema.safeParse({ email: "invalido", password: "123" }).success).toBe(false);
    expect(
      loginSchema.safeParse({ email: "fiel@veritas.app", password: "senha-segura-123" }).success
    ).toBe(true);

    expect(
      registerSchema.safeParse({
        displayName: "João",
        email: "joao@veritas.app",
        password: "password123",
        confirmPassword: "different",
      }).success
    ).toBe(false);

    expect(
      customStudyPathSchema.safeParse({
        title: "Estudo dos Padres Apostólicos",
        level: "Intermediário",
        steps: [{ id: "1", title: "Ler Didaqué", kind: "document", refCode: "DOC-0114", completed: false }],
      }).success
    ).toBe(true);

    expect(avatarFileSchema.safeParse({ size: 5_000_000, type: "image/png" }).success).toBe(false);
    expect(avatarFileSchema.safeParse({ size: 500_000, type: "image/svg+xml" }).success).toBe(false);
    expect(avatarFileSchema.safeParse({ size: 500_000, type: "image/webp" }).success).toBe(true);
  });
});
