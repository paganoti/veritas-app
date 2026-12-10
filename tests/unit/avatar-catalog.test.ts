import { describe, expect, it } from "vitest";
import {
  AVATAR_CATEGORIES,
  avatarSearchText,
  INITIAL_AVATAR_CATALOG,
  officialAvatarUrl,
  profileAvatarUrl,
} from "@/config/avatars";
import { getAvatarFileFormat } from "@/lib/avatar-file";
import { getSaintById } from "@/repositories/research-repository";

describe("Catálogo de avatares", () => {
  it("registra 50 personagens com slugs únicos e vínculos válidos", () => {
    expect(INITIAL_AVATAR_CATALOG).toHaveLength(50);
    expect(new Set(INITIAL_AVATAR_CATALOG.map((item) => item.slug)).size).toBe(50);
    expect(new Set(INITIAL_AVATAR_CATALOG.map((item) => item.avatar_code)).size).toBe(50);
    for (const item of INITIAL_AVATAR_CATALOG) {
      expect(AVATAR_CATEGORIES[item.category]).toBeTruthy();
      expect(item.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(item.is_active).toBe(true);
      expect(item.image_path).toBe(`/avatars/${item.category}/${item.slug}.webp`);
      for (const size of [32, 64, 128, 256]) {
        expect(item.thumbnails[String(size)]).toBe(`/avatars/thumbnails/${item.slug}-${size}.webp`);
      }
      if (item.saint_code) expect(getSaintById(item.saint_code)).toBeTruthy();
    }
  });

  it("indexa nomes acentuados e variantes da enciclopédia", () => {
    const bento = INITIAL_AVATAR_CATALOG.find((item) => item.slug === "sao-bento")!;
    expect(avatarSearchText(bento)).toContain("sao bento");
    const antonio = INITIAL_AVATAR_CATALOG.find((item) => item.slug === "santo-antonio-de-padua")!;
    expect(avatarSearchText(antonio)).toContain("santo antonio de lisboa");
  });

  it("rejeita caminhos de terceiros e formatos falsificados", () => {
    expect(officialAvatarUrl("https://example.com/sao-bento.webp")).toBeUndefined();
    expect(officialAvatarUrl("/avatars/thumbnails/../sao-bento.webp")).toBeUndefined();
    expect(officialAvatarUrl("/avatars/thumbnails/sao-bento-32.webp")).toBe("/avatars/thumbnails/sao-bento-32.webp");
    const version = "deadbeef-aaaa-4444-8888-000000000000";
    expect(profileAvatarUrl(`outra-conta/${version}.webp`, "minha-conta")).toBeNull();
    expect(profileAvatarUrl(`minha-conta/${version}.webp`, "minha-conta")).toBe(`/api/avatars/me/image?v=${version}`);
    expect(getAvatarFileFormat(new TextEncoder().encode("<svg>fake</svg>"))).toBeNull();
    expect(getAvatarFileFormat(Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0]))).toBe("png");
  });
});
