import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AVATAR_CODE, DEFAULT_AVATAR_CODE, profileAvatarUrl } from "@/config/avatars";

export function isSupabaseServerConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export async function createServerSupabaseClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseServerConfigured()) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(
          cookiesToSet: Array<{
            name: string;
            value: string;
            options?: CookieOptions;
          }>
        ) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Chamado dentro de Server Component (leitura apenas); middleware atualiza cookies.
          }
        },
      },
    }
  );
}

export const getVerifiedUser = cache(async () => {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  return error ? null : data.user;
});

export async function getCurrentUserContext(): Promise<{
  configured: boolean;
  authenticated: boolean;
  user: {
    id: string;
    email: string;
    displayName: string;
    role: "member" | "editor" | "admin";
    avatarCode: string;
    customAvatarUrl: string | null;
  } | null;
}> {
  if (!isSupabaseServerConfigured()) {
    return { configured: false, authenticated: false, user: null };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { configured: false, authenticated: false, user: null };
    }
    const user = await getVerifiedUser();

    if (!user) {
      return { configured: true, authenticated: false, user: null };
    }

    const avatarProfile = await supabase.rpc("veritas_avatar_profile");
    const profile = avatarProfile.error
      ? (await supabase.schema("veritas_user").from("profiles")
          .select("display_name, role, avatar_code, custom_avatar_path")
          .eq("user_id", user.id).maybeSingle()).data
      : avatarProfile.data;

    const role =
      profile?.role === "admin" || profile?.role === "editor"
        ? profile.role
        : "member";

    return {
      configured: true,
      authenticated: true,
      user: {
        id: user.id,
        email: user.email ?? "",
        displayName:
          profile?.display_name ||
          (user.user_metadata?.display_name as string | undefined) ||
          user.email?.split("@")[0] ||
          "Peregrino",
        role,
        avatarCode: typeof profile?.avatar_code === "string" && AVATAR_CODE.test(profile.avatar_code)
          ? profile.avatar_code : DEFAULT_AVATAR_CODE,
        customAvatarUrl: profileAvatarUrl(profile?.custom_avatar_path, user.id),
      },
    };
  } catch {
    return { configured: true, authenticated: false, user: null };
  }
}
