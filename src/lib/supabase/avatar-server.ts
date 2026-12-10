import sharp from "sharp";
import type { SupabaseClient } from "@supabase/supabase-js";
import { INITIAL_AVATAR_CATALOG, officialAvatarUrl, type AvatarRecord } from "@/config/avatars";
import { validateAvatarFile } from "@/lib/avatar-file";
import { createServerSupabaseClient } from "./server";

export async function readAvatarCatalog(client?: SupabaseClient | null, includeInactive = false) {
  const supabase = client === undefined ? await createServerSupabaseClient() : client;
  if (supabase) {
    try {
      const { data, error } = await supabase.rpc("veritas_avatar_catalog", { include_inactive: includeInactive });
      if (!error && Array.isArray(data)) return data as AvatarRecord[];
    } catch {
      // A instalação local continua utilizável sem o catálogo remoto.
    }
  }
  return INITIAL_AVATAR_CATALOG.filter((entry) => includeInactive || entry.is_active);
}

export async function readVisibleAvatarCatalog() {
  return (await readAvatarCatalog()).filter((entry) => entry.is_active && officialAvatarUrl(entry.image_path));
}

export async function normalizeAvatarImage(file: File, size: number, official = false) {
  const expectedFormat = await validateAvatarFile(file);
  const source = sharp(Buffer.from(await file.arrayBuffer()), {
    limitInputPixels: 24_000_000,
    failOn: "error",
  });
  const meta = await source.metadata();
  if (meta.format !== expectedFormat || (meta.pages ?? 1) !== 1) {
    throw new Error("Use uma imagem estática PNG, JPEG ou WebP.");
  }
  if (official && (meta.width !== meta.height || !meta.hasAlpha)) {
    throw new Error("O avatar oficial precisa ser quadrado e ter transparência.");
  }
  const { data, info } = await source.rotate().resize(size, size, {
    fit: "cover",
    kernel: official ? "nearest" : "lanczos3",
  }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (official && !data.some((alpha, index) => index % 4 === 3 && alpha === 0)) {
    throw new Error("O avatar oficial precisa ter pixels transparentes no fundo.");
  }
  return sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .webp(official ? { lossless: true } : { quality: 86 })
    .toBuffer();
}
