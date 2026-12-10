import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { AVATAR_BYTES_LIMIT, AVATAR_CODE, DEFAULT_AVATAR_CODE, PROFILE_AVATAR_BUCKET, profileAvatarUrl } from "@/config/avatars";
import { normalizeAvatarImage } from "@/lib/supabase/avatar-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function PUT(request: Request) {
  const supabase = await createServerSupabaseClient();
  const user = (await supabase?.auth.getUser())?.data.user;
  if (!supabase || !user) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  if (Number(request.headers.get("content-length")) > AVATAR_BYTES_LIMIT + 16_384) {
    return NextResponse.json({ error: "Imagem de até 2 MB." }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }
  const kind = form.get("kind");
  const selected = form.get("code");
  if (
    !["official", "custom", "default"].includes(String(kind)) ||
    (kind === "official" && (typeof selected !== "string" || !AVATAR_CODE.test(selected)))
  ) {
    return NextResponse.json({ error: "Escolha um avatar válido." }, { status: 400 });
  }

  const bucket = supabase.storage.from(PROFILE_AVATAR_BUCKET);
  let imagePath: string | null = null;
  if (kind === "custom") {
    const image = form.get("image");
    if (!(image instanceof File)) return NextResponse.json({ error: "Escolha uma imagem." }, { status: 400 });
    let bytes: Buffer;
    try {
      bytes = await normalizeAvatarImage(image, 256);
    } catch (error) {
      return NextResponse.json({
        error: error instanceof Error && error.message.startsWith("Escolha")
          ? error.message : "A imagem não pôde ser lida. Use PNG, JPEG ou WebP.",
      }, { status: 400 });
    }
    imagePath = `${user.id}/${randomUUID()}.webp`;
    const upload = await bucket.upload(imagePath, bytes, { contentType: "image/webp" });
    if (upload.error) return NextResponse.json({ error: "Não foi possível enviar a imagem." }, { status: 502 });
  }

  const code = kind === "official" ? String(selected) : null;
  const saved = await supabase.rpc("veritas_save_avatar", { p_code: code, p_path: imagePath });
  if (saved.error) {
    if (imagePath) {
      const current = await supabase.rpc("veritas_avatar_profile");
      if (!current.error && current.data?.custom_avatar_path !== imagePath) await bucket.remove([imagePath]);
    }
    return NextResponse.json({
      error: saved.error.code === "22023" ? "Este avatar está indisponível." : "Não foi possível salvar o avatar na conta.",
    }, { status: saved.error.code === "22023" ? 400 : 502 });
  }

  if (typeof saved.data === "string" && profileAvatarUrl(saved.data, user.id)) {
    await bucket.remove([saved.data]);
  }
  const profile = kind === "custom" ? (await supabase.rpc("veritas_avatar_profile")).data : null;
  return NextResponse.json({
    avatarCode: code ?? profile?.avatar_code ?? DEFAULT_AVATAR_CODE,
    customAvatarUrl: profileAvatarUrl(imagePath, user.id),
  });
}
