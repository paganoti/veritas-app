import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AVATAR_BYTES_LIMIT, AVATAR_CATEGORIES, AVATAR_CODE, OFFICIAL_AVATAR_BUCKET } from "@/config/avatars";
import { getSaintById } from "@/repositories/research-repository";
import { normalizeAvatarImage, readAvatarCatalog } from "@/lib/supabase/avatar-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const avatarSchema = z.object({
  avatar_code: z.string().regex(AVATAR_CODE),
  slug: z.string().min(2).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  label: z.string().trim().min(2).max(100),
  category: z.enum(["jesus", "nossa-senhora", "santos", "santas", "arcanjos", "simbolos"]),
  description: z.string().trim().max(500),
  saint_code: z.string().nullable(),
  search_keywords: z.array(z.string().trim().min(1).max(80)).max(24),
  sort_order: z.number().int().min(0).max(100_000),
  is_active: z.boolean(),
});
const sizes = [32, 64, 128, 256, 512];

async function adminClient() {
  const supabase = await createServerSupabaseClient();
  const user = (await supabase?.auth.getUser())?.data.user;
  if (!supabase || !user) return null;
  const profile = await supabase.rpc("veritas_avatar_profile");
  return profile.data?.role === "admin" ? supabase : null;
}

export async function GET() {
  const client = await adminClient();
  if (!client) return NextResponse.json({ error: "Acesso administrativo necessário." }, { status: 403 });
  return NextResponse.json({ avatars: await readAvatarCatalog(client, true), categories: AVATAR_CATEGORIES });
}

export async function PUT(request: Request) {
  const client = await adminClient();
  if (!client) return NextResponse.json({ error: "Acesso administrativo necessário." }, { status: 403 });
  if (Number(request.headers.get("content-length")) > AVATAR_BYTES_LIMIT + 32_768) {
    return NextResponse.json({ error: "Envie uma imagem de até 2 MB." }, { status: 413 });
  }

  let form: FormData;
  let parsed: ReturnType<typeof avatarSchema.safeParse>;
  try {
    form = await request.formData();
    parsed = avatarSchema.safeParse(JSON.parse(String(form.get("avatar"))));
  } catch {
    return NextResponse.json({ error: "Metadados inválidos." }, { status: 400 });
  }
  if (!parsed.success) {
    return NextResponse.json({ error: "Confira o código, o nome, o nome do arquivo e a ordem." }, { status: 400 });
  }
  const input = parsed.data;
  if (input.saint_code && !getSaintById(input.saint_code)) {
    return NextResponse.json({ error: "O santo informado não está na enciclopédia." }, { status: 400 });
  }
  const existing = (await readAvatarCatalog(client, true)).find((item) => item.avatar_code === input.avatar_code);
  let imagePath = existing?.image_path ?? "";
  let thumbnails = existing?.thumbnails ?? {};
  const image = form.get("image");
  const bucket = client.storage.from(OFFICIAL_AVATAR_BUCKET);
  const uploaded: string[] = [];
  if (image instanceof File && image.size > 0) {
    let original: Buffer;
    try {
      original = await normalizeAvatarImage(image, 512, true);
    } catch (error) {
      return NextResponse.json({
        error: error instanceof Error && error.message.startsWith("O avatar")
          ? error.message : "Envie uma imagem quadrada com transparência, de até 2 MB.",
      }, { status: 400 });
    }

    const folder = `${input.slug}/${randomUUID()}`;
    const variants: Record<string, string> = {};
    for (const size of sizes) {
      const path = `${folder}/${size}.webp`;
      const data = size === 512 ? original : await sharp(original).resize(size, size, { kernel: "nearest" })
        .webp({ lossless: true }).toBuffer();
      const upload = await bucket.upload(path, data, { contentType: "image/webp", cacheControl: "31536000" });
      if (upload.error) {
        if (uploaded.length) await bucket.remove(uploaded);
        return NextResponse.json({ error: "Não foi possível enviar as imagens do avatar." }, { status: 502 });
      }
      uploaded.push(path);
      variants[String(size)] = `storage:${path}`;
    }
    imagePath = variants["512"];
    thumbnails = variants;
  }
  if (input.is_active && !imagePath) {
    return NextResponse.json({ error: "Envie a imagem antes de ativar o avatar." }, { status: 400 });
  }
  const result = await client.rpc("veritas_manage_avatar", {
    p_avatar: { ...input, image_path: imagePath, thumbnails },
  });
  if (result.error) {
    if (uploaded.length && ["22023", "23505", "42501"].includes(result.error.code)) await bucket.remove(uploaded);
    return NextResponse.json({ error: result.error.code === "23505" ? "Já existe um avatar com esse nome de arquivo." : "Não foi possível salvar o avatar." }, { status: 502 });
  }
  return NextResponse.json({ avatar: result.data });
}
