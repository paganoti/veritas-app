import { PROFILE_AVATAR_BUCKET, profileAvatarUrl } from "@/config/avatars";
import { getAvatarFileFormat } from "@/lib/avatar-file";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  const user = (await supabase?.auth.getUser())?.data.user;
  if (!supabase || !user) return new Response(null, { status: 401 });

  const profile = await supabase.rpc("veritas_avatar_profile");
  const path = profile.data?.custom_avatar_path;
  if (!profileAvatarUrl(path, user.id)) return new Response(null, { status: 404 });

  const { data } = await supabase.storage.from(PROFILE_AVATAR_BUCKET).download(path);
  if (!data || getAvatarFileFormat(new Uint8Array(await data.slice(0, 12).arrayBuffer())) !== "webp") {
    return new Response(null, { status: 404 });
  }
  return new Response(data, {
    headers: { "Content-Type": "image/webp", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
